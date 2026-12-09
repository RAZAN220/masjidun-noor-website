const mongoose = require('mongoose');

const prayerTimeSchema = new mongoose.Schema({
  location: { type: String, trim: true },
  zone: { type: String, trim: true },
  importantNote: { type: String, trim: true },
  apartmentPrayerTimeDifferences: { type: mongoose.Schema.Types.Mixed, default: {} },
  monthlyPrayerTimes: { type: mongoose.Schema.Types.Mixed, required: true, default: {} },
  fajr: { type: String, trim: true },
  sunrise: { type: String, trim: true },
  dhuhr: { type: String, trim: true },
  asr: { type: String, trim: true },
  asrHanafi: { type: String, trim: true },
  maghrib: { type: String, trim: true },
  isha: { type: String, trim: true },
  jumma: { type: String, trim: true },
  updatedAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('PrayerTime', prayerTimeSchema);
