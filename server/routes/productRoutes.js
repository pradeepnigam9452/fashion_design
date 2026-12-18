const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProductBySlugOrId,
  createProduct,
  updateProduct,
  deleteProduct,
  updateStock,
} = require('../controllers/productController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { validateRequired } = require('../middleware/validateMiddleware');

router.get('/', getProducts);
router.get('/:idOrSlug', getProductBySlugOrId);
router.post('/', protect, adminOnly, validateRequired(['name', 'description', 'price', 'category']), createProduct);
router.put('/:id', protect, adminOnly, updateProduct);
router.patch('/:id/stock', protect, adminOnly, updateStock);
router.delete('/:id', protect, adminOnly, deleteProduct);

module.exports = router;
