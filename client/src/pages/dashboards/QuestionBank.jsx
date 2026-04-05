// client/src/pages/dashboards/QuestionBank.jsx
import React, { useEffect, useMemo, useState } from "react";
import DashboardLayout from "./DashboardLayout";
import QuestionUpload from "./QuestionUpload";
import "./dashboard.css";
import toast from "react-hot-toast";
import { api } from "../../api";

import {
  FaHome,
  FaBook,
  FaPlusCircle,
  FaEdit,
  FaTrash,
  FaSearch,
  FaFilter,
  FaSave,
  FaTimes,
  FaUsers,
  FaChartLine,
  FaUser,
  FaUpload,
} from "react-icons/fa";

const emptyForm = {
  questionText: "",
  type: "MCQ",
  difficulty: "Easy",
  marks: "1",
  options: ["", "", "", ""],
  correctIndex: 0,
  modelAnswer: "",
  maxCharacters: "500",
  explanation: "",
  tags: "",
};

export default function QuestionBank() {
  const menu = useMemo(
    () => [
      { label: "Overview", path: "/dashboard/teacher", icon: <FaHome size={18} /> },
      { label: "Create Exam", path: "/dashboard/teacher/create-exam", icon: <FaPlusCircle size={18} /> },
      { label: "Students", path: "/dashboard/teacher/students", icon: <FaUsers size={18} /> },
      { label: "Reports", path: "/dashboard/teacher/reports", icon: <FaChartLine size={18} /> },
      { label: "Question Bank", path: "/dashboard/teacher/question-bank", icon: <FaBook size={18} /> },
      { label: "Profile", path: "/dashboard/teacher/profile", icon: <FaUser size={18} /> },
    ],
    []
  );

  // filters/search
  const [query, setQuery] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [activeTab, setActiveTab] = useState("manual"); // manual | bulk

  // exams dropdown
  const [exams, setExams] = useState([]);
  const [selectedExamId, setSelectedExamId] = useState("");

  // questions list from DB (per exam)
  const [questions, setQuestions] = useState([]);

  // form state
  const [form, setForm] = useState(emptyForm);
  const [mode, setMode] = useState("add"); // add | edit
  const [editingId, setEditingId] = useState(null);
  const [errors, setErrors] = useState({});
  const [loadingExams, setLoadingExams] = useState(true);
  const [loadingQuestions, setLoadingQuestions] = useState(false);

  // -----------------------------
  // Load exams
  // -----------------------------
  useEffect(() => {
    const fetchExams = async () => {
      setLoadingExams(true);
      try {
        const res = await api.get("/exams");
        const data = res.data;
        const list = Array.isArray(data) ? data : Array.isArray(data?.exams) ? data.exams : [];

        setExams(list);

        // auto-select first exam if not selected
        if (!selectedExamId && list.length) {
          setSelectedExamId(list[0]._id);
        }
      } catch (err) {
        console.log(err);
        toast.error(err.response?.data?.message || "Failed to load exams");
      } finally {
        setLoadingExams(false);
      }
    };

    fetchExams();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // -----------------------------
  // Load questions for selected exam
  // -----------------------------
  useEffect(() => {
    const fetchQuestions = async () => {
      if (!selectedExamId) {
        setQuestions([]);
        return;
      }

      setLoadingQuestions(true);
      try {
        const res = await api.get(`/questions?examId=${selectedExamId}`);
        setQuestions(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.log(err);
        toast.error(err.response?.data?.message || "Failed to load questions");
      } finally {
        setLoadingQuestions(false);
      }
    };

    fetchQuestions();
  }, [selectedExamId]);

  // -----------------------------
  // Helpers
  // -----------------------------
  const validate = () => {
    const e = {};
    if (!selectedExamId) e.examId = "Select an exam first";
    if (!form.questionText.trim()) e.questionText = "Question is required";
    if (!form.marks || Number(form.marks) <= 0) e.marks = "Marks must be > 0";

    if (form.type === "MCQ") {
      const filledOptions = form.options.map((x) => x.trim());
      const empty = filledOptions.some((x) => !x);
      if (empty) e.options = "All 4 options are required";
      if (form.correctIndex < 0 || form.correctIndex > 3) e.correctIndex = "Select the correct option";
    } else if (form.type === "ShortAnswer" || form.type === "Writing") {
      if (!form.modelAnswer.trim()) e.modelAnswer = "Model answer is required";
      if (!form.maxCharacters || Number(form.maxCharacters) <= 0) e.maxCharacters = "Max characters must be > 0";
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const resetForm = () => {
    setForm(emptyForm);
    setErrors({});
    setMode("add");
    setEditingId(null);
  };

  const handleUploadSuccess = () => {
    // Refresh questions list after successful bulk upload
    if (selectedExamId) {
      const fetchQuestions = async () => {
        setLoadingQuestions(true);
        try {
          const res = await api.get(`/questions?examId=${selectedExamId}`);
          setQuestions(Array.isArray(res.data) ? res.data : []);
          toast.success("Questions imported successfully!");
        } catch (err) {
          console.log(err);
          toast.error("Error refreshing questions list");
        } finally {
          setLoadingQuestions(false);
        }
      };
      fetchQuestions();
    }
    // Switch back to manual tab to show the updated list
    setActiveTab("manual");
  };

  const setOption = (idx, val) => {
    setForm((p) => {
      const next = [...p.options];
      next[idx] = val;
      return { ...p, options: next };
    });
  };

  // -----------------------------
  // Filters
  // -----------------------------
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    return questions.filter((item) => {
      const tags = Array.isArray(item.tags) ? item.tags : [];
      const idStr = String(item._id || item.id || "").toLowerCase();
      const qText = String(item.questionText || "").toLowerCase();

      const matchesQuery =
        !q ||
        qText.includes(q) ||
        tags.join(" ").toLowerCase().includes(q) ||
        idStr.includes(q);

      const matchesDifficulty = difficultyFilter === "All" ? true : item.difficulty === difficultyFilter;
      const matchesType = typeFilter === "All" ? true : item.type === typeFilter;

      return matchesQuery && matchesDifficulty && matchesType;
    });
  }, [questions, query, difficultyFilter, typeFilter]);

  // -----------------------------
  // Save (create / update)
  // -----------------------------
  const onSave = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      examId: selectedExamId,
      questionText: form.questionText.trim(),
      type: form.type,
      difficulty: form.difficulty,
      marks: Number(form.marks),
      explanation: form.explanation.trim(),
      tags: form.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    };

    // Type-specific fields
    if (form.type === "MCQ") {
      payload.options = form.options.map((x) => x.trim());
      payload.correctIndex = Number(form.correctIndex);
    } else {
      payload.modelAnswer = form.modelAnswer.trim();
      payload.maxCharacters = Number(form.maxCharacters);
    }

    try {
      if (mode === "edit" && editingId) {
        // If you want edit support in backend, you can add PUT endpoint later.
        // For now: we’ll do delete + create (simple).
        await api.delete(`/questions/${editingId}`);
        await api.post("/questions", payload);
        toast.success("Question updated");
      } else {
        await api.post("/questions", payload);
        toast.success("Question saved");
      }

      // refresh list
      const res = await api.get(`/questions?examId=${selectedExamId}`);
      setQuestions(Array.isArray(res.data) ? res.data : []);
      resetForm();
    } catch (err) {
      console.log(err);
      toast.error(err.response?.data?.message || "Failed to save question");
    }
  };

  // -----------------------------
  // Edit / Delete
  // -----------------------------
  const onEdit = (q) => {
    setMode("edit");
    setEditingId(q._id);
    setErrors({});
    setForm({
      questionText: q.questionText || "",
      type: q.type || "MCQ",
      difficulty: q.difficulty || "Easy",
      marks: String(q.marks ?? 1),
      options: Array.isArray(q.options) && q.options.length ? q.options : ["", "", "", ""],
      correctIndex: q.correctIndex ?? -1,
      modelAnswer: q.modelAnswer || "",
      maxCharacters: String(q.maxCharacters ?? 500),
      explanation: q.explanation || "",
      tags: Array.isArray(q.tags) ? q.tags.join(", ") : "",
    });
  };

  const onDelete = async (id) => {
    const ok = window.confirm("Delete this question?");
    if (!ok) return;

    try {
      await api.delete(`/questions/${id}`);
      toast.success("Question deleted");
      setQuestions((prev) => prev.filter((x) => x._id !== id));
      if (editingId === id) resetForm();
    } catch (err) {
      console.log(err);
      toast.error(err.response?.data?.message || "Failed to delete");
    }
  };

  // -----------------------------
  // UI
  // -----------------------------
  return (
    <DashboardLayout
      title="Teacher Panel"
      subtitle="Create and manage your question bank."
      role="Teacher"
      menu={menu}
    >
      <div className="pageHeaderRow">
        <div>
          <h2 className="pageTitle">Question Bank</h2>
          <p className="pageSubTitle">Add, edit, search, and organize questions (per exam).</p>
        </div>

        <div className="controls">
          <div className="selectBox" style={{ minWidth: 260 }}>
            <FaFilter size={14} />
            <select
              className="select"
              value={selectedExamId}
              onChange={(e) => setSelectedExamId(e.target.value)}
              disabled={loadingExams}
              title="Select exam"
            >
              {!exams.length && <option value="">No exams found</option>}
              {exams.map((ex) => (
                <option key={ex._id} value={ex._id}>
                  {ex.title} • {ex.subject}
                </option>
              ))}
            </select>
          </div>

          <div className="searchBox">
            <FaSearch size={14} />
            <input
              className="searchInput"
              placeholder="Search question, tag, or ID"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <div className="selectBox">
            <FaFilter size={14} />
            <select
              className="select"
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
            >
              <option value="All">All Difficulty</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>

          <div className="selectBox">
            <FaFilter size={14} />
            <select className="select" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
              <option value="All">All Types</option>
              <option value="MCQ">MCQ</option>
              <option value="ShortAnswer">Short Answer</option>
              <option value="Writing">Writing/Essay</option>
            </select>
          </div>
        </div>
      </div>

      {errors.examId && <div className="errorText" style={{ marginBottom: 10 }}>{errors.examId}</div>}

      {/* Tabs */}
      <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
        <button
          onClick={() => setActiveTab("manual")}
          style={{
            padding: "10px 16px",
            borderRadius: 10,
            border: "none",
            cursor: "pointer",
            fontWeight: 700,
            fontSize: 13,
            background: activeTab === "manual" ? "rgba(59, 130, 246, 0.2)" : "rgba(255, 255, 255, 0.08)",
            color: activeTab === "manual" ? "#60a5fa" : "rgba(255, 255, 255, 0.7)",
            borderBottom: activeTab === "manual" ? "2px solid #3b82f6" : "none",
            transition: "all 0.2s ease",
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <FaPlusCircle size={14} /> Add Manually
        </button>
        <button
          onClick={() => setActiveTab("bulk")}
          style={{
            padding: "10px 16px",
            borderRadius: 10,
            border: "none",
            cursor: "pointer",
            fontWeight: 700,
            fontSize: 13,
            background: activeTab === "bulk" ? "rgba(59, 130, 246, 0.2)" : "rgba(255, 255, 255, 0.08)",
            color: activeTab === "bulk" ? "#60a5fa" : "rgba(255, 255, 255, 0.7)",
            borderBottom: activeTab === "bulk" ? "2px solid #3b82f6" : "none",
            transition: "all 0.2s ease",
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <FaUpload size={14} /> Bulk Upload (PDF/DOC)
        </button>
      </div>

      {activeTab === "manual" ? (
        // Manual Add Mode
        <div className="qbGrid">
        <form className="qbFormCard" onSubmit={onSave}>
          <div className="formSectionTitle">
            <FaPlusCircle size={16} /> {mode === "edit" ? "Edit Question" : "Add Question"}
          </div>

          <div className="formRow">
            <div className="field" style={{ gridColumn: "1 / -1" }}>
              <label className="label">Question</label>
              <textarea
                className={`textarea ${errors.questionText ? "inputError" : ""}`}
                rows={3}
                value={form.questionText}
                onChange={(e) => setForm((p) => ({ ...p, questionText: e.target.value }))}
                placeholder="Write your question here..."
              />
              {errors.questionText && <div className="errorText">{errors.questionText}</div>}
            </div>
          </div>

          <div className="formRow">
            <div className="field">
              <label className="label">Type</label>
              <select className="input" value={form.type} onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}>
                <option value="MCQ">MCQ (Multiple Choice)</option>
                <option value="ShortAnswer">Short Answer</option>
                <option value="Writing">Writing/Essay</option>
              </select>
            </div>

            <div className="field">
              <label className="label">Difficulty</label>
              <select
                className="input"
                value={form.difficulty}
                onChange={(e) => setForm((p) => ({ ...p, difficulty: e.target.value }))}
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
          </div>

          <div className="formRow">
            <div className="field">
              <label className="label">Marks</label>
              <input
                type="number"
                className={`input ${errors.marks ? "inputError" : ""}`}
                value={form.marks}
                onChange={(e) => setForm((p) => ({ ...p, marks: e.target.value }))}
                min="1"
              />
              {errors.marks && <div className="errorText">{errors.marks}</div>}
            </div>

            <div className="field">
              <label className="label">Tags (comma separated)</label>
              <input
                className="input"
                value={form.tags}
                onChange={(e) => setForm((p) => ({ ...p, tags: e.target.value }))}
                placeholder="e.g., DSA, Arrays, Basics"
              />
            </div>
          </div>

          {form.type === "MCQ" ? (
            <>
              <div className="formSectionTitle" style={{ marginTop: 14 }}>
                <FaBook size={16} /> Options
              </div>

              <div className="mcqGrid">
                {[0, 1, 2, 3].map((idx) => (
                  <div className="mcqOption" key={idx}>
                    <div className="mcqHead">
                      <div className="mcqLabel">Option {idx + 1}</div>
                      <label className="radioWrap">
                        <input
                          type="radio"
                          name="correct"
                          checked={Number(form.correctIndex) === idx}
                          onChange={() => setForm((p) => ({ ...p, correctIndex: idx }))}
                        />
                        Correct
                      </label>
                    </div>
                    <input
                      className="input"
                      value={form.options[idx]}
                      onChange={(e) => setOption(idx, e.target.value)}
                      placeholder={`Type option ${idx + 1}`}
                    />
                  </div>
                ))}
              </div>

              {errors.options && (
                <div className="errorText" style={{ marginTop: 8 }}>
                  {errors.options}
                </div>
              )}
              {errors.correctIndex && (
                <div className="errorText" style={{ marginTop: 8 }}>
                  {errors.correctIndex}
                </div>
              )}
            </>
          ) : (
            <>
              <div className="formSectionTitle" style={{ marginTop: 14 }}>
                <FaBook size={16} /> Answer Details
              </div>

              <div className="formRow">
                <div className="field" style={{ gridColumn: "1 / -1" }}>
                  <label className="label">Model Answer / Expected Response</label>
                  <textarea
                    className={`textarea ${errors.modelAnswer ? "inputError" : ""}`}
                    rows={3}
                    value={form.modelAnswer}
                    onChange={(e) => setForm((p) => ({ ...p, modelAnswer: e.target.value }))}
                    placeholder={`Provide a sample or model answer for teachers to reference...`}
                  />
                  {errors.modelAnswer && <div className="errorText">{errors.modelAnswer}</div>}
                </div>
              </div>

              <div className="formRow">
                <div className="field">
                  <label className="label">Max Characters</label>
                  <input
                    type="number"
                    className={`input ${errors.maxCharacters ? "inputError" : ""}`}
                    value={form.maxCharacters}
                    onChange={(e) => setForm((p) => ({ ...p, maxCharacters: e.target.value }))}
                    min="100"
                    placeholder="500"
                  />
                  {errors.maxCharacters && <div className="errorText">{errors.maxCharacters}</div>}
                </div>
              </div>
            </>
          )}

          <div className="formRow" style={{ marginTop: 12 }}>
            <div className="field" style={{ gridColumn: "1 / -1" }}>
              <label className="label">Explanation (optional)</label>
              <textarea
                className="textarea"
                rows={2}
                value={form.explanation}
                onChange={(e) => setForm((p) => ({ ...p, explanation: e.target.value }))}
                placeholder="Short explanation for answer..."
              />
            </div>
          </div>

          <div className="qbActions">
            <button className="primaryBtnWide" type="submit" disabled={!selectedExamId}>
              <FaSave size={14} /> {mode === "edit" ? "Update Question" : "Save Question"}
            </button>

            <button className="secondaryBtnWide" type="button" onClick={resetForm}>
              <FaTimes size={14} /> Clear
            </button>
          </div>
        </form>

        <div className="qbListCard">
          <div className="qbListHeader">
            <div className="formSectionTitle" style={{ margin: 0 }}>
              <FaBook size={16} /> Questions ({filtered.length})
            </div>
            {loadingQuestions && <div style={{ opacity: 0.85 }}>Loading...</div>}
          </div>

          <div className="tableWrap">
            <table className="table">
              <thead>
                <tr>
                  <th style={{ width: 140 }}>ID</th>
                  <th>Question</th>
                  <th style={{ width: 110 }}>Type</th>
                  <th style={{ width: 120 }}>Difficulty</th>
                  <th style={{ width: 90 }}>Marks</th>
                  <th style={{ width: 150 }}>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filtered.map((q) => (
                  <tr key={q._id}>
                    <td>{String(q._id).slice(-6).toUpperCase()}</td>
                    <td>
                      <div className="qbQText">{q.questionText}</div>
                      <div className="qbMeta">
                        {q.type === "MCQ" ? (
                          <span className="pill qbTag" style={{ background: "rgba(59, 130, 246, 0.2)", color: "#60a5fa" }}>
                            {q.options?.length || 0} options
                          </span>
                        ) : q.type === "Writing" ? (
                          <span className="pill qbTag" style={{ background: "rgba(168, 85, 247, 0.2)", color: "#d8b4fe" }}>
                            Max {q.maxCharacters || 500} chars
                          </span>
                        ) : (
                          <span className="pill qbTag" style={{ background: "rgba(34, 197, 94, 0.2)", color: "#86efac" }}>
                            Short Answer
                          </span>
                        )}
                        {(q.tags || []).slice(0, 2).map((t) => (
                          <span className="pill qbTag" key={t}>
                            {t}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td>{q.type}</td>
                    <td>
                      <span className={`statusTag ${diffClass(q.difficulty)}`}>{q.difficulty}</span>
                    </td>
                    <td>{q.marks}</td>
                    <td>
                      <div className="qbRowActions">
                        <button className="iconBtn" type="button" onClick={() => onEdit(q)}>
                          <FaEdit size={14} />
                        </button>
                        <button className="iconBtn danger" type="button" onClick={() => onDelete(q._id)}>
                          <FaTrash size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {!loadingQuestions && filtered.length === 0 && (
                  <tr>
                    <td colSpan="6" style={{ padding: 16, opacity: 0.85 }}>
                      No questions found for this exam.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      ) : (
        // Bulk Upload Mode
        QuestionUpload && selectedExamId ? (
          <QuestionUpload examId={selectedExamId} onUploadSuccess={handleUploadSuccess} />
        ) : (
          <div style={{
            padding: 20,
            borderRadius: 12,
            background: "rgba(255, 255, 255, 0.05)",
            border: "1px solid rgba(255, 255, 255, 0.12)",
            textAlign: "center",
            color: "rgba(255, 255, 255, 0.65)",
          }}>
            Please select an exam first to upload questions.
          </div>
        )
      )}
    </DashboardLayout>
  );
}

function diffClass(d) {
  if (d === "Easy") return "pillOngoing";
  if (d === "Medium") return "pillUpcoming";
  return "pillCompleted";
}