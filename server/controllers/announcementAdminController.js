const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const AnnouncementAdmin = require('../models/AnnouncementAdmin');
const AnnouncementPasswordReset = require('../models/AnnouncementPasswordReset');
const { getAnnouncementAdminConfig } = require('../config/announcementAdmin');
const emailjs = require('../services/emailjs');
const {
  ADMIN_ID,
  ensureAnnouncementAdmin,
  hashPassword,
  verifyPassword
} = require('../services/announcementAdminAuth');

const GENERIC_RESET_MESSAGE = 'If the address matches the administrator account, an OTP has been sent.';
const INVALID_OTP_MESSAGE = 'The OTP is invalid or expired. Request a new OTP and try again.';
const PASSWORD_RECOVERY_EMAIL = 'masjidunnoorjummamasjid@gmail.com';
const INVALID_ADMIN_EMAIL_MESSAGE = 'Invalid admin email address. Please enter the registered email address.';
const EMAIL_DELIVERY_REJECTED_MESSAGE = 'The password reset email could not be delivered. Please try again later.';

const secureEqual = (value, expected) => {
  const valueHash = crypto.createHash('sha256').update(value).digest();
  const expectedHash = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(valueHash, expectedHash);
};

const hashOtp = (email, otp, secret) => (
  crypto.createHmac('sha256', secret).update(`${email}:${otp}`).digest('hex')
);

const hashResetToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

const isStrongPassword = (password) => password.length >= 12 && password.length <= 256 && [
  /[a-z]/.test(password),
  /[A-Z]/.test(password),
  /\d/.test(password),
  /[^A-Za-z0-9]/.test(password)
].filter(Boolean).length >= 3;

const loginAnnouncementAdmin = async (req, res, next) => {
  const config = getAnnouncementAdminConfig();
  if (!config) {
    return res.status(503).json({
      success: false,
      message: 'Announcement administration is not configured. Set an admin username and session secret.'
    });
  }

  const { username, password } = req.body || {};
  const submittedUsername = typeof username === 'string' ? username : '';
  const submittedPassword = typeof password === 'string' ? password : '';
  try {
    const credential = await ensureAnnouncementAdmin(config);
    const validUsername = secureEqual(submittedUsername, config.username);
    const validPassword = await verifyPassword(submittedPassword, credential.passwordHash);
    if (!validUsername || !validPassword) {
      return res.status(401).json({ success: false, message: 'Incorrect administrator username or password.' });
    }

    const token = jwt.sign({
      sub: config.username,
      ver: credential.sessionVersion
    }, config.sessionSecret, {
      algorithm: 'HS256',
      expiresIn: '8h',
      issuer: 'masjidun-noor',
      audience: 'announcement-admin'
    });
    return res.json({ success: true, data: { token, expiresInSeconds: 8 * 60 * 60 } });
  } catch (error) {
    return next(error);
  }
};

const requestAnnouncementAdminPasswordReset = async (req, res, next) => {
  const config = getAnnouncementAdminConfig();
  if (!config) {
    return res.status(503).json({ success: false, message: 'Password recovery is not configured.' });
  }

  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  if (email !== PASSWORD_RECOVERY_EMAIL) {
    return res.status(400).json({ success: false, message: INVALID_ADMIN_EMAIL_MESSAGE });
  }

  try {
    await ensureAnnouncementAdmin(config);

    const now = new Date();
    const otp = crypto.randomInt(0, 1000000).toString().padStart(6, '0');
    const otpHash = hashOtp(PASSWORD_RECOVERY_EMAIL, otp, config.sessionSecret);
    let resetRequest;
    try {
      resetRequest = await AnnouncementPasswordReset.findOneAndUpdate({
        email: PASSWORD_RECOVERY_EMAIL,
        lastSentAt: { $lte: new Date(now.getTime() - 60 * 1000) }
      }, {
        $set: {
          otpHash,
          expiresAt: new Date(now.getTime() + 5 * 60 * 1000),
          attempts: 0,
          lastSentAt: now
        },
        $unset: { verifiedAt: 1 },
        $setOnInsert: { email: PASSWORD_RECOVERY_EMAIL }
      }, {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true
      });
    } catch (error) {
      if (error.code === 11000) {
        return res.json({ success: true, message: GENERIC_RESET_MESSAGE });
      }
      throw error;
    }

    try {
      await emailjs.sendPasswordResetOtp({
        toEmail: PASSWORD_RECOVERY_EMAIL,
        otp,
        expiresInMinutes: 5
      });
    } catch (error) {
      const errorCode = typeof error?.code === 'string' ? error.code : 'unknown';
      const errorName = typeof error?.name === 'string' ? error.name : 'unknown';
      const status = typeof error?.status === 'number' ? error.status : 'unknown';
      console.error(`Administrator password reset email delivery failed (code=${errorCode}, status=${status}, type=${errorName}).`);
      try {
        await AnnouncementPasswordReset.deleteOne({ _id: resetRequest._id, otpHash });
      } catch (cleanupError) {
        const cleanupErrorCode = typeof cleanupError?.code === 'string' ? cleanupError.code : 'unknown';
        const cleanupErrorName = typeof cleanupError?.name === 'string' ? cleanupError.name : 'unknown';
        console.error(`Administrator password reset cleanup failed (code=${cleanupErrorCode}, type=${cleanupErrorName}).`);
      }
      const deliveryError = new Error(error?.code === 'EMAILJS_SERVER_API_DISABLED'
        ? error.message
        : EMAIL_DELIVERY_REJECTED_MESSAGE);
      deliveryError.statusCode = 502;
      throw deliveryError;
    }

    return res.json({ success: true, message: GENERIC_RESET_MESSAGE });
  } catch (error) {
    return next(error);
  }
};

const verifyAnnouncementAdminOtp = async (req, res, next) => {
  const config = getAnnouncementAdminConfig();
  if (!config) {
    return res.status(503).json({ success: false, message: 'Password recovery is not configured.' });
  }

  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const otp = typeof req.body?.otp === 'string' ? req.body.otp.trim() : '';
  if (email !== PASSWORD_RECOVERY_EMAIL || !/^\d{6}$/.test(otp)) {
    return res.status(400).json({ success: false, message: INVALID_OTP_MESSAGE });
  }

  try {
    const now = new Date();
    const resetRequest = await AnnouncementPasswordReset.findOneAndUpdate({
      email: PASSWORD_RECOVERY_EMAIL,
      expiresAt: { $gt: now },
      attempts: { $lt: 5 },
      verifiedAt: { $exists: false }
    }, { $inc: { attempts: 1 } }, { new: true });

    if (!resetRequest || !secureEqual(hashOtp(PASSWORD_RECOVERY_EMAIL, otp, config.sessionSecret), resetRequest.otpHash)) {
      return res.status(400).json({ success: false, message: INVALID_OTP_MESSAGE });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const verifiedRequest = await AnnouncementPasswordReset.findOneAndUpdate({
      _id: resetRequest._id,
      verifiedAt: { $exists: false },
      expiresAt: { $gt: now }
    }, { $set: { verifiedAt: now } }, { new: true });
    if (!verifiedRequest) {
      return res.status(400).json({ success: false, message: INVALID_OTP_MESSAGE });
    }

    const credential = await AnnouncementAdmin.findByIdAndUpdate(ADMIN_ID, {
      $set: {
        resetTokenHash: hashResetToken(resetToken),
        resetTokenExpiresAt: new Date(now.getTime() + 10 * 60 * 1000)
      }
    }, { new: true });
    if (!credential) return res.status(503).json({ success: false, message: 'Password recovery is not available.' });

    return res.json({ success: true, data: { resetToken } });
  } catch (error) {
    return next(error);
  }
};

const resetAnnouncementAdminPassword = async (req, res, next) => {
  const config = getAnnouncementAdminConfig();
  if (!config) {
    return res.status(503).json({ success: false, message: 'Password recovery is not configured.' });
  }

  const { email, resetToken, newPassword, confirmPassword } = req.body || {};
  if (
    typeof email !== 'string'
    || email.trim().toLowerCase() !== PASSWORD_RECOVERY_EMAIL
    || typeof resetToken !== 'string'
    || !/^[a-f0-9]{64}$/i.test(resetToken)
  ) {
    return res.status(400).json({ success: false, message: 'The reset session is invalid or expired. Request a new OTP.' });
  }
  if (typeof newPassword !== 'string' || typeof confirmPassword !== 'string' || newPassword !== confirmPassword) {
    return res.status(400).json({ success: false, message: 'The passwords do not match.' });
  }
  if (!isStrongPassword(newPassword)) {
    return res.status(400).json({
      success: false,
      message: 'Use 12–256 characters and include at least three of: lowercase letters, uppercase letters, numbers, and symbols.'
    });
  }

  try {
    const passwordHash = await hashPassword(newPassword);
    const credential = await AnnouncementAdmin.findOneAndUpdate({
      _id: ADMIN_ID,
      resetTokenHash: hashResetToken(resetToken),
      resetTokenExpiresAt: { $gt: new Date() }
    }, {
      $set: { passwordHash },
      $inc: { sessionVersion: 1 },
      $unset: { resetTokenHash: 1, resetTokenExpiresAt: 1 }
    }, { new: true });

    if (!credential) {
      return res.status(400).json({ success: false, message: 'The reset session is invalid or expired. Request a new OTP.' });
    }

    await AnnouncementPasswordReset.deleteOne({ email: PASSWORD_RECOVERY_EMAIL });
    return res.json({ success: true, message: 'Your password has been updated. Please sign in with your new password.' });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  loginAnnouncementAdmin,
  requestAnnouncementAdminPasswordReset,
  verifyAnnouncementAdminOtp,
  resetAnnouncementAdminPassword
};
