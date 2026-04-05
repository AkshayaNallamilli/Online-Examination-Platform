import User from "../models/User.js";
import StudentProfile from "../models/StudentProfile.js";
import Exam from "../models/Exam.js";
import ExamAttempt from "../models/ExamAttempt.js";

// GET /api/student/overview  — real-time dashboard stats
export const getStudentOverview = async (req, res) => {
  try {
    const userId = req.user._id;

    // 1) upcoming exam: next published exam scheduled in the future
    const now = new Date();
    const upcomingExam = await Exam.findOne({
      isPublished: true,
      scheduledAt: { $gte: now },
    })
      .sort({ scheduledAt: 1 })
      .select("title subject scheduledAt")
      .lean();

    // 2) completed attempts for this student
    const attempts = await ExamAttempt.find({ student: userId })
      .sort({ submittedAt: -1 })
      .populate("exam", "title subject")
      .lean();

    const completedCount = attempts.length;

    // 3) overall score (average percentage across all attempts)
    let overallScore = 0;
    if (completedCount > 0) {
      const totalPct = attempts.reduce((sum, a) => {
        const pct = a.totalMarks > 0 ? (a.score / a.totalMarks) * 100 : 0;
        return sum + pct;
      }, 0);
      overallScore = Math.round(totalPct / completedCount);
    }

    // 4) all exam results
    const recentResults = attempts.map((a) => ({
      attemptId: a._id,
      examTitle: a.exam?.title || "Unknown",
      subject: a.exam?.subject || "-",
      score: a.score,
      totalMarks: a.totalMarks,
      accuracy: a.accuracy ?? 0,
      timeTakenSeconds: a.timeTakenSeconds ?? 0,
      submittedAt: a.submittedAt || a.createdAt,
    }));

    // 5) student profile info
    const profile = await StudentProfile.findOne({ user: userId }).lean();

    return res.status(200).json({
      studentName: req.user.name,
      upcomingExam: upcomingExam
        ? {
            title: upcomingExam.title,
            subject: upcomingExam.subject,
            scheduledAt: upcomingExam.scheduledAt,
          }
        : null,
      completedCount,
      overallScore,
      recentResults,
      attendance: profile?.attendance ?? 0,
      avgScore: profile?.avgScore ?? overallScore,
    });
  } catch (error) {
    console.error("getStudentOverview error:", error);
    return res.status(500).json({ message: "Failed to load overview" });
  }
};

export const getMyStudentProfile = async (req, res) => {
	try {
		const userId = req.user._id;

		let profile = await StudentProfile.findOne({ user: userId });
		if (!profile) {
			profile = await StudentProfile.create({ user: userId });
		}

		return res.status(200).json({
			user: {
				_id: req.user._id,
				name: req.user.name,
				email: req.user.email,
				role: req.user.role,
			},
			profile: {
				rollNo: profile.rollNo || "",
				className: profile.className || "",
				phone: profile.phone || "",
				attendance: profile.attendance ?? 0,
				avgScore: profile.avgScore ?? 0,
			},
		});
	} catch (error) {
		return res.status(500).json({ message: "Failed to load student profile" });
	}
};

export const updateMyStudentProfile = async (req, res) => {
	try {
		const userId = req.user._id;
		const { name, email, rollNo, className, phone } = req.body;

		// ---- update User document (name / email) ----
		const user = await User.findById(userId);
		if (!user) return res.status(404).json({ message: "User not found" });

		if (typeof name === "string" && name.trim()) user.name = name.trim();

		if (typeof email === "string" && email.trim()) {
			const normalizedEmail = email.trim().toLowerCase();
			const duplicate = await User.findOne({
				email: normalizedEmail,
				_id: { $ne: userId },
			});
			if (duplicate) {
				return res.status(409).json({ message: "Email already in use" });
			}
			user.email = normalizedEmail;
		}

		await user.save();

		// ---- update / create StudentProfile document ----
		let profile = await StudentProfile.findOne({ user: userId });
		if (!profile) {
			profile = new StudentProfile({ user: userId });
		}

		if (typeof rollNo === "string") profile.rollNo = rollNo.trim();
		if (typeof className === "string") profile.className = className.trim();
		if (typeof phone === "string") profile.phone = phone.trim();

		await profile.save();

		return res.status(200).json({
			message: "Profile updated",
			user: {
				_id: user._id,
				name: user.name,
				email: user.email,
				role: user.role,
			},
			profile: {
				rollNo: profile.rollNo || "",
				className: profile.className || "",
				phone: profile.phone || "",
				attendance: profile.attendance ?? 0,
				avgScore: profile.avgScore ?? 0,
			},
		});
	} catch (error) {
		console.error("updateMyStudentProfile error:", error);
		return res.status(500).json({
			message: error.message || "Failed to update student profile",
		});
	}
};
