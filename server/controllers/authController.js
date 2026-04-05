// server/controllers/authController.js
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import LoginAudit from "../models/LoginAudit.js";

const signToken = (user) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );
};

export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, password are required" });
    }

    // Basic validation
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "Invalid email format" });
    }

    // ✅ Public registration always creates students.
    // Only admins can assign other roles via the admin panel.
    const finalRole = "student";

    const userExist = await User.findOne({ email: email.toLowerCase() });
    if (userExist) {
      return res.status(400).json({ message: "User already exists" });
    }

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      role: finalRole,
    });

    return res.status(201).json({
      message: "Registered successfully",
      token: signToken(user),
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: "Registration failed" });
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    // ✅ IMPORTANT: password is select:false in schema, so you MUST add +password
    const user = await User.findOne({ email: email.toLowerCase() }).select("+password");

    if (!user) {
      // audit fail (no user)
      await LoginAudit.create({
        email: email.toLowerCase(),
        success: false,
        ip: req.ip,
        userAgent: req.headers["user-agent"] || "",
        reason: "invalid credentials (user not found)",
      });

      return res.status(401).json({ message: "Invalid credentials" });
    }

    // ✅ block check
    if (user.isBlocked) {
      await LoginAudit.create({
        user: user._id,
        email: user.email,
        success: false,
        ip: req.ip,
        userAgent: req.headers["user-agent"] || "",
        reason: user.blockedReason ? `blocked: ${user.blockedReason}` : "blocked",
      });

      return res.status(403).json({
        message: user.blockedReason
          ? `Account blocked: ${user.blockedReason}`
          : "Account blocked",
      });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      await LoginAudit.create({
        user: user._id,
        email: user.email,
        success: false,
        ip: req.ip,
        userAgent: req.headers["user-agent"] || "",
        reason: "invalid credentials (wrong password)",
      });

      return res.status(401).json({ message: "Invalid credentials" });
    }

    // ✅ role must exist
    if (!user.role) {
      await LoginAudit.create({
        user: user._id,
        email: user.email,
        success: false,
        ip: req.ip,
        userAgent: req.headers["user-agent"] || "",
        reason: "user role missing in DB",
      });

      return res.status(500).json({ message: "User role missing in DB. Fix user record." });
    }

    // ✅ audit success
    await LoginAudit.create({
      user: user._id,
      email: user.email,
      success: true,
      ip: req.ip,
      userAgent: req.headers["user-agent"] || "",
      reason: "login success",
    });

    // ✅ don't leak password back
    user.password = undefined;

    return res.status(200).json({
      message: "Login successful",
      token: signToken(user),
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    // optional: audit unexpected server error
    try {
      await LoginAudit.create({
        email: (email || "").toLowerCase(),
        success: false,
        ip: req.ip,
        userAgent: req.headers["user-agent"] || "",
        reason: `server error: ${error.message}`,
      });
    } catch (e) {
      // ignore audit failures
    }

    return res.status(500).json({ message: error.message });
  }
};