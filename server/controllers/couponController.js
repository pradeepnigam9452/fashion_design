const Coupon = require('../models/Coupon');
const ApiError = require('../utils/apiError');
const { asyncHandler } = require('../middleware/validateMiddleware');

exports.validateCoupon = asyncHandler(async (req, res) => {
  const { code, orderAmount = 0 } = req.body;
  const coupon = await Coupon.findOne({ code: (code || '').toUpperCase().trim(), isActive: true });

  if (!coupon) throw new ApiError(404, 'Coupon code not found or inactive');
  if (coupon.expiresAt <= new Date()) throw new ApiError(400, 'Coupon has expired');
  if (coupon.usedCount >= coupon.usageLimit) throw new ApiError(400, 'Coupon usage limit reached');
  if (Number(orderAmount) < coupon.minOrderAmount) {
    throw new ApiError(
      400,
      `Minimum order of ₹${coupon.minOrderAmount.toLocaleString('en-IN')} required`
    );
  }

  let discount = 0;
  if (coupon.discountType === 'percentage') {
    discount = Math.round((Number(orderAmount) * coupon.discountValue) / 100);
    if (coupon.maxDiscount && discount > coupon.maxDiscount) discount = coupon.maxDiscount;
  } else {
    discount = coupon.discountValue;
  }

  res.json({
    success: true,
    coupon: {
      code: coupon.code,
      description: coupon.description,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      calculatedDiscount: Math.min(discount, Number(orderAmount)),
    },
  });
});

exports.getAllCoupons = asyncHandler(async (req, res) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 });
  res.json({ success: true, coupons });
});

exports.createCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.create(req.body);
  res.status(201).json({ success: true, coupon });
});

exports.updateCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!coupon) throw new ApiError(404, 'Coupon not found');
  res.json({ success: true, coupon });
});

exports.deleteCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) throw new ApiError(404, 'Coupon not found');
  await coupon.deleteOne();
  res.json({ success: true, message: 'Coupon deleted' });
});
