const getAnnouncementAdminConfig = () => {
  const username = process.env.ANNOUNCEMENT_ADMIN_USERNAME;
  const password = process.env.ANNOUNCEMENT_ADMIN_PASSWORD;
  const sessionSecret = process.env.ANNOUNCEMENT_ADMIN_SESSION_SECRET;

  if (!username || !password || password.length < 12 || !sessionSecret || Buffer.byteLength(sessionSecret, 'utf8') < 32) {
    return null;
  }

  return { username, password, sessionSecret };
};

module.exports = { getAnnouncementAdminConfig };
