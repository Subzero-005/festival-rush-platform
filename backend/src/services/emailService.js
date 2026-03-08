const nodemailer = require('nodemailer');
const logger = require('../utils/logger');

let transporter = null;

const getTransporter = () => {
  if (transporter) return transporter;

  transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: process.env.EMAIL_SECURE === 'true',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  return transporter;
};

const sendOrderConfirmation = async ({ to, name, orderId, totalAmount, items }) => {
  try {
    if (!process.env.EMAIL_USER) {
      logger.warn('Email not configured. Skipping order confirmation email.');
      return false;
    }

    const itemList = items
      .map((item) => `<li>${item.productName} × ${item.quantity} — $${item.price}</li>`)
      .join('');

    const mailOptions = {
      from: process.env.EMAIL_FROM || 'Festival Rush <noreply@festivalrush.com>',
      to,
      subject: `Order Confirmation - #${orderId}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #e44d26;">🛍️ Festival Rush - Order Confirmed!</h2>
          <p>Hi ${name},</p>
          <p>Your order has been placed successfully!</p>
          <h3>Order Details</h3>
          <p><strong>Order ID:</strong> ${orderId}</p>
          <ul>${itemList}</ul>
          <p><strong>Total:</strong> $${totalAmount}</p>
          <p>We'll notify you once your order is packed and shipped.</p>
          <p>Thank you for shopping with Festival Rush!</p>
        </div>
      `,
    };

    await getTransporter().sendMail(mailOptions);
    logger.info(`Order confirmation email sent to: ${to}`);
    return true;
  } catch (error) {
    logger.error('Send email error:', error.message);
    return false;
  }
};

const sendOrderStatusUpdate = async ({ to, name, orderId, status }) => {
  try {
    if (!process.env.EMAIL_USER) return false;

    const statusMessages = {
      packed: 'Your order has been packed and is ready for shipment.',
      shipped: 'Your order is on its way!',
      delivered: 'Your order has been delivered. Enjoy!',
      cancelled: 'Your order has been cancelled.',
    };

    await getTransporter().sendMail({
      from: process.env.EMAIL_FROM || 'Festival Rush <noreply@festivalrush.com>',
      to,
      subject: `Order Update - #${orderId} is ${status}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #e44d26;">🛍️ Festival Rush - Order Update</h2>
          <p>Hi ${name},</p>
          <p>${statusMessages[status] || `Your order status has been updated to: ${status}`}</p>
          <p><strong>Order ID:</strong> ${orderId}</p>
          <p>Thank you for shopping with Festival Rush!</p>
        </div>
      `,
    });

    logger.info(`Status update email sent to: ${to}`);
    return true;
  } catch (error) {
    logger.error('Send status update email error:', error.message);
    return false;
  }
};

module.exports = { sendOrderConfirmation, sendOrderStatusUpdate };
