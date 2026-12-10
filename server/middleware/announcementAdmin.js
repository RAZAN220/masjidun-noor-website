const jwt = require('jsonwebtoken');
const { getAnnouncementAdminConfig } = require('../config/announcementAdmin');

const unauthorized = (res) => (
  res.status(401).json({ success: false, message: 'A valid committee administrator login is required.' })
);

const requireAnnouncementAdmin = (req, res, next) => {
  const config = getAnnouncementAdminConfig();
  if (!config) {
    return res.status(503).json({
      success: false,
      message: 'Announcement administration is not configured. Set an admin username, password, and session secret.'
    });
  }

  const authorization = req.get('authorization') || '';
  if (!authorization.startsWith('Bearer ')) return unauthorized(res);

  try {
    const payload = jwt.verify(authorization.slice(7), config.sessionSecret, {
      algorithms: ['HS256'],
      issuer: 'masjidun-noor',
      audience: 'announcement-admin'
    });
    if (payload.sub !== config.username) return unauthorized(res);
    req.adminUsername = payload.sub;
    return next();
  } catch {
    return unauthorized(res);
  }
};

module.exports = { requireAnnouncementAdmin };
