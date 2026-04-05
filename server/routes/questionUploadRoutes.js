import express from "express";
import { protect, allowRoles } from "../middleware/auth.js";
import uploadQuestions from "../config/uploadConfig.js";
import {
  previewQuestions,
  saveUploadedQuestions,
  getUploadHistory,
} from "../controllers/questionUploadController.js";

const router = express.Router();

/**
 * Preview questions from uploaded file
 * POST /teacher/upload-questions/preview
 * Body: { examId (optional) }
 * File: PDF or DOCX file
 */
router.post(
  "/preview",
  protect,
  allowRoles("teacher"),
  uploadQuestions.single("file"),
  previewQuestions
);

/**
 * Save previewed questions to database
 * POST /teacher/upload-questions/save
 * Body: { examId, questions[] }
 */
router.post(
  "/save",
  protect,
  allowRoles("teacher"),
  saveUploadedQuestions
);

/**
 * Get upload history
 * GET /teacher/upload-questions/history
 */
router.get(
  "/history",
  protect,
  allowRoles("teacher"),
  getUploadHistory
);

export default router;
