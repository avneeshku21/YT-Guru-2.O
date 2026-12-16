import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRoutes        from "./routes/authRoutes.js";
import videoRoutes       from "./routes/videoRoutes.js";
import adminRoutes       from "./routes/adminRoutes.js";
import progressRoutes    from "./routes/progressRoutes.js";
import goalRoutes        from "./routes/goalRoutes.js";
import certificateRoutes from "./routes/certificateRoutes.js";
import lmsRoutes         from "./routes/lmsRoutes.js";

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173", credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use("/api/auth",         authRoutes);
app.use("/api/videos",       videoRoutes);
app.use("/api/admin",        adminRoutes);
app.use("/api/progress",     progressRoutes);
app.use("/api/goals",        goalRoutes);
app.use("/api/certificates", certificateRoutes);
app.use("/api/lms",          lmsRoutes);

app.get("/api/health", (_req, res) => res.json({ success: true, message: "YT-Gurukul Backend is running" }));

app.use((req, res) => res.status(404).json({ success: false, message: "Route not found", path: req.originalUrl }));

// eslint-disable-next-line no-unused-vars
app.use((error, _req, res, _next) => {
  console.error(`✗ Error: ${error.message}`);
  res.status(error.statusCode || 500).json({
    success: false,
    message: error.message || "Internal Server Error",
    ...(process.env.NODE_ENV === "development" && { stack: error.stack }),
  });
});

export default app;
