const Cart = require('../models/Cart');
const Product = require('../models/Product');
const logger = require('../utils/logger');

// GET /api/cart
const getCart = async (req, res) => {
  try {
    const items = await Cart.findAll({ where: { userId: req.user.id } });
    const total = items.reduce((sum, item) => sum + parseFloat(item.productPrice) * item.quantity, 0);
    return res.json({ items, total: total.toFixed(2), count: items.length });
  } catch (error) {
    logger.error('Get cart error:', error);
    return res.status(500).json({ message: 'Error fetching cart.' });
  }
};

// POST /api/cart
const addToCart = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;

    // Verify product exists and has stock
    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    if (product.stock < quantity) {
      return res.status(400).json({ message: 'Insufficient stock available.' });
    }

    // Check if item already in cart
    const existing = await Cart.findOne({ where: { userId: req.user.id, productId } });
    if (existing) {
      const newQty = existing.quantity + parseInt(quantity);
      if (product.stock < newQty) {
        return res.status(400).json({ message: 'Insufficient stock available.' });
      }
      await existing.update({ quantity: newQty });
      return res.json({ message: 'Cart updated.', item: existing });
    }

    const item = await Cart.create({
      userId: req.user.id,
      productId,
      productName: product.name,
      productPrice: product.discountPrice || product.price,
      quantity: parseInt(quantity),
    });

    return res.status(201).json({ message: 'Item added to cart.', item });
  } catch (error) {
    logger.error('Add to cart error:', error);
    return res.status(500).json({ message: 'Error adding item to cart.' });
  }
};

// PUT /api/cart/:itemId
const updateCartItem = async (req, res) => {
  try {
    const { quantity } = req.body;
    const item = await Cart.findOne({ where: { id: req.params.itemId, userId: req.user.id } });
    if (!item) {
      return res.status(404).json({ message: 'Cart item not found.' });
    }

    if (parseInt(quantity) <= 0) {
      await item.destroy();
      return res.json({ message: 'Item removed from cart.' });
    }

    await item.update({ quantity: parseInt(quantity) });
    return res.json({ message: 'Cart updated.', item });
  } catch (error) {
    logger.error('Update cart item error:', error);
    return res.status(500).json({ message: 'Error updating cart.' });
  }
};

// DELETE /api/cart/:itemId
const removeFromCart = async (req, res) => {
  try {
    const item = await Cart.findOne({ where: { id: req.params.itemId, userId: req.user.id } });
    if (!item) {
      return res.status(404).json({ message: 'Cart item not found.' });
    }
    await item.destroy();
    return res.json({ message: 'Item removed from cart.' });
  } catch (error) {
    logger.error('Remove from cart error:', error);
    return res.status(500).json({ message: 'Error removing item from cart.' });
  }
};

// DELETE /api/cart
const clearCart = async (req, res) => {
  try {
    await Cart.destroy({ where: { userId: req.user.id } });
    return res.json({ message: 'Cart cleared.' });
  } catch (error) {
    logger.error('Clear cart error:', error);
    return res.status(500).json({ message: 'Error clearing cart.' });
  }
};

module.exports = { getCart, addToCart, updateCartItem, removeFromCart, clearCart };
