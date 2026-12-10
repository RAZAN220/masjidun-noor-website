const multer = require('multer');
const path = require('path');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const allowed = (
      ['.jpg', '.jpeg'].includes(extension) && file.mimetype === 'image/jpeg'
    ) || (
      extension === '.png' && file.mimetype === 'image/png'
    );
    if (!allowed) return callback(new Error('Only JPG, JPEG, and PNG photographs are allowed.'));
    return callback(null, true);
  }
});

const uploadGalleryPhoto = (req, res, next) => {
  upload.single('photo')(req, res, (error) => {
    if (!error) return next();
    const tooLarge = error.code === 'LIMIT_FILE_SIZE';
    return res.status(tooLarge ? 413 : 400).json({
      success: false,
      message: tooLarge
        ? 'Photographs must be 5 MB or smaller.'
        : error.message
    });
  });
};

module.exports = { uploadGalleryPhoto };
