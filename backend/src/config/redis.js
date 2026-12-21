import Redis from "ioredis";

let redisClient = null;
let isRedisReady = false;
let initialized = false;

const initRedis = () => {
  if (initialized && redisClient) return;
  initialized = true;

  const redisUrl = process.env.REDIS_URL;
  if (!redisUrl) return;

  try {
    redisClient = new Redis(redisUrl, {
      maxRetriesPerRequest: 2,
      enableOfflineQueue: false,
      tls: redisUrl.startsWith("rediss://") ? { rejectUnauthorized: false } : undefined,
      retryStrategy(times) {
        // Keep retrying with backoff so transient drops recover automatically
        return Math.min(times * 500, 5000);
      },
    });

    redisClient.on("connect", () => {
      console.log("[REDIS] Upstash Redis Connecting...");
    });

    redisClient.on("ready", () => {
      isRedisReady = true;
      console.log("[REDIS] Upstash Redis Cache Connected & Ready!");
    });

    redisClient.on("error", (err) => {
      isRedisReady = false;
      console.warn("[REDIS WARN]", err.message);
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
  if (!redisClient) return null;
  return isRedisReady || redisClient.status === "ready" ? redisClient : null;
};

export const ensureRedisInit = () => {
  initRedis();
  return redisClient;
};

export const isRedisConnected = () =>
  isRedisReady || redisClient?.status === "ready";

export default getRedisClient;