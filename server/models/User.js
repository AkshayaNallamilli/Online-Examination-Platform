// server/models/User.js
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },

    // ✅ Don't return password by default
    password: { type: String, required: true, minlength: 6, select: false },

    role: {
      type: String,
      enum: ["admin", "teacher", "student"],
      default: "student",
      required: true,
      index: true,
    },

    // ✅ block/unblock user
    isBlocked: { type: Boolean, default: false },
    blockedReason: { type: String, default: "" },

    // ✅ password reset token (optional) - store hash, not raw token
    passwordResetTokenHash: { type: String, default: null, select: false },
    passwordResetTokenExpires: { type: Date, default: null },
  },
  { timestamps: true }
);

// ✅ Hash password only when created/changed
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// ✅ Compare password during login
userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model("User", userSchema);