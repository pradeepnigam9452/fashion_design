const Newsletter = require('../models/Newsletter');
const ApiError = require('../utils/apiError');
const { asyncHandler } = require('../middleware/validateMiddleware');

exports.subscribe = asyncHandler(async (req, res) => {
  const { email, name = '', source = 'footer' } = req.body;
  if (!email) throw new ApiError(400, 'Please provide your email address');

  const existing = await Newsletter.findOne({ email: email.toLowerCase().trim() });
  if (existing) {
    if (!existing.isSubscribed) {
      existing.isSubscribed = true;
      await existing.save();
      return res.json({ success: true, message: 'Welcome back to the MAISON private list.' });
    }
    return res.json({ success: true, message: 'You are already on our private atelier list.' });
  }

  await Newsletter.create({ email, name, source });
  res.status(201).json({
    success: true,
    message: 'Welcome to MAISON. You will receive private previews and editorial notes.',
  });
});

exports.getAllSubscribers = asyncHandler(async (req, res) => {
  const subscribers = await Newsletter.find().sort({ createdAt: -1 });
  res.json({ success: true, subscribers });
});

exports.toggleSubscriber = asyncHandler(async (req, res) => {
  const sub = await Newsletter.findById(req.params.id);
  if (!sub) throw new ApiError(404, 'Subscriber not found');
  sub.isSubscribed = !sub.isSubscribed;
  await sub.save();
  res.json({ success: true, subscriber: sub });
});

exports.deleteSubscriber = asyncHandler(async (req, res) => {
  const sub = await Newsletter.findById(req.params.id);
  if (!sub) throw new ApiError(404, 'Subscriber not found');
  await sub.deleteOne();
  res.json({ success: true, message: 'Subscriber removed' });
});
