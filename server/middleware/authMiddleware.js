import jwt from "jsonwebtoken";
import User from "../models/User.js";

// ✅ Protect routes (JWT) — single canonical implementation
export const protect = async (req, res, next) => {
  try {
    const auth = req.headers.authorization || "";

    if (!auth.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Not authorized, no token" });
    }

    const token = auth.split(" ")[1];
    if (!token) {
      return res.status(401).json({ message: "Not authorized, no token" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    if (user.isBlocked) {
      return res.status(403).json({ message: "Account is blocked" });
    }

    req.user = user;
    next();
  } catch (e) {
    return res.status(401).json({ message: "Not authorized, token failed" });
  }
};

// ✅ Admin-only access
export const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === "admin") return next();
  return res.status(403).json({ message: "Admin only" });
};

// ✅ Role-based access control — normalizes to lowercase
export const allowRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return res.status(401).json({ message: "Not authorized" });
    }

    if (!roles.includes(req.user.role.toLowerCase())) {
      return res.status(403).json({ message: "Forbidden: insufficient role" });
    }

    next();
  };
};
