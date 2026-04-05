// server/routes/adminUserRoutes.js
import express from "express";
import { protect, allowRoles } from "../middleware/authMiddleware.js";

import {
  listUsers,
  listTeachers,
  createTeacher,
  blockUser,
  unblockUser,
  deleteUser,
} from "../controllers/adminController.js";

const router = express.Router();

// everything here is admin-only
router.use(protect, allowRoles("admin"));

router.get("/", listUsers);
router.get("/teachers", listTeachers);
router.post("/teachers", createTeacher);
router.patch("/:id/block", blockUser);
router.patch("/:id/unblock", unblockUser);
router.delete("/:id", deleteUser);

export default router;