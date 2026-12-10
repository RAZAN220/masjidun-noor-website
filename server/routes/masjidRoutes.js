const express = require('express');
const {
  getMasjidInfo,
  updateMasjidContent,
  getHeroBackground
} = require('../controllers/masjidController');
const { requireAnnouncementAdmin } = require('../middleware/announcementAdmin');
const { uploadHeroBackground } = require('../middleware/siteContentUpload');
const router = express.Router();
router.get('/', getMasjidInfo);
router.get('/hero-background', getHeroBackground);
router.patch('/admin/content', requireAnnouncementAdmin, uploadHeroBackground, updateMasjidContent);
module.exports = router;
