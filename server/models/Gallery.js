const mongoose = require('mongoose');

const photoSchema = new mongoose.Schema({
  filename: { type: String, required: true, maxlength: 200 },
  contentType: { type: String, required: true, enum: ['image/jpeg', 'image/png'] },
  size: { type: Number, required: true, max: 5 * 1024 * 1024 },
  data: { type: Buffer, required: true }
}, { _id: false });

const gallerySchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 3, maxlength: 120 },
  description: { type: String, trim: true, maxlength: 1500 },
  imageUrl: { type: String, trim: true, default: '' },
  photo: { type: photoSchema, default: undefined },
  status: { type: String, enum: ['pending', 'approved'], default: 'approved', index: true },
  createdAt: { type: Date, default: Date.now, index: true }
}, { timestamps: false });

module.exports = mongoose.model('Gallery', gallerySchema);
