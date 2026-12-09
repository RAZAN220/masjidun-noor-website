const Gallery = require('../models/Gallery');

const getGallery = async (req, res, next) => {
  try {
    const items = await Gallery.find().sort({ createdAt: -1 }).lean();
    res.json({ success: true, data: items });
  } catch (error) { next(error); }
};

module.exports = { getGallery };
