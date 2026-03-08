const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getAllUsers,
  getAllOrders,
  updateStock,
  getSalesAnalytics,
} = require('../controllers/adminController');
const { authenticate, authorizeAdmin } = require('../middleware/auth');

router.use(authenticate, authorizeAdmin); // All admin routes require admin role

router.get('/dashboard', getDashboardStats);
router.get('/users', getAllUsers);
router.get('/orders', getAllOrders);
router.patch('/products/:id/stock', updateStock);
router.get('/analytics', getSalesAnalytics);

module.exports = router;
