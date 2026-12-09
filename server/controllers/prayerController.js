const PrayerTime = require('../models/PrayerTime');
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

const getPrayerTimes = async (req, res, next) => {
  try {
    let times = null;
    if (mongoose.connection.readyState === 1) {
      times = await PrayerTime.findOne().sort({ updatedAt: -1 }).lean();
      if (times) {
        return res.json({ success: true, data: times });
      }
    }

    const source = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'prayer-times.json'), 'utf8'));
    const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    const now = new Date();
    const monthName = monthNames[now.getMonth()];
    const today = source.Monthly_Prayer_Times[monthName]?.find(
      (item) => Number(item.date.split('-')[0]) === now.getDate()
    );

    res.json({
      success: true,
      data: {
        location: source.Location,
        zone: source.Zone,
        importantNote: source.Important_Note,
        apartmentPrayerTimeDifferences: source.Apartment_Prayer_Time_Differences,
        monthlyPrayerTimes: source.Monthly_Prayer_Times,
        fajr: today?.fajr,
        sunrise: today?.sunrise,
        dhuhr: today?.luhr,
        asr: today?.asr_shafie,
        asrHanafi: today?.asr_hanafi,
        maghrib: today?.magrib,
        isha: today?.isha,
        updatedAt: null
      }
    });
  } catch (error) { next(error); }
};

module.exports = { getPrayerTimes };
