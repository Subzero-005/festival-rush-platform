const express = require('express');
const router = express.Router();
const {
  createOrder,
  getOrders,
  getOrderById,
  trackOrder,
  updateOrderStatus,
} = require('../controllers/orderController');
const { authenticate, authorizeAdmin } = require('../middleware/auth');

router.use(authenticate);

router.post('/', createOrder);
router.get('/', getOrders);
router.get('/:id', getOrderById);
router.get('/:id/track', trackOrder);
router.patch('/:id/status', authorizeAdmin, updateOrderStatus);

module.exports = router;
