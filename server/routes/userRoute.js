import express from "express";
import { protect, allowRoles } from "../middleware/authMiddleware.js";
import {
  getAllUsers,
  createUser,
  deleteUser,
  updateUserRole,
  blockUser,
  unblockUser,
} from "../controllers/userController.js";

const router = express.Router();

// ✅ Admin only (all these routes)
router.get("/", protect, allowRoles("admin"), getAllUsers);

router.post("/", protect, allowRoles("admin"), createUser);

router.put("/:id/role", protect, allowRoles("admin"), updateUserRole);

// ✅ block/unblock (optional but recommended)
router.patch("/:id/block", protect, allowRoles("admin"), blockUser);
router.patch("/:id/unblock", protect, allowRoles("admin"), unblockUser);

router.delete("/:id", protect, allowRoles("admin"), deleteUser);

export default router;
