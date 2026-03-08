const { getChannel, QUEUES } = require('../config/rabbitmq');
const logger = require('../utils/logger');

const publishOrder = async (orderData) => {
  try {
    const channel = getChannel();
    if (!channel) {
      logger.warn('RabbitMQ channel not available. Order queuing skipped.');
      return false;
    }
    channel.sendToQueue(
      QUEUES.ORDER_PROCESSING,
      Buffer.from(JSON.stringify(orderData)),
      { persistent: true }
    );
    logger.info(`Order ${orderData.orderId} published to queue.`);
    return true;
  } catch (error) {
    logger.warn('Publish order error (queue disabled):', error.message);
    return false;
  }
};

const publishEmail = async (emailData) => {
  try {
    const channel = getChannel();
    if (!channel) {
      logger.warn('RabbitMQ channel not available. Email queuing skipped.');
      return false;
    }
    channel.sendToQueue(
      QUEUES.EMAIL_NOTIFICATIONS,
      Buffer.from(JSON.stringify(emailData)),
      { persistent: true }
    );
    logger.info(`Email notification queued for: ${emailData.to}`);
    return true;
  } catch (error) {
    logger.warn('Publish email error (queue disabled):', error.message);
    return false;
  }
};

const consumeOrders = async (handler) => {
  try {
    const channel = getChannel();
    if (!channel) return;
    channel.consume(QUEUES.ORDER_PROCESSING, async (msg) => {
      if (msg) {
        try {
          const data = JSON.parse(msg.content.toString());
          await handler(data);
          channel.ack(msg);
        } catch (err) {
          logger.error('Error processing order from queue:', err);
          channel.nack(msg, false, false); // Dead-letter
        }
      }
    });
    logger.info('Order queue consumer started.');
  } catch (error) {
    logger.warn('Start order consumer error:', error.message);
  }
};

const consumeEmails = async (handler) => {
  try {
    const channel = getChannel();
    if (!channel) return;
    channel.consume(QUEUES.EMAIL_NOTIFICATIONS, async (msg) => {
      if (msg) {
        try {
          const data = JSON.parse(msg.content.toString());
          await handler(data);
          channel.ack(msg);
        } catch (err) {
          logger.error('Error processing email from queue:', err);
          channel.nack(msg, false, false);
        }
      }
    });
    logger.info('Email queue consumer started.');
  } catch (error) {
    logger.warn('Start email consumer error:', error.message);
  }
};

module.exports = { publishOrder, publishEmail, consumeOrders, consumeEmails };
