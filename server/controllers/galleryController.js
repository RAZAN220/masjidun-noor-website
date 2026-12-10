const mongoose = require('mongoose');
const Gallery = require('../models/Gallery');

const withoutPhotoData = (gallery) => {
  const result = gallery.toObject ? gallery.toObject() : gallery;
  if (result.photo) {
    result.photo = {
      filename: result.photo.filename,
      contentType: result.photo.contentType,
      size: result.photo.size
    };
  }
  return result;
};

const getGallery = async (req, res, next) => {
  try {
    const items = await Gallery.find({ status: { $ne: 'pending' } })
      .select('-photo.data')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, data: items });
  } catch (error) { next(error); }
};

const submitGalleryPhoto = async (req, res, next) => {
  try {
    const { title, description } = req.body || {};
    if (typeof title !== 'string' || title.trim().length < 3 || title.trim().length > 120) {
      return res.status(400).json({ success: false, message: 'Title must be between 3 and 120 characters.' });
    }
    if (typeof description !== 'string' || description.trim().length < 10 || description.trim().length > 1500) {
      return res.status(400).json({ success: false, message: 'Description must be between 10 and 1500 characters.' });
    }
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Attach a JPG, JPEG, or PNG photograph.' });
    }

    const { buffer, mimetype, originalname, size } = req.file;
    const validJpeg = mimetype === 'image/jpeg'
      && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    const validPng = mimetype === 'image/png'
      && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    if (!validJpeg && !validPng) {
      return res.status(400).json({ success: false, message: 'The photograph contents do not match a valid JPG, JPEG, or PNG file.' });
    }

    const filename = originalname.replace(/\\/g, '/').split('/').pop().replace(/[^\w.-]/g, '_').slice(-200);
    const galleryItem = await Gallery.create({
      title: title.trim(),
      description: description.trim(),
      imageUrl: '',
      photo: { filename, contentType: mimetype, size, data: buffer },
      status: 'pending'
    });
    res.status(201).json({
      success: true,
      message: 'Photograph submitted for committee approval.',
      data: withoutPhotoData(galleryItem)
    });
  } catch (error) { next(error); }
};

const getPendingGalleryPhotos = async (req, res, next) => {
  try {
    const items = await Gallery.find({ status: 'pending' })
      .select('-photo.data')
      .sort({ createdAt: 1 })
      .lean();
    res.json({ success: true, data: items });
  } catch (error) { next(error); }
};

const updatePendingGalleryPhoto = async (req, res, next, action) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid gallery photo ID.' });
    }
    if (action === 'approve') {
      const item = await Gallery.findOneAndUpdate(
        { _id: req.params.id, status: 'pending' },
        { status: 'approved' },
        { new: true, runValidators: true }
      ).select('-photo.data').lean();
      if (!item) return res.status(404).json({ success: false, message: 'Pending photograph not found.' });
      return res.json({ success: true, data: item });
    }
    const item = await Gallery.findOneAndDelete({ _id: req.params.id, status: 'pending' });
    if (!item) return res.status(404).json({ success: false, message: 'Pending photograph not found.' });
    return res.json({ success: true, message: 'Photograph rejected and removed.' });
  } catch (error) { return next(error); }
};

const approveGalleryPhoto = (req, res, next) => updatePendingGalleryPhoto(req, res, next, 'approve');
const rejectGalleryPhoto = (req, res, next) => updatePendingGalleryPhoto(req, res, next, 'reject');

const deleteApprovedGalleryPhoto = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid gallery photo ID.' });
    }
    const item = await Gallery.findOneAndDelete({
      _id: req.params.id,
      status: { $ne: 'pending' }
    });
    if (!item) return res.status(404).json({ success: false, message: 'Published gallery photo not found.' });
    return res.json({ success: true, message: 'Gallery photo deleted.' });
  } catch (error) { return next(error); }
};

const updateApprovedGalleryPhoto = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid gallery photo ID.' });
    }

    const { title, description } = req.body || {};
    if (typeof title !== 'string' || title.trim().length < 3 || title.trim().length > 120) {
      return res.status(400).json({ success: false, message: 'Title must be between 3 and 120 characters.' });
    }
    if (typeof description !== 'string' || description.trim().length < 10 || description.trim().length > 1500) {
      return res.status(400).json({ success: false, message: 'Description must be between 10 and 1500 characters.' });
    }

    const item = await Gallery.findOneAndUpdate(
      { _id: req.params.id, status: { $ne: 'pending' } },
      { title: title.trim(), description: description.trim() },
      { new: true, runValidators: true }
    ).select('-photo.data').lean();
    if (!item) return res.status(404).json({ success: false, message: 'Published gallery photo not found.' });
    return res.json({ success: true, data: item });
  } catch (error) { return next(error); }
};

const sendGalleryPhoto = async (req, res, next, statusFilter) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid gallery photo ID.' });
    }
    const item = await Gallery.findOne({ _id: req.params.id, status: statusFilter }).select('photo');
    if (!item?.photo?.data) {
      return res.status(404).json({ success: false, message: 'Gallery photograph not found.' });
    }
    res.set('Content-Type', item.photo.contentType);
    res.set('Content-Disposition', 'inline');
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('Cross-Origin-Resource-Policy', 'cross-origin');
    res.set(
      'Cache-Control',
      statusFilter === 'approved' ? 'public, max-age=0, must-revalidate' : 'private, no-store'
    );
    return res.send(item.photo.data);
  } catch (error) { return next(error); }
};

const getGalleryPhoto = (req, res, next) => (
  sendGalleryPhoto(req, res, next, 'approved')
);

const getPendingGalleryPhoto = (req, res, next) => (
  sendGalleryPhoto(req, res, next, 'pending')
);

module.exports = {
  getGallery,
  submitGalleryPhoto,
  getPendingGalleryPhotos,
  approveGalleryPhoto,
  rejectGalleryPhoto,
  deleteApprovedGalleryPhoto,
  updateApprovedGalleryPhoto,
  getGalleryPhoto,
  getPendingGalleryPhoto
};
