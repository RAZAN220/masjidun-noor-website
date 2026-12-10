const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { getAnnouncementAdminConfig } = require('../config/announcementAdmin');

const secureEqual = (value, expected) => {
  const valueHash = crypto.createHash('sha256').update(value).digest();
  const expectedHash = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(valueHash, expectedHash);
};

const loginAnnouncementAdmin = (req, res) => {
  const config = getAnnouncementAdminConfig();
  if (!config) {
    return res.status(503).json({
      success: false,
      message: 'Announcement administration is not configured. Set an admin username, password, and session secret.'
    });
  }

  const { username, password } = req.body || {};
  const submittedUsername = typeof username === 'string' ? username : '';
  const submittedPassword = typeof password === 'string' ? password : '';
  const validUsername = secureEqual(submittedUsername, config.username);
  const validPassword = secureEqual(submittedPassword, config.password);
  if (!validUsername || !validPassword) {
    return res.status(401).json({ success: false, message: 'Incorrect administrator username or password.' });
  }

  const token = jwt.sign({ sub: config.username }, config.sessionSecret, {
    algorithm: 'HS256',
    expiresIn: '8h',
    issuer: 'masjidun-noor',
    audience: 'announcement-admin'
  });
  return res.json({ success: true, data: { token, expiresInSeconds: 8 * 60 * 60 } });
};

module.exports = { loginAnnouncementAdmin };
