const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Order = require('../models/Order');
const logger = require('../utils/logger');

// POST /api/payments/create-intent
const createPaymentIntent = async (req, res) => {
  try {
    const { orderId } = req.body;

    const order = await Order.findOne({ where: { id: orderId, userId: req.user.id } });
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(parseFloat(order.totalAmount) * 100), // Convert to cents
      currency: 'usd',
      metadata: {
        orderId: order.id,
        userId: req.user.id,
      },
    });

    return res.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
    });
  } catch (error) {
    logger.error('Create payment intent error:', error);
    return res.status(500).json({ message: 'Error creating payment intent.' });
  }
};

// POST /api/payments/confirm
const confirmPayment = async (req, res) => {
  try {
    const { orderId, paymentIntentId } = req.body;

    const order = await Order.findOne({ where: { id: orderId, userId: req.user.id } });
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    // Verify payment intent with Stripe
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
    if (paymentIntent.status !== 'succeeded') {
      return res.status(400).json({ message: 'Payment not completed.' });
    }

    await order.update({
      paymentId: paymentIntentId,
      paymentStatus: 'paid',
    });

    return res.json({ message: 'Payment confirmed.', orderId: order.id });
  } catch (error) {
    logger.error('Confirm payment error:', error);
    return res.status(500).json({ message: 'Error confirming payment.' });
  }
};

// POST /api/payments/webhook (Stripe webhook)
const handleWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (error) {
    logger.error('Webhook signature verification failed:', error.message);
    return res.status(400).json({ message: `Webhook error: ${error.message}` });
  }

  try {
    switch (event.type) {
      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object;
        const { orderId } = paymentIntent.metadata;
        if (orderId) {
          await Order.update(
            { paymentStatus: 'paid', paymentId: paymentIntent.id },
            { where: { id: orderId } }
          );
          logger.info(`Payment succeeded for order: ${orderId}`);
        }
        break;
      }
      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object;
        const { orderId } = paymentIntent.metadata;
        if (orderId) {
          await Order.update(
            { paymentStatus: 'failed' },
            { where: { id: orderId } }
          );
          logger.warn(`Payment failed for order: ${orderId}`);
        }
        break;
      }
      default:
        logger.debug(`Unhandled Stripe event: ${event.type}`);
    }

    return res.json({ received: true });
  } catch (error) {
    logger.error('Webhook processing error:', error);
    return res.status(500).json({ message: 'Webhook processing failed.' });
  }
};

module.exports = { createPaymentIntent, confirmPayment, handleWebhook };
