const getAnnouncementAdminConfig = () => {
  const username = process.env.ANNOUNCEMENT_ADMIN_USERNAME?.trim();
  const initialPassword = process.env.ANNOUNCEMENT_ADMIN_PASSWORD;
  const sessionSecret = process.env.ANNOUNCEMENT_ADMIN_SESSION_SECRET;

  if (
    !username
    || (initialPassword && initialPassword.length < 12)
    || !sessionSecret
    || Buffer.byteLength(sessionSecret, 'utf8') < 32
  ) {
    return null;
  }

  return { username, initialPassword, sessionSecret };
};

module.exports = { getAnnouncementAdminConfig };
