const express = require('express');
const router = express.Router();
const {
  getAvailableSlots,
  createAppointment,
  getMyAppointments,
  getAllAppointments,
  updateAppointmentStatus,
} = require('../controllers/appointmentController');
const { protect, optionalAuth, adminOnly } = require('../middleware/authMiddleware');
const { validateRequired } = require('../middleware/validateMiddleware');

router.get('/slots', getAvailableSlots);
router.post(
  '/',
  optionalAuth,
  validateRequired(['customerName', 'customerEmail', 'customerPhone', 'date', 'timeSlot', 'serviceType', 'requirements']),
  createAppointment
);
router.get('/my-appointments', protect, getMyAppointments);
router.get('/', protect, adminOnly, getAllAppointments);
router.put('/:id', protect, adminOnly, updateAppointmentStatus);

module.exports = router;
