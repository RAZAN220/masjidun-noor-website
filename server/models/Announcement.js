const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  category: { type: String, required: true, trim: true, index: true },
  imageUrl: { type: String, trim: true, default: '' },
  date: { type: Date, required: true, default: Date.now, index: true }
}, { timestamps: true });

announcementSchema.index({ date: -1, createdAt: -1 });
module.exports = mongoose.model('Announcement', announcementSchema);
