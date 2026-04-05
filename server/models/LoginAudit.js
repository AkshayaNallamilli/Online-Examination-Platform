import mongoose from "mongoose";

const loginAuditSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    email: { type: String, required: true },
    success: { type: Boolean, required: true },
    ip: { type: String, default: "" },
    userAgent: { type: String, default: "" },
    reason: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("LoginAudit", loginAuditSchema);