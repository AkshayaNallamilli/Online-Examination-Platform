import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "./DashboardLayout";
import { api } from "../../api";

import {
  FaHome,
  FaClipboardList,
  FaChartLine,
  FaBell,
  FaUser,
  FaSearch,
  FaFilter,
  FaClock,
  FaCalendarAlt,
  FaBook,
  FaTimes,
  FaGavel,
  FaInfoCircle,
} from "react-icons/fa";
import "./dashboard.css";

export default function ExamList({ embedded = false }) {
  const navigate = useNavigate();

  const [view, setView] = useState("cards"); // "cards" | "table"
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");

  const [loading, setLoading] = useState(true);
  const [exams, setExams] = useState([]);

  // ✅ Details modal state
  const [showDetails, setShowDetails] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsExam, setDetailsExam] = useState(null);

  const menu = [
    { label: "Overview", path: "/dashboard/student", icon: <FaHome size={18} /> },
    { label: "Exams", path: "/dashboard/student/exams", icon: <FaClipboardList size={18} /> },
    { label: "Results", path: "/dashboard/student/results", icon: <FaChartLine size={18} /> },
    { label: "Notifications", path: "/dashboard/student/notifications", icon: <FaBell size={18} /> },
    { label: "Profile", path: "/dashboard/student/profile", icon: <FaUser size={18} /> },
  ];

  useEffect(() => {
    const fetchExams = async () => {
      try {
        // Fetch exams and student's attempts in parallel
        const [examsRes, attemptsRes] = await Promise.all([
          api.get("/exams"),
          api.get("/attempts").catch(() => ({ data: [] })), // if attempts endpoint fails, treat as empty
        ]);

        // Build a map of examId -> attemptId for completed exams
        const attemptsByExam = {};
        const attemptsList = Array.isArray(attemptsRes.data)
          ? attemptsRes.data
          : attemptsRes.data?.attempts || [];
        attemptsList.forEach((a) => {
          const examId = a.exam?._id || a.exam;
          if (examId) attemptsByExam[examId] = a._id;
        });
        const attemptedExamIds = new Set(Object.keys(attemptsByExam));

        const now = new Date();
        const examsList = Array.isArray(examsRes.data)
          ? examsRes.data
          : examsRes.data?.exams || [];

        const normalized = examsList.map((x) => {
          // Compute real status from scheduledAt + duration + attempts
          let computedStatus = "upcoming";

          const scheduled = x.scheduledAt ? new Date(x.scheduledAt) : null;
          const durationMs = (x.durationMinutes || 0) * 60 * 1000;

          if (attemptedExamIds.has(x._id)) {
            // Student already submitted this exam
            computedStatus = "completed";
          } else if (scheduled) {
            const endTime = new Date(scheduled.getTime() + durationMs);
            if (now >= scheduled && now <= endTime) {
              computedStatus = "ongoing";
            } else if (now > endTime) {
              computedStatus = "missed";
            } else {
              computedStatus = "upcoming";
            }
          } else {
            // No scheduledAt — treat published exams as available (ongoing)
            computedStatus = x.isPublished ? "ongoing" : "upcoming";
          }

          return {
            _id: x._id,
            title: x.title || "Untitled Exam",
            subject: x.subject || "General",
            durationMinutes: x.durationMinutes ?? 0,
            totalMarks: x.totalMarks ?? 0,
            scheduledAt: x.scheduledAt || null,
            status: computedStatus,
            attemptId: attemptsByExam[x._id] || null,
          };
        });

        setExams(normalized);
      } catch (err) {
        console.error("ExamList fetch error:", err);
        console.error("Response status:", err.response?.status);
        console.error("Response data:", err.response?.data);
        console.error("Token present:", !!localStorage.getItem("token"));
        alert(
          `Failed to load exams: ${err.response?.status || "network error"} - ${err.response?.data?.message || err.message}`
        );
      } finally {
        setLoading(false);
      }
    };

    fetchExams();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    return exams.filter((e) => {
      const matchesQuery =
        !q ||
        (e.title || "").toLowerCase().includes(q) ||
        (e.subject || "").toLowerCase().includes(q) ||
        (e._id || "").toLowerCase().includes(q);

      const matchesStatus = status === "all" ? true : e.status === status;
      return matchesQuery && matchesStatus;
    });
  }, [exams, query, status]);

  // ✅ Fetch exam details for modal (shows rules)
  const openDetails = async (examId) => {
    try {
      setShowDetails(true);
      setDetailsLoading(true);
      setDetailsExam(null);

      const res = await api.get(`/exams/${examId}`);

      setDetailsExam(res.data);
    } catch (err) {
      console.log(err);
      alert(err.response?.data?.message || "Failed to load exam details");
      setShowDetails(false);
    } finally {
      setDetailsLoading(false);
    }
  };

  const closeDetails = () => {
    setShowDetails(false);
    setDetailsExam(null);
    setDetailsLoading(false);
  };

  const formatDate = (d) => {
    if (!d) return "";
    return new Date(d).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const content = (
    <>
      <div className="pageHeaderRow">
        <div>
          <h2 className="pageTitle">My Exams</h2>
        </div>

        <div className="controls">
          <div className="searchBox">
            <FaSearch size={14} />
            <input
              className="searchInput"
              placeholder="Search by exam title, subject, or ID"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <div className="selectBox">
            <FaFilter size={14} />
            <select className="select" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="all">All</option>
              <option value="upcoming">Upcoming</option>
              <option value="ongoing">Ongoing</option>
              <option value="completed">Completed</option>
              <option value="missed">Missed</option>
            </select>
          </div>

          <div className="toggle">
            <button
              className={`toggleBtn ${view === "cards" ? "toggleActive" : ""}`}
              onClick={() => setView("cards")}
            >
              Cards
            </button>
            <button
              className={`toggleBtn ${view === "table" ? "toggleActive" : ""}`}
              onClick={() => setView("table")}
            >
              Table
            </button>
          </div>
        </div>
      </div>

      {loading && <div style={{ padding: 12, opacity: 0.9 }}>Loading exams...</div>}

      {!loading && filtered.length === 0 && (
        <div style={{ padding: 12, opacity: 0.9 }}>No exams found.</div>
      )}

      {!loading && view === "cards" && filtered.length > 0 && (
        <div className="examGrid">
          {filtered.map((e) => (
            <div key={e._id} className="examCard">
              <div className="examCardTop">
                <div>
                  <div className="examTitle">{e.title}</div>

                  <div className="examMeta">
                    <span className="pill">
                      <FaBook size={12} /> {e.subject}
                    </span>
                    <span className={`pill ${pillClass(e.status)}`}>{labelStatus(e.status)}</span>
                  </div>
                </div>
              </div>

              <div className="examInfo">
                <div className="infoRow">
                  <span className="infoLeft">
                    <FaClock size={14} /> Duration
                  </span>
                  <span className="infoRight">{e.durationMinutes} mins</span>
                </div>

                <div className="infoRow">
                  <span className="infoLeft">Total Marks</span>
                  <span className="infoRight">{e.totalMarks}</span>
                </div>

                {e.scheduledAt ? (
                  <div className="infoRow">
                    <span className="infoLeft">
                      <FaCalendarAlt size={14} /> Scheduled
                    </span>
                    <span className="infoRight">{formatDate(e.scheduledAt)}</span>
                  </div>
                ) : null}
              </div>

              <div className="examActions">
                {e.status === "completed" ? (
                  <button className="primaryBtn" disabled style={{ opacity: 0.5 }}>
                    Completed
                  </button>
                ) : e.status === "missed" ? (
                  <button className="primaryBtn" disabled style={{ opacity: 0.5, color: "#f87171" }}>
                    Missed
                  </button>
                ) : e.status === "upcoming" ? (
                  <button className="primaryBtn" disabled style={{ opacity: 0.5, cursor: "not-allowed" }}>
                    Scheduled
                  </button>
                ) : (
                  <button
                    className="primaryBtn"
                    onClick={() => navigate(`/dashboard/student/take-exam/${e._id}`)}
                  >
                    Open Exam
                  </button>
                )}

                <button className="secondaryBtn" onClick={() => openDetails(e._id)}>
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && view === "table" && filtered.length > 0 && (
        <div className="tableWrap">
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Subject</th>
                <th>Scheduled</th>
                <th>Duration</th>
                <th>Status</th>
                <th>Marks</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((e) => (
                <tr key={e._id}>
                  <td>{e.title}</td>
                  <td>{e.subject}</td>
                  <td>{e.scheduledAt ? formatDate(e.scheduledAt) : "—"}</td>
                  <td>{e.durationMinutes} mins</td>
                  <td>
                    <span className={`statusTag ${pillClass(e.status)}`}>
                      {labelStatus(e.status)}
                    </span>
                  </td>
                  <td>{e.totalMarks}</td>
                  <td>
                    <button className="smallBtn" onClick={() => openDetails(e._id)}>
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ✅ Details Modal */}
      {showDetails && (
        <div className="modalOverlay" role="dialog" aria-modal="true">
          <div className="modalCard" style={{ maxWidth: 720 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div className="modalTitle">Exam Details</div>
              <button className="iconBtn" type="button" onClick={closeDetails}>
                <FaTimes />
              </button>
            </div>

            {detailsLoading && <div style={{ padding: 10, opacity: 0.9 }}>Loading...</div>}

            {!detailsLoading && detailsExam && (
              <div style={{ marginTop: 10 }}>
                <div style={{ display: "grid", gap: 10 }}>
                  <div className="card" style={{ padding: 12 }}>
                    <div className="cardTitle" style={{ marginBottom: 6 }}>
                      <FaInfoCircle size={14} /> Basic Info
                    </div>
                    <div className="cardText">
                      <b>Title:</b> {detailsExam.title}<br />
                      <b>Subject:</b> {detailsExam.subject}<br />
                      <b>Duration:</b> {detailsExam.durationMinutes} mins<br />
                      <b>Total Marks:</b> {detailsExam.totalMarks}
                    </div>
                  </div>

                  <div className="card" style={{ padding: 12 }}>
                    <div className="cardTitle" style={{ marginBottom: 6 }}>
                      <FaGavel size={14} /> Rules
                    </div>
                    <ul style={{ margin: 0, paddingLeft: 18 }} className="cardText">
                      <li>Shuffle Questions: {detailsExam.rules?.shuffleQuestions ? "Yes" : "No"}</li>
                      <li>Shuffle Options: {detailsExam.rules?.shuffleOptions ? "Yes" : "No"}</li>
                      <li>Back Navigation: {detailsExam.rules?.backNavigation ? "Yes" : "No"}</li>
                      <li>Instant Result: {detailsExam.rules?.instantResult ? "Yes" : "No"}</li>
                      <li>Negative Marking: {detailsExam.rules?.negativeMarking ? "Yes" : "No"}</li>
                    </ul>
                  </div>

                  {detailsExam.instructions ? (
                    <div className="card" style={{ padding: 12 }}>
                      <div className="cardTitle" style={{ marginBottom: 6 }}>
                        Instructions
                      </div>
                      <div className="cardText">{detailsExam.instructions}</div>
                    </div>
                  ) : null}
                </div>

                <div className="modalActions" style={{ marginTop: 12 }}>
                  <button className="secondaryBtnWide" type="button" onClick={closeDetails}>
                    Close
                  </button>
                  {(() => {
                    const match = exams.find((e) => e._id === detailsExam._id);
                    if (match?.status === "completed") {
                      return (
                        <button
                          className="primaryBtnWide"
                          type="button"
                          disabled
                          style={{ opacity: 0.5 }}
                        >
                          Completed
                        </button>
                      );
                    }
                    if (match?.status === "missed") {
                      return (
                        <button
                          className="primaryBtnWide"
                          type="button"
                          disabled
                          style={{ opacity: 0.5, color: "#f87171" }}
                        >
                          Missed
                        </button>
                      );
                    }
                    if (match?.status === "upcoming") {
                      return (
                        <button
                          className="primaryBtnWide"
                          type="button"
                          disabled
                          style={{ opacity: 0.5, cursor: "not-allowed" }}
                        >
                          Scheduled
                        </button>
                      );
                    }
                    return (
                      <button
                        className="primaryBtnWide"
                        type="button"
                        onClick={() => {
                          closeDetails();
                          navigate(`/dashboard/student/take-exam/${detailsExam._id}`);
                        }}
                      >
                        Open Exam
                      </button>
                    );
                  })()}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );

  if (embedded) return content;

  return (
    <DashboardLayout
      title="Student Dashboard"
      subtitle="View available exams and track their status."
      role="Student"
      menu={menu}
    >
      {content}
    </DashboardLayout>
  );
}

function labelStatus(s) {
  if (s === "upcoming") return "Upcoming";
  if (s === "ongoing") return "Ongoing";
  if (s === "missed") return "Missed";
  return "Completed";
}

function pillClass(s) {
  if (s === "upcoming") return "pillUpcoming";
  if (s === "ongoing") return "pillOngoing";
  if (s === "missed") return "pillMissed";
  return "pillCompleted";
}