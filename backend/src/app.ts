import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import healthRoutes from "./routes/health.routes.js";
import databaseRoutes from "./routes/database.routes.js";
import redisRoutes from "./routes/redis.routes.js";
import authRoutes from "./routes/auth.routes.js";
import profileRoutes from "./routes/profile.routes.js";
import adminRoutes from "./routes/admin.routes.js";

import {
  notFoundHandler,
  errorHandler
} from "./middleware/error.middleware.js";

const app = express();

app.use(cors());
app.use(express.json());
app.use(cookieParser());

// API routes
app.use("/api/health", healthRoutes);
app.use("/api/db", databaseRoutes);
app.use("/api/redis", redisRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/admin", adminRoutes);

// Handle invalid routes
app.use(notFoundHandler);

// Centralized error handler
app.use(errorHandler);

export default app;