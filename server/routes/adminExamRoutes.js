import express from "express";
import { protect, adminOnly } from "../middleware/authMiddleware.js";
import {
  listExamsAdmin,
  createExamAdmin,
  assignTeacherAdmin,
  setScheduleAdmin,
  publishToggleAdmin,
  deleteExamAdmin,
} from "../controllers/adminExamController.js";

const router = express.Router();

// /api/admin/exams
router.get("/", protect, adminOnly, listExamsAdmin);
router.post("/", protect, adminOnly, createExamAdmin);

router.patch("/:id/assign-teacher", protect, adminOnly, assignTeacherAdmin);
router.patch("/:id/schedule", protect, adminOnly, setScheduleAdmin);
router.patch("/:id/publish", protect, adminOnly, publishToggleAdmin);

router.delete("/:id", protect, adminOnly, deleteExamAdmin);

export default router;
