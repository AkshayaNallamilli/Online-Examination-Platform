import bcrypt from "bcryptjs";
import crypto from "crypto";
import User from "../models/User.js";
import LoginAudit from "../models/LoginAudit.js";
import SecurityPolicy from "../models/SecurityPolicy.js";

// GET /api/admin/security/policy
export const getSecurityPolicy = async (req, res) => {
  let policy = await SecurityPolicy.findOne();
  if (!policy) policy = await SecurityPolicy.create({});
  res.json(policy);
};

// PUT /api/admin/security/policy
export const updateSecurityPolicy = async (req, res) => {
  let policy = await SecurityPolicy.findOne();
  if (!policy) policy = await SecurityPolicy.create({});

  const allowed = [
    "minPasswordLength",
    "requireUppercase",
    "requireNumber",
    "requireSpecialChar",
    "maxLoginAttempts",
    "lockMinutes",
  ];

  for (const key of allowed) {
    if (req.body[key] !== undefined) policy[key] = req.body[key];
  }

  await policy.save();
  res.json({ message: "Policy updated", policy });
};

// PATCH /api/admin/security/users/:id/lock
export const lockUser = async (req, res) => {
  const { id } = req.params;
  const { reason = "Locked by admin" } = req.body;

  const user = await User.findById(id);
  if (!user) return res.status(404).json({ message: "User not found" });

  user.isBlocked = true;
  user.blockedReason = reason;
  await user.save();

  res.json({ message: "User locked", user: { _id: user._id, isBlocked: user.isBlocked } });
};

// PATCH /api/admin/security/users/:id/unlock
export const unlockUser = async (req, res) => {
  const { id } = req.params;

  const user = await User.findById(id);
  if (!user) return res.status(404).json({ message: "User not found" });

  user.isBlocked = false;
  user.blockedReason = "";
  await user.save();

  res.json({ message: "User unlocked", user: { _id: user._id, isBlocked: user.isBlocked } });
};

// POST /api/admin/security/users/:id/reset-password
// Admin sets a new password directly
export const adminResetPassword = async (req, res) => {
  const { id } = req.params;
  const { newPassword } = req.body;

  if (!newPassword || newPassword.length < 6) {
    return res.status(400).json({ message: "newPassword must be at least 6 chars" });
  }

  const user = await User.findById(id).select("+password");
  if (!user) return res.status(404).json({ message: "User not found" });

  const salt = await bcrypt.genSalt(10);
  user.password = await bcrypt.hash(newPassword, salt);
  await user.save();

  res.json({ message: "Password reset successfully" });
};

// POST /api/admin/security/users/:id/reset-link
// Admin generates a one-time reset token (for email later)
export const generateResetLinkToken = async (req, res) => {
  const { id } = req.params;

  const user = await User.findById(id).select("+passwordResetTokenHash +passwordResetTokenExpires");
  if (!user) return res.status(404).json({ message: "User not found" });

  const rawToken = crypto.randomBytes(24).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");

  user.passwordResetTokenHash = tokenHash;
  user.passwordResetTokenExpires = new Date(Date.now() + 30 * 60 * 1000); // 30 min
  await user.save();

  // You can email this later. For now return it.
  res.json({
    message: "Reset token generated",
    token: rawToken,
    expiresAt: user.passwordResetTokenExpires,
  });
};

// GET /api/admin/security/login-history?limit=20
export const getLoginHistory = async (req, res) => {
  const limit = Number(req.query.limit || 20);

  const logs = await LoginAudit.find()
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate("user", "name email role");

  res.json(logs);
};