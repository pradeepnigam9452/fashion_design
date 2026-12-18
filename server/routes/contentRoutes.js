const express = require('express');
const router = express.Router();
const { getSiteContent, updateSiteContent } = require('../controllers/contentController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.get('/', getSiteContent);
router.put('/', protect, adminOnly, updateSiteContent);

module.exports = router;
