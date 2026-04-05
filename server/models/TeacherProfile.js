import mongoose from "mongoose";

const teacherProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", unique: true, required: true },

    phone: { type: String, default: "" },
    department: { type: String, default: "" },
    designation: { type: String, default: "" },
    experience: { type: String, default: "" },
    bio: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("TeacherProfile", teacherProfileSchema);
