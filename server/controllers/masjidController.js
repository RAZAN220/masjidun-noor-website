const MasjidInfo = require('../models/MasjidInfo');

const getMasjidInfo = async (req, res, next) => {
  try {
    const info = await MasjidInfo.findOne().select('-heroBackground.data').lean();
    res.json({ success: true, data: info });
  } catch (error) { next(error); }
};

const updateMasjidContent = async (req, res, next) => {
  try {
    const body = req.body || {};
    const aboutHeading = typeof body.aboutHeading === 'string' ? body.aboutHeading.trim() : '';
    const aboutDescription = typeof body.aboutDescription === 'string' ? body.aboutDescription.trim() : '';
    const aboutHistory = typeof body.aboutHistory === 'string' ? body.aboutHistory.trim() : '';
    const mission = typeof body.mission === 'string' ? body.mission.trim() : '';
    const vision = typeof body.vision === 'string' ? body.vision.trim() : '';
    let committeeMembers;
    let services;

    try {
      committeeMembers = typeof body.committeeMembers === 'string'
        ? JSON.parse(body.committeeMembers)
        : body.committeeMembers;
      services = typeof body.services === 'string' ? JSON.parse(body.services) : body.services;
    } catch {
      return res.status(400).json({ success: false, message: 'Committee or About Us details are invalid.' });
    }

    if (
      aboutHeading.length < 3 || aboutHeading.length > 120
      || aboutDescription.length < 10 || aboutDescription.length > 2000
      || aboutHistory.length < 10 || aboutHistory.length > 3000
      || mission.length < 1 || mission.length > 2000
      || vision.length < 1 || vision.length > 2000
    ) {
      return res.status(400).json({ success: false, message: 'About Us, history, mission, and vision content is missing or exceeds its allowed length.' });
    }
    if (!Array.isArray(committeeMembers) || committeeMembers.length < 1 || committeeMembers.length > 12) {
      return res.status(400).json({ success: false, message: 'Add between 1 and 12 committee members.' });
    }
    if (!Array.isArray(services) || services.length < 1 || services.length > 8) {
      return res.status(400).json({ success: false, message: 'Add between 1 and 8 Masjid activities or services.' });
    }

    const normalizedMembers = [];
    for (const member of committeeMembers) {
      if (!member || typeof member !== 'object' || Array.isArray(member)) {
        return res.status(400).json({
          success: false,
          message: 'Each committee member needs a valid position, name, and phone number.'
        });
      }
      const position = typeof member.position === 'string' ? member.position.trim() : '';
      const name = typeof member.name === 'string' ? member.name.trim() : '';
      const phone = typeof member.phone === 'string' ? member.phone.trim() : '';
      if (
        position.length < 2 || position.length > 60
        || name.length < 2 || name.length > 100
        || !/^\+?[0-9][0-9\s()-]{4,28}$/.test(phone)
      ) {
        return res.status(400).json({
          success: false,
          message: 'Each committee member needs a valid position, name, and phone number.'
        });
      }
      normalizedMembers.push({ position, name, phone });
    }

    const normalizedServices = [];
    for (const service of services) {
      if (!service || typeof service !== 'object' || Array.isArray(service)) {
        return res.status(400).json({ success: false, message: 'Each activity or service needs a title and description.' });
      }
      const title = typeof service.title === 'string' ? service.title.trim() : '';
      const serviceDescription = typeof service.description === 'string' ? service.description.trim() : '';
      if (title.length < 3 || title.length > 100 || serviceDescription.length < 5 || serviceDescription.length > 500) {
        return res.status(400).json({ success: false, message: 'Each activity or service needs a valid title and description.' });
      }
      normalizedServices.push({ title, description: serviceDescription });
    }

    const updates = {
      aboutHeading,
      aboutDescription,
      aboutHistory,
      mission,
      vision,
      services: normalizedServices,
      committeeMembers: normalizedMembers
    };
    if (req.file) {
      const { buffer, mimetype, originalname, size } = req.file;
      const validJpeg = mimetype === 'image/jpeg'
        && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
      const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
      const validPng = mimetype === 'image/png' && buffer.subarray(0, 8).equals(pngSignature);
      if (!validJpeg && !validPng) {
        return res.status(400).json({ success: false, message: 'The background image must be a valid JPG, JPEG, or PNG file.' });
      }
      const filename = originalname.replace(/\\/g, '/').split('/').pop().replace(/[^\w.-]/g, '_').slice(-200);
      updates.heroBackground = { filename, contentType: mimetype, size, data: buffer };
    }

    let info = await MasjidInfo.findOne();
    if (info) {
      Object.assign(info, updates);
      await info.save();
    } else {
      info = await MasjidInfo.create({
        name: 'Masjidun Noor Jumma Masjid',
        description: 'A place of worship and community service.',
        ...updates
      });
    }

    const savedInfo = await MasjidInfo.findById(info._id).select('-heroBackground.data').lean();
    return res.json({ success: true, message: 'Masjid content updated.', data: savedInfo });
  } catch (error) { return next(error); }
};

const getHeroBackground = async (req, res, next) => {
  try {
    const info = await MasjidInfo.findOne().select('heroBackground');
    if (!info?.heroBackground?.data) {
      return res.status(404).json({ success: false, message: 'A custom homepage background has not been uploaded.' });
    }
    res.set('Content-Type', info.heroBackground.contentType);
    res.set('Content-Disposition', 'inline');
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('Cross-Origin-Resource-Policy', 'cross-origin');
    res.set('Cache-Control', 'public, max-age=0, must-revalidate');
    return res.send(info.heroBackground.data);
  } catch (error) { return next(error); }
};

module.exports = { getMasjidInfo, updateMasjidContent, getHeroBackground };
