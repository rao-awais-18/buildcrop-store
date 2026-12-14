import "dotenv/config";
import { app } from "./app.js";
import connectDB from "./config/db.js";
import { ensureRedisInit, getRedisClient, isRedisConnected } from "./config/redis.js";

const PORT = process.env.PORT || 5000;

// Initialize Upstash Redis Cache
ensureRedisInit();

// Health & Live Redis Demo Endpoint for Evaluation
app.get("/api/v1/health/redis", async (_req, res) => {
  const client = getRedisClient();
  if (!client || !isRedisConnected()) {
    return res.status(200).json({
      connected: false,
      mode: "MongoDB Direct Fallback",
      redisUrlConfigured: Boolean(process.env.REDIS_URL),
    });
  }
  const keys = await client.keys("*");
  return res.status(200).json({
    connected: true,
    provider: "Upstash Cloud Redis (TLS)",
    cachedKeysCount: keys.length,
    cachedKeys: keys,
  });
});

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  });