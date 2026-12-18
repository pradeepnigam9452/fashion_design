const express = require('express');
const router = express.Router();
const {
  subscribe,
  getAllSubscribers,
  toggleSubscriber,
  deleteSubscriber,
} = require('../controllers/newsletterController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.post('/subscribe', subscribe);
router.get('/', protect, adminOnly, getAllSubscribers);
router.patch('/:id/toggle', protect, adminOnly, toggleSubscriber);
router.delete('/:id', protect, adminOnly, deleteSubscriber);

module.exports = router;
