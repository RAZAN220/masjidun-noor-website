const emailjs = require('@emailjs/nodejs');

const EMAILJS_RECIPIENT_TEMPLATE_VARIABLE = 'to_email';
const SERVER_API_DISABLED_MESSAGE = 'EmailJS server-side API access is disabled. Enable server-side API requests in the EmailJS account security settings.';

const getEmailJsConfig = () => {
  const serviceId = process.env.EMAILJS_SERVICE_ID?.trim();
  const templateId = process.env.EMAILJS_TEMPLATE_ID?.trim();
  const publicKey = process.env.EMAILJS_PUBLIC_KEY?.trim();
  const privateKey = process.env.EMAILJS_PRIVATE_KEY?.trim();

  if (!serviceId || !templateId || !publicKey || !privateKey) {
    const error = new Error('Password recovery is not configured. Set EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, EMAILJS_PUBLIC_KEY, and EMAILJS_PRIVATE_KEY on the backend.');
    error.statusCode = 503;
    throw error;
  }

  return { serviceId, templateId, publicKey, privateKey };
};

const sendPasswordResetOtp = async ({ toEmail, otp, expiresInMinutes }) => {
  const { serviceId, templateId, publicKey, privateKey } = getEmailJsConfig();

  try {
    await emailjs.default.send(serviceId, templateId, {
      [EMAILJS_RECIPIENT_TEMPLATE_VARIABLE]: toEmail,
      otp,
      expires_in_minutes: expiresInMinutes
    }, {
      publicKey,
      privateKey
    });
  } catch (error) {
    if (error?.status === 403) {
      const restrictionError = new Error(SERVER_API_DISABLED_MESSAGE);
      restrictionError.statusCode = 502;
      restrictionError.code = 'EMAILJS_SERVER_API_DISABLED';
      throw restrictionError;
    }
    throw error;
  }
};

module.exports = {
  EMAILJS_RECIPIENT_TEMPLATE_VARIABLE,
  SERVER_API_DISABLED_MESSAGE,
  sendPasswordResetOtp
};
