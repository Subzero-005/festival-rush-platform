require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const { connectMySQL } = require('./config/database');
const { connectMongoDB } = require('./config/mongodb');
const { connectRedis } = require('./config/redis');
const { connectRabbitMQ } = require('./config/rabbitmq');
const { consumeOrders, consumeEmails } = require('./services/queueService');
const { sendOrderConfirmation } = require('./services/emailService');
const errorHandler = require('./middleware/errorHandler');
const { apiLimiter } = require('./middleware/rateLimiter');
const logger = require('./utils/logger');

// Import routes
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// ---- Security Middleware ----
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// ---- Request Parsing ----
// Webhook route needs raw body - registered before json parser
app.use('/api/payments/webhook', express.raw({ type: 'application/json' }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ---- Logging ----
app.use(morgan('combined', {
  stream: { write: (message) => logger.info(message.trim()) },
}));

// ---- Rate Limiting ----
app.use('/api/', apiLimiter);

// ---- Health Check ----
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), uptime: process.uptime() });
});

// ---- API Routes ----
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/admin', adminRoutes);

// ---- 404 Handler ----
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found.' });
});

// ---- Global Error Handler ----
app.use(errorHandler);

// ---- Start Server ----
const startServer = async () => {
  // Connect to databases (graceful degradation in dev)
  await connectMySQL();
  await connectMongoDB();

  // Connect to Redis (optional)
  const redisClient = connectRedis();
  try {
    await redisClient.connect();
  } catch {
    logger.warn('Redis not available, continuing without cache.');
  }

  // Connect to RabbitMQ and start consumers (optional)
  await connectRabbitMQ();
  consumeOrders(async (orderData) => {
    logger.info(`Processing order from queue: ${orderData.orderId}`);
    // Send confirmation email via queue
    await sendOrderConfirmation({
      to: orderData.userEmail || 'test@example.com',
      name: orderData.userName || 'Customer',
      orderId: orderData.orderId,
      totalAmount: orderData.totalAmount,
      items: orderData.items || [],
    });
  });

  app.listen(PORT, () => {
    logger.info(`🚀 Festival Rush API running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  });
};

startServer().catch((error) => {
  logger.error('Failed to start server:', error);
  process.exit(1);
});

module.exports = app; // Export for testing
