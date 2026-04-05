import User from "../models/User.js";
import TeacherProfile from "../models/TeacherProfile.js";
import StudentProfile from "../models/StudentProfile.js";
import Exam from "../models/Exam.js";
import ExamAttempt from "../models/ExamAttempt.js";

// GET /api/teacher/profile
export const getTeacherProfile = async (req, res) => {
  const user = req.user;

  let profile = await TeacherProfile.findOne({ user: user._id });

  // auto-create on first visit
  if (!profile) {
    profile = await TeacherProfile.create({ user: user._id });
  }

  return res.json({
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    profile,
  });
};

// PUT /api/teacher/profile
export const updateTeacherProfile = async (req, res) => {
  const user = req.user;
  const { name, phone, department, designation, experience, bio } = req.body;

  // update base user fields (optional)
  if (name) {
    user.name = name;
    await user.save();
  }

  let profile = await TeacherProfile.findOne({ user: user._id });
  if (!profile) profile = await TeacherProfile.create({ user: user._id });

  profile.phone = phone ?? profile.phone;
  profile.department = department ?? profile.department;
  profile.designation = designation ?? profile.designation;
  profile.experience = experience ?? profile.experience;
  profile.bio = bio ?? profile.bio;

  await profile.save();

  return res.json({
    message: "Profile updated",
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
    profile,
  });
};

// GET /api/teacher/students
export const listStudents = async (req, res) => {
  const students = await User.find({ role: "student" })
    .select("name email role")
    .sort({ createdAt: -1 });

  const profiles = await StudentProfile.find({ user: { $in: students.map((s) => s._id) } });

  const map = new Map(profiles.map((p) => [String(p.user), p]));

  const result = students.map((s) => {
    const p = map.get(String(s._id));
    return {
      id: s._id,
      name: s.name,
      email: s.email,
      rollNo: p?.rollNo || "",
      className: p?.className || "",
      phone: p?.phone || "",
      attendance: p?.attendance ?? 0,
      avgScore: p?.avgScore ?? 0,
    };
  });

  res.json(result);
};

// GET /api/teacher/students/:id
export const getStudentDetails = async (req, res) => {
  try {
    const studentId = req.params.id;

    const student = await User.findById(studentId).select("name email role");
    if (!student || student.role !== "student") {
      return res.status(404).json({ message: "Student not found" });
    }

    const profile = await StudentProfile.findOne({ user: student._id });

    // Fetch exam attempts for this student
    const attempts = await ExamAttempt.find({ student: student._id })
      .populate("exam", "title subject totalMarks")
      .sort({ submittedAt: -1 });

    const recentExams = attempts.map((a) => ({
      title: a.exam?.title || "Unknown Exam",
      subject: a.exam?.subject || "",
      score: a.score,
      totalMarks: a.totalMarks,
      accuracy: a.accuracy,
      submittedAt: a.submittedAt,
    }));

    // Calculate avg score from actual attempts
    const avgScore =
      attempts.length > 0
        ? Math.round(
            (attempts.reduce((sum, a) => sum + (a.totalMarks > 0 ? (a.score / a.totalMarks) * 100 : 0), 0)) /
              attempts.length
          )
        : 0;

    res.json({
      id: student._id,
      name: student.name,
      email: student.email,
      rollNo: profile?.rollNo || "",
      className: profile?.className || "",
      phone: profile?.phone || "",
      avgScore,
      recentExams,
    });
  } catch (err) {
    console.error("Student details error:", err);
    res.status(500).json({ message: "Failed to load student details" });
  }
};

// GET /api/teacher/reports
export const getTeacherReports = async (req, res) => {
  try {
    const teacherId = req.user._id;

    // All exams by this teacher
    const teacherExams = await Exam.find({
      $or: [{ createdBy: teacherId }, { teacher: teacherId }],
    }).sort({ createdAt: -1 });

    const examIds = teacherExams.map((e) => e._id);

    // All attempts for these exams
    const allAttempts = await ExamAttempt.find({ exam: { $in: examIds } })
      .populate("student", "name email")
      .sort({ submittedAt: -1 });

    // Per-exam report
    const examReports = [];
    for (const exam of teacherExams) {
      const attempts = allAttempts.filter(
        (a) => String(a.exam) === String(exam._id)
      );
      const total = attempts.length;

      if (total === 0) {
        examReports.push({
          id: exam._id,
          title: exam.title,
          subject: exam.subject,
          date: exam.scheduledAt || exam.createdAt,
          totalMarks: exam.totalMarks,
          totalStudents: 0,
          avgScore: 0,
          passRate: 0,
          topScore: 0,
        });
        continue;
      }

      const pcts = attempts.map((a) =>
        a.totalMarks > 0 ? (a.score / a.totalMarks) * 100 : 0
      );
      const avgScore = Math.round(pcts.reduce((s, v) => s + v, 0) / total);
      const passCount = pcts.filter((p) => p >= 40).length;
      const passRate = Math.round((passCount / total) * 100);
      const topScore = Math.max(...attempts.map((a) => a.score));

      examReports.push({
        id: exam._id,
        title: exam.title,
        subject: exam.subject,
        date: exam.scheduledAt || exam.createdAt,
        totalMarks: exam.totalMarks,
        totalStudents: total,
        avgScore,
        passRate,
        topScore,
      });
    }

    // Top performers – highest scorer from each exam
    const topPerformers = [];
    for (const exam of teacherExams) {
      const attempts = allAttempts.filter(
        (a) => String(a.exam) === String(exam._id)
      );
      if (!attempts.length) continue;
      const sorted = [...attempts].sort((a, b) => b.score - a.score);
      const top = sorted[0];
      if (top?.student) {
        const profile = await StudentProfile.findOne({ user: top.student._id });
        topPerformers.push({
          name: top.student.name,
          rollNo: profile?.rollNo || "",
          score: top.score,
          totalMarks: top.totalMarks,
          exam: exam.title,
        });
      }
    }

    // Overall summary
    const withAttempts = examReports.filter((e) => e.totalStudents > 0);
    const totalExams = examReports.length;
    const totalAttempts = allAttempts.length;
    const avgScore =
      withAttempts.length > 0
        ? Math.round(
            withAttempts.reduce((s, e) => s + e.avgScore, 0) / withAttempts.length
          )
        : 0;
    const passRate =
      withAttempts.length > 0
        ? Math.round(
            withAttempts.reduce((s, e) => s + e.passRate, 0) / withAttempts.length
          )
        : 0;

    res.json({
      summary: { totalExams, totalAttempts, avgScore, passRate },
      exams: examReports,
      topPerformers,
    });
  } catch (err) {
    console.error("Teacher reports error:", err);
    res.status(500).json({ message: "Failed to load reports" });
  }
};

// GET /api/teacher/dashboard
export const getTeacherDashboard = async (req, res) => {
  try {
    const teacherId = req.user._id;

    // Find all exams created by this teacher
    const teacherExams = await Exam.find({
      $or: [{ createdBy: teacherId }, { teacher: teacherId }],
    });
    const examIds = teacherExams.map((e) => e._id);

    // Active exams: published exams by this teacher
    const activeExams = teacherExams.filter((e) => e.isPublished).length;

    // Total students
    const totalStudents = await User.countDocuments({ role: "student" });

    // All attempts for this teacher's exams
    const allAttempts = await ExamAttempt.find({ exam: { $in: examIds } })
      .populate("exam", "title")
      .sort({ submittedAt: -1 });

    // Pending evaluations: total attempts that need review
    const pendingEvaluations = allAttempts.length;

    // Recent submissions: group by exam title, count submissions
    const submissionMap = {};
    for (const att of allAttempts) {
      const title = att.exam?.title || "Unknown Exam";
      submissionMap[title] = (submissionMap[title] || 0) + 1;
    }
    const recentSubmissions = Object.entries(submissionMap)
      .map(([title, count]) => ({ title, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // Upcoming schedule: future exams by this teacher
    const now = new Date();
    const upcomingExams = teacherExams
      .filter((e) => e.scheduledAt && new Date(e.scheduledAt) > now)
      .sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt))
      .slice(0, 5)
      .map((e) => ({
        title: e.title,
        date: e.scheduledAt,
        durationMinutes: e.durationMinutes,
      }));

    res.json({
      teacherName: req.user.name,
      pendingEvaluations,
      activeExams,
      totalStudents,
      recentSubmissions,
      upcomingExams,
    });
  } catch (err) {
    console.error("Teacher dashboard error:", err);
    res.status(500).json({ message: "Failed to load dashboard data" });
  }
};
