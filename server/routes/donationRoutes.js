const express = require('express');
const { getDonationInfo, updateDonationInfo } = require('../controllers/donationController');
const { requireAnnouncementAdmin } = require('../middleware/announcementAdmin');
const router = express.Router();
router.get('/', getDonationInfo);
router.patch('/admin', requireAnnouncementAdmin, updateDonationInfo);
module.exports = router;
