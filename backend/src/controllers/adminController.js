const User = require('../models/User');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { sequelize } = require('../config/database');
const logger = require('../utils/logger');

// GET /api/admin/dashboard
const getDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalOrders,
      totalProducts,
      revenueResult,
      recentOrders,
      ordersByStatus,
    ] = await Promise.all([
      User.count({ where: { role: 'user' } }),
      Order.count(),
      Product.countDocuments({ isActive: true }),
      Order.findOne({
        attributes: [[sequelize.fn('SUM', sequelize.col('totalAmount')), 'totalRevenue']],
        where: { paymentStatus: 'paid' },
        raw: true,
      }),
      Order.findAll({ order: [['createdAt', 'DESC']], limit: 5 }),
      Order.findAll({
        attributes: ['status', [sequelize.fn('COUNT', sequelize.col('status')), 'count']],
        group: ['status'],
        raw: true,
      }),
    ]);

    return res.json({
      stats: {
        totalUsers,
        totalOrders,
        totalProducts,
        totalRevenue: parseFloat(revenueResult?.totalRevenue || 0).toFixed(2),
      },
      recentOrders,
      ordersByStatus,
    });
  } catch (error) {
    logger.error('Dashboard stats error:', error);
    return res.status(500).json({ message: 'Error fetching dashboard stats.' });
  }
};

// GET /api/admin/users
const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const { count, rows: users } = await User.findAndCountAll({
      attributes: { exclude: ['password'] },
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset,
    });
    return res.json({
      users,
      pagination: { total: count, page: parseInt(page), pages: Math.ceil(count / parseInt(limit)) },
    });
  } catch (error) {
    logger.error('Get all users error:', error);
    return res.status(500).json({ message: 'Error fetching users.' });
  }
};

// GET /api/admin/orders
const getAllOrders = async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const where = status ? { status } : {};

    const { count, rows: orders } = await Order.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset,
    });
    return res.json({
      orders,
      pagination: { total: count, page: parseInt(page), pages: Math.ceil(count / parseInt(limit)) },
    });
  } catch (error) {
    logger.error('Get all orders error:', error);
    return res.status(500).json({ message: 'Error fetching orders.' });
  }
};

// PATCH /api/admin/products/:id/stock
const updateStock = async (req, res) => {
  try {
    const { stock } = req.body;
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { stock: parseInt(stock) },
      { new: true }
    );
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    return res.json({ message: 'Stock updated.', product });
  } catch (error) {
    logger.error('Update stock error:', error);
    return res.status(500).json({ message: 'Error updating stock.' });
  }
};

// GET /api/admin/analytics
const getSalesAnalytics = async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const since = new Date();
    since.setDate(since.getDate() - parseInt(days));

    const dailySales = await Order.findAll({
      attributes: [
        [sequelize.fn('DATE', sequelize.col('createdAt')), 'date'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'orders'],
        [sequelize.fn('SUM', sequelize.col('totalAmount')), 'revenue'],
      ],
      where: {
        createdAt: { [require('sequelize').Op.gte]: since },
        paymentStatus: 'paid',
      },
      group: [sequelize.fn('DATE', sequelize.col('createdAt'))],
      order: [[sequelize.fn('DATE', sequelize.col('createdAt')), 'ASC']],
      raw: true,
    });

    return res.json({ analytics: dailySales, period: `${days} days` });
  } catch (error) {
    logger.error('Sales analytics error:', error);
    return res.status(500).json({ message: 'Error fetching analytics.' });
  }
};

module.exports = { getDashboardStats, getAllUsers, getAllOrders, updateStock, getSalesAnalytics };
