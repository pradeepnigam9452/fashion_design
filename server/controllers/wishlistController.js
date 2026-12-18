const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');
const ApiError = require('../utils/apiError');
const { asyncHandler } = require('../middleware/validateMiddleware');

exports.getWishlist = asyncHandler(async (req, res) => {
  let wishlist = await Wishlist.findOne({ user: req.user._id }).populate({
    path: 'products',
    populate: { path: 'category', select: 'name slug' },
  });

  if (!wishlist) {
    wishlist = await Wishlist.create({ user: req.user._id, products: [] });
  }

  res.json({ success: true, products: wishlist.products });
});

exports.toggleWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  const product = await Product.findById(productId);
  if (!product) throw new ApiError(404, 'Product not found');

  let wishlist = await Wishlist.findOne({ user: req.user._id });
  if (!wishlist) {
    wishlist = new Wishlist({ user: req.user._id, products: [] });
  }

  const exists = wishlist.products.some((id) => String(id) === String(productId));
  let added = false;

  if (exists) {
    wishlist.products = wishlist.products.filter((id) => String(id) !== String(productId));
  } else {
    wishlist.products.push(productId);
    added = true;
  }

  await wishlist.save();
  await wishlist.populate({
    path: 'products',
    populate: { path: 'category', select: 'name slug' },
  });

  res.json({
    success: true,
    added,
    products: wishlist.products,
    message: added ? 'Saved to your wishlist' : 'Removed from wishlist',
  });
});

exports.removeFromWishlist = asyncHandler(async (req, res) => {
  const wishlist = await Wishlist.findOne({ user: req.user._id });
  if (!wishlist) throw new ApiError(404, 'Wishlist not found');

  wishlist.products = wishlist.products.filter((id) => String(id) !== req.params.productId);
  await wishlist.save();
  await wishlist.populate({
    path: 'products',
    populate: { path: 'category', select: 'name slug' },
  });

  res.json({ success: true, products: wishlist.products });
});
