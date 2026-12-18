const Product = require('../models/Product');
const Category = require('../models/Category');
const ApiError = require('../utils/apiError');
const { asyncHandler } = require('../middleware/validateMiddleware');

const slugify = (text) =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');

exports.getProducts = asyncHandler(async (req, res) => {
  const {
    search,
    category,
    minPrice,
    maxPrice,
    sort = 'newest',
    featured,
    newArrival,
    bestSeller,
    status,
    page = 1,
    limit = 12,
  } = req.query;

  const query = {};
  if (status === 'all') {
    // Admin query
  } else {
    query.status = status || 'active';
  }

  if (category && category !== 'all') {
    // Support either ObjectId or category slug
    if (category.match(/^[0-9a-fA-F]{24}$/)) {
      query.category = category;
    } else {
      const catDoc = await Category.findOne({ slug: category.toLowerCase() });
      if (catDoc) {
        query.category = catDoc._id;
      } else {
        return res.json({
          success: true,
          products: [],
          pagination: { total: 0, page: 1, pages: 0, limit: Number(limit) },
        });
      }
    }
  }

  if (minPrice || maxPrice) {
    query.price = {};
    if (minPrice) query.price.$gte = Number(minPrice);
    if (maxPrice) query.price.$lte = Number(maxPrice);
  }

  if (featured === 'true') query.isFeatured = true;
  if (newArrival === 'true') query.isNewArrival = true;
  if (bestSeller === 'true') query.isBestSeller = true;

  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    query.$or = [{ name: regex }, { shortDescription: regex }, { description: regex }, { tags: regex }];
  }

  let sortObj = { createdAt: -1 };
  if (sort === 'price_asc') sortObj = { price: 1 };
  else if (sort === 'price_desc') sortObj = { price: -1 };
  else if (sort === 'bestseller') sortObj = { isBestSeller: -1, createdAt: -1 };
  else if (sort === 'newest') sortObj = { createdAt: -1 };

  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.min(50, Math.max(1, Number(limit)));
  const skip = (pageNum - 1) * limitNum;

  const [products, total] = await Promise.all([
    Product.find(query)
      .populate('category', 'name slug')
      .sort(sortObj)
      .skip(skip)
      .limit(limitNum),
    Product.countDocuments(query),
  ]);

  res.json({
    success: true,
    products,
    pagination: {
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      limit: limitNum,
    },
  });
});

exports.getProductBySlugOrId = asyncHandler(async (req, res) => {
  const { idOrSlug } = req.params;
  const query = idOrSlug.match(/^[0-9a-fA-F]{24}$/) ? { _id: idOrSlug } : { slug: idOrSlug };

  const product = await Product.findOne(query).populate('category', 'name slug');
  if (!product) throw new ApiError(404, 'Product not found');

  const related = await Product.find({
    category: product.category._id,
    _id: { $ne: product._id },
    status: 'active',
  })
    .populate('category', 'name slug')
    .limit(4);

  res.json({ success: true, product, related });
});

exports.createProduct = asyncHandler(async (req, res) => {
  const data = { ...req.body };
  data.slug = data.slug ? slugify(data.slug) : `${slugify(data.name)}-${Date.now().toString().slice(-4)}`;
  if (!data.sku) {
    data.sku = `MSN-${Math.floor(10000 + Math.random() * 90000)}`;
  }

  const product = await Product.create(data);
  const populated = await product.populate('category', 'name slug');
  res.status(201).json({ success: true, product: populated });
});

exports.updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');

  Object.assign(product, req.body);
  await product.save();
  const populated = await product.populate('category', 'name slug');

  res.json({ success: true, product: populated });
});

exports.deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');

  await product.deleteOne();
  res.json({ success: true, message: 'Product deleted' });
});

exports.updateStock = asyncHandler(async (req, res) => {
  const { stock } = req.body;
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');

  product.stock = Math.max(0, Number(stock));
  await product.save();
  res.json({ success: true, product });
});
