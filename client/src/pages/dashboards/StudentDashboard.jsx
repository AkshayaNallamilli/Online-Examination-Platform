// client/src/pages/dashboards/StudentDashboard.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "./DashboardLayout";
import { api } from "../../api";

import ExamList from "./ExamList";
import StudentStudyMaterial from "./StudentStudyMaterial";
import StudentNotifications from "./StudentNotifications";
import StudentProfile from "./StudentProfile";

import {
  FaHome,
  FaClipboardList,
  FaChartLine,
  FaBookOpen,
  FaBell,
  FaUser,
  FaClock,
  FaTrophy,
  FaAward,
  FaExternalLinkAlt,
} from "react-icons/fa";

export default function StudentDashboard() {
  const [activeTab, setActiveTab] = useState("Overview");

  const menu = [
    { key: "Overview", label: "Overview", icon: <FaHome size={18} /> },
    { key: "My Exams", label: "My Exams", icon: <FaClipboardList size={18} /> },
    { key: "Results", label: "Results", icon: <FaChartLine size={18} /> },
    { key: "Study Material", label: "Study Material", icon: <FaBookOpen size={18} /> },
    { key: "Notifications", label: "Notifications", icon: <FaBell size={18} /> },
    { key: "Profile", label: "Profile", icon: <FaUser size={18} /> },
  ];

  /* ---------- Overview data ---------- */
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  useEffect(() => {
    const fetchOverview = async () => {
      setLoading(true);
      try {
        const res = await api.get("/student/overview");
        setData(res.data);
      } catch (err) {
        console.error("Overview fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchOverview();
  }, []);

  const studentName =
    data?.studentName ||
    (localStorage.getItem("email") || "").split("@")[0] ||
    "Student";

  const navigate = useNavigate();

  const formatDate = (d) => {
    if (!d) return "";
    return new Date(d).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatTime = (s) => {
    if (!s) return "0:00";
    const m = Math.floor(s / 60);
    const sec = String(s % 60).padStart(2, "0");
    return `${m}:${sec}`;
  };

  /* ---------- Render the active content ---------- */
  const renderContent = () => {
    switch (activeTab) {
      case "My Exams":
        return <ExamList embedded />;
      case "Results":
        return <ResultsPanel data={data} loading={loading} navigate={navigate} formatDate={formatDate} formatTime={formatTime} />;
      case "Study Material":
        return <StudentStudyMaterial embedded />;
      case "Notifications":
        return <StudentNotifications embedded />;
      case "Profile":
        return <StudentProfile embedded />;
      default:
        return (
          <OverviewPanel
            data={data}
            loading={loading}
            studentName={studentName}
            navigate={navigate}
            formatDate={formatDate}
            formatTime={formatTime}
          />
        );
    }
  };

  return (
    <DashboardLayout
      title="Student Dashboard"
      subtitle="Attempt exams, view results, and track your progress."
      role="STUDENT"
      menu={menu}
      activeTab={activeTab}
      onTabClick={setActiveTab}
    >
      {renderContent()}
    </DashboardLayout>
  );
}

/* ───────── Overview tab content ───────── */
function OverviewPanel({ data, loading, studentName, navigate, formatDate, formatTime }) {
  return (
    <>
      <div style={{ marginLeft: 22, marginRight: 22 }}>
        <h3 style={{ margin: "0 0 4px 0", fontSize: 28, fontWeight: 900, color: "#fff", letterSpacing: 0.2, background: "linear-gradient(135deg, #ffffff, rgba(255,255,255,0.95))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
          Welcome back, {studentName}!
        </h3>
        <p style={{ margin: "0 0 28px 0", fontSize: 14, color: "rgba(255,255,255,0.65)", fontWeight: 500, letterSpacing: 0.2 }}>
          Here's your learning overview for today.
        </p>
      </div>

      {loading ? (
        <p className="muted-text">Loading overview...</p>
      ) : (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, margin: "0 22px 22px" }}>
            <div style={{ borderRadius: 16, padding: "22px 20px", background: "linear-gradient(135deg, rgba(59,130,246,0.35), rgba(37,99,235,0.22))", border: "1px solid rgba(255,255,255,0.12)", display: "flex", alignItems: "center", gap: 16, boxShadow: "0 8px 24px rgba(0,0,0,0.15)", transition: "all 0.3s ease" }}>
              <div style={{ width: 52, height: 52, borderRadius: 14, background: "rgba(255,255,255,0.18)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <FaClock size={22} color="#fff" />
              </div>
              <div>
                <p style={{ fontSize: 32, fontWeight: 900, color: "#fff", margin: 0, lineHeight: 1 }}>-</p>
                <p style={{ fontSize: 12, fontWeight: 700, color: "rgba(255,255,255,0.75)", margin: "6px 0 0 0", textTransform: "uppercase", letterSpacing: 0.6 }}>Upcoming Exam</p>
              </div>
            </div>

            <div style={{ borderRadius: 16, padding: "22px 20px", background: "linear-gradient(135deg, rgba(16,185,129,0.35), rgba(5,150,105,0.22))", border: "1px solid rgba(255,255,255,0.12)", display: "flex", alignItems: "center", gap: 16, boxShadow: "0 8px 24px rgba(0,0,0,0.15)", transition: "all 0.3s ease" }}>
              <div style={{ width: 52, height: 52, borderRadius: 14, background: "rgba(255,255,255,0.18)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <FaTrophy size={22} color="#fff" />
              </div>
              <div>
                <p style={{ fontSize: 32, fontWeight: 900, color: "#fff", margin: 0, lineHeight: 1 }}>{data?.completedCount ?? 0}</p>
                <p style={{ fontSize: 12, fontWeight: 700, color: "rgba(255,255,255,0.75)", margin: "6px 0 0 0", textTransform: "uppercase", letterSpacing: 0.6 }}>Completed Exams</p>
              </div>
            </div>

            <div style={{ borderRadius: 16, padding: "22px 20px", background: "linear-gradient(135deg, rgba(168,85,247,0.35), rgba(139,92,246,0.22))", border: "1px solid rgba(255,255,255,0.12)", display: "flex", alignItems: "center", gap: 16, boxShadow: "0 8px 24px rgba(0,0,0,0.15)", transition: "all 0.3s ease" }}>
              <div style={{ width: 52, height: 52, borderRadius: 14, background: "rgba(255,255,255,0.18)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <FaAward size={22} color="#fff" />
              </div>
              <div>
                <p style={{ fontSize: 32, fontWeight: 900, color: "#fff", margin: 0, lineHeight: 1 }}>{data?.overallScore ?? 0}%</p>
                <p style={{ fontSize: 12, fontWeight: 700, color: "rgba(255,255,255,0.75)", margin: "6px 0 0 0", textTransform: "uppercase", letterSpacing: 0.6 }}>Overall Score</p>
              </div>
            </div>
          </div>

          {data?.recentResults?.length > 0 ? (
            <div className="card bigCard" style={{ margin: "0 22px 24px" }}>
              <h3 className="cardTitle">My Results</h3>
              <div className="table-wrap" style={{ marginTop: 16 }}>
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
                    {data.recentResults.map((r) => (
                      <tr key={r.attemptId}>
                        <td>{r.examTitle}</td>
                        <td>{r.subject}</td>
                        <td>{r.score}/{r.totalMarks}</td>
                        <td>{Math.round(r.accuracy)}%</td>
                        <td>{formatTime(r.timeTakenSeconds)}</td>
                        <td>{formatDate(r.submittedAt)}</td>
                        <td>
                          <button
                            style={{
                              background: "linear-gradient(135deg, #3b82f6, #2563eb)",
                              color: "#ffffff",
                              border: "none",
                              borderRadius: 99,
                              padding: "8px 16px",
                              fontSize: "14px",
                              fontWeight: 700,
                              cursor: "pointer",
                              display: "flex",
                              alignItems: "center",
                              gap: "6px",
                              boxShadow: "0 4px 12px rgba(59, 130, 246, 0.3)",
                              transition: "all 0.3s ease",
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.transform = "translateY(-2px)";
                              e.currentTarget.style.boxShadow = "0 6px 16px rgba(59, 130, 246, 0.4)";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.transform = "translateY(0)";
                              e.currentTarget.style.boxShadow = "0 4px 12px rgba(59, 130, 246, 0.3)";
                            }}
                            onClick={() =>
                              navigate(`/dashboard/student/results/${r.attemptId}`)
                            }
                          >
                            Open <FaExternalLinkAlt size={12} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="card bigCard" style={{ margin: "0 22px 24px" }}>
              <h3 className="cardTitle">My Results</h3>
              <p className="cardText">
                No exams attempted yet. Go to My Exams to get started!
              </p>
            </div>
          )}
        </>
      )}
    </>
  );
}

/* ───────── Results tab content ───────── */
function ResultsPanel({ data, loading, navigate, formatDate, formatTime }) {
  return (
    <>
      {loading && <p className="muted-text">Loading results...</p>}

      {!loading && (!data?.recentResults || data.recentResults.length === 0) && (
        <div className="card bigCard" style={{ margin: "0 22px 24px" }}>
          <h3 className="cardTitle">My Results</h3>
          <p className="cardText">No exam results yet. Attempt an exam first!</p>
        </div>
      )}

      {!loading && data?.recentResults?.length > 0 && (
        <>
          <h3 style={{ margin: "0 22px 16px", fontSize: 18, fontWeight: 900, color: "#fff" }}>My Results</h3>
          <div className="card bigCard" style={{ margin: "0 22px 24px" }}>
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
                {data.recentResults.map((r) => (
                  <tr key={r.attemptId}>
                    <td>{r.examTitle}</td>
                    <td>{r.subject}</td>
                    <td>{r.score}/{r.totalMarks}</td>
                    <td>{Math.round(r.accuracy)}%</td>
                    <td>{formatTime(r.timeTakenSeconds)}</td>
                    <td>{formatDate(r.submittedAt)}</td>
                    <td>
                      <button
                        style={{
                          background: "linear-gradient(135deg, #3b82f6, #2563eb)",
                          color: "#ffffff",
                          border: "none",
                          borderRadius: 99,
                          padding: "8px 16px",
                          fontSize: "14px",
                          fontWeight: 700,
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                          boxShadow: "0 4px 12px rgba(59, 130, 246, 0.3)",
                          transition: "all 0.3s ease",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = "translateY(-2px)";
                          e.currentTarget.style.boxShadow = "0 6px 16px rgba(59, 130, 246, 0.4)";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = "translateY(0)";
                          e.currentTarget.style.boxShadow = "0 4px 12px rgba(59, 130, 246, 0.3)";
                        }}
                        onClick={() =>
                          navigate(`/dashboard/student/results/${r.attemptId}`)
                        }
                      >
                        Open <FaExternalLinkAlt size={12} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </div>
        </>
      )}
    </>
  );
}
