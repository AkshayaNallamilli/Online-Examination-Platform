import express from "express";
import { protect, allowRoles } from "../middleware/authMiddleware.js";
import {
  createQuestion,
  listQuestions,
  listQuestionsForStudent,
} from "../controllers/questionController.js";
import { deleteQuestion } from "../controllers/questionController.js";
const router = express.Router();

// teacher creates + sees questions
router.post("/", protect, allowRoles("teacher"), createQuestion);
router.get("/", protect, allowRoles("teacher", "admin"), listQuestions);

// student fetch questions for taking exam (no correctIndex)
router.get("/student", protect, allowRoles("student"), listQuestionsForStudent);
router.delete("/:id", protect, allowRoles("teacher"), deleteQuestion);
export default router;