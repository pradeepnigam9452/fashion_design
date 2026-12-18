const Appointment = require('../models/Appointment');
const ApiError = require('../utils/apiError');
const { asyncHandler } = require('../middleware/validateMiddleware');

const ALL_SLOTS = [
  '11:00 AM',
  '12:30 PM',
  '02:30 PM',
  '04:00 PM',
  '05:30 PM',
  '06:30 PM',
];

exports.getAvailableSlots = asyncHandler(async (req, res) => {
  const { date } = req.query;
  if (!date) return res.json({ success: true, slots: ALL_SLOTS });

  const booked = await Appointment.find({
    date,
    status: { $in: ['pending', 'approved'] },
  }).select('timeSlot');

  const bookedSet = new Set(booked.map((b) => b.timeSlot));
  const available = ALL_SLOTS.map((slot) => ({
    time: slot,
    available: !bookedSet.has(slot),
  }));

  res.json({ success: true, slots: available });
});

exports.createAppointment = asyncHandler(async (req, res) => {
  const {
    customerName,
    customerEmail,
    customerPhone,
    date,
    timeSlot,
    serviceType,
    budgetRange,
    requirements,
    inspirationImages = [],
  } = req.body;

  const conflict = await Appointment.findOne({
    date,
    timeSlot,
    status: { $in: ['pending', 'approved'] },
  });

  if (conflict) {
    throw new ApiError(400, 'This time slot is already reserved. Please select another slot.');
  }

  const appointment = await Appointment.create({
    appointmentNumber: `APT-${Math.floor(10000 + Math.random() * 90000)}`,
    user: req.user ? req.user._id : null,
    customerName,
    customerEmail,
    customerPhone,
    date,
    timeSlot,
    serviceType,
    budgetRange: budgetRange || '₹50,000 – ₹1,50,000',
    requirements,
    inspirationImages,
  });

  res.status(201).json({ success: true, appointment });
});

exports.getMyAppointments = asyncHandler(async (req, res) => {
  const appointments = await Appointment.find({
    $or: [{ user: req.user._id }, { customerEmail: req.user.email }],
  }).sort({ createdAt: -1 });

  res.json({ success: true, appointments });
});

exports.getAllAppointments = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const query = {};
  if (status && status !== 'all') query.status = status;

  const appointments = await Appointment.find(query)
    .populate('user', 'name email')
    .sort({ createdAt: -1 });

  res.json({ success: true, appointments });
});

exports.updateAppointmentStatus = asyncHandler(async (req, res) => {
  const { status, adminNotes, rescheduledDate, rescheduledTimeSlot } = req.body;
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) throw new ApiError(404, 'Appointment not found');

  if (status) appointment.status = status;
  if (adminNotes !== undefined) appointment.adminNotes = adminNotes;

  if (status === 'rescheduled') {
    if (!rescheduledDate || !rescheduledTimeSlot) {
      throw new ApiError(400, 'Rescheduled date and time slot are required');
    }
    appointment.rescheduledDate = rescheduledDate;
    appointment.rescheduledTimeSlot = rescheduledTimeSlot;
    appointment.date = rescheduledDate;
    appointment.timeSlot = rescheduledTimeSlot;
  }

  await appointment.save();
  res.json({ success: true, appointment });
});
