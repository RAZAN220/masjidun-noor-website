const MasjidInfo = require('../models/MasjidInfo');

const getMasjidInfo = async (req, res, next) => {
  try {
    const info = await MasjidInfo.findOne().lean();
    res.json({ success: true, data: info });
  } catch (error) { next(error); }
};

module.exports = { getMasjidInfo };
