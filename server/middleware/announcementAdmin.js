const jwt = require('jsonwebtoken');
const { getAnnouncementAdminConfig } = require('../config/announcementAdmin');
const AnnouncementAdmin = require('../models/AnnouncementAdmin');
const { ADMIN_ID } = require('../services/announcementAdminAuth');

const unauthorized = (res) => (
  res.status(401).json({ success: false, message: 'A valid committee administrator login is required.' })
);

const requireAnnouncementAdmin = async (req, res, next) => {
  const config = getAnnouncementAdminConfig();
  if (!config) {
    return res.status(503).json({
      success: false,
      message: 'Announcement administration is not configured. Set an admin username, password, and session secret.'
    });
  }

  const authorization = req.get('authorization') || '';
  if (!authorization.startsWith('Bearer ')) return unauthorized(res);

  let payload;
  try {
    payload = jwt.verify(authorization.slice(7), config.sessionSecret, {
      algorithms: ['HS256'],
      issuer: 'masjidun-noor',
      audience: 'announcement-admin'
    });
  } catch {
    return unauthorized(res);
  }
  if (payload.sub !== config.username) return unauthorized(res);

  try {
    const credential = await AnnouncementAdmin.findById(ADMIN_ID).select('sessionVersion');
    if (!credential || (payload.ver ?? 0) !== credential.sessionVersion) return unauthorized(res);
    req.adminUsername = payload.sub;
    return next();
  } catch (error) {
    return next(error);
  }
};

module.exports = { requireAnnouncementAdmin };
