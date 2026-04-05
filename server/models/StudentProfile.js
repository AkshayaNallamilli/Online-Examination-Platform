import mongoose from "mongoose";

const studentProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", unique: true, required: true },

    rollNo: { type: String, default: "" },
    className: { type: String, default: "" },
    phone: { type: String, default: "" },

    attendance: { type: Number, default: 0 }, // %
    avgScore: { type: Number, default: 0 },   // %
  },
  { timestamps: true }
);

export default mongoose.model("StudentProfile", studentProfileSchema);
