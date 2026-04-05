import React, { useEffect, useState } from "react";
import { api } from "../../api";
import DashboardLayout from "./DashboardLayout";
import {
  FaHome,
  FaPlusCircle,
  FaUsers,
  FaChartLine,
  FaFileAlt,
  FaUser,
  FaBookOpen,
  FaClipboardList,
  FaCalendarAlt,
  FaInbox,
} from "react-icons/fa";

export default function TeacherDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/teacher/dashboard")
      .then((res) => setData(res.data))
      .catch((err) => console.error("Dashboard fetch error:", err))
      .finally(() => setLoading(false));
  }, []);

  const menu = [
    { label: "Overview", path: "/dashboard/teacher", icon: <FaHome size={18} /> },
    { label: "Create Exam", path: "/dashboard/teacher/create-exam", icon: <FaPlusCircle size={18} /> },
    { label: "Students", path: "/dashboard/teacher/students", icon: <FaUsers size={18} /> },
    { label: "Reports", path: "/dashboard/teacher/reports", icon: <FaChartLine size={18} /> },
    { label: "Question Bank", path: "/dashboard/teacher/question-bank", icon: <FaFileAlt size={18} /> },
    { label: "Profile", path: "/dashboard/teacher/profile", icon: <FaUser size={18} /> },
  ];

  const formatDate = (dateStr) => {
    if (!dateStr) return "--";
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  /* ── inline styles that match the dark-blue glass theme ── */
  const styles = {
    welcome: {
      margin: "0 0 4px 0",
      fontSize: 28,
      fontWeight: 900,
      color: "#fff",
      letterSpacing: 0.2,
      background: "linear-gradient(135deg, #ffffff, rgba(255,255,255,0.95))",
      WebkitBackgroundClip: "text",
      WebkitTextFillColor: "transparent",
      backgroundClip: "text",
    },
    welcomeSub: {
      margin: "0 0 28px 0",
      fontSize: 14,
      color: "rgba(255,255,255,0.65)",
      fontWeight: 500,
      letterSpacing: 0.2,
    },
    statRow: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
      gap: 16,
      marginBottom: 22,
    },
    statCard: (gradient) => ({
      borderRadius: 16,
      padding: "22px 20px",
      background: gradient,
      border: "1px solid rgba(255,255,255,0.12)",
      display: "flex",
      alignItems: "center",
      gap: 16,
      boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
      transition: "all 0.3s ease",
      cursor: "default",
    }),
    statIcon: {
      width: 52,
      height: 52,
      borderRadius: 14,
      background: "rgba(255,255,255,0.18)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
    },
    statValue: {
      fontSize: 32,
      fontWeight: 900,
      color: "#fff",
      margin: 0,
      lineHeight: 1,
    },
    statLabel: {
      fontSize: 12,
      fontWeight: 700,
      color: "rgba(255,255,255,0.75)",
      margin: "6px 0 0 0",
      textTransform: "uppercase",
      letterSpacing: 0.6,
    },
    section: {
      borderRadius: 16,
      padding: "20px 22px",
      background: "rgba(255,255,255,0.08)",
      border: "1px solid rgba(255,255,255,0.12)",
      marginBottom: 16,
      backdropFilter: "blur(10px)",
      boxShadow: "0 4px 16px rgba(0,0,0,0.1)",
    },
    sectionTitle: {
      margin: "0 0 16px 0",
      fontSize: 16,
      fontWeight: 900,
      color: "#fff",
      display: "flex",
      alignItems: "center",
      gap: 10,
      letterSpacing: 0.2,
    },
    submissionRow: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      padding: "12px 14px",
      borderRadius: 12,
      background: "rgba(255,255,255,0.04)",
      border: "1px solid rgba(255,255,255,0.08)",
      marginBottom: 10,
      transition: "all 0.2s ease",
    },
    submissionTitle: {
      fontSize: 14,
      fontWeight: 700,
      color: "#fff",
    },
    submissionCount: {
      fontSize: 12,
      fontWeight: 800,
      color: "#60a5fa",
      background: "rgba(96,165,250,0.15)",
      padding: "4px 10px",
      borderRadius: 6,
    },
    emptyText: {
      margin: 0,
      fontSize: 13,
      color: "rgba(255,255,255,0.45)",
      fontStyle: "italic",
      textAlign: "center",
      padding: 20,
    },
    scheduleRow: {
      display: "grid",
      gridTemplateColumns: "2fr 1.5fr 1fr",
      padding: "12px 14px",
      borderBottom: "1px solid rgba(255,255,255,0.06)",
      fontSize: 13,
      color: "rgba(255,255,255,0.85)",
      transition: "background-color 0.2s ease",
    },
    scheduleHeader: {
      display: "grid",
      gridTemplateColumns: "2fr 1.5fr 1fr",
      padding: "10px 14px 12px",
      fontSize: 11,
      fontWeight: 800,
      color: "rgba(255,255,255,0.6)",
      textTransform: "uppercase",
      letterSpacing: 0.8,
      borderBottom: "1.5px solid rgba(255,255,255,0.12)",
      background: "rgba(255,255,255,0.02)",
    },
    badge: {
      display: "inline-block",
      padding: "5px 12px",
      borderRadius: 8,
      fontSize: 12,
      fontWeight: 700,
      background: "rgba(96,165,250,0.18)",
      color: "#93c5fd",
    },
    grid2: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 16,
    },
  };

  const statCards = [
    {
      label: "Active Exams",
      value: data?.activeExams ?? 0,
      icon: <FaBookOpen size={22} color="#fff" />,
      gradient: "linear-gradient(135deg, rgba(59,130,246,0.35), rgba(37,99,235,0.22))",
    },
    {
      label: "Total Students",
      value: data?.totalStudents ?? 0,
      icon: <FaUsers size={22} color="#fff" />,
      gradient: "linear-gradient(135deg, rgba(16,185,129,0.35), rgba(5,150,105,0.22))",
    },
    {
      label: "Submissions",
      value: data?.recentSubmissions?.reduce((s, r) => s + r.count, 0) ?? 0,
      icon: <FaClipboardList size={22} color="#fff" />,
      gradient: "linear-gradient(135deg, rgba(168,85,247,0.35), rgba(139,92,246,0.22))",
    },
  ];

  return (
    <DashboardLayout
      title="Teacher Panel"
      subtitle="Create exams, manage question bank, and evaluate students."
      role="TEACHER"
      menu={menu}
    >
      {/* Welcome */}
      <h3 style={styles.welcome}>
        Welcome back, {data?.teacherName || "Teacher"}!
      </h3>
      <p style={styles.welcomeSub}>Here's your teaching overview for today.</p>

      {loading ? (
        <p style={{ color: "rgba(255,255,255,0.6)", marginTop: 30 }}>Loading dashboard...</p>
      ) : (
        <>
          {/* ── Stat Cards ── */}
          <div style={styles.statRow}>
            {statCards.map((s, i) => (
              <div key={i} style={styles.statCard(s.gradient)}>
                <div style={styles.statIcon}>{s.icon}</div>
                <div>
                  <p style={styles.statValue}>{s.value}</p>
                  <p style={styles.statLabel}>{s.label}</p>
                </div>
              </div>
            ))}
          </div>

          {/* ── Two-column: Submissions + Schedule ── */}
          <div style={styles.grid2}>
            {/* Recent Submissions */}
            <div style={styles.section}>
              <h4 style={styles.sectionTitle}>
                <FaInbox size={15} color="#60a5fa" /> Recent Submissions
              </h4>
              {data?.recentSubmissions?.length > 0 ? (
                data.recentSubmissions.map((s, i) => (
                  <div key={i} style={styles.submissionRow}>
                    <span style={styles.submissionTitle}>{s.title}</span>
                    <span style={styles.badge}>{s.count} submission{s.count !== 1 ? "s" : ""}</span>
                  </div>
                ))
              ) : (
                <p style={styles.emptyText}>No submissions yet</p>
              )}
            </div>

            {/* Upcoming Schedule */}
            <div style={styles.section}>
              <h4 style={styles.sectionTitle}>
                <FaCalendarAlt size={15} color="#60a5fa" /> Upcoming Schedule
              </h4>
              {data?.upcomingExams?.length > 0 ? (
                <>
                  <div style={styles.scheduleHeader}>
                    <span>Exam</span>
                    <span>Date</span>
                    <span>Duration</span>
                  </div>
                  {data.upcomingExams.map((exam, i) => (
                    <div key={i} style={styles.scheduleRow}>
                      <span style={{ fontWeight: 700, color: "#fff" }}>{exam.title}</span>
                      <span>{formatDate(exam.date)}</span>
                      <span style={styles.badge}>{exam.durationMinutes}m</span>
                    </div>
                  ))}
                </>
              ) : (
                <p style={styles.emptyText}>No upcoming exams</p>
              )}
            </div>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
