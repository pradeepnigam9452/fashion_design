const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const ApiError = require('../utils/apiError');
const { asyncHandler } = require('../middleware/validateMiddleware');
const {
  razorpayInstance,
  isRazorpayConfigured,
  verifySignature,
} = require('../config/razorpay');

const generateOrderNumber = () =>
  `MSN-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;

exports.createRazorpayOrder = asyncHandler(async (req, res) => {
  const { amount } = req.body;
  const amountInPaise = Math.round(Number(amount) * 100);
  if (!amountInPaise || amountInPaise <= 0) {
    throw new ApiError(400, 'Invalid order amount');
  }

  if (isRazorpayConfigured() && razorpayInstance) {
    const rzpOrder = await razorpayInstance.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt: `rcpt_${Date.now()}`,
    });
    return res.json({
      success: true,
      mode: 'live_test',
      razorpayOrder: rzpOrder,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  }

  // Built-in Razorpay test simulation mode when keys are placeholders
  return res.json({
    success: true,
    mode: 'simulated',
    razorpayOrder: {
      id: `order_sim_${Date.now()}`,
      amount: amountInPaise,
      currency: 'INR',
    },
    keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder',
  });
});

exports.createOrder = asyncHandler(async (req, res) => {
  const {
    items,
    shippingAddress,
    paymentMethod = 'razorpay',
    couponCode,
    notes = '',
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature,
  } = req.body;

  if (!items || !Array.isArray(items) || items.length === 0) {
    throw new ApiError(400, 'Cannot place an order without items');
  }

  // Validate products and recalculate prices server-side
  const verifiedItems = [];
  let subtotal = 0;

  for (const reqItem of items) {
    const product = await Product.findById(reqItem.product || reqItem._id);
    if (!product) throw new ApiError(404, `Product not found: ${reqItem.name || reqItem.product}`);
    if (product.stock < reqItem.quantity) {
      throw new ApiError(400, `Insufficient stock for ${product.name}`);
    }

    verifiedItems.push({
      product: product._id,
      name: product.name,
      image: product.images[0],
      price: product.price,
      size: reqItem.size || 'M',
      color: reqItem.color || 'Ivory Beige',
      quantity: Number(reqItem.quantity),
    });

    subtotal += product.price * Number(reqItem.quantity);
  }

  let discount = 0;
  let appliedCoupon = null;

  if (couponCode) {
    const coupon = await Coupon.findOne({ code: couponCode.toUpperCase(), isActive: true });
    if (coupon && coupon.expiresAt > new Date() && subtotal >= coupon.minOrderAmount) {
      if (coupon.discountType === 'percentage') {
        discount = Math.round((subtotal * coupon.discountValue) / 100);
        if (coupon.maxDiscount && discount > coupon.maxDiscount) discount = coupon.maxDiscount;
      } else {
        discount = coupon.discountValue;
      }
      discount = Math.min(discount, subtotal);
      appliedCoupon = coupon.code;
      coupon.usedCount += 1;
      await coupon.save();
    }
  }

  const shippingFee = subtotal >= 25000 ? 0 : 750;
  const total = Math.max(0, subtotal - discount + shippingFee);

  let paymentStatus = 'pending';
  let orderStatus = 'pending';

  if (paymentMethod === 'razorpay') {
    if (razorpayPaymentId && razorpayOrderId) {
      if (isRazorpayConfigured()) {
        const isValid = verifySignature(razorpayOrderId, razorpayPaymentId, razorpaySignature);
        if (!isValid) throw new ApiError(400, 'Razorpay payment signature verification failed');
      }
      paymentStatus = 'paid';
      orderStatus = 'confirmed';
    }
  }

  const order = await Order.create({
    orderNumber: generateOrderNumber(),
    user: req.user._id,
    items: verifiedItems,
    shippingAddress,
    paymentMethod,
    paymentStatus,
    razorpayOrderId: razorpayOrderId || null,
    razorpayPaymentId: razorpayPaymentId || null,
    razorpaySignature: razorpaySignature || null,
    subtotal,
    discount,
    shippingFee,
    total,
    couponCode: appliedCoupon,
    orderStatus,
    notes,
  });

  // Deduct stock
  for (const item of verifiedItems) {
    await Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity } });
  }

  // Clear user's cart
  await Cart.findOneAndUpdate(
    { user: req.user._id },
    { items: [], couponCode: null, discountAmount: 0 }
  );

  res.status(201).json({ success: true, order });
});

exports.verifyRazorpayPayment = asyncHandler(async (req, res) => {
  const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;
  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, 'Order not found');

  if (isRazorpayConfigured()) {
    const valid = verifySignature(razorpayOrderId, razorpayPaymentId, razorpaySignature);
    if (!valid) throw new ApiError(400, 'Invalid Razorpay signature');
  }

  order.paymentStatus = 'paid';
  order.orderStatus = 'confirmed';
  order.razorpayOrderId = razorpayOrderId;
  order.razorpayPaymentId = razorpayPaymentId;
  order.razorpaySignature = razorpaySignature || 'simulated_verified';
  await order.save();

  res.json({ success: true, order });
});

exports.getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, orders });
});

exports.getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email phone');
  if (!order) throw new ApiError(404, 'Order not found');

  if (String(order.user._id) !== String(req.user._id) && req.user.role !== 'admin') {
    throw new ApiError(403, 'Not authorized to view this order');
  }

  res.json({ success: true, order });
});

exports.getAllOrders = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const query = {};
  if (status && status !== 'all') query.orderStatus = status;

  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.min(100, Number(limit));

  const [orders, total] = await Promise.all([
    Order.find(query)
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Order.countDocuments(query),
  ]);

  res.json({
    success: true,
    orders,
    pagination: { total, page: pageNum, pages: Math.ceil(total / limitNum) },
  });
});

exports.updateOrderStatus = asyncHandler(async (req, res) => {
  const { orderStatus, paymentStatus } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');

  if (orderStatus) order.orderStatus = orderStatus;
  if (paymentStatus) order.paymentStatus = paymentStatus;
  await order.save();

  const populated = await order.populate('user', 'name email phone');
  res.json({ success: true, order: populated });
});
