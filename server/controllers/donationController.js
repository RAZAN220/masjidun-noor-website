const DonationInfo = require('../models/DonationInfo');

const getDonationInfo = async (req, res, next) => {
  try {
    const donation = await DonationInfo.findOne().lean();
    res.json({ success: true, data: donation });
  } catch (error) { next(error); }
};

module.exports = { getDonationInfo };
