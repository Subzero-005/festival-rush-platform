const Redis = require('ioredis');
const logger = require('../utils/logger');

let redisClient = null;

const connectRedis = () => {
  const config = {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT) || 6379,
    password: process.env.REDIS_PASSWORD || undefined,
    retryStrategy: (times) => {
      if (times > 3) {
        logger.warn('Redis connection failed after 3 retries. Proceeding without cache.');
        return null; // Stop retrying
      }
      return Math.min(times * 200, 2000);
    },
    lazyConnect: true,
  };

  redisClient = new Redis(config);

  redisClient.on('connect', () => {
    logger.info('Redis connection established successfully.');
  });

  redisClient.on('error', (error) => {
    logger.warn('Redis connection error (cache disabled):', error.message);
  });

  redisClient.on('close', () => {
    logger.warn('Redis connection closed.');
  });

  return redisClient;
};

const getRedisClient = () => {
  if (!redisClient) {
    connectRedis();
  }
  return redisClient;
};

module.exports = { connectRedis, getRedisClient };
