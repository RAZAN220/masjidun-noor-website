const multer = require('multer');
const path = require('path');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const allowed = (extension === '.pdf' && file.mimetype === 'application/pdf')
      || (['.jpg', '.jpeg'].includes(extension) && file.mimetype === 'image/jpeg');
    if (!allowed) return callback(new Error('Only PDF, JPG, and JPEG files are allowed.'));
    return callback(null, true);
  }
});

const uploadAnnouncementAttachment = (req, res, next) => {
  upload.single('attachment')(req, res, (error) => {
    if (!error) return next();
    const statusCode = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    return res.status(statusCode).json({
      success: false,
      message: error.code === 'LIMIT_FILE_SIZE'
        ? 'Attachments must be 5 MB or smaller.'
        : error.message
    });
  });
};

module.exports = { uploadAnnouncementAttachment };
