import {
  parsePDF,
  parseDOCX,
  validateQuestions,
  normalizeQuestions,
} from "../utils/questionParser.js";
import Question from "../models/Question.js";
import Exam from "../models/Exam.js";

/**
 * Parse uploaded file and return preview of questions
 * POST /teacher/upload-questions/preview
 */
export async function previewQuestions(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const { examId } = req.body;

    // Verify exam exists
    if (examId) {
      const exam = await Exam.findById(examId);
      if (!exam) {
        return res.status(404).json({ message: "Exam not found" });
      }
      // Verify teacher owns the exam
      if (exam.createdBy.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: "Not authorized to upload questions for this exam" });
      }
    }

    // Parse based on file type
    let questions = [];
    const fileExt = req.file.originalname.split(".").pop().toLowerCase();

    if (fileExt === "pdf") {
      questions = await parsePDF(req.file.buffer);
    } else if (["docx", "doc"].includes(fileExt)) {
      questions = await parseDOCX(req.file.buffer);
    } else {
      return res.status(400).json({ message: "Unsupported file format" });
    }

    // Validate questions
    const validationErrors = validateQuestions(questions);

    // Normalize questions
    const normalizedQuestions = normalizeQuestions(questions);

    // Return preview
    res.json({
      success: true,
      totalParsed: questions.length,
      validQuestions: normalizedQuestions.filter((_, idx) => !validationErrors.find((e) => e.includes(`Question ${idx + 1}`))).length,
      validationErrors,
      preview: normalizedQuestions.map((q, idx) => ({
        _id: `temp_${idx}`,
        ...q,
        error: validationErrors.find((e) => e.includes(`Question ${idx + 1}`)) || null,
      })),
    });
  } catch (error) {
    res.status(500).json({ message: `Upload failed: ${error.message}` });
  }
}

/**
 * Save parsed questions to MongoDB
 * POST /teacher/upload-questions/save
 */
export async function saveUploadedQuestions(req, res) {
  try {
    const { examId, questions } = req.body;

    if (!examId || !questions || !Array.isArray(questions)) {
      return res.status(400).json({ message: "Invalid request data" });
    }

    // Verify exam exists and user owns it
    const exam = await Exam.findById(examId);
    if (!exam) {
      return res.status(404).json({ message: "Exam not found" });
    }

    if (exam.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    // Validate and normalize again (security check)
    const normalizedQuestions = normalizeQuestions(questions);
    const validationErrors = validateQuestions(normalizedQuestions);

    if (validationErrors.length > 0) {
      return res.status(400).json({
        message: "Validation failed",
        errors: validationErrors,
      });
    }

    // Save questions to database
    const savedQuestions = [];
    for (const q of normalizedQuestions) {
      const question = new Question({
        examId,
        ...q,
        createdBy: req.user._id,
      });
      await question.save();
      savedQuestions.push(question);
    }

    // Update exam question count
    exam.questionCount = (exam.questionCount || 0) + savedQuestions.length;
    await exam.save();

    res.status(201).json({
      success: true,
      message: `Successfully saved ${savedQuestions.length} questions`,
      count: savedQuestions.length,
      questions: savedQuestions,
    });
  } catch (error) {
    res.status(500).json({ message: `Failed to save questions: ${error.message}` });
  }
}

/**
 * Get upload history/logs
 * GET /teacher/upload-questions/history
 */
export async function getUploadHistory(req, res) {
  try {
    // Get recent uploads by counting questions with createdBy = req.user
    // and grouping by date
    const recentQuestions = await Question.find({
      createdBy: req.user._id,
    })
      .select("examId createdAt")
      .populate("examId", "title")
      .sort({ createdAt: -1 })
      .limit(50);

    // Group by exam and createdAt date
    const history = {};
    recentQuestions.forEach((q) => {
      const dateKey = new Date(q.createdAt).toLocaleDateString();
      const examId = q.examId._id.toString();
      const examTitle = q.examId.title;

      if (!history[dateKey]) {
        history[dateKey] = {};
      }

      if (!history[dateKey][examId]) {
        history[dateKey][examId] = { examTitle, count: 0 };
      }

      history[dateKey][examId].count++;
    });

    res.json({ success: true, history });
  } catch (error) {
    res.status(500).json({ message: `Failed to fetch history: ${error.message}` });
  }
}
