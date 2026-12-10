const DonationInfo = require('../models/DonationInfo');

const getDonationInfo = async (req, res, next) => {
  try {
    const donation = await DonationInfo.findOne().lean();
    res.json({ success: true, data: donation });
  } catch (error) { next(error); }
};

const updateDonationInfo = async (req, res, next) => {
  try {
    const body = req.body || {};
    const limits = {
      purpose: 80,
      bankName: 120,
      accountHolder: 120,
      accountNumber: 80,
      branch: 120,
      instructions: 2000,
      whatsappNumber: 30
    };
    const updates = {};
    for (const [field, maxLength] of Object.entries(limits)) {
      const value = typeof body[field] === 'string' ? body[field].trim() : '';
      if (value.length > maxLength || (field === 'purpose' && !value)) {
        return res.status(400).json({ success: false, message: `Enter a valid ${field.replace(/[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`)}.` });
      }
      updates[field] = field === 'purpose' ? (value || 'Masjid Donations') : value;
    }

    let donation = await DonationInfo.findOne();
    if (donation) {
      Object.assign(donation, updates);
      await donation.save();
    } else {
      donation = await DonationInfo.create(updates);
    }
    return res.json({ success: true, message: 'Donation details updated.', data: donation.toObject() });
  } catch (error) { return next(error); }
};

module.exports = { getDonationInfo, updateDonationInfo };
