import express from "express";
import { protect, allowRoles } from "../middleware/authMiddleware.js";
import { upload } from "../config/multer.js";

// USERS + REPORTS + SETTINGS + OVERVIEW
import {
  getAdminOverview,
  createTeacher,
  createStudent,
  listUsers,
  blockUser,
  unblockUser,
  deleteUser,
  reportSummary,
  getSettings,
  updateSettings,
} from "../controllers/adminController.js";

// BULK IMPORT
import { bulkImportTeachers, bulkImportStudents } from "../controllers/bulkImportController.js";

// EXAMS
import {
  createExamAdmin,
  listExamsAdmin,
  assignTeacherAdmin,
  setScheduleAdmin,
  publishToggleAdmin,
  deleteExamAdmin,
} from "../controllers/adminExamController.js";

const router = express.Router();

// ✅ protect everything in this router (admin-only)
router.use(protect, allowRoles("admin"));

// =========================
// OVERVIEW
// =========================
router.get("/overview", getAdminOverview);

// =========================
// SECURITY
// =========================
router.get("/security/policy", (req, res) => {
  res.json({
    passwordPolicy: {
      minLength: 6,
      lockout: false,
    },
  });
});

// =========================
// USERS
// =========================
router.post("/teachers", createTeacher);
router.post("/teachers/bulk-import", upload.single("file"), bulkImportTeachers);
router.post("/students", createStudent);
router.post("/students/bulk-import", upload.single("file"), bulkImportStudents);
router.get("/users", listUsers);
router.patch("/users/:id/block", blockUser);
router.patch("/users/:id/unblock", unblockUser);
router.delete("/users/:id", deleteUser);

// =========================
// EXAMS
// =========================
router.get("/exams", listExamsAdmin);
router.post("/exams", createExamAdmin);

router.patch("/exams/:id/assign-teacher", assignTeacherAdmin);
router.patch("/exams/:id/schedule", setScheduleAdmin);

// publish / unpublish toggle
router.patch("/exams/:id/publish", publishToggleAdmin);

router.delete("/exams/:id", deleteExamAdmin);

// =========================
// REPORTS
// =========================
router.get("/reports/summary", reportSummary);

// =========================
// SETTINGS
// =========================
router.get("/settings", getSettings);
router.put("/settings", updateSettings);

export default router;