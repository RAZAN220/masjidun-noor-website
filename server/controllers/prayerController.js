const PrayerTime = require('../models/PrayerTime');

const getPrayerTimes = async (req, res, next) => {
  try {
    const times = await PrayerTime.findOne().sort({ updatedAt: -1 }).lean();
    res.json({ success: true, data: times });
  } catch (error) { next(error); }
};

module.exports = { getPrayerTimes };
