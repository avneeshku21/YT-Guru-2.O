import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/authRoutes.js";

/**
 * Express Application Configuration
 * 
 * This file:
 * - Creates an Express application
 * - Configures middleware for parsing requests (JSON, form data, cookies)
 * - Sets up CORS for frontend-backend communication
 * - Defines routes and error handling
 * 
 * Middleware Explanation:
 * - express.json(): Parses incoming JSON request bodies
 * - express.urlencoded(): Parses form data from HTML forms
 * - cookieParser(): Parses cookies from HTTP requests
 * - cors(): Allows frontend to communicate with backend
 */

const app = express();

// CORS Configuration
// Allow requests from frontend with credentials (for cookies)
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true, // Allow cookies to be sent with requests
  })
);

// Middleware for parsing request bodies
app.use(express.json()); // Parse JSON requests
app.use(express.urlencoded({ extended: true })); // Parse form data

// Middleware for parsing cookies
app.use(cookieParser());

// Auth routes
app.use("/api/auth", authRoutes);

/**
 * Health Check Route
 * GET /api/health
 * 
 * This endpoint verifies that the backend is running.
 * Used for testing and monitoring the backend status.
 */
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "YT-Gurukul Backend is running successfully",
  });
});

/**
 * 404 Handler
 * Handles all undefined routes
 */
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
    path: req.originalUrl,
  });
});

/**
 * Centralized Error Handling Middleware
 * 
 * This middleware catches all errors thrown in route handlers
 * and responds with a consistent error format.
 * 
 * Error Explanation:
 * - error.message: Human-readable error description
 * - error.stack: Technical stack trace (useful for debugging)
 * - statusCode: HTTP status code (500 = server error by default)
 */
app.use((error, req, res, next) => {
  console.error(`✗ Error: ${error.message}`);

  const statusCode = error.statusCode || 500;
  const message = error.message || "Internal Server Error";

  res.status(statusCode).json({
    success: false,
    message,
    // Only show stack trace in development
    ...(process.env.NODE_ENV === "development" && { stack: error.stack }),
  });
});

export default app;
