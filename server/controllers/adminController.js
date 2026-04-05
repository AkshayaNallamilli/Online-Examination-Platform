// server/controllers/adminController.js

import User from "../models/User.js";
import Settings from "../models/Settings.js";
import Exam from "../models/Exam.js";
import ExamAttempt from "../models/ExamAttempt.js";
import Question from "../models/Question.js";
import LoginAudit from "../models/LoginAudit.js";

// =========================
// OVERVIEW
// =========================

// GET /api/admin/overview
export const getAdminOverview = async (req, res) => {
  try {
    // counts
    const [totalStudents, totalTeachers, totalAdmins, totalExams, activeExams, totalQuestions, totalAttempts, blockedUsers] = await Promise.all([
      User.countDocuments({ role: "student" }),
      User.countDocuments({ role: "teacher" }),
      User.countDocuments({ role: "admin" }),
      Exam.countDocuments(),
      Exam.countDocuments({ isPublished: true }),
      Question.countDocuments(),
      ExamAttempt.countDocuments(),
      User.countDocuments({ isBlocked: true }),
    ]);

    // recent users (last 5)
    const recentUsers = await User.find()
      .select("name email role createdAt")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    // recent attempts (last 5)
    const recentAttempts = await ExamAttempt.find()
      .populate("student", "name email")
      .populate("exam", "title subject")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    // recent logins (last 5)
    const recentLogins = await LoginAudit.find({ success: true })
      .populate("user", "name email role")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    // upcoming exams
    const upcomingExams = await Exam.find({ scheduledAt: { $gte: new Date() } })
      .populate("teacher", "name")
      .sort({ scheduledAt: 1 })
      .limit(5)
      .lean();

    res.json({
      stats: {
        totalStudents,
        totalTeachers,
        totalAdmins,
        totalExams,
        activeExams,
        totalQuestions,
        totalAttempts,
        blockedUsers,
      },
      recentUsers,
      recentAttempts,
      recentLogins,
      upcomingExams,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// =========================
// SETTINGS
// =========================

// GET /api/admin/settings
export const getSettings = async (req, res) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({}); // create default row
    }
    res.json(settings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/admin/settings
export const updateSettings = async (req, res) => {
  try {
    const updated = await Settings.findOneAndUpdate(
      {},
      { $set: req.body },
      { new: true, upsert: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// =========================
// USERS / TEACHERS
// =========================

// GET /api/admin/users
export const listUsers = async (req, res) => {
  try {
    // ✅ best practice: never send password
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/admin/teachers
export const listTeachers = async (req, res) => {
  try {
    const teachers = await User.find({ role: "teacher" })
      .select("-password")
      .sort({ createdAt: -1 });
    res.json(teachers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/admin/teachers
export const createTeacher = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "name, email, password are required" });
    }

    const emailLower = email.toLowerCase().trim();

    const exists = await User.findOne({ email: emailLower });
    if (exists) return res.status(400).json({ message: "Email already exists" });

    const teacher = await User.create({
  name: name.trim(),
  email: emailLower,
  password, // ✅ plain password, model will hash once
  role: "teacher",
});
    res.status(201).json({
      _id: teacher._id,
      name: teacher.name,
      email: teacher.email,
      role: teacher.role,
      isBlocked: teacher.isBlocked,
      createdAt: teacher.createdAt,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/admin/students
export const createStudent = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "name, email, password are required" });
    }

    const emailLower = email.toLowerCase().trim();

    const exists = await User.findOne({ email: emailLower });
    if (exists) return res.status(400).json({ message: "Email already exists" });

    const student = await User.create({
  name: name.trim(),
  email: emailLower,
  password, // ✅ plain password, model will hash once
  role: "student",
});
    res.status(201).json({
      _id: student._id,
      name: student.name,
      email: student.email,
      role: student.role,
      isBlocked: student.isBlocked,
      createdAt: student.createdAt,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PATCH /api/admin/users/:id/block
export const blockUser = async (req, res) => {
  try {
    if (req.params.id === String(req.user?._id)) {
      return res.status(400).json({ message: "You cannot block yourself" });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isBlocked: true },
      { new: true }
    ).select("-password");

    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PATCH /api/admin/users/:id/unblock
export const unblockUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isBlocked: false, blockedReason: "" },
      { new: true }
    ).select("-password");

    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/admin/users/:id
export const deleteUser = async (req, res) => {
  try {
    if (req.params.id === String(req.user?._id)) {
      return res.status(400).json({ message: "You cannot delete yourself" });
    }

    const deleted = await User.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "User not found" });

    res.json({ message: "User deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// =========================
// REPORTS
// =========================

// GET /api/admin/reports/summary
export const reportSummary = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();

    const totalStudents = await User.countDocuments({ role: "student" });
    const totalTeachers = await User.countDocuments({ role: "teacher" });
    const totalAdmins = await User.countDocuments({ role: "admin" });

    const blockedUsers = await User.countDocuments({ isBlocked: true });

    res.json({
      totals: {
        users: totalUsers,
        students: totalStudents,
        teachers: totalTeachers,
        admins: totalAdmins,
        blocked: blockedUsers,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};