const express = require('express');
const { getMasjidInfo } = require('../controllers/masjidController');
const router = express.Router();
router.get('/', getMasjidInfo);
module.exports = router;
