import { getRedisClient, isRedisConnected } from "./config/redis.js";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import morgan from "morgan";
import { errorHandler } from "./middlewares/error.middleware.js";
import { ApiResponse } from "./utils/ApiResponse.js";
import authRouter from "./routes/auth.routes.js";
import categoryRouter from "./routes/category.routes.js";
import productRouter from "./routes/product.routes.js";
import cartRouter from "./routes/cart.routes.js";
import orderRouter from "./routes/order.routes.js";
import reviewRouter from "./routes/review.routes.js";
import couponRouter from "./routes/coupon.routes.js";

const app = express();

app.use(helmet());

const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173").split(",");
app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin) || origin.startsWith("http://localhost:")) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  })
);

if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(express.static("public"));
app.use(cookieParser());

app.get("/api/v1/health", (req, res) => {
  res.status(200).json(new ApiResponse(200, { status: "OK" }, "Server is healthy"));
});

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

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/categories", categoryRouter);
app.use("/api/v1/products", productRouter);
app.use("/api/v1/cart", cartRouter);
app.use("/api/v1/orders", orderRouter);
app.use("/api/v1/reviews", reviewRouter);
app.use("/api/v1/coupons", couponRouter);

app.use((req, res) => {
  res.status(404).json({
    statusCode: 404,
    data: null,
    message: `Route ${req.originalUrl} not found`,
    success: false,
  });
});

app.use(errorHandler);

export { app };


