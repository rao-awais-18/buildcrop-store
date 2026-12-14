import Redis from "ioredis";

let redisClient = null;
let isRedisReady = false;
let initialized = false;

const initRedis = () => {
  if (initialized) return;
  initialized = true;

  const redisUrl = process.env.REDIS_URL;
  if (!redisUrl) return;

  try {
    redisClient = new Redis(redisUrl, {
      maxRetriesPerRequest: 2,
      enableOfflineQueue: false,
      tls: redisUrl.startsWith("rediss://") ? { rejectUnauthorized: false } : undefined,
      retryStrategy(times) {
        if (times > 3) return null;
        return Math.min(times * 200, 1000);
      },
    });

    redisClient.on("connect", () => {
      isRedisReady = true;
      console.log("[REDIS] Upstash Redis Cache Connected!");
    });

    redisClient.on("error", (err) => {
      isRedisReady = false;
      console.warn("[REDIS WARN] Redis Warning:", err.message);
    });

    redisClient.on("close", () => {
      isRedisReady = false;
    });
  } catch {
    isRedisReady = false;
  }
};

export const getRedisClient = () => {
  if (!initialized) initRedis();
  return isRedisReady ? redisClient : null;
};

export const ensureRedisInit = () => {
  initRedis();
  return redisClient;
};

export const isRedisConnected = () => isRedisReady;
export default getRedisClient;
