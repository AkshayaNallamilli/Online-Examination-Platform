import React, { useEffect, useMemo, useState } from "react";
import DashboardLayout from "./DashboardLayout";
import { api } from "../../api";
import {
  FaHome,
  FaClipboardList,
  FaChartLine,
  FaBookOpen,
  FaBell,
  FaUser,
  FaCalendarAlt,
  FaTrophy,
  FaInfoCircle,
  FaCheckCircle,
} from "react-icons/fa";

/* helper: friendly time-until string */
function timeUntil(dateStr) {
  const diff = new Date(dateStr) - new Date();
  if (diff <= 0) return "now";
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `in ${mins} min${mins !== 1 ? "s" : ""}`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `in ${hrs} hr${hrs !== 1 ? "s" : ""}`;
  const days = Math.floor(hrs / 24);
  return `in ${days} day${days !== 1 ? "s" : ""}`;
}

function timeAgo(dateStr) {
  const diff = new Date() - new Date(dateStr);
  if (diff < 0) return "just now";
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min${mins !== 1 ? "s" : ""} ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr${hrs !== 1 ? "s" : ""} ago`;
  const days = Math.floor(hrs / 24);
  return `${days} day${days !== 1 ? "s" : ""} ago`;
}

export default function StudentNotifications({ embedded = false }) {
  const menu = useMemo(
    () => [
      { label: "Overview", path: "/dashboard/student", icon: <FaHome size={18} /> },
      { label: "My Exams", path: "/dashboard/student/exams", icon: <FaClipboardList size={18} /> },
      { label: "Results", path: "/dashboard/student/results", icon: <FaChartLine size={18} /> },
      { label: "Study Material", path: "/dashboard/student/study", icon: <FaBookOpen size={18} /> },
      { label: "Notifications", path: "/dashboard/student/notifications", icon: <FaBell size={18} /> },
      { label: "Profile", path: "/dashboard/student/profile", icon: <FaUser size={18} /> },
    ],
    []
  );

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const build = async () => {
      setLoading(true);
      try {
        const { data } = await api.get("/student/overview");
        const notes = [];
        let id = 1;

        // Upcoming exam notification
        if (data.upcomingExam) {
          const t = timeUntil(data.upcomingExam.scheduledAt);
          notes.push({
            id: id++,
            icon: <FaCalendarAlt size={18} />,
            color: "#f59e0b",
            title: `Upcoming exam: ${data.upcomingExam.title}`,
            detail: `Starts ${t} — get ready!`,
          });
        } else {
          notes.push({
            id: id++,
            icon: <FaInfoCircle size={18} />,
            color: "#3b82f6",
            title: "No upcoming exams scheduled",
            detail: "You're all caught up. Check back later!",
          });
        }

        // Recent results
        if (data.recentResults && data.recentResults.length > 0) {
          data.recentResults.slice(0, 3).forEach((r) => {
            const pct = r.totalMarks > 0 ? Math.round((r.score / r.totalMarks) * 100) : 0;
            notes.push({
              id: id++,
              icon: <FaTrophy size={18} />,
              color: pct >= 70 ? "#22c55e" : "#ef4444",
              title: `Result: ${r.examTitle} — ${r.score}/${r.totalMarks} (${pct}%)`,
              detail: r.submittedAt ? `Submitted ${timeAgo(r.submittedAt)}` : "",
            });
          });
        }

        // Completed count
        if (data.completedCount > 0) {
          notes.push({
            id: id++,
            icon: <FaCheckCircle size={18} />,
            color: "#22c55e",
            title: `You have completed ${data.completedCount} exam${data.completedCount > 1 ? "s" : ""} so far`,
            detail: `Overall score: ${data.overallScore ?? 0}%`,
          });
        }

        setNotifications(notes);
      } catch (err) {
        console.error("Notifications fetch error:", err);
        setNotifications([{
          id: 1,
          icon: <FaInfoCircle size={18} />,
          color: "#ef4444",
          title: "Could not load notifications",
          detail: "Please try again later.",
        }]);
      } finally {
        setLoading(false);
      }
    };
    build();
  }, []);

  const clearAll = () => setNotifications([]);

  const content = (
    <div className="card bigCard">
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <h3 className="cardTitle" style={{ margin: 0 }}>
          Notifications
        </h3>
        <button 
          onClick={clearAll} 
          disabled={!notifications.length}
          style={{
            background: "linear-gradient(135deg, #3b82f6, #2563eb)",
            color: "#ffffff",
            border: "none",
            borderRadius: 99,
            padding: "8px 16px",
            fontSize: "14px",
            fontWeight: 700,
            cursor: notifications.length ? "pointer" : "not-allowed",
            display: "flex",
            alignItems: "center",
            gap: "6px",
            boxShadow: "0 4px 12px rgba(59, 130, 246, 0.3)",
            transition: "all 0.3s ease",
            opacity: notifications.length ? 1 : 0.6,
          }}
          onMouseEnter={(e) => {
            if (notifications.length) {
              e.currentTarget.style.transform = "translateY(-2px)";
              e.currentTarget.style.boxShadow = "0 6px 16px rgba(59, 130, 246, 0.4)";
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "0 4px 12px rgba(59, 130, 246, 0.3)";
          }}
        >
          Clear All
        </button>
      </div>

      <div style={{ marginTop: 14, display: "grid", gap: 12 }}>
        {loading ? (
          <div style={{ opacity: 0.85, padding: 10 }}>Loading notifications...</div>
        ) : notifications.length === 0 ? (
          <div style={{ opacity: 0.85, padding: 10 }}>
            No notifications right now.
          </div>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              style={{
                padding: "14px 18px",
                borderRadius: 14,
                border: "1px solid rgba(255,255,255,0.14)",
                background: "rgba(255,255,255,0.05)",
                display: "flex",
                alignItems: "center",
                gap: 14,
                transition: "background 0.2s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.10)")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.05)")}
            >
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  background: `${n.color}22`,
                  color: n.color,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                {n.icon}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{n.title}</div>
                {n.detail && (
                  <div style={{ opacity: 0.75, fontSize: 12, marginTop: 3 }}>
                    {n.detail}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );

  if (embedded) return content;

  return (
    <DashboardLayout
      title="Student Dashboard"
      subtitle="Attempt exams, view results, and track your progress."
      role="STUDENT"
      menu={menu}
    >
      {content}
    </DashboardLayout>
  );
}
