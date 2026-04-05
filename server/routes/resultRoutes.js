import express from "express";
import { protect, allowRoles } from "../middleware/authMiddleware.js";
import { myResults, teacherResults } from "../controllers/resultController.js";

const router = express.Router();

router.get("/me", protect, allowRoles("student"), myResults);
router.get("/teacher", protect, allowRoles("teacher"), teacherResults);

export default router;