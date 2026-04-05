import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";
import { getAdminReports } from "../controllers/adminReportController.js";

const router = express.Router();

// GET /api/admin/reports
router.get("/reports", protect, adminOnly, getAdminReports);

export default router;