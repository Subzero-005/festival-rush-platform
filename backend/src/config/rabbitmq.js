const amqplib = require('amqplib');
const logger = require('../utils/logger');

let connection = null;
let channel = null;

const QUEUES = {
  ORDER_PROCESSING: process.env.RABBITMQ_QUEUE_ORDERS || 'order_processing',
  EMAIL_NOTIFICATIONS: process.env.RABBITMQ_QUEUE_EMAILS || 'email_notifications',
};

const connectRabbitMQ = async () => {
  try {
    const url = process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672';
    connection = await amqplib.connect(url);
    channel = await connection.createChannel();

    // Assert queues
    await channel.assertQueue(QUEUES.ORDER_PROCESSING, { durable: true });
    await channel.assertQueue(QUEUES.EMAIL_NOTIFICATIONS, { durable: true });

    logger.info('RabbitMQ connection established successfully.');

    connection.on('close', () => {
      logger.warn('RabbitMQ connection closed.');
      connection = null;
      channel = null;
    });

    connection.on('error', (error) => {
      logger.error('RabbitMQ connection error:', error.message);
    });

    return channel;
  } catch (error) {
    logger.warn('Unable to connect to RabbitMQ (queue disabled):', error.message);
    // Graceful degradation – queue is optional in development
    return null;
  }
};

const getChannel = () => channel;

module.exports = { connectRabbitMQ, getChannel, QUEUES };
