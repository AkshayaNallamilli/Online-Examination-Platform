import React, { useEffect, useMemo, useState } from "react";
import { api } from "../../api";
import DashboardLayout from "./DashboardLayout";
import {
  FaHome,
  FaPlusCircle,
  FaUsers,
  FaChartLine,
  FaFileAlt,
  FaUser,
  FaDownload,
  FaBookOpen,
  FaPercentage,
  FaCheckCircle,
  FaTrophy,
  FaClipboardList,
  FaStar,
} from "react-icons/fa";
import { toast } from "react-hot-toast";

export default function TeacherReports() {
  const menu = [
    { label: "Overview", path: "/dashboard/teacher", icon: <FaHome size={18} /> },
    { label: "Create Exam", path: "/dashboard/teacher/create-exam", icon: <FaPlusCircle size={18} /> },
    { label: "Students", path: "/dashboard/teacher/students", icon: <FaUsers size={18} /> },
    { label: "Reports", path: "/dashboard/teacher/reports", icon: <FaChartLine size={18} /> },
    { label: "Question Bank", path: "/dashboard/teacher/question-bank", icon: <FaFileAlt size={18} /> },
    { label: "Profile", path: "/dashboard/teacher/profile", icon: <FaUser size={18} /> },
  ];

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedExamId, setSelectedExamId] = useState("");

  useEffect(() => {
    api
      .get("/teacher/reports")
      .then((res) => {
        setData(res.data);
        if (res.data.exams?.length) setSelectedExamId(res.data.exams[0].id);
      })
      .catch((err) => console.error("Reports fetch error:", err))
      .finally(() => setLoading(false));
  }, []);

  const selectedExam = useMemo(
    () => data?.exams?.find((e) => e.id === selectedExamId) || data?.exams?.[0],
    [selectedExamId, data]
  );

  const formatDate = (dateStr) => {
    if (!dateStr) return "--";
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  const downloadExamCSV = (exam) => {
    if (!exam) return;
    const rows = [
      ["Title", exam.title],
      ["Subject", exam.subject],
      ["Date", formatDate(exam.date)],
      ["Total Students", exam.totalStudents],
      ["Average Score (%)", exam.avgScore],
      ["Pass Rate (%)", exam.passRate],
      ["Top Score", `${exam.topScore}/${exam.totalMarks}`],
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${exam.title.replaceAll(" ", "_")}_report.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Report downloaded");
  };

  /* ── inline styles matching the dark-blue glass theme ── */
  const s = {
    statRow: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
      gap: 14,
      marginBottom: 18,
    },
    statCard: (gradient) => ({
      borderRadius: 16,
      padding: "20px 18px",
      background: gradient,
      border: "1px solid rgba(255,255,255,0.10)",
      display: "flex",
      alignItems: "center",
      gap: 16,
      boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
    }),
    statIcon: {
      width: 48,
      height: 48,
      borderRadius: 14,
      background: "rgba(255,255,255,0.15)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
    },
    statValue: { fontSize: 28, fontWeight: 900, color: "#fff", margin: 0, lineHeight: 1 },
    statLabel: {
      fontSize: 12,
      fontWeight: 700,
      color: "rgba(255,255,255,0.7)",
      margin: "4px 0 0 0",
      textTransform: "uppercase",
      letterSpacing: 0.6,
    },
    section: {
      borderRadius: 16,
      padding: "18px 20px",
      background: "rgba(255,255,255,0.06)",
      border: "1px solid rgba(255,255,255,0.10)",
      marginBottom: 14,
    },
    sectionTitle: {
      margin: "0 0 14px 0",
      fontSize: 15,
      fontWeight: 900,
      color: "#fff",
      display: "flex",
      alignItems: "center",
      gap: 8,
    },
    grid2: { display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 14 },
    tableHeader: {
      display: "grid",
      gridTemplateColumns: "2fr 1.5fr 0.8fr 0.8fr 0.8fr 1fr",
      padding: "8px 14px 10px",
      fontSize: 11,
      fontWeight: 900,
      color: "rgba(255,255,255,0.5)",
      textTransform: "uppercase",
      letterSpacing: 0.8,
      borderBottom: "1px solid rgba(255,255,255,0.10)",
    },
    tableRow: {
      display: "grid",
      gridTemplateColumns: "2fr 1.5fr 0.8fr 0.8fr 0.8fr 1fr",
      padding: "10px 14px",
      borderBottom: "1px solid rgba(255,255,255,0.07)",
      fontSize: 13,
      color: "rgba(255,255,255,0.85)",
      transition: "background 0.15s",
    },
    badge: {
      display: "inline-block",
      padding: "3px 10px",
      borderRadius: 99,
      fontSize: 12,
      fontWeight: 700,
      background: "rgba(96,165,250,0.18)",
      color: "#93c5fd",
    },
    insightCard: {
      padding: 14,
      borderRadius: 14,
      border: "1px solid rgba(255,255,255,0.08)",
      background: "rgba(0,0,0,0.12)",
      marginBottom: 10,
    },
    insightLabel: { fontSize: 11, opacity: 0.6, textTransform: "uppercase", letterSpacing: 0.5 },
    insightValue: { fontSize: 22, fontWeight: 900, color: "#fff", margin: "4px 0 0 0" },
    performer: {
      padding: 14,
      borderRadius: 14,
      border: "1px solid rgba(255,255,255,0.08)",
      background: "rgba(255,255,255,0.04)",
      display: "flex",
      alignItems: "center",
      gap: 14,
      marginBottom: 10,
    },
    performerRank: {
      width: 36,
      height: 36,
      borderRadius: 10,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontWeight: 900,
      fontSize: 15,
      flexShrink: 0,
    },
    selectBox: {
      width: "100%",
      padding: 10,
      borderRadius: 12,
      border: "1px solid rgba(255,255,255,0.15)",
      background: "rgba(0,0,0,0.18)",
      color: "inherit",
      outline: "none",
      fontSize: 13,
    },
    downloadBtn: {
      display: "flex",
      alignItems: "center",
      gap: 8,
      padding: "8px 14px",
      borderRadius: 12,
      border: "1px solid rgba(96,165,250,0.3)",
      background: "rgba(96,165,250,0.12)",
      color: "#93c5fd",
      cursor: "pointer",
      fontWeight: 700,
      fontSize: 13,
      transition: "background 0.15s",
    },
    emptyText: {
      margin: 0,
      fontSize: 13,
      color: "rgba(255,255,255,0.45)",
      fontStyle: "italic",
    },
  };

  const rankColors = [
    "linear-gradient(135deg, #fbbf24, #f59e0b)",
    "linear-gradient(135deg, #94a3b8, #64748b)",
    "linear-gradient(135deg, #d97706, #b45309)",
  ];

  const statCards = [
    {
      label: "Total Exams",
      value: data?.summary?.totalExams ?? 0,
      icon: <FaBookOpen size={22} color="#fff" />,
      gradient: "linear-gradient(135deg, rgba(59,130,246,0.35), rgba(37,99,235,0.22))",
    },
    {
      label: "Total Attempts",
      value: data?.summary?.totalAttempts ?? 0,
      icon: <FaClipboardList size={22} color="#fff" />,
      gradient: "linear-gradient(135deg, rgba(16,185,129,0.35), rgba(5,150,105,0.22))",
    },
    {
      label: "Avg Score",
      value: `${data?.summary?.avgScore ?? 0}%`,
      icon: <FaPercentage size={22} color="#fff" />,
      gradient: "linear-gradient(135deg, rgba(168,85,247,0.35), rgba(139,92,246,0.22))",
    },
    {
      label: "Pass Rate",
      value: `${data?.summary?.passRate ?? 0}%`,
      icon: <FaCheckCircle size={22} color="#fff" />,
      gradient: "linear-gradient(135deg, rgba(245,158,11,0.35), rgba(217,119,6,0.22))",
    },
  ];

  return (
    <DashboardLayout
      title="Teacher Panel"
      subtitle="Generate reports for exams and students."
      role="TEACHER"
      menu={menu}
    >
      {loading ? (
        <p style={{ color: "rgba(255,255,255,0.6)", marginTop: 30 }}>Loading reports...</p>
      ) : (
        <>
          {/* ── Stat Cards ── */}
          <div style={s.statRow}>
            {statCards.map((c, i) => (
              <div key={i} style={s.statCard(c.gradient)}>
                <div style={s.statIcon}>{c.icon}</div>
                <div>
                  <p style={s.statValue}>{c.value}</p>
                  <p style={s.statLabel}>{c.label}</p>
                </div>
              </div>
            ))}
          </div>

          {/* ── Two-column: Exam Table + Insights ── */}
          <div style={s.grid2}>
            {/* LEFT — Exam Reports Table */}
            <div style={s.section}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <h4 style={{ ...s.sectionTitle, margin: 0 }}>
                  <FaChartLine size={15} color="#60a5fa" /> Exam Reports
                </h4>
                <button
                  style={s.downloadBtn}
                  onClick={() => downloadExamCSV(selectedExam)}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(96,165,250,0.22)")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(96,165,250,0.12)")}
                >
                  <FaDownload size={13} /> Download CSV
                </button>
              </div>

              <div style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 11, opacity: 0.6, marginBottom: 6 }}>
                  Select an exam to view insights:
                </div>
                <select
                  value={selectedExamId}
                  onChange={(e) => setSelectedExamId(e.target.value)}
                  style={s.selectBox}
                >
                  {data?.exams?.map((e) => (
                    <option key={e.id} value={e.id} style={{ color: "#000" }}>
                      {e.title} • {formatDate(e.date)}
                    </option>
                  ))}
                </select>
              </div>

              {data?.exams?.length > 0 ? (
                <>
                  <div style={s.tableHeader}>
                    <span>Exam</span>
                    <span>Date</span>
                    <span>Students</span>
                    <span>Avg</span>
                    <span>Pass</span>
                    <span>Top</span>
                  </div>
                  {data.exams.map((e) => (
                    <div
                      key={e.id}
                      style={{
                        ...s.tableRow,
                        background:
                          e.id === selectedExamId
                            ? "rgba(96,165,250,0.08)"
                            : "transparent",
                        cursor: "pointer",
                      }}
                      onClick={() => setSelectedExamId(e.id)}
                    >
                      <span style={{ fontWeight: 700, color: "#fff" }}>{e.title}</span>
                      <span>{formatDate(e.date)}</span>
                      <span>{e.totalStudents}</span>
                      <span>{e.avgScore}%</span>
                      <span>{e.passRate}%</span>
                      <span style={s.badge}>
                        {e.topScore}/{e.totalMarks}
                      </span>
                    </div>
                  ))}
                </>
              ) : (
                <p style={s.emptyText}>No exams found</p>
              )}
            </div>

            {/* RIGHT — Insights + Top Performers */}
            <div>
              {/* Insights for selected exam */}
              <div style={s.section}>
                <h4 style={s.sectionTitle}>
                  <FaChartLine size={15} color="#60a5fa" /> Insights
                </h4>

                {selectedExam ? (
                  <div style={{ display: "grid", gap: 10 }}>
                    <div style={s.insightCard}>
                      <div style={s.insightLabel}>Selected Exam</div>
                      <div style={{ ...s.insightValue, fontSize: 17 }}>{selectedExam.title}</div>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                      <div style={s.insightCard}>
                        <div style={s.insightLabel}>Avg Score</div>
                        <div style={s.insightValue}>{selectedExam.avgScore}%</div>
                      </div>
                      <div style={s.insightCard}>
                        <div style={s.insightLabel}>Pass Rate</div>
                        <div style={s.insightValue}>{selectedExam.passRate}%</div>
                      </div>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                      <div style={s.insightCard}>
                        <div style={s.insightLabel}>Students</div>
                        <div style={s.insightValue}>{selectedExam.totalStudents}</div>
                      </div>
                      <div style={s.insightCard}>
                        <div style={s.insightLabel}>Top Score</div>
                        <div style={s.insightValue}>
                          {selectedExam.topScore}/{selectedExam.totalMarks}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p style={s.emptyText}>Select an exam to view insights</p>
                )}
              </div>

              {/* Top Performers */}
              <div style={s.section}>
                <h4 style={s.sectionTitle}>
                  <FaTrophy size={15} color="#fbbf24" /> Top Performers
                </h4>
                {data?.topPerformers?.length > 0 ? (
                  data.topPerformers.map((p, idx) => (
                    <div key={idx} style={s.performer}>
                      <div
                        style={{
                          ...s.performerRank,
                          background: rankColors[idx] || "rgba(255,255,255,0.10)",
                          color: idx < 3 ? "#fff" : "rgba(255,255,255,0.8)",
                        }}
                      >
                        {idx < 3 ? <FaStar size={14} /> : idx + 1}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 800, color: "#fff", fontSize: 14 }}>{p.name}</div>
                        <div style={{ fontSize: 12, opacity: 0.7 }}>
                          {p.rollNo ? `${p.rollNo} • ` : ""}{p.exam}
                        </div>
                      </div>
                      <div style={s.badge}>
                        {p.score}/{p.totalMarks}
                      </div>
                    </div>
                  ))
                ) : (
                  <p style={s.emptyText}>No attempts yet</p>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
