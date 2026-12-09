const express = require('express');
const { getDonationInfo } = require('../controllers/donationController');
const router = express.Router();
router.get('/', getDonationInfo);
module.exports = router;
