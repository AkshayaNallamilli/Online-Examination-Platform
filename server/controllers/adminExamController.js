import Exam from "../models/Exam.js";
import User from "../models/User.js";

// GET /api/admin/exams  (admin)
export const listExamsAdmin = async (req, res) => {
  try {
    const exams = await Exam.find()
      .populate("teacher", "name email role")
      .sort({ createdAt: -1 });

    res.json(exams);
  } catch (err) {
    res.status(500).json({ message: "Failed to load exams" });
  }
};

// POST /api/admin/exams  (admin) - Add exam
export const createExamAdmin = async (req, res) => {
  try {
    const { title, subject, durationMinutes, totalMarks } = req.body;

    if (!title || !subject || !durationMinutes || !totalMarks) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const exam = await Exam.create({
      title,
      subject,
      durationMinutes,
      totalMarks,
    });

    res.status(201).json(exam);
  } catch (err) {
    res.status(500).json({ message: "Failed to create exam" });
  }
};

// PATCH /api/admin/exams/:id/assign-teacher  (admin)
export const assignTeacherAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const { teacherId } = req.body;

    const exam = await Exam.findById(id);
    if (!exam) return res.status(404).json({ message: "Exam not found" });

    const teacher = await User.findById(teacherId);
    if (!teacher) return res.status(404).json({ message: "Teacher not found" });
    if (teacher.role !== "teacher") {
      return res.status(400).json({ message: "Selected user is not a teacher" });
    }

    exam.teacher = teacher._id;
    await exam.save();

    const updated = await Exam.findById(id).populate("teacher", "name email role");
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: "Failed to assign teacher" });
  }
};

// PATCH /api/admin/exams/:id/schedule  (admin)
export const setScheduleAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const { scheduledAt } = req.body; // expects ISO string

    const exam = await Exam.findById(id);
    if (!exam) return res.status(404).json({ message: "Exam not found" });

    if (!scheduledAt) {
      return res.status(400).json({ message: "scheduledAt is required" });
    }

    const date = new Date(scheduledAt);
    if (isNaN(date.getTime())) {
      return res.status(400).json({ message: "Invalid scheduledAt date" });
    }

    exam.scheduledAt = date;
    await exam.save();

    const updated = await Exam.findById(id).populate("teacher", "name email role");
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: "Failed to set schedule" });
  }
};

// PATCH /api/admin/exams/:id/publish  (admin)
export const publishToggleAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const { isPublished } = req.body; // boolean

    const exam = await Exam.findById(id);
    if (!exam) return res.status(404).json({ message: "Exam not found" });

    // optionally enforce schedule & teacher before publishing
    // if (isPublished && !exam.teacher) return res.status(400).json({ message: "Assign teacher before publishing" });

    exam.isPublished = Boolean(isPublished);
    await exam.save();

    const updated = await Exam.findById(id).populate("teacher", "name email role");
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: "Failed to publish/unpublish exam" });
  }
};

// DELETE /api/admin/exams/:id  (admin)
export const deleteExamAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    const exam = await Exam.findById(id);
    if (!exam) return res.status(404).json({ message: "Exam not found" });

    await exam.deleteOne();
    res.json({ message: "Exam deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete exam" });
  }
};
