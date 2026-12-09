require('dotenv').config();
const fs = require('fs');
const path = require('path');
const connectDB = require('../config/db');
const MasjidInfo = require('../models/MasjidInfo');
const PrayerTime = require('../models/PrayerTime');
const Announcement = require('../models/Announcement');
const Gallery = require('../models/Gallery');
const DonationInfo = require('../models/DonationInfo');

async function seed() {
  await connectDB();
  await Promise.all([
    MasjidInfo.deleteMany(),
    PrayerTime.deleteMany(),
    Announcement.deleteMany(),
    Gallery.deleteMany(),
    DonationInfo.deleteMany()
  ]);

  await MasjidInfo.create({
    name: 'Masjidun Noor Jumma Masjid',
    description: 'A place of worship and community service in Poovarasankulam, Murunkan, Sri Lanka.',
    history: 'Official history content is pending verification.',
    address: 'Poovarasankulam, Murunkan, Sri Lanka',
    email: 'masjudunnoorjummamasjid@gmail.com',
    mission: 'To provide a peaceful place for worship and nurture a caring community.',
    vision: 'To remain an accessible centre for worship, Islamic learning and community service.'
  });

  const prayerData = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'prayer-times.json'), 'utf8'));
  const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const now = new Date();
  const monthName = monthNames[now.getMonth()];
  const day = now.getDate();
  const today = prayerData.Monthly_Prayer_Times[monthName]?.find((item) => Number(item.date.split('-')[0]) === day);

  await PrayerTime.create({
    location: prayerData.Location,
    zone: prayerData.Zone,
    importantNote: prayerData.Important_Note,
    apartmentPrayerTimeDifferences: prayerData.Apartment_Prayer_Time_Differences,
    monthlyPrayerTimes: prayerData.Monthly_Prayer_Times,
    fajr: today?.fajr,
    sunrise: today?.sunrise,
    dhuhr: today?.luhr,
    asr: today?.asr_shafie,
    asrHanafi: today?.asr_hanafi,
    maghrib: today?.magrib,
    isha: today?.isha
  });

  console.log('Database initialized with the masjid profile and Zone 04 annual prayer timetable.');
  process.exit(0);
}

seed().catch((error) => { console.error(error); process.exit(1); });
