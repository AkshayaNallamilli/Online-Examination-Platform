import mongoose from "mongoose";

const questionSchema = new mongoose.Schema(
  {
    examId: { type: mongoose.Schema.Types.ObjectId, ref: "Exam", required: true },

    questionText: { type: String, required: true },
    type: { type: String, enum: ["MCQ", "ShortAnswer", "Writing"], default: "MCQ" },
    difficulty: { type: String, enum: ["Easy", "Medium", "Hard"], default: "Easy" },
    marks: { type: Number, default: 1 },

    // MCQ specific fields
    options: {
      type: [String],
      default: [],
    },
    correctIndex: { type: Number, min: -1, max: 3, default: -1 },

    // ShortAnswer/Writing specific fields
    modelAnswer: { type: String, default: "" }, // Sample or expected answer
    maxCharacters: { type: Number, default: 500 }, // Max length for answer

    explanation: { type: String, default: "" },
    tags: { type: [String], default: [] },

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

// ✅ Index for looking up questions by exam
questionSchema.index({ examId: 1 });

export default mongoose.model("Question", questionSchema);