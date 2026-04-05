import express from "express";
import { protect, adminOnly } from "../middleware/authMiddleware.js";
import {
  getSecurityPolicy,
  updateSecurityPolicy,
  lockUser,
  unlockUser,
  adminResetPassword,
  generateResetLinkToken,
  getLoginHistory,
} from "../controllers/adminSecurityController.js";

const router = express.Router();

// Policy
router.get("/security/policy", protect, adminOnly, getSecurityPolicy);
router.put("/security/policy", protect, adminOnly, updateSecurityPolicy);

// User security actions
router.patch("/security/users/:id/lock", protect, adminOnly, lockUser);
router.patch("/security/users/:id/unlock", protect, adminOnly, unlockUser);
router.post("/security/users/:id/reset-password", protect, adminOnly, adminResetPassword);
router.post("/security/users/:id/reset-link", protect, adminOnly, generateResetLinkToken);

// Login history
router.get("/security/login-history", protect, adminOnly, getLoginHistory);

export default router;