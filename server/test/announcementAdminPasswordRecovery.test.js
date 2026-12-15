const assert = require('node:assert/strict');
const test = require('node:test');
const emailjsSdk = require('@emailjs/nodejs');
const {
  EMAILJS_RECIPIENT_TEMPLATE_VARIABLE,
  SERVER_API_DISABLED_MESSAGE,
  sendPasswordResetOtp
} = require('../services/emailjs');
const AnnouncementAdmin = require('../models/AnnouncementAdmin');
const AnnouncementPasswordReset = require('../models/AnnouncementPasswordReset');
const { verifyPassword } = require('../services/announcementAdminAuth');
const {
  requestAnnouncementAdminPasswordReset,
  verifyAnnouncementAdminOtp,
  resetAnnouncementAdminPassword
} = require('../controllers/announcementAdminController');

const createResponse = () => ({
  statusCode: 200,
  body: undefined,
  status(statusCode) {
    this.statusCode = statusCode;
    return this;
  },
  json(body) {
    this.body = body;
    return this;
  }
});

const invoke = async (handler, body) => {
  const req = { body };
  const res = createResponse();
  let nextError;
  await handler(req, res, (error) => {
    nextError = error;
  });
  if (nextError) throw nextError;
  return res;
};

test('completes the backend forgot-password flow with EmailJS delivery', async (t) => {
  process.env.ANNOUNCEMENT_ADMIN_USERNAME = 'admin';
  process.env.ANNOUNCEMENT_ADMIN_SESSION_SECRET = 'test-session-secret-that-is-at-least-32-characters';
  process.env.EMAILJS_SERVICE_ID = 'test-service';
  process.env.EMAILJS_TEMPLATE_ID = 'test-template';
  process.env.EMAILJS_PUBLIC_KEY = 'test-public-key';
  process.env.EMAILJS_PRIVATE_KEY = 'test-private-key';

  let sentOtp;
  let resetOtpHash;
  let resetRequestCall = 0;
  let resetPasswordHash;

  t.mock.method(AnnouncementAdmin, 'findById', async () => ({
    _id: 'announcement-admin',
    sessionVersion: 0
  }));
  t.mock.method(AnnouncementAdmin, 'findByIdAndUpdate', async (_id, update) => {
    assert.equal(update.$set.resetTokenHash.length, 64);
    return { _id: 'announcement-admin', sessionVersion: 0 };
  });
  t.mock.method(AnnouncementAdmin, 'findOneAndUpdate', async (_filter, update) => {
    resetPasswordHash = update.$set.passwordHash;
    assert.equal(update.$inc.sessionVersion, 1);
    assert.deepEqual(update.$unset, {
      resetTokenHash: 1,
      resetTokenExpiresAt: 1
    });
    return { _id: 'announcement-admin', sessionVersion: 1 };
  });
  t.mock.method(AnnouncementPasswordReset, 'findOneAndUpdate', async (_filter, update) => {
    resetRequestCall += 1;
    if (resetRequestCall === 1) {
      resetOtpHash = update.$set.otpHash;
      assert.equal(update.$set.expiresAt - update.$set.lastSentAt, 5 * 60 * 1000);
      assert.equal(update.$set.attempts, 0);
      return { _id: 'reset-request', otpHash: resetOtpHash };
    }
    if (resetRequestCall === 2) {
      assert.equal(update.$inc.attempts, 1);
      return { _id: 'reset-request', otpHash: resetOtpHash };
    }
    assert.equal(update.$set.verifiedAt instanceof Date, true);
    return { _id: 'reset-request', otpHash: resetOtpHash };
  });
  t.mock.method(AnnouncementPasswordReset, 'deleteOne', async () => ({ deletedCount: 1 }));
  t.mock.method(emailjsSdk.default, 'send', async (serviceId, templateId, templateParams, options) => {
    assert.equal(serviceId, 'test-service');
    assert.equal(templateId, 'test-template');
    assert.equal(options.publicKey, 'test-public-key');
    assert.equal(options.privateKey, 'test-private-key');
    assert.equal(templateParams.to_email, 'masjidunnoorjummamasjid@gmail.com');
    assert.equal(templateParams.expires_in_minutes, 5);
    sentOtp = templateParams.otp;
  });

  const requestResponse = await invoke(requestAnnouncementAdminPasswordReset, {
    email: '  MASJIDUNNOORJUMMAMASJID@GMAIL.COM  '
  });
  assert.equal(requestResponse.statusCode, 200);
  assert.equal(requestResponse.body.success, true);
  assert.match(sentOtp, /^\d{6}$/);
  assert.equal(resetOtpHash.length, 64);

  const verifyResponse = await invoke(verifyAnnouncementAdminOtp, {
    email: 'masjidunnoorjummamasjid@gmail.com',
    otp: sentOtp
  });
  assert.equal(verifyResponse.statusCode, 200);
  assert.equal(verifyResponse.body.success, true);
  assert.match(verifyResponse.body.data.resetToken, /^[a-f0-9]{64}$/);

  const resetResponse = await invoke(resetAnnouncementAdminPassword, {
    email: 'masjidunnoorjummamasjid@gmail.com',
    resetToken: verifyResponse.body.data.resetToken,
    newPassword: 'Secure-New-Password-123!',
    confirmPassword: 'Secure-New-Password-123!'
  });
  assert.equal(resetResponse.statusCode, 200);
  assert.equal(resetResponse.body.success, true);
  assert.equal(await verifyPassword('Secure-New-Password-123!', resetPasswordHash), true);
});

test('rejects an incorrect admin email without generating or storing an OTP', async (t) => {
  process.env.ANNOUNCEMENT_ADMIN_USERNAME = 'admin';
  process.env.ANNOUNCEMENT_ADMIN_SESSION_SECRET = 'test-session-secret-that-is-at-least-32-characters';

  t.mock.method(AnnouncementPasswordReset, 'findOneAndUpdate', async () => {
    assert.fail('OTP must not be stored for an invalid email');
  });
  t.mock.method(AnnouncementPasswordReset, 'deleteOne', async () => {
    assert.fail('OTP cleanup must not run for an invalid email');
  });
  t.mock.method(emailjsSdk.default, 'send', async () => {
    assert.fail('EmailJS must not send an OTP for an invalid email');
  });

  const response = await invoke(requestAnnouncementAdminPasswordReset, {
    email: 'other@example.com'
  });

  assert.equal(response.statusCode, 400);
  assert.deepEqual(response.body, {
    success: false,
    message: 'Invalid admin email address. Please enter the registered email address.'
  });
});

test('maps an EmailJS server-side restriction to a safe delivery error', async (t) => {
  process.env.EMAILJS_SERVICE_ID = 'test-service';
  process.env.EMAILJS_TEMPLATE_ID = 'test-template';
  process.env.EMAILJS_PUBLIC_KEY = 'test-public-key';
  process.env.EMAILJS_PRIVATE_KEY = 'test-private-key';

  t.mock.method(emailjsSdk.default, 'send', async () => {
    const error = new Error('API access from server-side environments is disabled.');
    error.status = 403;
    throw error;
  });

  await assert.rejects(
    sendPasswordResetOtp({
      toEmail: 'masjidunnoorjummamasjid@gmail.com',
      otp: '123456',
      expiresInMinutes: 5
    }),
    (error) => {
      assert.equal(error.statusCode, 502);
      assert.equal(error.code, 'EMAILJS_SERVER_API_DISABLED');
      assert.equal(error.message, SERVER_API_DISABLED_MESSAGE);
      assert.equal(EMAILJS_RECIPIENT_TEMPLATE_VARIABLE, 'to_email');
      return true;
    }
  );
});
