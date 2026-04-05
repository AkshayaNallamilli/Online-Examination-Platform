import express from "express";
import { protect, allowRoles } from "../middleware/authMiddleware.js";
import {
	getMyStudentProfile,
	updateMyStudentProfile,
	getStudentOverview,
} from "../controllers/studentController.js";

const router = express.Router();

router.get("/overview", protect, allowRoles("student"), getStudentOverview);
router.get("/me", protect, allowRoles("student"), getMyStudentProfile);
router.put("/me", protect, allowRoles("student"), updateMyStudentProfile);

export default router;