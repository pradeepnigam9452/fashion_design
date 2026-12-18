const express = require('express');
const router = express.Router();
const upload = require('../middleware/uploadMiddleware');
const { uploadImages } = require('../controllers/uploadController');
const { optionalAuth } = require('../middleware/authMiddleware');

router.post('/', optionalAuth, upload.array('images', 6), uploadImages);

module.exports = router;
