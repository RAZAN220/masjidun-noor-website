const express = require('express');
const { getAnnouncements, getAnnouncementById } = require('../controllers/announcementController');
const router = express.Router();
router.get('/', getAnnouncements);
router.get('/:id', getAnnouncementById);
module.exports = router;
