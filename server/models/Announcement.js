const mongoose = require('mongoose');

const attachmentSchema = new mongoose.Schema({
  filename: { type: String, required: true, maxlength: 200 },
  contentType: { type: String, required: true, enum: ['application/pdf', 'image/jpeg'] },
  size: { type: Number, required: true, max: 5 * 1024 * 1024 },
  data: { type: Buffer, required: true }
}, { _id: false });

const announcementSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 3, maxlength: 120 },
  description: { type: String, required: true, trim: true, minlength: 10, maxlength: 3000 },
  category: { type: String, required: true, trim: true, enum: ['Prayer', 'Events', 'Community', 'General'], index: true },
  imageUrl: { type: String, trim: true, default: '' },
  attachment: { type: attachmentSchema, default: undefined },
  date: { type: Date, required: true, default: Date.now, index: true },
  expiryDate: { type: String, default: null, match: /^\d{4}-\d{2}-\d{2}$/ },
  status: { type: String, enum: ['pending', 'approved'], default: 'approved', index: true }
}, { timestamps: true });

announcementSchema.index({ date: -1, createdAt: -1 });
module.exports = mongoose.model('Announcement', announcementSchema);
