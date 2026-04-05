import React, { useEffect, useState, useMemo } from "react";
import { api } from "../../api";
import DashboardLayout from "./DashboardLayout";
import {
  FaHome,
  FaPlusCircle,
  FaUsers,
  FaChartLine,
  FaFileAlt,
  FaUser,
  FaSearch,
} from "react-icons/fa";

export default function TeacherStudents() {
  const menu = [
    { label: "Overview", path: "/dashboard/teacher", icon: <FaHome size={18} /> },
    { label: "Create Exam", path: "/dashboard/teacher/create-exam", icon: <FaPlusCircle size={18} /> },
    { label: "Students", path: "/dashboard/teacher/students", icon: <FaUsers size={18} /> },
    { label: "Reports", path: "/dashboard/teacher/reports", icon: <FaChartLine size={18} /> },
    { label: "Question Bank", path: "/dashboard/teacher/question-bank", icon: <FaFileAlt size={18} /> },
    { label: "Profile", path: "/dashboard/teacher/profile", icon: <FaUser size={18} /> },
  ];

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [details, setDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  // Fetch student list
  useEffect(() => {
    api
      .get("/teacher/students")
      .then((res) => {
        setStudents(res.data);
        if (res.data.length > 0) setSelectedId(res.data[0].id);
      })
      .catch((err) => console.error("Students fetch error:", err))
      .finally(() => setLoading(false));
  }, []);

  // Fetch details when selection changes
  useEffect(() => {
    if (!selectedId) return;
    setDetailsLoading(true);
    api
      .get(`/teacher/students/${selectedId}`)
      .then((res) => setDetails(res.data))
      .catch((err) => console.error("Student detail error:", err))
      .finally(() => setDetailsLoading(false));
  }, [selectedId]);

  const filtered = useMemo(() => {
    let result = students;
    const q = query.trim().toLowerCase();
    if (q) {
      result = students.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q) ||
          (s.rollNo && s.rollNo.toLowerCase().includes(q)) ||
          (s.className && s.className.toLowerCase().includes(q))
      );
    }
    // Sort by roll number
    return result.sort((a, b) => {
      const rollA = a.rollNo || "";
      const rollB = b.rollNo || "";
      return rollA.localeCompare(rollB);
    });
  }, [query, students]);

  const formatDate = (dateStr) => {
    if (!dateStr) return "--";
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  const styles = {
    container: {
      display: "grid",
      gridTemplateColumns: "1.1fr 1.9fr",
      gap: 18,
    },
    listSection: {
      borderRadius: 18,
      padding: "20px",
      background: "rgba(255,255,255,0.08)",
      border: "1px solid rgba(255,255,255,0.12)",
      backdropFilter: "blur(10px)",
      boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
      display: "flex",
      flexDirection: "column",
      height: "fit-content",
      maxHeight: "calc(100vh - 180px)",
    },
    searchContainer: {
      display: "flex",
      alignItems: "center",
      gap: 12,
      padding: "12px 14px",
      borderRadius: 12,
      border: "1px solid rgba(255,255,255,0.14)",
      background: "rgba(0,0,0,0.15)",
      marginBottom: 16,
    },
    searchInput: {
      width: "100%",
      padding: "8px",
      borderRadius: 8,
      border: "none",
      background: "transparent",
      color: "#fff",
      outline: "none",
      fontSize: 13,
      fontWeight: 500,
    },
    studentsList: {
      display: "flex",
      flexDirection: "column",
      gap: 10,
      overflowY: "auto",
      flex: 1,
    },
    studentCard: (active) => ({
      textAlign: "left",
      padding: "14px 16px",
      borderRadius: 12,
      border: active
        ? "1.5px solid rgba(59,130,246,0.6)"
        : "1px solid rgba(255,255,255,0.1)",
      background: active
        ? "linear-gradient(135deg, rgba(59,130,246,0.15), rgba(37,99,235,0.08))"
        : "rgba(255,255,255,0.05)",
      color: "inherit",
      cursor: "pointer",
      transition: "all 0.2s ease",
      boxShadow: active ? "0 4px 16px rgba(59,130,246,0.18)" : "none",
    }),
    detailsSection: {
      borderRadius: 18,
      padding: "24px",
      background: "rgba(255,255,255,0.08)",
      border: "1px solid rgba(255,255,255,0.12)",
      backdropFilter: "blur(10px)",
      boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
    },
    sectionTitle: {
      margin: "0 0 18px 0",
      fontSize: 18,
      fontWeight: 900,
      color: "#fff",
      letterSpacing: 0.3,
    },
  };

  return (
    <DashboardLayout
      title="Teacher Panel"
      subtitle="Manage students and view student performance."
      role="TEACHER"
      menu={menu}
    >
      {loading ? (
        <p style={{ color: "rgba(255,255,255,0.6)" }}>Loading students...</p>
      ) : (
        <div style={styles.container}>
          {/* Left: Student List */}
          <div style={styles.listSection}>
            <h3 style={{ ...styles.sectionTitle, marginBottom: 16, fontSize: 15 }}>
              Students
            </h3>
            <div style={styles.searchContainer}>
              <FaSearch style={{ opacity: 0.7, color: "rgba(255,255,255,0.5)" }} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name, email, roll..."
                style={styles.searchInput}
              />
            </div>

            <div style={styles.studentsList}>
              {filtered.map((s) => {
                const active = selectedId === s.id;
                return (
                  <button
                    key={s.id}
                    onClick={() => setSelectedId(s.id)}
                    style={{
                      ...styles.studentCard(active),
                      cursor: "pointer",
                      fontFamily: "inherit",
                      transition: "all 0.2s ease",
                    }}
                    onMouseEnter={(e) => {
                      if (!active) {
                        e.currentTarget.style.background = "rgba(255,255,255,0.08)";
                        e.currentTarget.style.borderColor = "rgba(255,255,255,0.2)";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!active) {
                        e.currentTarget.style.background = "rgba(255,255,255,0.05)";
                        e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)";
                      }
                    }}
                  >
                    <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>
                      {s.name}
                    </div>
                    <div style={{ opacity: 0.8, fontSize: 12, marginBottom: 3 }}>
                      {s.rollNo ? `${s.rollNo}` : "N/A"} {s.className ? `• ${s.className}` : ""}
                    </div>
                    <div style={{ opacity: 0.65, fontSize: 11 }}>{s.email}</div>
                  </button>
                );
              })}

              {filtered.length === 0 && (
                <div style={{ opacity: 0.5, padding: 16, fontSize: 13, textAlign: "center" }}>
                  No students found.
                </div>
              )}
            </div>
          </div>

          {/* Right: Student Details */}
          <div style={styles.detailsSection}>
            {detailsLoading ? (
              <p style={{ color: "rgba(255,255,255,0.6)" }}>Loading details...</p>
            ) : !details ? (
              <p style={{ opacity: 0.6, textAlign: "center", margin: "40px 0" }}>
                Select a student to view details.
              </p>
            ) : (
              <>
                <h3 style={styles.sectionTitle}>Student Details</h3>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
                  <Info label="Name" value={details.name} />
                  <Info label="Roll No" value={details.rollNo || "--"} />
                  <Info label="Class" value={details.className || "--"} />
                  <Info label="Email" value={details.email} />
                  <Info label="Phone" value={details.phone || "--"} />
                  <Info label="Avg Score" value={`${details.avgScore}%`} isScore />
                </div>

                <div style={{ marginTop: 28 }}>
                  <h4 style={styles.sectionTitle}>Exam History</h4>

                  {details.recentExams?.length > 0 ? (
                    <div style={{ overflowX: "auto" }}>
                      <table className="table" style={{ width: "100%" }}>
                        <thead>
                          <tr>
                            <th>Exam</th>
                            <th>Subject</th>
                            <th>Score</th>
                            <th>Accuracy</th>
                            <th>Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {details.recentExams.map((e, idx) => (
                            <tr key={idx}>
                              <td style={{ fontWeight: 700 }}>{e.title}</td>
                              <td>{e.subject || "--"}</td>
                              <td>{e.score} / {e.totalMarks}</td>
                              <td>
                                <span
                                  style={{
                                    display: "inline-block",
                                    padding: "4px 8px",
                                    borderRadius: 6,
                                    background:
                                      e.accuracy >= 80
                                        ? "rgba(16,185,129,0.15)"
                                        : e.accuracy >= 60
                                          ? "rgba(59,130,246,0.15)"
                                          : "rgba(239,68,68,0.15)",
                                    color:
                                      e.accuracy >= 80
                                        ? "#86efac"
                                        : e.accuracy >= 60
                                          ? "#93c5fd"
                                          : "#fca5a5",
                                    fontSize: 12,
                                    fontWeight: 700,
                                  }}
                                >
                                  {e.accuracy?.toFixed(1)}%
                                </span>
                              </td>
                              <td>{formatDate(e.submittedAt)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p style={{ opacity: 0.5, fontSize: 13, fontStyle: "italic", textAlign: "center", padding: "20px" }}>
                      No exam attempts yet.
                    </p>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

function Info({ label, value, isScore = false }) {
  return (
    <div
      style={{
        padding: 14,
        borderRadius: 12,
        border: "1px solid rgba(255,255,255,0.12)",
        background: "rgba(255,255,255,0.05)",
        backdropFilter: "blur(5px)",
        transition: "all 0.2s ease",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = "rgba(255,255,255,0.08)";
        e.currentTarget.style.borderColor = "rgba(255,255,255,0.2)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = "rgba(255,255,255,0.05)";
        e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)";
      }}
    >
      <div style={{ fontSize: 11, opacity: 0.75, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 6 }}>
        {label}
      </div>
      <div
        style={{
          fontWeight: 800,
          fontSize: isScore ? 22 : 15,
          color: isScore ? "#86efac" : "#fff",
        }}
      >
        {value}
      </div>
    </div>
  );
}
