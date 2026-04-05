import React, { useEffect, useState } from "react";
import { api } from "../../api";
import DashboardLayout from "./DashboardLayout";
import {
  FaHome,
  FaUserPlus,
  FaUsers,
  FaClipboardList,
  FaChartBar,
  FaShieldAlt,
  FaCog,
  FaUserGraduate,
  FaChalkboardTeacher,
  FaUserShield,
  FaBookOpen,
  FaCheckCircle,
  FaQuestionCircle,
  FaPenFancy,
  FaBan,
  FaClock,
} from "react-icons/fa";

const timeAgo = (dateStr) => {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
};

const roleBadge = (role) => {
  const map = {
    admin:   "rgba(96,165,250,0.22)",
    teacher: "rgba(139,92,246,0.22)",
    student: "rgba(59,130,246,0.22)",
  };
  const text = {
    admin:   "#93c5fd",
    teacher: "#c4b5fd",
    student: "#93c5fd",
  };
  return (
    <span style={{
      display: "inline-block", padding: "3px 10px", borderRadius: 999,
      fontSize: 11, fontWeight: 800, color: text[role] || "#94a3b8",
      background: map[role] || "rgba(255,255,255,0.08)",
      border: "1px solid rgba(255,255,255,0.10)",
      textTransform: "capitalize",
    }}>{role}</span>
  );
};

const statCards = [
  { key: "totalStudents",  label: "Students",    icon: FaUserGraduate,      accent: "#60a5fa" },
  { key: "totalTeachers",  label: "Teachers",    icon: FaChalkboardTeacher, accent: "#a78bfa" },
  { key: "totalAdmins",    label: "Admins",      icon: FaUserShield,        accent: "#fbbf24" },
  { key: "totalExams",     label: "Total Exams", icon: FaBookOpen,          accent: "#34d399" },
  { key: "activeExams",    label: "Published",   icon: FaCheckCircle,       accent: "#22d3ee" },
  { key: "totalQuestions", label: "Questions",   icon: FaQuestionCircle,    accent: "#f472b6" },
  { key: "totalAttempts",  label: "Attempts",    icon: FaPenFancy,          accent: "#818cf8" },
  { key: "blockedUsers",   label: "Blocked",     icon: FaBan,               accent: "#f87171" },
];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/admin/overview")
      .then((r) => setData(r.data))
      .catch((e) => console.error("Admin overview error:", e))
      .finally(() => setLoading(false));
  }, []);

  const menu = [
    { label: "Overview", path: "/dashboard/admin", icon: <FaHome size={18} /> },
    { label: "Add Teacher", path: "/dashboard/admin/add-teacher", icon: <FaUserPlus size={18} /> },
    { label: "Add Student", path: "/dashboard/admin/add-student", icon: <FaUserPlus size={18} /> },
    { label: "Manage Users", path: "/dashboard/admin/users", icon: <FaUsers size={18} /> },
    { label: "Exam Management", path: "/dashboard/admin/exams", icon: <FaClipboardList size={18} /> },
    { label: "Reports", path: "/dashboard/admin/reports", icon: <FaChartBar size={18} /> },
    { label: "Security", path: "/dashboard/admin/security", icon: <FaShieldAlt size={18} /> },
    { label: "Settings", path: "/dashboard/admin/settings", icon: <FaCog size={18} /> },
  ];

  const statStyle = {
    borderRadius: 16, padding: "22px 20px",
    background: "rgba(255,255,255,0.08)",
    border: "1px solid rgba(255,255,255,0.12)",
    color: "#fff",
    display: "flex", alignItems: "center", gap: 16,
    transition: "all 0.3s ease",
    cursor: "default",
    boxShadow: "0 8px 24px rgba(0,0,0,0.1)",
  };
  const iconBox = (accent) => ({
    width: 52, height: 52, borderRadius: 14,
    display: "flex", alignItems: "center", justifyContent: "center",
    background: accent + "18",
    border: "1px solid " + accent + "30",
    color: accent,
    flexShrink: 0,
  });
  const sectionCard = {
    borderRadius: 16, padding: "22px 24px",
    background: "rgba(255,255,255,0.08)",
    border: "1px solid rgba(255,255,255,0.12)",
    color: "#fff",
    backdropFilter: "blur(10px)",
    boxShadow: "0 8px 24px rgba(0,0,0,0.1)",
  };
  const sTitle = { margin: "0 0 16px 0", fontSize: 16, fontWeight: 900, display: "flex", alignItems: "center", gap: 10, letterSpacing: 0.2 };
  const tbl = { width: "100%", borderCollapse: "collapse", fontSize: 13, marginTop: 12 };
  const thSt = { textAlign: "left", padding: "12px 12px", fontWeight: 800, color: "rgba(255,255,255,0.75)", borderBottom: "1.5px solid rgba(255,255,255,0.12)", fontSize: 12, textTransform: "uppercase", letterSpacing: "0.6px", background: "rgba(255,255,255,0.03)" };
  const tdSt = { padding: "12px 12px", color: "rgba(255,255,255,0.85)", borderBottom: "1px solid rgba(255,255,255,0.06)", fontWeight: 600, transition: "background-color 0.2s ease" };
  const hoverIn = (e) => { e.currentTarget.style.background = "rgba(255,255,255,0.05)"; };
  const hoverOut = (e) => { e.currentTarget.style.background = ""; };

  return (
    <DashboardLayout title="Admin Panel" subtitle="Manage teachers, students, exams, and portal settings." role="ADMIN" menu={menu}>
      {loading ? (
        <p style={{ color: "#94a3b8", fontWeight: 700, fontSize: 15 }}>Loading dashboard...</p>
      ) : !data ? (
        <p style={{ color: "#f87171", fontWeight: 700, fontSize: 15 }}>Failed to load overview data.</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>

          {/* stat cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 8 }}>
            {statCards.map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.key} style={statStyle}
                  onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.background = "rgba(255,255,255,0.11)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.18)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.background = "rgba(255,255,255,0.08)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)"; }}>
                  <div style={iconBox(s.accent)}><Icon size={24} /></div>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.65)", textTransform: "uppercase", letterSpacing: "0.5px" }}>{s.label}</div>
                    <div style={{ fontSize: 28, fontWeight: 900, lineHeight: 1.1, marginTop: 4, color: "#fff" }}>{data.stats[s.key]}</div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* tables */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>

            {/* Recent Users */}
            <div style={sectionCard}>
              <h3 style={sTitle}><FaUsers size={16} style={{ color: "#60a5fa" }} /> Recent Users</h3>
              {data.recentUsers.length === 0 ? (
                <p style={{ color: "rgba(255,255,255,0.45)", fontSize: 13 }}>No users yet.</p>
              ) : (
                <table style={tbl}>
                  <thead><tr><th style={thSt}>Name</th><th style={thSt}>Role</th><th style={thSt}>Joined</th></tr></thead>
                  <tbody>
                    {data.recentUsers.map((u) => (
                      <tr key={u._id} style={{ transition: "background .15s" }} onMouseEnter={hoverIn} onMouseLeave={hoverOut}>
                        <td style={tdSt}>
                          <div style={{ fontWeight: 800, color: "#fff" }}>{u.name}</div>
                          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.40)" }}>{u.email}</div>
                        </td>
                        <td style={tdSt}>{roleBadge(u.role)}</td>
                        <td style={tdSt}>{timeAgo(u.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Recent Exam Attempts */}
            <div style={sectionCard}>
              <h3 style={sTitle}><FaPenFancy size={14} style={{ color: "#a78bfa" }} /> Recent Exam Attempts</h3>
              {data.recentAttempts.length === 0 ? (
                <p style={{ color: "rgba(255,255,255,0.45)", fontSize: 13 }}>No attempts yet.</p>
              ) : (
                <table style={tbl}>
                  <thead><tr><th style={thSt}>Student</th><th style={thSt}>Exam</th><th style={thSt}>Score</th><th style={thSt}>When</th></tr></thead>
                  <tbody>
                    {data.recentAttempts.map((a) => (
                      <tr key={a._id} style={{ transition: "background .15s" }} onMouseEnter={hoverIn} onMouseLeave={hoverOut}>
                        <td style={tdSt}>{a.student?.name || "\u2014"}</td>
                        <td style={tdSt}>{a.exam?.title || "\u2014"}</td>
                        <td style={tdSt}>
                          <span style={{ fontWeight: 800, color: a.accuracy >= 70 ? "#34d399" : a.accuracy >= 40 ? "#fbbf24" : "#f87171" }}>
                            {a.score}/{a.totalMarks}
                          </span>
                          <span style={{ marginLeft: 6, fontSize: 11, color: "rgba(255,255,255,0.40)" }}>({Math.round(a.accuracy)}%)</span>
                        </td>
                        <td style={tdSt}>{timeAgo(a.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Recent Logins */}
            <div style={sectionCard}>
              <h3 style={sTitle}><FaClock size={14} style={{ color: "#34d399" }} /> Recent Logins</h3>
              {data.recentLogins.length === 0 ? (
                <p style={{ color: "rgba(255,255,255,0.45)", fontSize: 13 }}>No login activity.</p>
              ) : (
                <table style={tbl}>
                  <thead><tr><th style={thSt}>User</th><th style={thSt}>Role</th><th style={thSt}>When</th></tr></thead>
                  <tbody>
                    {data.recentLogins.map((l) => (
                      <tr key={l._id} style={{ transition: "background .15s" }} onMouseEnter={hoverIn} onMouseLeave={hoverOut}>
                        <td style={tdSt}>
                          <div style={{ fontWeight: 800, color: "#fff" }}>{l.user?.name || l.email}</div>
                          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.40)" }}>{l.user?.email || l.email}</div>
                        </td>
                        <td style={tdSt}>{roleBadge(l.user?.role || "unknown")}</td>
                        <td style={tdSt}>{timeAgo(l.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Upcoming Exams */}
            <div style={sectionCard}>
              <h3 style={sTitle}><FaBookOpen size={14} style={{ color: "#fbbf24" }} /> Upcoming Exams</h3>
              {data.upcomingExams.length === 0 ? (
                <p style={{ color: "rgba(255,255,255,0.45)", fontSize: 13 }}>No upcoming exams scheduled.</p>
              ) : (
                <table style={tbl}>
                  <thead><tr><th style={thSt}>Exam</th><th style={thSt}>Teacher</th><th style={thSt}>Scheduled</th></tr></thead>
                  <tbody>
                    {data.upcomingExams.map((ex) => (
                      <tr key={ex._id} style={{ transition: "background .15s" }} onMouseEnter={hoverIn} onMouseLeave={hoverOut}>
                        <td style={tdSt}>
                          <div style={{ fontWeight: 800, color: "#fff" }}>{ex.title}</div>
                          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.40)" }}>{ex.subject}</div>
                        </td>
                        <td style={tdSt}>{ex.teacher?.name || "Unassigned"}</td>
                        <td style={tdSt}>{new Date(ex.scheduledAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
