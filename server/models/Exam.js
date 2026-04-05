import mongoose from "mongoose";

const examSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    subject: { type: String, required: true },
    durationMinutes: { type: Number, required: true },
    totalMarks: { type: Number, required: true },

    // ✅ exam instructions + rules
    instructions: { type: String, default: "" },
    rules: {
      shuffleQuestions: { type: Boolean, default: true },
      shuffleOptions: { type: Boolean, default: true },
      backNavigation: { type: Boolean, default: true },
      instantResult: { type: Boolean, default: false },
      negativeMarking: { type: Boolean, default: false },
    },

    isPublished: { type: Boolean, default: false },

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    teacher: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },

    scheduledAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// ✅ Indexes for common queries
examSchema.index({ createdBy: 1 });
examSchema.index({ subject: 1 });
examSchema.index({ isPublished: 1 });

export default mongoose.model("Exam", examSchema);