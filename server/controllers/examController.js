// server/controllers/examController.js

import Exam from "../models/Exam.js";
import Question from "../models/Question.js";

// NEW attempt model (main)
import ExamAttempt from "../models/ExamAttempt.js";

// =========================
// CREATE EXAM
// =========================
export const createExam = async (req, res) => {
  try {
    const { title, subject, durationMinutes, totalMarks, instructions, rules } = req.body;

    if (!title || !subject || durationMinutes == null || totalMarks == null) {
      return res.status(400).json({
        message: "title, subject, durationMinutes, totalMarks are required",
      });
    }

    const dur = Number(durationMinutes);
    const marks = Number(totalMarks);

    if (Number.isNaN(dur) || dur <= 0) {
      return res.status(400).json({ message: "durationMinutes must be a positive number" });
    }

    if (Number.isNaN(marks) || marks <= 0) {
      return res.status(400).json({ message: "totalMarks must be a positive number" });
    }

    const safeRules = {
      shuffleQuestions: true,
      shuffleOptions: true,
      backNavigation: true,
      instantResult: false,
      negativeMarking: false,
      ...(rules && typeof rules === "object" ? rules : {}),
    };

    const exam = await Exam.create({
      title: String(title).trim(),
      subject: String(subject).trim(),
      durationMinutes: dur,
      totalMarks: marks,
      instructions: instructions ? String(instructions) : "",
      rules: safeRules,
      createdBy: req.user._id,
    });

    return res.status(201).json(exam);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// =========================
// LIST EXAMS
// =========================
export const getExams = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const skip = (page - 1) * limit;

    const [exams, total] = await Promise.all([
      Exam.find().sort({ createdAt: -1 }).skip(skip).limit(limit),
      Exam.countDocuments(),
    ]);
    return res.json({ exams, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// =========================
// GET EXAM BY ID
// =========================
export const getExamById = async (req, res) => {
  try {
    const exam = await Exam.findById(req.params.id);
    if (!exam) return res.status(404).json({ message: "Exam not found" });
    return res.json(exam);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// =========================
// DELETE EXAM
// =========================
export const deleteExam = async (req, res) => {
  try {
    const exam = await Exam.findByIdAndDelete(req.params.id);
    if (!exam) return res.status(404).json({ message: "Exam not found" });
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// =========================
// ATTEMPT STATUS (student)
// ✅ Returns attemptId so frontend can redirect to /results/:attemptId
// ✅ Uses ExamAttempt first, then falls back to Attempt (old)
// =========================
export const getMyAttemptStatus = async (req, res) => {
  try {
    const examId = req.params.id;

    // ✅ Check ExamAttempt
    const attempt = await ExamAttempt.findOne({
      student: req.user._id,
      exam: examId,
    })
      .select(
        "_id submittedAt score totalMarks correctCount wrongCount unansweredCount accuracy timeTakenSeconds"
      )
      .lean();

    if (attempt) {
      return res.json({
        attempted: true,
        status: "submitted",
        attemptId: attempt._id,
        submittedAt: attempt.submittedAt,
        score: attempt.score,
        totalMarks: attempt.totalMarks,
        correctCount: attempt.correctCount,
        wrongCount: attempt.wrongCount,
        unansweredCount: attempt.unansweredCount,
        accuracy: attempt.accuracy,
        timeTakenSeconds: attempt.timeTakenSeconds,
      });
    }

    return res.json({ attempted: false, status: "not_submitted" });
  } catch (err) {
    return res.status(500).json({ message: "Attempt status failed", error: err.message });
  }
};

// =========================
// SUBMIT EXAM (OLD ROUTE - optional)
// ⚠️ If you're using /api/attempts/submit, you can REMOVE examRoutes POST /:id/submit
// Keeping this for backward compatibility.
// =========================
export const submitExam = async (req, res) => {
  try {
    const examId = req.params.id;
    const { answers } = req.body;

    // If already exists in NEW system, block
    const existsNew = await ExamAttempt.findOne({ student: req.user._id, exam: examId }).select("_id");
    if (existsNew) {
      return res.status(409).json({
        message: "You already submitted this exam.",
        attemptId: existsNew._id,
      });
    }

    const exam = await Exam.findById(examId).select("rules totalMarks durationMinutes");
    if (!exam) return res.status(404).json({ message: "Exam not found." });

    // \u2705 Question model uses "examId" field
    const questions = await Question.find({ examId }).select(
      "_id marks correctIndex options questionText"
    );

    if (!questions.length) {
      return res.status(400).json({ message: "No questions found for this exam." });
    }

    let score = 0;
    let correctCount = 0;
    let wrongCount = 0;
    let totalMarks = 0;
    let unansweredCount = 0;

    const safeAnswers = answers && typeof answers === "object" ? answers : {};

    for (const q of questions) {
      const qid = String(q._id);
      const marks = Number(q.marks || 1);
      totalMarks += marks;

      const chosen = safeAnswers[qid];
      if (chosen === undefined || chosen === null) {
        unansweredCount++;
        continue;
      }

      // Question schema uses correctIndex
      if (Number(chosen) === Number(q.correctIndex)) {
        score += marks;
        correctCount++;
      } else {
        wrongCount++;
        if (exam?.rules?.negativeMarking) score -= 1;
      }
    }

    const totalQuestions = questions.length;
    const accuracy = totalQuestions ? Math.round((correctCount / totalQuestions) * 100) : 0;

    // ✅ Save in NEW system so your results page can use /api/attempts/:attemptId
    const attempt = await ExamAttempt.create({
      student: req.user._id,
      exam: examId,
      timeTakenSeconds: 0,
      totalQuestions,
      correctCount,
      wrongCount,
      unansweredCount,
      score,
      totalMarks,
      accuracy,
      review: questions.map((q) => {
        const chosen = safeAnswers[String(q._id)];
        const selectedValue =
          chosen == null ? null : (q.options?.[Number(chosen)] ?? null);

        const correctValue = q.options?.[q.correctIndex] ?? null;

        return {
          questionId: q._id,
          questionText: q.questionText,
          options: q.options || [],
          correctAnswer: correctValue,
          selectedAnswer: selectedValue,
          isCorrect: selectedValue != null && String(selectedValue) === String(correctValue),
          marks: Number(q.marks ?? 1),
        };
      }),
    });

    return res.json({
      success: true,
      message: "Exam submitted successfully",
      attemptId: attempt._id,
      summary: {
        examId,
        score,
        totalMarks,
        correctCount,
        wrongCount,
        unansweredCount,
        accuracy,
        submittedAt: attempt.submittedAt,
      },
    });
  } catch (err) {
    if (String(err.message || "").includes("E11000")) {
      return res.status(409).json({ message: "You already submitted this exam." });
    }
    return res.status(500).json({ message: err.message });
  }
};