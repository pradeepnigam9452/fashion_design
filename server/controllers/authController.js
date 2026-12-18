const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const ApiError = require('../utils/apiError');
const { asyncHandler } = require('../middleware/validateMiddleware');

const formatUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  avatar: user.avatar,
  addresses: user.addresses || [],
  createdAt: user.createdAt,
});

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new ApiError(400, 'An account with this email already exists.');
  }

  const user = await User.create({
    name,
    email,
    password,
    phone: phone || '',
    role: 'customer',
  });

  res.status(201).json({
    success: true,
    token: generateToken(user._id),
    user: formatUser(user),
  });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'This account has been deactivated. Contact atelier concierge.');
  }

  res.json({
    success: true,
    token: generateToken(user._id),
    user: formatUser(user),
  });
});

exports.getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    user: formatUser(req.user),
  });
});

exports.updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) throw new ApiError(404, 'User not found');

  const { name, phone, avatar } = req.body;
  if (name) user.name = name;
  if (phone !== undefined) user.phone = phone;
  if (avatar !== undefined) user.avatar = avatar;

  await user.save();

  res.json({
    success: true,
    user: formatUser(user),
  });
});

exports.addAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) throw new ApiError(404, 'User not found');

  const address = req.body;
  if (address.isDefault) {
    user.addresses.forEach((a) => {
      a.isDefault = false;
    });
  } else if (user.addresses.length === 0) {
    address.isDefault = true;
  }

  user.addresses.push(address);
  await user.save();

  res.status(201).json({
    success: true,
    addresses: user.addresses,
    user: formatUser(user),
  });
});

exports.removeAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) throw new ApiError(404, 'User not found');

  user.addresses = user.addresses.filter((a) => a._id.toString() !== req.params.addressId);
  await user.save();

  res.json({
    success: true,
    addresses: user.addresses,
    user: formatUser(user),
  });
});
