const redisClient = require('../config/redis');

function cacheMiddleware(keyBuilder, ttl) {
  return async (req, res, next) => {
    try {
      const key = keyBuilder(req);
      const cachedData = await redisClient.get(key);
      if (cachedData) {
        return res.json({
          source: 'cache',
          data: JSON.parse(cachedData)
        });
      }
      req.cacheKey = key;
      req.cacheTTL = ttl;
      next();
    } catch (err) {
      console.error('Cache read error:', err);
      next();
    }
  };
}

async function saveToCache(key, data, ttl) {
  try {
    await redisClient.set(key, JSON.stringify(data), { EX: ttl });
  } catch (err) {
    console.error('Cache save error:', err);
  }
}

async function invalidateUsersCache(userId = null) {
  try {
    await redisClient.del('users:all');
    if (userId) {
      await redisClient.del(`users:${userId}`);
    }
  } catch (err) {
    console.error('Users cache invalidate error:', err);
  }
}

async function invalidateProductsCache(productId = null) {
  try {
    await redisClient.del('products:all');
    if (productId) {
      await redisClient.del(`products:${productId}`);
    }
  } catch (err) {
    console.error('Products cache invalidate error:', err);
  }
}

module.exports = { cacheMiddleware, saveToCache, invalidateUsersCache, invalidateProductsCache };