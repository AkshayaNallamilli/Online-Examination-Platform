import ExamAttempt from "../models/ExamAttempt.js";
import Exam from "../models/Exam.js";
import Question from "../models/Question.js";

export const submitAttempt = async (req, res) => {
  try {
    const { examId, answers = {}, timeTakenSeconds = 0 } = req.body;

    // ✅ block multiple attempts
    const exists = await ExamAttempt.findOne({ student: req.user._id, exam: examId }).select("_id");
    if (exists) {
      return res.status(400).json({
        message: "You already submitted this exam.",
        attemptId: exists._id,
      });
    }

    const exam = await Exam.findById(examId).lean();
    if (!exam) return res.status(404).json({ message: "Exam not found" });

    // ✅ YOUR schema uses examId (not exam)
    const questions = await Question.find({ examId })
      .select("_id questionText marks options correctIndex") // ✅ need correctIndex for scoring
      .lean();

    if (!questions.length) {
      return res.status(400).json({ message: "No questions found for this exam." });
    }

    let correctCount = 0;
    let wrongCount = 0;
    let unansweredCount = 0;
    let score = 0;
    let totalMarks = 0;

    const review = questions.map((q) => {
      const qid = String(q._id);
      const chosenIndex = answers[qid]; // your frontend sends option index
      const marks = Number(q.marks ?? 1);
      totalMarks += marks;

      const correctIndex = Number(q.correctIndex);

      if (chosenIndex === undefined || chosenIndex === null) {
        unansweredCount++;
        return {
          questionId: q._id,
          questionText: q.questionText,
          options: q.options || [],
          correctAnswer: q.options?.[correctIndex] ?? null,
          selectedAnswer: null,
          isCorrect: false,
          marks,
        };
      }

      const selectedAnswer = q.options?.[Number(chosenIndex)] ?? null;
      const correctAnswer = q.options?.[correctIndex] ?? null;

      const isCorrect = selectedAnswer !== null && correctAnswer !== null && String(selectedAnswer) === String(correctAnswer);

      if (isCorrect) {
        correctCount++;
        score += marks;
      } else {
        wrongCount++;
      }

      return {
        questionId: q._id,
        questionText: q.questionText,
        options: q.options || [],
        correctAnswer,
        selectedAnswer,
        isCorrect,
        marks,
      };
    });

    const totalQuestions = questions.length;
    const accuracy = totalQuestions ? Math.round((correctCount / totalQuestions) * 100) : 0;

    const attempt = await ExamAttempt.create({
      student: req.user._id,
      exam: examId,
      timeTakenSeconds,
      totalQuestions,
      correctCount,
      wrongCount,
      unansweredCount,
      score,
      totalMarks,
      accuracy,
      review,
    });

    return res.json({ success: true, attemptId: attempt._id });
  } catch (e) {
    // duplicate key
    if (e?.code === 11000) {
      const existing = await ExamAttempt.findOne({ student: req.user._id, exam: req.body.examId }).select("_id");
      return res.status(400).json({
        message: "You already submitted this exam.",
        attemptId: existing?._id,
      });
    }
    return res.status(500).json({ message: "Submit failed", error: String(e) });
  }
};

// GET /api/attempts — list all attempts for the logged-in student (paginated)
export const getMyAttempts = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
    const skip = (page - 1) * limit;

    const filter = { student: req.user._id };

    const [attempts, total] = await Promise.all([
      ExamAttempt.find(filter)
        .populate("exam", "title subject totalMarks durationMinutes")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      ExamAttempt.countDocuments(filter),
    ]);

    return res.json({ attempts, total, page, pages: Math.ceil(total / limit) });
  } catch (e) {
    return res.status(500).json({ message: "Failed to list attempts", error: String(e) });
  }
};

export const getAttempt = async (req, res) => {
  try {
    const attempt = await ExamAttempt.findById(req.params.attemptId)
      .populate("exam", "title subject totalMarks durationMinutes")
      .lean();

    if (!attempt) return res.status(404).json({ message: "Attempt not found" });
    if (String(attempt.student) !== String(req.user._id)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    return res.json(attempt);
  } catch (e) {
    return res.status(500).json({ message: "Fetch failed", error: String(e) });
  }
};