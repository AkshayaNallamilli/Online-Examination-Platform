import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../../api";

import DashboardLayout from "./DashboardLayout";
import "./dashboard.css";

import {
  FaCheckCircle,
  FaTimesCircle,
  FaQuestionCircle,
  FaArrowLeft,
  FaHome,
  FaClipboardList,
  FaChartLine,
} from "react-icons/fa";

function formatSeconds(s) {
  const sec = Math.max(0, Number(s || 0));
  const mm = Math.floor(sec / 60);
  const ss = sec % 60;
  return `${mm}:${ss < 10 ? "0" : ""}${ss}`;
}

function formatDate(d) {
  if (!d) return "-";
  return new Date(d).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/* ──────────────────────────────────────────────
   LIST VIEW — shown when no attemptId in URL
   ────────────────────────────────────────────── */
function ResultsList() {
  const navigate = useNavigate();

  const menu = useMemo(
    () => [
      { label: "Overview", path: "/dashboard/student", icon: <FaHome size={18} /> },
      { label: "My Exams", path: "/dashboard/student/exams", icon: <FaClipboardList size={18} /> },
      { label: "Results", path: "/dashboard/student/results", icon: <FaChartLine size={18} /> },
    ],
    []
  );

  const [loading, setLoading] = useState(true);
  const [attempts, setAttempts] = useState([]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await api.get("/attempts");
        const list = Array.isArray(res.data)
          ? res.data
          : res.data?.attempts || [];
        setAttempts(list);
      } catch (e) {
        console.error("Failed to load attempts", e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <DashboardLayout
      title="Student Dashboard"
      subtitle="View all your exam results."
      role="STUDENT"
      menu={menu}
    >
      <h2 className="pageTitle" style={{ marginTop: 0 }}>My Results</h2>

      {loading && <p className="muted-text">Loading results...</p>}

      {!loading && attempts.length === 0 && (
        <div className="card bigCard" style={{ padding: 18 }}>
          <p className="cardText">No exam results yet. Attempt an exam first!</p>
          <button
            className="secondaryBtnWide"
            onClick={() => navigate("/dashboard/student/exams")}
          >
            <FaArrowLeft style={{ marginRight: 8 }} /> Go to My Exams
          </button>
        </div>
      )}

      {!loading && attempts.length > 0 && (
        <div className="card bigCard" style={{ padding: 18 }}>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Exam</th>
                  <th>Subject</th>
                  <th>Score</th>
                  <th>Accuracy</th>
                  <th>Time</th>
                  <th>Submitted</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {attempts.map((a) => {
                  const exam = a.exam || {};
                  return (
                    <tr key={a._id}>
                      <td>{exam.title || "Exam"}</td>
                      <td>{exam.subject || "-"}</td>
                      <td>
                        {a.score}/{a.totalMarks}
                      </td>
                      <td>{a.accuracy ?? 0}%</td>
                      <td>{formatSeconds(a.timeTakenSeconds)}</td>
                      <td>{formatDate(a.submittedAt || a.createdAt)}</td>
                      <td>
                        <button
                          className="smallBtn"
                          onClick={() =>
                            navigate(`/dashboard/student/results/${a._id}`)
                          }
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

/* ──────────────────────────────────────────────
   DETAIL VIEW — shown when attemptId is in URL
   ────────────────────────────────────────────── */
function ResultDetail({ attemptId }) {
  const navigate = useNavigate();

  const menu = useMemo(
    () => [
      { label: "Overview", path: "/dashboard/student" },
      { label: "My Exams", path: "/dashboard/student/exams" },
      { label: "Results", path: "/dashboard/student/results" },
    ],
    []
  );

  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");

      try {
        const res = await api.get(`/attempts/${attemptId}`);
        setAttempt(res.data);
      } catch (e) {
        const msg = e?.response?.data?.message || "Failed to load result";
        setError(msg);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [attemptId]);

  if (loading) {
    return (
      <DashboardLayout title="Student Panel" subtitle="Loading result..." role="Student" menu={menu}>
        <div style={{ padding: 18 }}>Loading...</div>
      </DashboardLayout>
    );
  }

  if (error || !attempt) {
    return (
      <DashboardLayout title="Student Panel" subtitle="Result not available" role="Student" menu={menu}>
        <div className="card bigCard" style={{ padding: 18 }}>
          <h2 className="pageTitle" style={{ marginTop: 0 }}>Result not found</h2>
          <p style={{ opacity: 0.9 }}>{error || "No data"}</p>

          <button className="secondaryBtnWide" onClick={() => navigate("/dashboard/student/exams")}>
            <FaArrowLeft style={{ marginRight: 8 }} /> Back to My Exams
          </button>
        </div>
      </DashboardLayout>
    );
  }

  const exam = attempt.exam || {};
  const score = Number(attempt.score || 0);
  const totalMarks = Number(attempt.totalMarks || 0);

  const correct = Number(attempt.correctCount || 0);
  const wrong = Number(attempt.wrongCount || 0);
  const unanswered = Number(attempt.unansweredCount || 0);
  const totalQ = Number(attempt.totalQuestions || (attempt.review ? attempt.review.length : 0));
  const accuracy = Number(attempt.accuracy || 0);
  const timeTaken = Number(attempt.timeTakenSeconds || 0);

  return (
    <DashboardLayout
      title="Student Panel"
      subtitle="Your submitted exam result (real result from database)."
      role="Student"
      menu={menu}
    >
      <div className="card bigCard" style={{ padding: 18 }}>
        <h2 className="pageTitle" style={{ marginTop: 0 }}>
          Exam Submitted
        </h2>

        <div className="cardText" style={{ marginTop: 10 }}>
          <div><b>Exam:</b> {exam.title || "Exam"}</div>
          <div><b>Subject:</b> {exam.subject || "-"}</div>
          <div><b>Score:</b> {score} / {totalMarks}</div>
          <div><b>Accuracy:</b> {accuracy}%</div>
          <div><b>Time Taken:</b> {formatSeconds(timeTaken)}</div>
        </div>

        <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginTop: 14 }}>
          <div className="pill" style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <FaCheckCircle /> Correct: {correct}
          </div>
          <div className="pill" style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <FaTimesCircle /> Wrong: {wrong}
          </div>
          <div className="pill" style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <FaQuestionCircle /> Unanswered: {unanswered}
          </div>
          <div className="pill">Total: {totalQ}</div>
        </div>
      </div>

      {/* ✅ Detailed Review (REAL) */}
      <div className="card bigCard" style={{ padding: 18, marginTop: 14 }}>
        <h3 className="pageTitle" style={{ marginTop: 0, fontSize: 18 }}>
          Question Review
        </h3>

        {Array.isArray(attempt.review) && attempt.review.length > 0 ? (
          attempt.review.map((q, idx) => {
            const status = q.selectedAnswer == null ? "Unanswered" : q.isCorrect ? "Correct" : "Wrong";
            return (
              <div key={idx} style={{ padding: "12px 0", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
                <div style={{ fontWeight: 800, marginBottom: 6 }}>
                  Q{idx + 1}. {q.questionText}
                </div>

                <div style={{ opacity: 0.92 }}>
                  <div><b>Status:</b> {status}</div>
                  <div><b>Your Answer:</b> {q.selectedAnswer ?? "-"}</div>
                  <div><b>Correct Answer:</b> {q.correctAnswer ?? "-"}</div>
                  <div><b>Marks:</b> {q.marks ?? 1}</div>
                </div>
              </div>
            );
          })
        ) : (
          <div style={{ opacity: 0.9 }}>No review data available.</div>
        )}

        <div style={{ display: "flex", gap: 12, marginTop: 16, flexWrap: "wrap" }}>
          <button className="secondaryBtnWide" onClick={() => navigate("/dashboard/student/results")}>
            <FaArrowLeft style={{ marginRight: 8 }} /> Back to All Results
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}

/* ──────────────────────────────────────────────
   MAIN EXPORT — routes to list or detail
   ────────────────────────────────────────────── */
export default function Results() {
  const { attemptId } = useParams();

  if (!attemptId) return <ResultsList />;
  return <ResultDetail attemptId={attemptId} />;
}