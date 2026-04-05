import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";
import mongoose from "mongoose";

import authRoute from "./routes/authRoute.js";
import examRoutes from "./routes/examRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import teacherRoutes from "./routes/teacherRoutes.js";
import studentRoutes from "./routes/studentRoutes.js";
import userRoute from "./routes/userRoute.js";

import adminUserRoutes from "./routes/adminUserRoutes.js";
import adminReportRoutes from "./routes/adminReportRoutes.js";
import adminSecurityRoutes from "./routes/adminSecurityRoutes.js";
import adminExamRoutes from "./routes/adminExamRoutes.js";

import questionRoutes from "./routes/questionRoutes.js";
import questionUploadRoutes from "./routes/questionUploadRoutes.js";
import resultRoutes from "./routes/resultRoutes.js";
import attemptRoutes from "./routes/attemptRoutes.js";

dotenv.config();

// ── Validate critical env vars at startup ──
if (!process.env.JWT_SECRET) {
  console.error("FATAL: JWT_SECRET is not set in .env — server cannot start securely.");
  process.exit(1);
}

const app = express();

// ── Security middleware ──
app.use(helmet());

const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:3000").split(",");
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

// ── Rate limiting on auth endpoints ──
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30, // 30 requests per window
  message: { message: "Too many requests, please try again later." },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(express.json());

// ---------------- ROUTES ----------------
app.use("/api/auth", authLimiter, authRoute);
app.use("/api/exams", examRoutes);

app.use("/api/users", userRoute);
app.use("/api/teacher", teacherRoutes);
app.use("/api/student", studentRoutes);

// ✅ Attempts
app.use("/api/attempts", attemptRoutes);

// ✅ Admin routes
app.use("/api/admin", adminRoutes);
app.use("/api/admin", adminUserRoutes);
app.use("/api/admin", adminReportRoutes);
app.use("/api/admin", adminSecurityRoutes);
app.use("/api/admin/exams", adminExamRoutes);

app.use("/api/questions", questionRoutes);
app.use("/api/teacher/upload-questions", questionUploadRoutes);
app.use("/api/results", resultRoutes);

// ── Global error handler ──
app.use((err, _req, res, _next) => {
  const status = err.status || 500;
  res.status(status).json({
    message: status === 500 ? "Internal server error" : err.message,
  });
});

// --------------- START SERVER ---------------
const PORT = process.env.PORT || 8000;
const MONGOURL = process.env.MONGO_URL;

if (!MONGOURL) {
  console.error("FATAL: MONGO_URL is not set in .env");
  process.exit(1);
}

mongoose
  .connect(MONGOURL)
  .then(() => {
    console.log("DB connected successfully.");
    app.listen(PORT, () => console.log(`Server running on port: ${PORT}`));
  })
  .catch((error) => {
    console.error("Mongo connect error:", error);
    process.exit(1);
  });