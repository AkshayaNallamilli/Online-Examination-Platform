import User from "../models/User.js";

// GET /api/admin/users   OR  /api/users  (based on how you mount)
export const getAllUsers = async (req, res) => {
  try {
    const { role, q } = req.query;
    const filter = {};

    if (role) filter.role = role;

    if (q) {
      filter.$or = [
        { name: { $regex: q, $options: "i" } },
        { email: { $regex: q, $options: "i" } },
      ];
    }

    const users = await User.find(filter).select("-password").sort({ createdAt: -1 });
    res.json(users);
  } catch (e) {
    res.status(500).json({ message: "Failed to load users" });
  }
};

// POST /api/admin/users  (create teacher/student/admin)
export const createUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !role) {
      return res.status(400).json({ message: "Name, email, role are required" });
    }

    // ✅ if password not sent, give default (optional)
    const finalPassword = password || "User@123";

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) return res.status(409).json({ message: "Email already exists" });

    if (!["admin", "teacher", "student"].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    // ✅ IMPORTANT: do NOT hash here because model pre-save hashes it
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: finalPassword,
      role,
    });

    res.status(201).json({
      message: "User created",
      user: { _id: user._id, name: user.name, email: user.email, role: user.role, isBlocked: user.isBlocked },
      tempPassword: password ? undefined : finalPassword, // helpful for demo
    });
  } catch (e) {
    res.status(500).json({ message: "Failed to create user" });
  }
};

// PUT /api/admin/users/:id/role
export const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;

    if (!role || !["admin", "teacher", "student"].includes(role)) {
      return res.status(400).json({ message: "role must be admin/teacher/student" });
    }

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.role = role;
    await user.save();

    res.json({ message: "Role updated", user: { _id: user._id, role: user.role } });
  } catch (e) {
    res.status(500).json({ message: "Failed to update role" });
  }
};

// PATCH /api/admin/users/:id/block
export const blockUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });

    user.isBlocked = true;
    await user.save();

    res.json({ message: "User blocked", user });
  } catch (e) {
    res.status(500).json({ message: "Failed to block user" });
  }
};

// PATCH /api/admin/users/:id/unblock
export const unblockUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });

    user.isBlocked = false;
    await user.save();

    res.json({ message: "User unblocked", user });
  } catch (e) {
    res.status(500).json({ message: "Failed to unblock user" });
  }
};

// DELETE /api/admin/users/:id
export const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    await user.deleteOne();
    res.json({ message: "User deleted" });
  } catch (e) {
    res.status(500).json({ message: "Failed to delete user" });
  }
};
