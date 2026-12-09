require('dotenv').config();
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
    mission: 'To provide a peaceful place for worship and nurture a caring community.',
    vision: 'To remain an accessible centre for worship, Islamic learning and community service.'
  });

  console.log('Database initialized with a verified public masjid profile. Official prayer, donation and announcement records must be added by the authorized committee.');
  process.exit(0);
}

seed().catch((error) => { console.error(error); process.exit(1); });
