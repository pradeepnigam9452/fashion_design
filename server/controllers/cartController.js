const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const ApiError = require('../utils/apiError');
const { asyncHandler } = require('../middleware/validateMiddleware');

const computeCartTotals = async (cart) => {
  const subtotal = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  let discountAmount = 0;

  if (cart.couponCode) {
    const coupon = await Coupon.findOne({ code: cart.couponCode, isActive: true });
    if (coupon && coupon.expiresAt > new Date() && subtotal >= coupon.minOrderAmount) {
      if (coupon.discountType === 'percentage') {
        discountAmount = Math.round((subtotal * coupon.discountValue) / 100);
        if (coupon.maxDiscount && discountAmount > coupon.maxDiscount) {
          discountAmount = coupon.maxDiscount;
        }
      } else {
        discountAmount = coupon.discountValue;
      }
      discountAmount = Math.min(discountAmount, subtotal);
    } else {
      cart.couponCode = null;
    }
  }

  cart.discountAmount = discountAmount;
  const shippingFee = subtotal === 0 || subtotal >= 25000 ? 0 : 750;
  const total = Math.max(0, subtotal - discountAmount + shippingFee);

  return {
    items: cart.items,
    couponCode: cart.couponCode,
    discountAmount,
    subtotal,
    shippingFee,
    total,
  };
};

exports.getCart = asyncHandler(async (req, res) => {
  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = await Cart.create({ user: req.user._id, items: [] });
  }
  const summary = await computeCartTotals(cart);
  await cart.save();
  res.json({ success: true, cart: summary });
});

exports.addToCart = asyncHandler(async (req, res) => {
  const { productId, size = 'M', color = 'Ivory Beige', quantity = 1 } = req.body;
  const product = await Product.findById(productId);
  if (!product) throw new ApiError(404, 'Product not found');
  if (product.stock < 1) throw new ApiError(400, 'This piece is currently out of stock');

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = new Cart({ user: req.user._id, items: [] });
  }

  const existingIndex = cart.items.findIndex(
    (item) =>
      String(item.product) === String(product._id) &&
      item.size === size &&
      item.color === color
  );

  if (existingIndex > -1) {
    cart.items[existingIndex].quantity = Math.min(
      product.stock,
      cart.items[existingIndex].quantity + Number(quantity)
    );
  } else {
    cart.items.push({
      product: product._id,
      name: product.name,
      slug: product.slug,
      image: product.images[0],
      price: product.price,
      size,
      color,
      quantity: Math.min(product.stock, Math.max(1, Number(quantity))),
    });
  }

  const summary = await computeCartTotals(cart);
  await cart.save();

  res.json({ success: true, cart: summary });
});

exports.updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) throw new ApiError(404, 'Cart not found');

  const item = cart.items.id(req.params.itemId);
  if (!item) throw new ApiError(404, 'Item not found in cart');

  if (Number(quantity) <= 0) {
    cart.items.pull(req.params.itemId);
  } else {
    const product = await Product.findById(item.product);
    const maxStock = product ? product.stock : 10;
    item.quantity = Math.min(maxStock, Number(quantity));
  }

  const summary = await computeCartTotals(cart);
  await cart.save();
  res.json({ success: true, cart: summary });
});

exports.removeCartItem = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) throw new ApiError(404, 'Cart not found');

  cart.items.pull(req.params.itemId);
  const summary = await computeCartTotals(cart);
  await cart.save();
  res.json({ success: true, cart: summary });
});

exports.clearCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (cart) {
    cart.items = [];
    cart.couponCode = null;
    cart.discountAmount = 0;
    await cart.save();
  }
  res.json({
    success: true,
    cart: { items: [], couponCode: null, discountAmount: 0, subtotal: 0, shippingFee: 0, total: 0 },
  });
});

exports.mergeGuestCart = asyncHandler(async (req, res) => {
  const { items = [] } = req.body;
  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = new Cart({ user: req.user._id, items: [] });
  }

  for (const guestItem of items) {
    const product = await Product.findById(guestItem.product || guestItem._id);
    if (!product || product.stock < 1) continue;

    const size = guestItem.size || 'M';
    const color = guestItem.color || 'Ivory Beige';
    const qty = Math.min(product.stock, Math.max(1, Number(guestItem.quantity || 1)));

    const idx = cart.items.findIndex(
      (i) => String(i.product) === String(product._id) && i.size === size && i.color === color
    );

    if (idx > -1) {
      cart.items[idx].quantity = Math.min(product.stock, cart.items[idx].quantity + qty);
    } else {
      cart.items.push({
        product: product._id,
        name: product.name,
        slug: product.slug,
        image: product.images[0],
        price: product.price,
        size,
        color,
        quantity: qty,
      });
    }
  }

  const summary = await computeCartTotals(cart);
  await cart.save();
  res.json({ success: true, cart: summary });
});

exports.applyCoupon = asyncHandler(async (req, res) => {
  const { code } = req.body;
  if (!code) throw new ApiError(400, 'Please enter a coupon code');

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart || cart.items.length === 0) {
    throw new ApiError(400, 'Your shopping bag is empty');
  }

  const coupon = await Coupon.findOne({ code: code.toUpperCase().trim(), isActive: true });
  if (!coupon) throw new ApiError(404, 'Invalid or inactive coupon code');
  if (coupon.expiresAt <= new Date()) throw new ApiError(400, 'This coupon has expired');
  if (coupon.usedCount >= coupon.usageLimit) throw new ApiError(400, 'Coupon usage limit reached');

  const subtotal = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  if (subtotal < coupon.minOrderAmount) {
    throw new ApiError(
      400,
      `Minimum order of ₹${coupon.minOrderAmount.toLocaleString('en-IN')} required for this coupon`
    );
  }

  cart.couponCode = coupon.code;
  const summary = await computeCartTotals(cart);
  await cart.save();

  res.json({ success: true, cart: summary, message: `Coupon ${coupon.code} applied` });
});

exports.removeCoupon = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) throw new ApiError(404, 'Cart not found');

  cart.couponCode = null;
  cart.discountAmount = 0;
  const summary = await computeCartTotals(cart);
  await cart.save();

  res.json({ success: true, cart: summary });
});
