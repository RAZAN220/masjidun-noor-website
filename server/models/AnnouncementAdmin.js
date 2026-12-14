const mongoose = require('mongoose');

const announcementAdminSchema = new mongoose.Schema({
  _id: { type: String, default: 'announcement-admin' },
  username: { type: String, required: true },
  passwordHash: { type: String, required: true },
  sessionVersion: { type: Number, default: 0 },
  resetTokenHash: { type: String, select: false },
  resetTokenExpiresAt: { type: Date, select: false }
}, { timestamps: true });

module.exports = mongoose.model('AnnouncementAdmin', announcementAdminSchema);
