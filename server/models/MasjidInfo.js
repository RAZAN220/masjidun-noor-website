const mongoose = require('mongoose');

const masjidInfoSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  history: { type: String, trim: true },
  address: { type: String, trim: true },
  phone: { type: String, trim: true },
  email: { type: String, trim: true, lowercase: true },
  mapUrl: { type: String, trim: true },
  mission: { type: String, trim: true },
  vision: { type: String, trim: true }
}, { timestamps: true });

module.exports = mongoose.model('MasjidInfo', masjidInfoSchema);
