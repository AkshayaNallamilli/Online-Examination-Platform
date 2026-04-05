import express from "express";
import { protect, allowRoles } from "../middleware/auth.js";
import {
  getTeacherProfile,
  updateTeacherProfile,
  listStudents,
  getStudentDetails,
  getTeacherDashboard,
  getTeacherReports,
} from "../controllers/teacherController.js";

const router = express.Router();

router.get("/dashboard", protect, allowRoles("teacher"), getTeacherDashboard);
router.get("/reports", protect, allowRoles("teacher"), getTeacherReports);
router.get("/profile", protect, allowRoles("teacher"), getTeacherProfile);
router.put("/profile", protect, allowRoles("teacher"), updateTeacherProfile);

router.get("/students", protect, allowRoles("teacher"), listStudents);
router.get("/students/:id", protect, allowRoles("teacher"), getStudentDetails);

export default router;
