const express = require('express');
const router = express.Router();
const {
  register,
  login,
  getMe,
  updateProfile,
  addAddress,
  removeAddress,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { validateRequired } = require('../middleware/validateMiddleware');

router.post('/register', validateRequired(['name', 'email', 'password']), register);
router.post('/login', validateRequired(['email', 'password']), login);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.post('/addresses', protect, validateRequired(['fullName', 'phone', 'street', 'city', 'state', 'postalCode']), addAddress);
router.delete('/addresses/:addressId', protect, removeAddress);

module.exports = router;
