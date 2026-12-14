const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const AnnouncementAdmin = require('../models/AnnouncementAdmin');
const AnnouncementPasswordReset = require('../models/AnnouncementPasswordReset');
const { getAnnouncementAdminConfig } = require('../config/announcementAdmin');
const {
  ADMIN_ID,
  ensureAnnouncementAdmin,
  hashPassword,
  verifyPassword
} = require('../services/announcementAdminAuth');

const GENERIC_RESET_MESSAGE = 'If the address matches the administrator account, an OTP has been sent.';
const INVALID_OTP_MESSAGE = 'The OTP is invalid or expired. Request a new OTP and try again.';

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

const createSmtpTransport = () => {
  const host = process.env.SMTP_HOST?.trim();
  const port = Number(process.env.SMTP_PORT);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM?.trim();
  const secure = process.env.SMTP_SECURE;

  if (!host || !Number.isInteger(port) || port < 1 || port > 65535 || !user || !pass || !from || !['true', 'false'].includes(secure)) {
    const error = new Error('Password recovery is not configured. Set SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS, and SMTP_FROM on the backend.');
    error.statusCode = 503;
    throw error;
  }

  return {
    transporter: nodemailer.createTransport({
      host,
      port,
      secure: secure === 'true',
      requireTLS: secure === 'false',
      tls: { minVersion: 'TLSv1.2' },
      auth: { user, pass }
    }),
    from
  };
};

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
  try {
    const { transporter, from } = createSmtpTransport();
    await ensureAnnouncementAdmin(config);
    if (email !== config.email) {
      return res.json({ success: true, message: GENERIC_RESET_MESSAGE });
    }

    const now = new Date();
    const otp = crypto.randomInt(0, 1000000).toString().padStart(6, '0');
    const otpHash = hashOtp(config.email, otp, config.sessionSecret);
    let resetRequest;
    try {
      resetRequest = await AnnouncementPasswordReset.findOneAndUpdate({
        email: config.email,
        lastSentAt: { $lte: new Date(now.getTime() - 60 * 1000) }
      }, {
        $set: {
          otpHash,
          expiresAt: new Date(now.getTime() + 5 * 60 * 1000),
          attempts: 0,
          lastSentAt: now
        },
        $unset: { verifiedAt: 1 },
        $setOnInsert: { email: config.email }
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
      await transporter.sendMail({
        from,
        to: config.email,
        subject: 'Masjidun Noor administrator password reset',
        text: `Your password reset code is ${otp}. It expires in 5 minutes. If you did not request this, you can ignore this email.`,
        html: `<p>Your Masjidun Noor password reset code is:</p><p style="font-size:28px;font-weight:bold;letter-spacing:6px">${otp}</p><p>This code expires in 5 minutes. If you did not request this, you can ignore this email.</p>`
      });
    } catch (error) {
      console.error(`Administrator password reset email delivery failed (${error.code || error.name || 'unknown error'}).`);
      try {
        await AnnouncementPasswordReset.deleteOne({ _id: resetRequest._id, otpHash });
      } catch (cleanupError) {
        console.error(`Administrator password reset cleanup failed (${cleanupError.code || cleanupError.name || 'unknown error'}).`);
      }
      return res.json({ success: true, message: GENERIC_RESET_MESSAGE });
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
  if (email !== config.email || !/^\d{6}$/.test(otp)) {
    return res.status(400).json({ success: false, message: INVALID_OTP_MESSAGE });
  }

  try {
    const now = new Date();
    const resetRequest = await AnnouncementPasswordReset.findOneAndUpdate({
      email: config.email,
      expiresAt: { $gt: now },
      attempts: { $lt: 5 },
      verifiedAt: { $exists: false }
    }, { $inc: { attempts: 1 } }, { new: true });

    if (!resetRequest || !secureEqual(hashOtp(config.email, otp, config.sessionSecret), resetRequest.otpHash)) {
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
    || email.trim().toLowerCase() !== config.email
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

    await AnnouncementPasswordReset.deleteOne({ email: config.email });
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
