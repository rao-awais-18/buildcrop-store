import { getRedisClient } from "../config/redis.js";

export const cacheResponse = (prefix, ttlSeconds = 300) => {
  return async (req, res, next) => {
    const startTime = performance.now();
    const redis = getRedisClient();

    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
    res.setHeader("Access-Control-Expose-Headers", "X-Cache, X-Response-Time");

    if (!redis) {
      res.setHeader("X-Cache", "BYPASS");
      return next();
    }

    const cacheKey = `${prefix}:${req.originalUrl}`;

    try {
      const cachedData = await redis.get(cacheKey);
      if (cachedData) {
        const duration = (performance.now() - startTime).toFixed(2);
        res.setHeader("X-Cache", "HIT");
        res.setHeader("X-Response-Time", `${duration}ms`);
        console.log(`[REDIS HIT]  ${req.originalUrl} (${duration}ms)`);
        return res.status(200).json(JSON.parse(cachedData));
      }
    } catch {
      // Safe fallback
    }

    const originalJson = res.json.bind(res);
    res.json = (body) => {
      const duration = (performance.now() - startTime).toFixed(2);
      res.setHeader("X-Cache", "MISS");
      res.setHeader("X-Response-Time", `${duration}ms`);
      console.log(`[REDIS MISS] ${req.originalUrl} (${duration}ms) -> Caching in Upstash`);

      if (res.statusCode >= 200 && res.statusCode < 300 && getRedisClient()) {
        redis.setex(cacheKey, ttlSeconds, JSON.stringify(body)).catch(() => {});
      }
      return originalJson(body);
    };

    next();
  };
};

export const invalidateCache = async (prefix) => {
  const redis = getRedisClient();
  if (!redis) return;

  try {
    const keysToDelete = [];
    const stream = redis.scanStream({ match: `${prefix}:*`, count: 100 });

    for await (const keys of stream) {
      if (keys.length) keysToDelete.push(...keys);
    }

    if (keysToDelete.length > 0) {
      await redis.del(...keysToDelete);
      console.log(`[REDIS CLEAR] Invalidated ${keysToDelete.length} key(s) for [${prefix}]`);
    }
  } catch (err) {
    console.warn("[REDIS] Invalidation warning:", err.message);
  }
};