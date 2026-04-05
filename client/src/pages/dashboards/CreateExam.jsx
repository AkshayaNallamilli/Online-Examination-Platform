import React, { useMemo, useState } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";

import DashboardLayout from "./DashboardLayout";
import "./dashboard.css";

import {
  FaHome,
  FaPlusCircle,
  FaClipboardCheck,
  FaUsers,
  FaChartLine,
  FaBook,
  FaFileAlt,
  FaSave,
  FaUser,
} from "react-icons/fa";

import { getToken, getUser } from "../../auth/auth"; // ✅ adjust if your path differs

export default function CreateExam() {
  const menu = useMemo(
    () => [
      { label: "Overview", path: "/dashboard/teacher", icon: <FaHome size={18} /> },
      {
        label: "Create Exam",
        path: "/dashboard/teacher/create-exam",
        icon: <FaPlusCircle size={18} />,
      },
      {
        label: "Students",
        path: "/dashboard/teacher/students",
        icon: <FaUsers size={18} />,
      },
      {
        label: "Reports",
        path: "/dashboard/teacher/reports",
        icon: <FaChartLine size={18} />,
      },
      {
        label: "Question Bank",
        path: "/dashboard/teacher/question-bank",
        icon: <FaBook size={18} />,
      },
      {
        label: "Profile",
        path: "/dashboard/teacher/profile",
        icon: <FaUser size={18} />,
      },
    ],
    []
  );

  const [form, setForm] = useState({
    title: "",
    subject: "",
    className: "",
    instructions: "",
    date: "",
    startTime: "",
    duration: "60",
    totalMarks: "100",
    passMarks: "40",
    negativeMarking: false,
    negativePerQuestion: "0.25",
    shuffleQuestions: true,
    shuffleOptions: true,
    showResultInstantly: false,
    allowBackNavigation: true,
    status: "draft",
  });

  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const onChange = (key, value) => {
    setForm((p) => ({ ...p, [key]: value }));
  };

  const validate = () => {
    const e = {};

    if (!form.title.trim()) e.title = "Exam title is required";
    if (!form.subject.trim()) e.subject = "Subject is required";
    if (!form.className.trim()) e.className = "Class/Section is required";
    if (!form.date) e.date = "Exam date is required";
    if (!form.startTime) e.startTime = "Start time is required";

    const duration = Number(form.duration);
    if (!duration || duration < 5) e.duration = "Duration must be at least 5 mins";

    const total = Number(form.totalMarks);
    if (!total || total <= 0) e.totalMarks = "Total marks must be > 0";

    const pass = Number(form.passMarks);
    if (pass < 0 || pass > total) e.passMarks = "Pass marks must be between 0 and total marks";

    if (form.negativeMarking) {
      const neg = Number(form.negativePerQuestion);
      if (Number.isNaN(neg) || neg < 0) e.negativePerQuestion = "Enter a valid negative mark value";
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // ✅ UPDATED SUBMIT: calls backend
  const onSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const token = getToken();
    const user = getUser();

    if (!token || !user) {
      toast.error("Please login first");
      return;
    }

    // ✅ Only teacher should create exam
    if (String(user.role).toLowerCase() !== "teacher") {
      toast.error("Only Teacher can create exam");
      return;
    }

    try {
      setSaving(true);

      // ✅ send correct payload
      const payload = {
        title: form.title,
        subject: form.subject,
        className: form.className,
        instructions: form.instructions,
        date: form.date,
        startTime: form.startTime,
        durationMinutes: Number(form.duration),
        totalMarks: Number(form.totalMarks),
        passMarks: Number(form.passMarks),
        negativeMarking: form.negativeMarking,
        negativePerQuestion: Number(form.negativePerQuestion),
        shuffleQuestions: form.shuffleQuestions,
        shuffleOptions: form.shuffleOptions,
        showResultInstantly: form.showResultInstantly,
        allowBackNavigation: form.allowBackNavigation,
        status: form.status,
      };

      const res = await axios.post("http://localhost:8000/api/exams", payload, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      toast.success(res.data?.message || "Exam created successfully!");

      // OPTIONAL: reset form after success
      // setForm((p) => ({ ...p, title: "", subject: "", className: "", instructions: "" }));

    } catch (err) {
      toast.error(err.response?.data?.message || "Exam create failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      title="Teacher Panel"
      subtitle="Create a new exam with schedule, rules, and settings."
      role="Teacher"
      menu={menu}
    >
      <div className="pageHeaderRow">
        <div>
          <h2 className="pageTitle">Create Exam</h2>
          <p className="pageSubTitle">Fill the details below to create an exam.</p>
        </div>
      </div>

      <div className="createExamGrid">
        <form className="formCard" onSubmit={onSubmit}>
          <div className="formSectionTitle">
            <FaFileAlt size={16} /> Exam Details
          </div>

          <div className="formRow">
            <div className="field">
              <label className="label">Exam Title</label>
              <input
                className={`input ${errors.title ? "inputError" : ""}`}
                value={form.title}
                onChange={(e) => onChange("title", e.target.value)}
                placeholder="e.g., Data Structures Mid-1"
              />
              {errors.title && <div className="errorText">{errors.title}</div>}
            </div>

            <div className="field">
              <label className="label">Subject</label>
              <input
                className={`input ${errors.subject ? "inputError" : ""}`}
                value={form.subject}
                onChange={(e) => onChange("subject", e.target.value)}
                placeholder="e.g., DSA"
              />
              {errors.subject && <div className="errorText">{errors.subject}</div>}
            </div>
          </div>

          <div className="formRow">
            <div className="field">
              <label className="label">Class / Section</label>
              <input
                className={`input ${errors.className ? "inputError" : ""}`}
                value={form.className}
                onChange={(e) => onChange("className", e.target.value)}
                placeholder="e.g., CSE 2-A"
              />
              {errors.className && <div className="errorText">{errors.className}</div>}
            </div>

            <div className="field">
              <label className="label">Status</label>
              <select
                className="input"
                value={form.status}
                onChange={(e) => onChange("status", e.target.value)}
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
          </div>

          <div className="formSectionTitle" style={{ marginTop: 14 }}>
            <FaPlusCircle size={16} /> Schedule
          </div>

          <div className="formRow">
            <div className="field">
              <label className="label">Exam Date</label>
              <input
                type="date"
                className={`input ${errors.date ? "inputError" : ""}`}
                value={form.date}
                onChange={(e) => onChange("date", e.target.value)}
              />
              {errors.date && <div className="errorText">{errors.date}</div>}
            </div>

            <div className="field">
              <label className="label">Start Time</label>
              <input
                type="time"
                className={`input ${errors.startTime ? "inputError" : ""}`}
                value={form.startTime}
                onChange={(e) => onChange("startTime", e.target.value)}
              />
              {errors.startTime && <div className="errorText">{errors.startTime}</div>}
            </div>
          </div>

          <div className="formRow">
            <div className="field">
              <label className="label">Duration (mins)</label>
              <input
                type="number"
                className={`input ${errors.duration ? "inputError" : ""}`}
                value={form.duration}
                onChange={(e) => onChange("duration", e.target.value)}
                min="5"
              />
              {errors.duration && <div className="errorText">{errors.duration}</div>}
            </div>

            <div className="field">
              <label className="label">Total Marks</label>
              <input
                type="number"
                className={`input ${errors.totalMarks ? "inputError" : ""}`}
                value={form.totalMarks}
                onChange={(e) => onChange("totalMarks", e.target.value)}
                min="1"
              />
              {errors.totalMarks && <div className="errorText">{errors.totalMarks}</div>}
            </div>
          </div>

          <div className="formRow">
            <div className="field">
              <label className="label">Pass Marks</label>
              <input
                type="number"
                className={`input ${errors.passMarks ? "inputError" : ""}`}
                value={form.passMarks}
                onChange={(e) => onChange("passMarks", e.target.value)}
                min="0"
              />
              {errors.passMarks && <div className="errorText">{errors.passMarks}</div>}
            </div>

            <div className="field">
              <label className="label">Instructions</label>
              <textarea
                className="textarea"
                value={form.instructions}
                onChange={(e) => onChange("instructions", e.target.value)}
                placeholder="Write exam instructions..."
                rows={3}
              />
            </div>
          </div>

          <div className="formSectionTitle" style={{ marginTop: 14 }}>
            <FaClipboardCheck size={16} /> Rules & Settings
          </div>

          <div className="checkGrid">
            <label className="check">
              <input
                type="checkbox"
                checked={form.shuffleQuestions}
                onChange={(e) => onChange("shuffleQuestions", e.target.checked)}
              />
              Shuffle Questions
            </label>

            <label className="check">
              <input
                type="checkbox"
                checked={form.shuffleOptions}
                onChange={(e) => onChange("shuffleOptions", e.target.checked)}
              />
              Shuffle Options
            </label>

            <label className="check">
              <input
                type="checkbox"
                checked={form.allowBackNavigation}
                onChange={(e) => onChange("allowBackNavigation", e.target.checked)}
              />
              Allow Back Navigation
            </label>

            <label className="check">
              <input
                type="checkbox"
                checked={form.showResultInstantly}
                onChange={(e) => onChange("showResultInstantly", e.target.checked)}
              />
              Show Result Instantly
            </label>

            <label className="check">
              <input
                type="checkbox"
                checked={form.negativeMarking}
                onChange={(e) => onChange("negativeMarking", e.target.checked)}
              />
              Negative Marking
            </label>
          </div>

          {form.negativeMarking && (
            <div className="formRow" style={{ marginTop: 10 }}>
              <div className="field">
                <label className="label">Negative marks per wrong answer</label>
                <input
                  type="number"
                  step="0.01"
                  className={`input ${errors.negativePerQuestion ? "inputError" : ""}`}
                  value={form.negativePerQuestion}
                  onChange={(e) => onChange("negativePerQuestion", e.target.value)}
                />
                {errors.negativePerQuestion && (
                  <div className="errorText">{errors.negativePerQuestion}</div>
                )}
              </div>
              <div className="field" />
            </div>
          )}

          <div className="formActions">
            <button type="submit" className="primaryBtnWide" disabled={saving}>
              <FaSave size={14} /> {saving ? "Saving..." : "Save Exam"}
            </button>
          </div>
        </form>

        <div className="previewCard">
          <div className="formSectionTitle">
            <FaBook size={16} /> Preview
          </div>

          <div className="previewBox">
            <div className="previewTitle">{form.title || "Exam Title"}</div>

            <div className="previewRow">
              <span className="previewLabel">Subject</span>
              <span className="previewValue">{form.subject || "-"}</span>
            </div>

            <div className="previewRow">
              <span className="previewLabel">Class</span>
              <span className="previewValue">{form.className || "-"}</span>
            </div>

            <div className="previewRow">
              <span className="previewLabel">Schedule</span>
              <span className="previewValue">
                {form.date ? `${form.date} ${form.startTime || ""}` : "-"}
              </span>
            </div>

            <div className="previewRow">
              <span className="previewLabel">Duration</span>
              <span className="previewValue">{form.duration} mins</span>
            </div>

            <div className="previewRow">
              <span className="previewLabel">Marks</span>
              <span className="previewValue">
                {form.totalMarks} total / {form.passMarks} pass
              </span>
            </div>

            <div className="previewRow">
              <span className="previewLabel">Status</span>
              <span className="previewValue">{form.status}</span>
            </div>

            <div className="previewRules">
              <div className="previewRulesTitle">Rules</div>
              <ul className="previewList">
                <li>Shuffle Questions: {form.shuffleQuestions ? "Yes" : "No"}</li>
                <li>Shuffle Options: {form.shuffleOptions ? "Yes" : "No"}</li>
                <li>Back Navigation: {form.allowBackNavigation ? "Yes" : "No"}</li>
                <li>Instant Result: {form.showResultInstantly ? "Yes" : "No"}</li>
                <li>
                  Negative Marking:{" "}
                  {form.negativeMarking ? `Yes (${form.negativePerQuestion})` : "No"}
                </li>
              </ul>
            </div>

            <div className="previewRules">
              <div className="previewRulesTitle">Instructions</div>
              <div className="previewText">{form.instructions || "—"}</div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
