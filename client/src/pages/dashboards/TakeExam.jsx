// client/src/pages/dashboard/TakeExam.jsx
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { api } from "../../api";

import DashboardLayout from "./DashboardLayout";
import "./dashboard.css";

import {
  FaClock,
  FaHome,
  FaClipboardList,
  FaCheckCircle,
  FaArrowLeft,
  FaArrowRight,
  FaPaperPlane,
  FaFlag,
  FaExclamationTriangle,
} from "react-icons/fa";

const OPTION_LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H"];

function pad(n) {
  const x = Number(n);
  return x < 10 ? `0${x}` : `${x}`;
}
function formatTime(seconds) {
  const s = Math.max(0, Number(seconds) || 0);
  const mm = Math.floor(s / 60);
  const ss = s % 60;
  return `${pad(mm)}:${pad(ss)}`;
}

/* SVG circular progress ring for the timer */
function TimerRing({ pct, danger, warn, size = 72, stroke = 5 }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (pct / 100) * c;
  const color = danger
    ? "rgba(239,68,68,.9)"
    : warn
    ? "rgba(251,191,36,.85)"
    : "rgba(59,130,246,.85)";
  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)", flexShrink: 0 }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,.08)" strokeWidth={stroke} />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeDasharray={c}
        strokeDashoffset={offset}
        strokeLinecap="round"
        style={{ transition: "stroke-dashoffset .4s ease" }}
      />
    </svg>
  );
}

export default function TakeExam() {
  const { examId } = useParams();
  const navigate = useNavigate();

  const menu = useMemo(
    () => [
      { label: "Overview", path: "/dashboard/student", icon: <FaHome size={18} /> },
      { label: "My Exams", path: "/dashboard/student/exams", icon: <FaClipboardList size={18} /> },
      {
        label: "Take Exam",
        path: `/dashboard/student/take-exam/${examId || ""}`,
        icon: <FaCheckCircle size={18} />,
      },
    ],
    [examId]
  );

  const [loading, setLoading] = useState(true);
  const [exam, setExam] = useState(null);
  const [questions, setQuestions] = useState([]);

  const [secondsLeft, setSecondsLeft] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [marked, setMarked] = useState({});
  const [showSubmit, setShowSubmit] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // ✅ ONE helper to navigate to results from ANY response shape
 const goToResultsIfExists = useCallback(
  (payload) => {
    const id =
      payload?.attemptId ||
      payload?.attempt?.attemptId ||
      payload?.attempt?.id ||
      payload?.attempt_id ||
      payload?.id;

    if (id) {
      navigate(`/dashboard/student/results/${id}`, { replace: true });
      return true;
    }
    return false;
  },
  [navigate]
);

  // ✅ 1) Fetch exam + questions (must succeed) then attempt status (optional)
  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);

      try {
        const token = localStorage.getItem("token");
        if (!token) {
          navigate("/login", { replace: true });
          return;
        }

        // ✅ exam + questions first
        const [examRes, qRes] = await Promise.all([
          api.get(`/exams/${examId}`),
          api.get(`/questions/student?examId=${examId}`),
        ]);

        const data = examRes.data;
        const qData = qRes.data;

        // ✅ Block access if exam hasn't started yet
        if (data?.scheduledAt) {
          const scheduledTime = new Date(data.scheduledAt);
          if (new Date() < scheduledTime) {
            navigate("/dashboard/student/exams", { replace: true });
            return;
          }
        }

        const normalizedExam = {
          id: data?._id || examId,
          title: data?.title || "Untitled Exam",
          subject: data?.subject || "-",
          durationMins: Number(data?.durationMinutes ?? 30),
          totalMarks: Number(data?.totalMarks ?? 0),
          rules: data?.rules || {},
        };

        const normalizedQuestions = Array.isArray(qData)
          ? qData.map((q, idx) => ({
              id: q?._id || `Q-${idx + 1}`,
              text: q?.questionText || `Question ${idx + 1}`,
              marks: Number(q?.marks ?? 1),
              options: Array.isArray(q?.options) ? q.options : [],
            }))
          : [];

        setExam(normalizedExam);
        setQuestions(normalizedQuestions);

        // ✅ attempt status should NOT break exam loading
        try {
          const attemptRes = await api.get(`/exams/${examId}/attempt`);
          const attempt = attemptRes.data;

          // If server says submitted, redirect to results if attemptId exists
          if (attempt?.attempted && attempt?.status === "submitted") {
            setSubmitted(true);
            setSecondsLeft(0);

            // attemptId can be at attempt.attemptId OR attemptId directly
            if (goToResultsIfExists(attempt)) return;
            return;
          }
        } catch (e) {
          console.log("Attempt status API failed (ignored):", e?.response?.status, e?.response?.data);
        }

        // normal start
        setSecondsLeft(normalizedExam.durationMins * 60);
        setActiveIndex(0);
        setAnswers({});
        setMarked({});
        setShowSubmit(false);
        setSubmitted(false);
      } catch (err) {
        console.log("LOAD EXAM ERROR:", err?.response?.status, err?.response?.data || err.message);
        alert(err?.response?.data?.message || "Failed to load exam");
      } finally {
        setLoading(false);
      }
    };

    if (examId) fetchAll();
  }, [examId, navigate,goToResultsIfExists]);

  // ✅ 2) Countdown (stops when submitted)
  useEffect(() => {
    if (loading) return;
    if (submitted) return;
    if (!exam) return;

    if (secondsLeft <= 0) {
      setShowSubmit(true);
      return;
    }

    const t = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [secondsLeft, submitted, loading, exam]);

  const current = questions[activeIndex];

  const answeredCount = useMemo(
    () => questions.reduce((acc, q) => (answers[q.id] !== undefined ? acc + 1 : acc), 0),
    [answers, questions]
  );

  const markedCount = useMemo(
    () => questions.reduce((acc, q) => (marked[q.id] ? acc + 1 : acc), 0),
    [marked, questions]
  );

  const progressPct = useMemo(() => {
    if (!questions.length) return 0;
    return Math.round((answeredCount / questions.length) * 100);
  }, [answeredCount, questions.length]);

  const timerDanger = secondsLeft <= 60;
  const timerWarn = secondsLeft <= 5 * 60 && secondsLeft > 60;

  const setAnswer = (qid, optionIdx) => {
    if (submitted) return;
    setAnswers((p) => ({ ...p, [qid]: optionIdx }));
  };

  const toggleMark = (qid) => {
    if (submitted) return;
    setMarked((p) => ({ ...p, [qid]: !p[qid] }));
  };

  const goPrev = () => setActiveIndex((i) => Math.max(0, i - 1));
  const goNext = () => setActiveIndex((i) => Math.min(questions.length - 1, i + 1));

  // ✅ 3) Submit → /api/attempts/submit → navigate to real results
  const submitExam = async () => {
    if (submitting || submitted) return;

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        navigate("/login", { replace: true });
        return;
      }

      setSubmitting(true);

      const totalSeconds = (exam?.durationMins || 0) * 60;
      const elapsedSeconds = Math.max(0, totalSeconds - secondsLeft);

      const res = await api.post("/attempts/submit", {
        examId,
        answers,
        timeTakenSeconds: elapsedSeconds,
      });

      // ✅ combine both snippets: res.data.attemptId OR res.data.attempt.attemptId etc
      if (goToResultsIfExists(res.data)) return;

      // fallback UI if backend didn't return attemptId
      setSubmitted(true);
      setSecondsLeft(0);
      setShowSubmit(false);
      alert("Submitted, but attemptId not returned by server.");
    } catch (err) {
      const status = err?.response?.status;
      const payload = err?.response?.data;
      const msg = payload?.message || "Submit failed";

      // ✅ handle "already submitted" scenario (400/409) with attemptId in response
      if ((status === 400 || status === 409) && payload) {
        if (goToResultsIfExists(payload)) return;
      }

      alert(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div style={{ padding: 20 }}>Loading exam...</div>;
  if (!exam) return <div style={{ padding: 20 }}>Exam not found.</div>;

  // ✅ submitted fallback (if no attemptId)
  if (submitted) {
    return (
      <DashboardLayout title="Student Panel" subtitle="Submission completed." role="Student" menu={menu}>
        <div className="card bigCard" style={{ padding: 18 }}>
          <h2 className="pageTitle" style={{ marginTop: 0 }}>
            <FaCheckCircle style={{ marginRight: 10 }} />
            Exam Already Submitted
          </h2>

          <div className="cardText" style={{ marginTop: 8 }}>
            <b>Exam:</b> {exam.title} <br />
            <b>Answered:</b> {answeredCount}/{questions.length} <br />
            <b>Marked:</b> {markedCount} <br />
          </div>

          <div style={{ display: "flex", gap: 12, marginTop: 16, flexWrap: "wrap" }}>
            <button className="secondaryBtnWide" onClick={() => navigate("/dashboard/student/exams")}>
              Go to My Exams
            </button>
            <button className="secondaryBtnWide" onClick={() => navigate("/dashboard/student")}>
              Go to Dashboard
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!questions.length) {
    return (
      <DashboardLayout title="Student Panel" subtitle="No questions available." role="Student" menu={menu}>
        <div style={{ padding: 16 }}>
          <h2 style={{ marginTop: 0 }}>{exam.title}</h2>
          <p>Subject: {exam.subject}</p>
          <p>Duration: {exam.durationMins} mins</p>
          <p style={{ marginTop: 12, opacity: 0.85 }}>No questions available for this exam.</p>
        </div>
      </DashboardLayout>
    );
  }

  /* timer progress percentage (100 → 0 as time runs out) */
  const totalSecs = (exam?.durationMins || 1) * 60;
  const timerPct = Math.min(100, Math.max(0, (secondsLeft / totalSecs) * 100));

  const unanswered = questions.length - answeredCount;

  return (
    <DashboardLayout title="Student Panel" subtitle="Take your exam carefully and submit before time ends." role="Student" menu={menu}>
      {/* ── Top Bar ─────────────────────────────────────── */}
      <div className="te-top">
        <div className="te-titleBox">
          <h2 className="te-title">{exam.title}</h2>
          <div className="te-meta">
            <span className="te-pill">{exam.subject}</span>
            <span className="te-pill">Marks: {exam.totalMarks}</span>
            <span className="te-pill">Questions: {questions.length}</span>
          </div>
        </div>

        <div className={`te-timer ${timerDanger ? "te-timerDanger" : timerWarn ? "te-timerWarn" : ""}`}>
          <TimerRing pct={timerPct} danger={timerDanger} warn={timerWarn} />
          <div className="te-timerInfo">
            <span className="te-timerLabel"><FaClock size={12} /> Time Left</span>
            <span className="te-timerValue">{formatTime(secondsLeft)}</span>
          </div>
        </div>

        <div className="te-topStats">
          <div className="te-stat">
            <span className="te-statNum te-statGreen">{answeredCount}</span>
            <span className="te-statLabel">Answered</span>
          </div>
          <div className="te-stat">
            <span className="te-statNum te-statYellow">{markedCount}</span>
            <span className="te-statLabel">Marked</span>
          </div>
          <div className="te-stat">
            <span className="te-statNum te-statGray">{unanswered}</span>
            <span className="te-statLabel">Remaining</span>
          </div>
        </div>

        <button className="te-submitBtn" type="button" onClick={() => setShowSubmit(true)} disabled={submitting}>
          <FaPaperPlane size={13} /> {submitting ? "Submitting..." : "Submit"}
        </button>
      </div>

      {/* ── Main Grid ───────────────────────────────────── */}
      <div className="te-grid">
        {/* Question Card */}
        <div className="te-questionCard">
          <div className="te-qHeader">
            <div className="te-qBadge">
              Q{activeIndex + 1}
              <span className="te-qOf">/ {questions.length}</span>
            </div>
            <span className="te-qMarks">{current.marks} mark{current.marks !== 1 ? "s" : ""}</span>
            <button
              type="button"
              className={`te-markBtn ${marked[current.id] ? "te-markActive" : ""}`}
              onClick={() => toggleMark(current.id)}
            >
              <FaFlag size={12} /> {marked[current.id] ? "Marked" : "Mark"}
            </button>
          </div>

          <div className="te-qText">{current.text}</div>

          <div className="te-options">
            {current.options?.length ? (
              current.options.map((opt, idx) => {
                const checked = answers[current.id] === idx;
                return (
                  <label key={idx} className={`te-opt ${checked ? "te-optActive" : ""}`}>
                    <span className="te-optLetter">{OPTION_LETTERS[idx] || idx + 1}</span>
                    <span className="te-optText">{opt}</span>
                    <input
                      type="radio"
                      name={current.id}
                      checked={checked}
                      onChange={() => setAnswer(current.id, idx)}
                      className="te-optRadio"
                    />
                  </label>
                );
              })
            ) : (
              <div style={{ opacity: 0.7, padding: 10, fontSize: 13 }}>No options for this question.</div>
            )}
          </div>

          <div className="te-navRow">
            <button type="button" className="te-navBtn" onClick={goPrev} disabled={activeIndex === 0}>
              <FaArrowLeft size={13} /> Prev
            </button>

            <span className="te-navDots">
              {questions.map((_, i) => (
                <span
                  key={i}
                  className={`te-navDot ${i === activeIndex ? "te-navDotActive" : answers[questions[i].id] !== undefined ? "te-navDotDone" : ""}`}
                />
              ))}
            </span>

            <button type="button" className="te-navBtn te-navBtnPrimary" onClick={goNext} disabled={activeIndex === questions.length - 1}>
              Next <FaArrowRight size={13} />
            </button>
          </div>
        </div>

        {/* Nav Card */}
        <div className="te-navCard">
          <div className="te-navHeader">
            <span className="te-navTitle"><FaClipboardList size={14} /> Questions</span>
            <span className="te-navPct">{progressPct}%</span>
          </div>

          <div className="te-progressBar">
            <div className="te-progressFill" style={{ width: `${progressPct}%` }} />
          </div>

          <div className="te-qGrid">
            {questions.map((q, idx) => {
              const isCurrent = idx === activeIndex;
              const isAnswered = answers[q.id] !== undefined;
              const isMarked = !!marked[q.id];

              const cls = [
                "te-qCell",
                isCurrent && "te-qCellCurrent",
                isAnswered && "te-qCellAnswered",
                !isAnswered && !isCurrent && "te-qCellEmpty",
                isMarked && "te-qCellMarked",
              ]
                .filter(Boolean)
                .join(" ");

              return (
                <button key={q.id} type="button" className={cls} onClick={() => setActiveIndex(idx)}>
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="te-legend">
            <span className="te-legendItem"><span className="te-dot te-dotCurrent" /> Current</span>
            <span className="te-legendItem"><span className="te-dot te-dotAnswered" /> Answered</span>
            <span className="te-legendItem"><span className="te-dot te-dotMarked" /> Marked</span>
            <span className="te-legendItem"><span className="te-dot te-dotEmpty" /> Unanswered</span>
          </div>
        </div>
      </div>

      {/* ── Submit Modal ────────────────────────────────── */}
      {showSubmit && (
        <div className="te-overlay" role="dialog" aria-modal="true">
          <div className="te-modal">
            <div className="te-modalIcon">
              {unanswered > 0 ? <FaExclamationTriangle size={28} color="rgba(251,191,36,.9)" /> : <FaCheckCircle size={28} color="rgba(34,197,94,.85)" />}
            </div>
            <div className="te-modalTitle">
              {unanswered > 0 ? "You have unanswered questions" : "Ready to submit?"}
            </div>
            <div className="te-modalBody">
              <div className="te-modalStatRow">
                <span>Answered</span><b>{answeredCount}/{questions.length}</b>
              </div>
              <div className="te-modalStatRow">
                <span>Marked for review</span><b>{markedCount}</b>
              </div>
              <div className="te-modalStatRow">
                <span>Unanswered</span><b>{unanswered}</b>
              </div>
            </div>

            <div className="te-modalActions">
              <button className="te-modalCancel" type="button" onClick={() => setShowSubmit(false)} disabled={submitting}>
                Continue Exam
              </button>
              <button className="te-modalSubmit" type="button" onClick={submitExam} disabled={submitting}>
                {submitting ? "Submitting..." : "Submit Exam"}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}