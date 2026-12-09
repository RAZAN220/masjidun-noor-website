const mongoose = require('mongoose');

const donationInfoSchema = new mongoose.Schema({
  purpose: { type: String, required: true, trim: true },
  bankName: { type: String, trim: true },
  accountHolder: { type: String, trim: true },
  accountNumber: { type: String, trim: true },
  branch: { type: String, trim: true },
  instructions: { type: String, trim: true },
  whatsappNumber: { type: String, trim: true }
}, { timestamps: true });

module.exports = mongoose.model('DonationInfo', donationInfoSchema);
