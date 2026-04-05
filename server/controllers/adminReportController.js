import User from "../models/User.js";
import Exam from "../models/Exam.js";
import ExamAttempt from "../models/ExamAttempt.js";

export const getAdminReports = async (req, res) => {
  try {
    // USERS
    const totalUsers = await User.countDocuments();
    const totalStudents = await User.countDocuments({ role: "student" });
    const totalTeachers = await User.countDocuments({ role: "teacher" });
    const totalAdmins = await User.countDocuments({ role: "admin" });

    // EXAMS
    const totalExams = await Exam.countDocuments();
    const publishedExams = await Exam.countDocuments({ isPublished: true });

    // ATTEMPTS (using ExamAttempt — the real collection)
    const allAttempts = await ExamAttempt.find().lean();
    const totalAttempts = allAttempts.length;
    // pass = score >= 50% of totalMarks
    const passedAttempts = allAttempts.filter(a => a.totalMarks > 0 && (a.score / a.totalMarks) >= 0.5).length;
    const failedAttempts = totalAttempts - passedAttempts;

    // RECENT ACTIVITY
    const recentAttempts = await ExamAttempt.find()
      .sort({ createdAt: -1 })
      .limit(8)
      .populate("exam", "title subject")
      .populate("student", "name email");

    // TOP EXAMS BY ATTEMPTS
    const topExams = await ExamAttempt.aggregate([
      {
        $group: {
          _id: "$exam",
          attempts: { $sum: 1 },
          totalScore: { $sum: "$score" },
          totalMarks: { $sum: "$totalMarks" },
        },
      },
      { $sort: { attempts: -1 } },
      { $limit: 6 },
      {
        $lookup: {
          from: "exams",
          localField: "_id",
          foreignField: "_id",
          as: "exam",
        },
      },
      { $unwind: "$exam" },
      {
        $project: {
          _id: 0,
          examId: "$exam._id",
          title: "$exam.title",
          subject: "$exam.subject",
          attempts: 1,
          passRate: {
            $cond: [
              { $eq: ["$totalMarks", 0] },
              0,
              { $multiply: [{ $divide: ["$totalScore", "$totalMarks"] }, 100] },
            ],
          },
        },
      },
    ]);

    return res.json({
      users: {
        total: totalUsers,
        admins: totalAdmins,
        teachers: totalTeachers,
        students: totalStudents,
      },
      exams: {
        total: totalExams,
        published: publishedExams,
        unpublished: totalExams - publishedExams,
      },
      attempts: {
        total: totalAttempts,
        passed: passedAttempts,
        failed: failedAttempts,
      },
      recentAttempts: recentAttempts.map(a => ({
        ...a.toObject(),
        passed: a.totalMarks > 0 && (a.score / a.totalMarks) >= 0.5,
      })),
      topExams,
    });
  } catch (err) {
    console.log("ADMIN REPORT ERROR:", err);
    return res.status(500).json({ message: "Failed to load reports", error: err.message });
  }
};