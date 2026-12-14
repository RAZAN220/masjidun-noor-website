const crypto = require('crypto');
const { promisify } = require('util');
const AnnouncementAdmin = require('../models/AnnouncementAdmin');

const scrypt = promisify(crypto.scrypt);
const ADMIN_ID = 'announcement-admin';

const hashPassword = async (password) => {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = await scrypt(password, salt, 64);
  return `scrypt$${salt}$${derivedKey.toString('hex')}`;
};

const verifyPassword = async (password, passwordHash) => {
  if (typeof password !== 'string' || password.length > 256) return false;
  const [algorithm, salt, storedHash] = String(passwordHash).split('$');
  if (algorithm !== 'scrypt' || !salt || !/^[a-f0-9]{128}$/i.test(storedHash || '')) return false;
  const expected = Buffer.from(storedHash, 'hex');
  const actual = await scrypt(password, salt, expected.length);
  return crypto.timingSafeEqual(actual, expected);
};

const ensureAnnouncementAdmin = async (config) => {
  let credential = await AnnouncementAdmin.findById(ADMIN_ID);
  if (credential) return credential;
  if (!config.initialPassword) {
    throw new Error('ANNOUNCEMENT_ADMIN_PASSWORD is required to initialize the administrator account.');
  }

  const passwordHash = await hashPassword(config.initialPassword);
  try {
    credential = await AnnouncementAdmin.create({
      _id: ADMIN_ID,
      username: config.username,
      passwordHash,
      sessionVersion: 0
    });
  } catch (error) {
    if (error.code !== 11000) throw error;
    credential = await AnnouncementAdmin.findById(ADMIN_ID);
    if (!credential) throw error;
  }

  return credential;
};

module.exports = {
  ADMIN_ID,
  ensureAnnouncementAdmin,
  hashPassword,
  verifyPassword
};
