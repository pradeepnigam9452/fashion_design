const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    appointmentNumber: {
      type: String,
      required: true,
      unique: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    customerName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
    },
    customerEmail: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      trim: true,
    },
    customerPhone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    date: {
      type: String,
      required: [true, 'Appointment date is required'],
    },
    timeSlot: {
      type: String,
      required: [true, 'Time slot is required'],
    },
    serviceType: {
      type: String,
      enum: [
        'Bridal Couture Consultation',
        'Bespoke Tailoring',
        'Custom Ethnic Ensemble',
        'Evening Gown Fitting',
        'Wardrobe Styling Session',
        'Virtual Atelier Consultation',
      ],
      required: [true, 'Service type is required'],
    },
    budgetRange: {
      type: String,
      default: '₹50,000 – ₹1,50,000',
    },
    requirements: {
      type: String,
      required: [true, 'Please describe your custom design requirements'],
    },
    inspirationImages: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rescheduled', 'rejected', 'completed'],
      default: 'pending',
    },
    rescheduledDate: { type: String, default: null },
    rescheduledTimeSlot: { type: String, default: null },
    adminNotes: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Appointment', appointmentSchema);
