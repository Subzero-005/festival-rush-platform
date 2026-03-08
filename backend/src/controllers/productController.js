const Product = require('../models/Product');
const cacheService = require('../services/cacheService');
const logger = require('../utils/logger');

const CACHE_TTL = parseInt(process.env.REDIS_TTL) || 3600;

// GET /api/products
const getProducts = async (req, res) => {
  try {
    const { page = 1, limit = 12, category, search, minPrice, maxPrice, sort } = req.query;

    const cacheKey = `products:${JSON.stringify(req.query)}`;
    const cached = await cacheService.get(cacheKey);
    if (cached) {
      return res.json(cached);
    }

    const query = { isActive: true };
    if (category) query.category = category;
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseFloat(minPrice);
      if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }
    if (search) {
      query.$text = { $search: search };
    }

    const sortOptions = {
      'price-asc': { price: 1 },
      'price-desc': { price: -1 },
      'newest': { createdAt: -1 },
      'rating': { 'ratings.average': -1 },
    };
    const sortQuery = sortOptions[sort] || { createdAt: -1 };

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [products, total] = await Promise.all([
      Product.find(query).sort(sortQuery).skip(skip).limit(parseInt(limit)),
      Product.countDocuments(query),
    ]);

    const result = {
      products,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        limit: parseInt(limit),
      },
    };

    await cacheService.set(cacheKey, result, CACHE_TTL);
    return res.json(result);
  } catch (error) {
    logger.error('Get products error:', error);
    return res.status(500).json({ message: 'Error fetching products.' });
  }
};

// GET /api/products/featured
const getFeaturedProducts = async (req, res) => {
  try {
    const cacheKey = 'products:featured';
    const cached = await cacheService.get(cacheKey);
    if (cached) return res.json(cached);

    const products = await Product.find({ isActive: true, isFeatured: true }).limit(8);
    await cacheService.set(cacheKey, products, CACHE_TTL);
    return res.json(products);
  } catch (error) {
    logger.error('Get featured products error:', error);
    return res.status(500).json({ message: 'Error fetching featured products.' });
  }
};

// GET /api/products/:id
const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const cacheKey = `product:${id}`;
    const cached = await cacheService.get(cacheKey);
    if (cached) return res.json(cached);

    const product = await Product.findById(id);
    if (!product || !product.isActive) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    await cacheService.set(cacheKey, product, CACHE_TTL);
    return res.json(product);
  } catch (error) {
    logger.error('Get product by ID error:', error);
    return res.status(500).json({ message: 'Error fetching product.' });
  }
};

// POST /api/products (admin only)
const createProduct = async (req, res) => {
  try {
    const product = await Product.create(req.body);
    await cacheService.invalidatePattern('products:*');
    return res.status(201).json({ message: 'Product created.', product });
  } catch (error) {
    logger.error('Create product error:', error);
    return res.status(500).json({ message: 'Error creating product.' });
  }
};

// PUT /api/products/:id (admin only)
const updateProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    await cacheService.invalidatePattern('products:*');
    await cacheService.del(`product:${req.params.id}`);
    return res.json({ message: 'Product updated.', product });
  } catch (error) {
    logger.error('Update product error:', error);
    return res.status(500).json({ message: 'Error updating product.' });
  }
};

// DELETE /api/products/:id (admin only)
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    await cacheService.invalidatePattern('products:*');
    await cacheService.del(`product:${req.params.id}`);
    return res.json({ message: 'Product deleted.' });
  } catch (error) {
    logger.error('Delete product error:', error);
    return res.status(500).json({ message: 'Error deleting product.' });
  }
};

module.exports = {
  getProducts,
  getFeaturedProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
