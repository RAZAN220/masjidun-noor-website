const express = require('express');
const { rateLimit } = require('express-rate-limit');
const {
  getGallery,
  submitGalleryPhoto,
  getPendingGalleryPhotos,
  approveGalleryPhoto,
  rejectGalleryPhoto,
  deleteApprovedGalleryPhoto,
  updateApprovedGalleryPhoto,
  getGalleryPhoto,
  getPendingGalleryPhoto
} = require('../controllers/galleryController');
const { requireAnnouncementAdmin } = require('../middleware/announcementAdmin');
const { uploadGalleryPhoto } = require('../middleware/galleryUpload');
const router = express.Router();

const limitGallerySubmissions = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many photo submissions. Please try again later.'
  }
});

router.get('/', getGallery);
router.post('/', limitGallerySubmissions, uploadGalleryPhoto, submitGalleryPhoto);
router.get('/admin/pending', requireAnnouncementAdmin, getPendingGalleryPhotos);
router.get('/admin/:id/photo', requireAnnouncementAdmin, getPendingGalleryPhoto);
router.patch('/admin/:id/approve', requireAnnouncementAdmin, approveGalleryPhoto);
router.patch('/admin/:id/approved', requireAnnouncementAdmin, updateApprovedGalleryPhoto);
router.delete('/admin/:id', requireAnnouncementAdmin, rejectGalleryPhoto);
router.delete('/admin/:id/approved', requireAnnouncementAdmin, deleteApprovedGalleryPhoto);
router.get('/:id/photo', getGalleryPhoto);

module.exports = router;
