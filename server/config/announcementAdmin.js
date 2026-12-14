const getAnnouncementAdminConfig = () => {
  const username = process.env.ANNOUNCEMENT_ADMIN_USERNAME?.trim();
  const initialPassword = process.env.ANNOUNCEMENT_ADMIN_PASSWORD;
  const sessionSecret = process.env.ANNOUNCEMENT_ADMIN_SESSION_SECRET;
  const email = (process.env.ANNOUNCEMENT_ADMIN_EMAIL || 'masjidunnoorjummamasjid@gmail.com').trim().toLowerCase();

  if (
    !username
    || (initialPassword && initialPassword.length < 12)
    || !sessionSecret
    || Buffer.byteLength(sessionSecret, 'utf8') < 32
    || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return null;
  }

  return { username, initialPassword, email, sessionSecret };
};

module.exports = { getAnnouncementAdminConfig };
