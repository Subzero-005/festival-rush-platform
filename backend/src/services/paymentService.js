const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const logger = require('../utils/logger');

const createPaymentIntent = async (amount, currency = 'usd', metadata = {}) => {
  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Convert to cents
      currency,
      metadata,
    });
    return paymentIntent;
  } catch (error) {
    logger.error('Stripe create payment intent error:', error.message);
    throw error;
  }
};

const retrievePaymentIntent = async (paymentIntentId) => {
  try {
    return await stripe.paymentIntents.retrieve(paymentIntentId);
  } catch (error) {
    logger.error('Stripe retrieve payment intent error:', error.message);
    throw error;
  }
};

const createRefund = async (paymentIntentId, amount = null) => {
  try {
    const refundParams = { payment_intent: paymentIntentId };
    if (amount) refundParams.amount = Math.round(amount * 100);
    return await stripe.refunds.create(refundParams);
  } catch (error) {
    logger.error('Stripe refund error:', error.message);
    throw error;
  }
};

module.exports = { createPaymentIntent, retrievePaymentIntent, createRefund };
