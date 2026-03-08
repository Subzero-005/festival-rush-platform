const Order = require('../models/Order');
const OrderItem = require('../models/OrderItem');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const queueService = require('../services/queueService');
const logger = require('../utils/logger');
const { v4: uuidv4 } = require('uuid');

// POST /api/orders
const createOrder = async (req, res) => {
  try {
    const { shippingAddress, paymentMethod, notes } = req.body;
    const userId = req.user.id;

    // Get cart items
    const cartItems = await Cart.findAll({ where: { userId } });
    if (cartItems.length === 0) {
      return res.status(400).json({ message: 'Cart is empty.' });
    }

    // Validate stock for each item
    for (const item of cartItems) {
      const product = await Product.findById(item.productId);
      if (!product || !product.isActive) {
        return res.status(400).json({ message: `Product ${item.productName} is no longer available.` });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({ message: `Insufficient stock for ${item.productName}.` });
      }
    }

    // Calculate total
    const totalAmount = cartItems.reduce(
      (sum, item) => sum + parseFloat(item.productPrice) * item.quantity,
      0
    );

    // Create order
    const order = await Order.create({
      userId,
      totalAmount: totalAmount.toFixed(2),
      status: 'placed',
      shippingAddress,
      paymentMethod,
      notes,
    });

    // Create order items and update stock
    const orderItemsData = cartItems.map((item) => ({
      orderId: order.id,
      productId: item.productId,
      productName: item.productName,
      quantity: item.quantity,
      price: item.productPrice,
    }));

    await OrderItem.bulkCreate(orderItemsData);

    // Update product stock
    for (const item of cartItems) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: -item.quantity },
      });
    }

    // Clear cart
    await Cart.destroy({ where: { userId } });

    // Publish order to queue for async processing
    await queueService.publishOrder({
      orderId: order.id,
      userId,
      totalAmount: order.totalAmount,
      items: orderItemsData,
    });

    return res.status(201).json({
      message: 'Order placed successfully.',
      orderId: order.id,
      totalAmount: order.totalAmount,
    });
  } catch (error) {
    logger.error('Create order error:', error);
    return res.status(500).json({ message: 'Error creating order.' });
  }
};

// GET /api/orders
const getOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const { count, rows: orders } = await Order.findAndCountAll({
      where: { userId: req.user.id },
      include: [{ model: OrderItem }],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset,
    });

    return res.json({
      orders,
      pagination: {
        total: count,
        page: parseInt(page),
        pages: Math.ceil(count / parseInt(limit)),
      },
    });
  } catch (error) {
    logger.error('Get orders error:', error);
    return res.status(500).json({ message: 'Error fetching orders.' });
  }
};

// GET /api/orders/:id
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({
      where: { id: req.params.id, userId: req.user.id },
      include: [{ model: OrderItem }],
    });
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }
    return res.json(order);
  } catch (error) {
    logger.error('Get order by ID error:', error);
    return res.status(500).json({ message: 'Error fetching order.' });
  }
};

// GET /api/orders/:id/track
const trackOrder = async (req, res) => {
  try {
    const order = await Order.findOne({
      where: { id: req.params.id, userId: req.user.id },
      attributes: ['id', 'status', 'createdAt', 'updatedAt'],
    });
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    const statusFlow = ['placed', 'packed', 'shipped', 'delivered'];
    const currentIndex = statusFlow.indexOf(order.status);

    return res.json({
      orderId: order.id,
      status: order.status,
      progress: {
        current: order.status,
        steps: statusFlow.map((step, idx) => ({
          step,
          completed: idx <= currentIndex,
        })),
      },
      updatedAt: order.updatedAt,
    });
  } catch (error) {
    logger.error('Track order error:', error);
    return res.status(500).json({ message: 'Error tracking order.' });
  }
};

// PATCH /api/orders/:id/status (admin only)
const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByPk(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }
    await order.update({ status });
    return res.json({ message: 'Order status updated.', order });
  } catch (error) {
    logger.error('Update order status error:', error);
    return res.status(500).json({ message: 'Error updating order status.' });
  }
};

module.exports = { createOrder, getOrders, getOrderById, trackOrder, updateOrderStatus };
