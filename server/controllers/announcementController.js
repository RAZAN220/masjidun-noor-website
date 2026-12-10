const mongoose = require('mongoose');
const Announcement = require('../models/Announcement');
const allowedCategories = ['Prayer', 'Events', 'Community', 'General'];

const getColomboDate = () => {
  const parts = new Intl.DateTimeFormat('en', {
    timeZone: 'Asia/Colombo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(new Date());
  const values = parts.reduce((result, part) => {
    result[part.type] = part.value;
    return result;
  }, {});
  return `${values.year}-${values.month}-${values.day}`;
};

const isValidDateOnly = (value) => (
  /^\d{4}-\d{2}-\d{2}$/.test(value)
  && !Number.isNaN(Date.parse(`${value}T00:00:00.000Z`))
  && new Date(`${value}T00:00:00.000Z`).toISOString().slice(0, 10) === value
);

const getAnnouncementValidationError = ({ title, description, category, expiryDate }, allowPastExpiry = false) => {
  if (typeof title !== 'string' || title.trim().length < 3 || title.trim().length > 120) {
    return 'Title must be between 3 and 120 characters.';
  }
  if (typeof description !== 'string' || description.trim().length < 10 || description.trim().length > 3000) {
    return 'Description must be between 10 and 3000 characters.';
  }
  if (!allowedCategories.includes(category)) {
    return 'Choose a valid announcement category.';
  }
  if (expiryDate !== undefined && expiryDate !== null && expiryDate !== '' && (
    typeof expiryDate !== 'string' || !isValidDateOnly(expiryDate)
  )) {
    return 'Choose a valid expiry date.';
  }
  if (!allowPastExpiry && expiryDate && expiryDate < getColomboDate()) {
    return 'Expiry date cannot be in the past.';
  }
  return '';
};

const getUploadedAttachment = (file) => {
  if (!file) return { attachment: null, error: '' };
  const { buffer, mimetype, originalname, size } = file;
  const validPdf = mimetype === 'application/pdf' && buffer.subarray(0, 5).toString('ascii') === '%PDF-';
  const validJpeg = mimetype === 'image/jpeg'
    && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  if (!validPdf && !validJpeg) {
    return { attachment: null, error: 'The attachment contents do not match a valid PDF or JPEG file.' };
  }
  const filename = originalname.replace(/\\/g, '/').split('/').pop().replace(/[^\w.-]/g, '_').slice(-200);
  return {
    attachment: { filename, contentType: mimetype, size, data: buffer },
    error: ''
  };
};

const getActivePublicFilter = () => ({
  status: { $ne: 'pending' },
  $or: [
    { expiryDate: null },
    { expiryDate: { $gte: getColomboDate() } }
  ]
});

const withoutAttachmentData = (announcement) => {
  const result = announcement.toObject ? announcement.toObject() : announcement;
  if (result.attachment) {
    result.attachment = {
      filename: result.attachment.filename,
      contentType: result.attachment.contentType,
      size: result.attachment.size
    };
  }
  return result;
};

const getAnnouncements = async (req, res, next) => {
  try {
    const announcements = await Announcement.find(getActivePublicFilter())
      .select('-attachment.data')
      .sort({ date: -1, createdAt: -1 })
      .lean();
    res.json({ success: true, data: announcements });
  } catch (error) { next(error); }
};

const getAdminAnnouncements = async (req, res, next) => {
  try {
    const announcements = await Announcement.find({ status: { $ne: 'pending' } })
      .select('-attachment.data')
      .sort({ date: -1, createdAt: -1 })
      .lean();
    res.json({ success: true, data: announcements });
  } catch (error) { next(error); }
};

const createAnnouncement = async (req, res, next) => {
  try {
    const { title, description, category, expiryDate } = req.body || {};
    const validationError = getAnnouncementValidationError({ title, description, category, expiryDate });
    if (validationError) return res.status(400).json({ success: false, message: validationError });
    const { attachment, error: attachmentError } = getUploadedAttachment(req.file);
    if (attachmentError) return res.status(400).json({ success: false, message: attachmentError });

    const announcement = await Announcement.create({
      title: title.trim(),
      description: description.trim(),
      category,
      expiryDate: expiryDate || null,
      ...(attachment && { attachment }),
      status: 'approved'
    });
    res.status(201).json({
      success: true,
      message: 'Announcement added and published.',
      data: withoutAttachmentData(announcement)
    });
  } catch (error) { next(error); }
};

const updateAnnouncement = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid announcement ID.' });
    }

    const { title, description, category, expiryDate } = req.body || {};
    const validationError = getAnnouncementValidationError(
      { title, description, category, expiryDate },
      true
    );
    if (validationError) return res.status(400).json({ success: false, message: validationError });

    const { attachment, error: attachmentError } = getUploadedAttachment(req.file);
    if (attachmentError) return res.status(400).json({ success: false, message: attachmentError });
    const removeAttachment = req.body.removeAttachment === 'true';
    if (removeAttachment && attachment) {
      return res.status(400).json({ success: false, message: 'Choose either a replacement attachment or remove the current attachment.' });
    }

    const update = {
      $set: {
        title: title.trim(),
        description: description.trim(),
        category,
        expiryDate: expiryDate || null
      }
    };
    if (attachment) update.$set.attachment = attachment;
    if (removeAttachment) update.$unset = { attachment: 1 };

    const announcement = await Announcement.findOneAndUpdate(
      { _id: req.params.id, status: { $ne: 'pending' } },
      update,
      { new: true, runValidators: true }
    ).select('-attachment.data').lean();
    if (!announcement) return res.status(404).json({ success: false, message: 'Published announcement not found.' });
    return res.json({ success: true, message: 'Announcement updated.', data: announcement });
  } catch (error) { return next(error); }
};

const deleteAnnouncement = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid announcement ID.' });
    }
    const announcement = await Announcement.findOneAndDelete({
      _id: req.params.id,
      status: { $ne: 'pending' }
    });
    if (!announcement) return res.status(404).json({ success: false, message: 'Published announcement not found.' });
    return res.json({ success: true, message: 'Announcement deleted.' });
  } catch (error) { return next(error); }
};

const getPendingAnnouncements = async (req, res, next) => {
  try {
    const announcements = await Announcement.find({ status: 'pending' })
      .select('-attachment.data')
      .sort({ createdAt: 1 })
      .lean();
    res.json({ success: true, data: announcements });
  } catch (error) { next(error); }
};

const approveAnnouncement = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid announcement ID' });
    }
    const announcement = await Announcement.findOneAndUpdate(
      { _id: req.params.id, status: 'pending' },
      { status: 'approved' },
      { new: true, runValidators: true }
    ).select('-attachment.data').lean();
    if (!announcement) return res.status(404).json({ success: false, message: 'Pending announcement not found' });
    res.json({ success: true, data: announcement });
  } catch (error) { next(error); }
};

const getAnnouncementById = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid announcement ID' });
    }
    const announcement = await Announcement.findOne({ ...getActivePublicFilter(), _id: req.params.id })
      .select('-attachment.data')
      .lean();
    if (!announcement) return res.status(404).json({ success: false, message: 'Announcement not found' });
    res.json({ success: true, data: announcement });
  } catch (error) { next(error); }
};

const sendAnnouncementAttachment = async (req, res, next, statusFilter, inlineImage = false) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid announcement ID' });
    }
    const filter = statusFilter === 'pending'
      ? { _id: req.params.id, status: 'pending' }
      : { ...getActivePublicFilter(), _id: req.params.id };
    const announcement = await Announcement.findOne(filter).select('attachment');
    if (!announcement?.attachment?.data) {
      return res.status(404).json({ success: false, message: 'Announcement attachment not found' });
    }
    const { filename, contentType, data } = announcement.attachment;
    if (inlineImage && contentType !== 'image/jpeg') {
      return res.status(404).json({ success: false, message: 'Announcement image not found' });
    }
    res.set('Content-Type', contentType);
    res.set('Content-Disposition', `${inlineImage ? 'inline' : 'attachment'}; filename="${filename}"`);
    res.set('X-Content-Type-Options', 'nosniff');
    if (inlineImage) res.set('Cross-Origin-Resource-Policy', 'cross-origin');
    return res.send(data);
  } catch (error) { return next(error); }
};

const getAnnouncementAttachment = (req, res, next) => (
  sendAnnouncementAttachment(req, res, next, { $ne: 'pending' })
);

const getAnnouncementImage = (req, res, next) => (
  sendAnnouncementAttachment(req, res, next, { $ne: 'pending' }, true)
);

const getPendingAnnouncementAttachment = (req, res, next) => (
  sendAnnouncementAttachment(req, res, next, 'pending')
);

module.exports = {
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
};
