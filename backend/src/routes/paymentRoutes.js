const express = require('express');
const router = express.Router();
const { createPaymentIntent, confirmPayment, handleWebhook } = require('../controllers/paymentController');
const { authenticate } = require('../middleware/auth');
const { paymentLimiter } = require('../middleware/rateLimiter');

// Stripe webhook needs raw body - must be registered before express.json()
router.post(
  '/webhook',
  express.raw({ type: 'application/json' }),
  handleWebhook
);

router.post('/create-intent', authenticate, paymentLimiter, createPaymentIntent);
router.post('/confirm', authenticate, paymentLimiter, confirmPayment);

module.exports = router;
