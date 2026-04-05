// server/models/Settings.js
import mongoose from "mongoose";

const settingsSchema = new mongoose.Schema(
  {
    // =========================
    // App / Branding (Exam Platform)
    // =========================
    siteName: { type: String, default: "Online Examination Platform" },
    logoUrl: { type: String, default: "" },

    // exam rules
    allowRetake: { type: Boolean, default: false },
    showAnswersAfterSubmit: { type: Boolean, default: false },
    passPercentage: { type: Number, default: 35, min: 0, max: 100 },

    // time/grading rules
    defaultExamDurationMinutes: { type: Number, default: 30, min: 1 },
    negativeMarking: { type: Boolean, default: false },
    negativeMarksPerQuestion: { type: Number, default: 0, min: 0 },

    // UI / branding
    primaryColor: { type: String, default: "#1e3a8a" },
    supportEmail: { type: String, default: "" },

    // =========================
    // Federated / Output Settings
    // =========================
    includePatientCount: { type: Boolean, default: true },
    includePatientId: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.models.Settings || mongoose.model("Settings", settingsSchema);