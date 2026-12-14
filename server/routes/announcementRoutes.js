const express = require('express');
const { rateLimit } = require('express-rate-limit');
const {
  getAnnouncements,
  getAdminAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  getPendingAnnouncements,
  approveAnnouncement,
  getAnnouncementById,
  getAnnouncementImage,
  getAnnouncementAttachment,
  getPendingAnnouncementAttachment
} = require('../controllers/announcementController');
const { requireAnnouncementAdmin } = require('../middleware/announcementAdmin');
const { uploadAnnouncementAttachment } = require('../middleware/announcementUpload');
const {
  loginAnnouncementAdmin,
  requestAnnouncementAdminPasswordReset,
  verifyAnnouncementAdminOtp,
  resetAnnouncementAdminPassword
} = require('../controllers/announcementAdminController');
const router = express.Router();
const limitAnnouncementAdminLogins = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many administrator login attempts. Please try again later.'
  }
});
const limitPasswordResetRequests = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many password reset requests from this connection. Wait 15 minutes before trying again.'
  }
});
const limitPasswordResetVerifications = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many OTP verification requests. Please try again later.'
  }
});
const limitPasswordResets = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many password reset attempts. Please try again later.'
  }
});
const limitAnnouncementSubmissions = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many announcement submissions. Please try again later.'
  }
});
router.get('/', getAnnouncements);
router.post('/admin/login', limitAnnouncementAdminLogins, loginAnnouncementAdmin);
router.post('/admin/password/forgot', limitPasswordResetRequests, requestAnnouncementAdminPasswordReset);
router.post('/admin/password/verify', limitPasswordResetVerifications, verifyAnnouncementAdminOtp);
router.post('/admin/password/reset', limitPasswordResets, resetAnnouncementAdminPassword);
router.get('/admin/published', requireAnnouncementAdmin, getAdminAnnouncements);
router.post('/', requireAnnouncementAdmin, limitAnnouncementSubmissions, uploadAnnouncementAttachment, createAnnouncement);
router.patch('/admin/:id', requireAnnouncementAdmin, limitAnnouncementSubmissions, uploadAnnouncementAttachment, updateAnnouncement);
router.delete('/admin/:id', requireAnnouncementAdmin, limitAnnouncementSubmissions, deleteAnnouncement);
router.get('/admin/pending', requireAnnouncementAdmin, getPendingAnnouncements);
router.get('/admin/:id/attachment', requireAnnouncementAdmin, getPendingAnnouncementAttachment);
router.patch('/admin/:id/approve', requireAnnouncementAdmin, approveAnnouncement);
router.get('/:id/image', getAnnouncementImage);
router.get('/:id/attachment', getAnnouncementAttachment);
router.get('/:id', getAnnouncementById);
module.exports = router;
