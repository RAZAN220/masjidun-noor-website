const mongoose = require('mongoose');

const committeeMemberSchema = new mongoose.Schema({
  position: { type: String, required: true, trim: true, maxlength: 60 },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  phone: { type: String, required: true, trim: true, maxlength: 30 }
});

const serviceSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, required: true, trim: true, maxlength: 500 }
});

const heroBackgroundSchema = new mongoose.Schema({
  filename: { type: String, required: true, trim: true, maxlength: 200 },
  contentType: { type: String, required: true, enum: ['image/jpeg', 'image/png'] },
  size: { type: Number, required: true, max: 5 * 1024 * 1024 },
  data: { type: Buffer, required: true }
}, { _id: false });

const masjidInfoSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  history: { type: String, trim: true },
  address: { type: String, trim: true },
  phone: { type: String, trim: true },
  email: { type: String, trim: true, lowercase: true },
  mapUrl: { type: String, trim: true },
  aboutHeading: { type: String, trim: true, maxlength: 120 },
  aboutDescription: { type: String, trim: true, maxlength: 2000 },
  aboutHistory: { type: String, trim: true, maxlength: 3000 },
  mission: { type: String, trim: true },
  vision: { type: String, trim: true },
  services: { type: [serviceSchema], default: [] },
  committeeMembers: { type: [committeeMemberSchema], default: [] },
  heroBackground: { type: heroBackgroundSchema, default: undefined }
}, { timestamps: true });

module.exports = mongoose.model('MasjidInfo', masjidInfoSchema);
