import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";

import { env } from "./config/env.js";
import { prisma } from "./lib/prisma.js";

import authRoutes from "./modules/auth/auth.routes.js";
import adminRoutes from "./modules/admin/admin.routes.js";
import studentRoutes from "./modules/student/student.routes.js";
import { notFound } from "./middlewares/not-found.js";
import { errorHandler } from "./middlewares/error-handler.js";

const app = express();

// Security headers
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
  })
);

// Request parsers
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

// Cookie parser
app.use(cookieParser());

// API health check (also verifies database connectivity)
app.get("/api/v1/health", async (_req, res) => {
  await prisma.$queryRaw`SELECT 1`;

  res.status(200).json({
    success: true,
    message: "HIMS API is running",
    environment: env.NODE_ENV,
    database: "connected",
  });
});

// Auth route
app.use(
  "/api/v1/institutes/:instituteSlug/auth",
  authRoutes
);

// Admin routes
app.use(
  "/api/v1/institutes/:instituteSlug/admin",
  adminRoutes
);

// Student routes
app.use("/api/v1/institutes/:instituteSlug/student",
  studentRoutes
);

// 404 handler
app.use(notFound);

// Centralized error handler (must be last)
app.use(errorHandler);

export default app;