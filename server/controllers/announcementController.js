const mongoose = require('mongoose');
const Announcement = require('../models/Announcement');

const getAnnouncements = async (req, res, next) => {
  try {
    const announcements = await Announcement.find().sort({ date: -1, createdAt: -1 }).lean();
    res.json({ success: true, data: announcements });
  } catch (error) { next(error); }
};

const getAnnouncementById = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid announcement ID' });
    }
    const announcement = await Announcement.findById(req.params.id).lean();
    if (!announcement) return res.status(404).json({ success: false, message: 'Announcement not found' });
    res.json({ success: true, data: announcement });
  } catch (error) { next(error); }
};

module.exports = { getAnnouncements, getAnnouncementById };
