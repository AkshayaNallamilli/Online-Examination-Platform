import Question from "../models/Question.js";

export const createQuestion = async (req, res) => {
  try {
    const {
      examId,
      questionText,
      type,
      difficulty,
      marks,
      options,
      correctIndex,
      explanation,
      tags,
    } = req.body;

    if (!examId) return res.status(400).json({ message: "examId is required" });
    if (!questionText?.trim())
      return res.status(400).json({ message: "questionText is required" });

    if (!Array.isArray(options) || options.length !== 4 || options.some((x) => !String(x).trim()))
      return res.status(400).json({ message: "All 4 options are required" });

    const ci = Number(correctIndex);
    if (Number.isNaN(ci) || ci < 0 || ci > 3)
      return res.status(400).json({ message: "correctIndex must be between 0 and 3" });

    const q = await Question.create({
      examId,
      questionText: questionText.trim(),
      type: type || "MCQ",
      difficulty: difficulty || "Easy",
      marks: Number(marks || 1),
      options: options.map((x) => String(x).trim()),
      correctIndex: ci,
      explanation: explanation ? String(explanation).trim() : "",
      tags: Array.isArray(tags)
        ? tags
        : String(tags || "")
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
      createdBy: req.user?._id,
    });

    res.status(201).json(q);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const listQuestions = async (req, res) => {
  try {
    const { examId } = req.query;
    const filter = examId ? { examId } : {};

    const questions = await Question.find(filter).sort({ createdAt: -1 });
    res.json(questions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ✅ Student exam fetch (no answers leaked)
export const listQuestionsForStudent = async (req, res) => {
  try {
    const { examId } = req.query;
    if (!examId) return res.status(400).json({ message: "examId is required" });

    const questions = await Question.find({ examId })
      .select("_id questionText type difficulty marks options tags createdAt"); // ✅ hide correctIndex/explanation
    res.json(questions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
export const deleteQuestion = async (req, res) => {
  try {
    const q = await Question.findByIdAndDelete(req.params.id);
    if (!q) return res.status(404).json({ message: "Question not found" });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};