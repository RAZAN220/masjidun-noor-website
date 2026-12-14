const mongoose = require('mongoose');

const announcementPasswordResetSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  otpHash: { type: String, required: true },
  expiresAt: { type: Date, required: true },
  attempts: { type: Number, default: 0 },
  lastSentAt: { type: Date, required: true },
  verifiedAt: { type: Date }
}, { timestamps: false });

announcementPasswordResetSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('AnnouncementPasswordReset', announcementPasswordResetSchema);
