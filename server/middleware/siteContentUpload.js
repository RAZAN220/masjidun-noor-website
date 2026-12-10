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
    if (!allowed) return callback(new Error('Choose a JPG, JPEG, or PNG background image.'));
    return callback(null, true);
  }
});

const uploadHeroBackground = (req, res, next) => {
  upload.single('heroImage')(req, res, (error) => {
    if (!error) return next();
    const tooLarge = error.code === 'LIMIT_FILE_SIZE';
    return res.status(tooLarge ? 413 : 400).json({
      success: false,
      message: tooLarge ? 'Background images must be 5 MB or smaller.' : error.message
    });
  });
};

module.exports = { uploadHeroBackground };
