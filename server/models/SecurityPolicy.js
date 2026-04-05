import mongoose from "mongoose";

const securityPolicySchema = new mongoose.Schema(
  {
    minPasswordLength: { type: Number, default: 6 },
    requireUppercase: { type: Boolean, default: false },
    requireNumber: { type: Boolean, default: false },
    requireSpecialChar: { type: Boolean, default: false },

    maxLoginAttempts: { type: Number, default: 5 }, // optional
    lockMinutes: { type: Number, default: 15 },     // optional
  },
  { timestamps: true }
);

export default mongoose.model("SecurityPolicy", securityPolicySchema);