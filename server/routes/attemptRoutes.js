import express from "express";
import { protect, allowRoles } from "../middleware/authMiddleware.js";
import { submitAttempt, getMyAttempts, getAttempt } from "../controllers/attemptController.js";

const router = express.Router();

router.use(protect, allowRoles("student"));

// List all attempts for the logged-in student
router.get("/", getMyAttempts);

router.post("/submit", submitAttempt);
router.get("/:attemptId", getAttempt);

export default router;