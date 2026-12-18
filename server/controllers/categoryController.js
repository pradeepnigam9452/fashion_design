const Category = require('../models/Category');
const Product = require('../models/Product');
const ApiError = require('../utils/apiError');
const { asyncHandler } = require('../middleware/validateMiddleware');

const slugify = (text) =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');

exports.getCategories = asyncHandler(async (req, res) => {
  const includeInactive = req.query.includeInactive === 'true';
  const filter = includeInactive ? {} : { isActive: true };

  const categories = await Category.find(filter).sort({ displayOrder: 1, name: 1 });

  // Attach active product count per category for shop filters & admin
  const counts = await Product.aggregate([
    { $match: { status: 'active' } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);
  const countMap = {};
  counts.forEach((c) => {
    countMap[String(c._id)] = c.count;
  });

  const enriched = categories.map((cat) => ({
    ...cat.toObject(),
    productCount: countMap[String(cat._id)] || 0,
  }));

  res.json({ success: true, categories: enriched });
});

exports.getCategoryBySlug = asyncHandler(async (req, res) => {
  const category = await Category.findOne({ slug: req.params.slug });
  if (!category) throw new ApiError(404, 'Category not found');
  res.json({ success: true, category });
});

exports.createCategory = asyncHandler(async (req, res) => {
  const { name, description, image, displayOrder, isActive } = req.body;
  const slug = req.body.slug ? slugify(req.body.slug) : slugify(name);

  const category = await Category.create({
    name,
    slug,
    description: description || '',
    image: image || '/images/womens-collection.png',
    displayOrder: displayOrder ?? 0,
    isActive: isActive !== undefined ? isActive : true,
  });

  res.status(201).json({ success: true, category });
});

exports.updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, 'Category not found');

  const { name, slug, description, image, displayOrder, isActive } = req.body;
  if (name) {
    category.name = name;
    if (!slug) category.slug = slugify(name);
  }
  if (slug) category.slug = slugify(slug);
  if (description !== undefined) category.description = description;
  if (image !== undefined) category.image = image;
  if (displayOrder !== undefined) category.displayOrder = displayOrder;
  if (isActive !== undefined) category.isActive = isActive;

  await category.save();
  res.json({ success: true, category });
});

exports.deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, 'Category not found');

  const productCount = await Product.countDocuments({ category: category._id });
  if (productCount > 0) {
    throw new ApiError(
      400,
      `Cannot delete category with ${productCount} linked products. Reassign products first.`
    );
  }

  await category.deleteOne();
  res.json({ success: true, message: 'Category removed' });
});
