const mongoose = require('mongoose');

const prayerTimeSchema = new mongoose.Schema({
  fajr: { type: String, required: true, trim: true },
  dhuhr: { type: String, required: true, trim: true },
  asr: { type: String, required: true, trim: true },
  maghrib: { type: String, required: true, trim: true },
  isha: { type: String, required: true, trim: true },
  jumma: { type: String, required: true, trim: true },
  updatedAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('PrayerTime', prayerTimeSchema);
