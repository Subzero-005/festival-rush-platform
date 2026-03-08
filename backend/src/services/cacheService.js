const { getRedisClient } = require('../config/redis');
const logger = require('../utils/logger');

const get = async (key) => {
  try {
    const client = getRedisClient();
    if (!client || client.status !== 'ready') return null;
    const data = await client.get(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    logger.warn('Cache GET error (continuing without cache):', error.message);
    return null;
  }
};

const set = async (key, value, ttl = 3600) => {
  try {
    const client = getRedisClient();
    if (!client || client.status !== 'ready') return false;
    await client.setex(key, ttl, JSON.stringify(value));
    return true;
  } catch (error) {
    logger.warn('Cache SET error (continuing without cache):', error.message);
    return false;
  }
};

const del = async (key) => {
  try {
    const client = getRedisClient();
    if (!client || client.status !== 'ready') return false;
    await client.del(key);
    return true;
  } catch (error) {
    logger.warn('Cache DEL error:', error.message);
    return false;
  }
};

const invalidatePattern = async (pattern) => {
  try {
    const client = getRedisClient();
    if (!client || client.status !== 'ready') return false;
    const keys = await client.keys(pattern);
    if (keys.length > 0) {
      await client.del(keys);
    }
    return true;
  } catch (error) {
    logger.warn('Cache invalidate pattern error:', error.message);
    return false;
  }
};

module.exports = { get, set, del, invalidatePattern };
