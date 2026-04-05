import express from "express";
import {
  createExam,
  getExams,
  getExamById,
  getMyAttemptStatus,
} from "../controllers/examController.js";

import { protect, allowRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// Create exam (teacher/admin)
router.post("/", protect, allowRoles("teacher", "admin"), createExam);

// List exams (any logged-in user)
router.get("/", protect, getExams);

// Get single exam (any logged-in user)
router.get("/:id", protect, getExamById);

// ✅ Attempt status (student only)
router.get("/:id/attempt", protect, allowRoles("student"), getMyAttemptStatus);

export default router;