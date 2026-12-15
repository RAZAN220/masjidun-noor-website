const emailjs = require('@emailjs/nodejs');

const getEmailJsConfig = () => {
  const serviceId = process.env.EMAILJS_SERVICE_ID?.trim();
  const templateId = process.env.EMAILJS_TEMPLATE_ID?.trim();
  const publicKey = process.env.EMAILJS_PUBLIC_KEY?.trim();

  if (!serviceId || !templateId || !publicKey) {
    const error = new Error('Password recovery is not configured. Set EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, and EMAILJS_PUBLIC_KEY on the backend.');
    error.statusCode = 503;
    throw error;
  }

  return { serviceId, templateId, publicKey };
};

const sendPasswordResetOtp = async ({ toEmail, otp, expiresInMinutes }) => {
  const { serviceId, templateId, publicKey } = getEmailJsConfig();

  await emailjs.default.send(serviceId, templateId, {
    to_email: toEmail,
    otp,
    expires_in_minutes: expiresInMinutes
  }, {
    publicKey
  });
};

module.exports = {
  sendPasswordResetOtp
};
