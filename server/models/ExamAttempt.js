import mongoose from "mongoose";

const attemptSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    exam: { type: mongoose.Schema.Types.ObjectId, ref: "Exam", required: true },

    submittedAt: { type: Date, default: Date.now },
    timeTakenSeconds: { type: Number, default: 0 },

    totalQuestions: { type: Number, default: 0 },
    correctCount: { type: Number, default: 0 },
    wrongCount: { type: Number, default: 0 },
    unansweredCount: { type: Number, default: 0 },

    score: { type: Number, default: 0 },
    totalMarks: { type: Number, default: 0 },
    accuracy: { type: Number, default: 0 },

    review: [
      {
        questionId: { type: mongoose.Schema.Types.ObjectId, ref: "Question" },
        questionText: String,
        options: [String],
        correctAnswer: String,
        selectedAnswer: { type: String, default: null },
        isCorrect: { type: Boolean, default: false },
        marks: { type: Number, default: 1 },
      },
    ],
  },
  { timestamps: true }
);

// ✅ one attempt per student per exam
attemptSchema.index({ student: 1, exam: 1 }, { unique: true });

export default mongoose.model("ExamAttempt", attemptSchema);