const redis = require('redis');
const logger = require('./logger');

let redisClient = null;
let isRedisConnected = false;

const connectRedis = async () => {
  // Use the REDIS_URL environment variable if provided, otherwise default to localhost
  const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
  
  redisClient = redis.createClient({
    url: redisUrl
  });

  redisClient.on('error', (err) => {
    logger.warn(`Redis connection error: ${err.message}. Application will fallback to database queries.`);
    isRedisConnected = false;
  });

  redisClient.on('connect', () => {
    logger.info('Connected to Redis cache successfully');
    isRedisConnected = true;
  });

  try {
    await redisClient.connect();
  } catch (err) {
    logger.warn('Failed to establish initial Redis connection. Cache is disabled.');
  }
};

const getRedisClient = () => {
  return isRedisConnected ? redisClient : null;
};

module.exports = {
  connectRedis,
  getRedisClient,
};
