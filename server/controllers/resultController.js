import ExamAttempt from "../models/ExamAttempt.js";
import Exam from "../models/Exam.js";

// ✅ student results (my attempts) — with pagination
export const myResults = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
    const skip = (page - 1) * limit;

    const [attempts, total] = await Promise.all([
      ExamAttempt.find({ student: req.user._id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("exam", "title subject totalMarks durationMinutes"),
      ExamAttempt.countDocuments({ student: req.user._id }),
    ]);

    res.json({ attempts, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ✅ teacher results (exams created by this teacher) — with pagination
export const teacherResults = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
    const skip = (page - 1) * limit;

    const exams = await Exam.find({ createdBy: req.user._id }).select("_id title subject");
    const examIds = exams.map((e) => e._id);

    const filter = { exam: { $in: examIds } };
    const [attempts, total] = await Promise.all([
      ExamAttempt.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("exam", "title subject")
        .populate("student", "name email"),
      ExamAttempt.countDocuments(filter),
    ]);

    res.json({ attempts, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};