import React, { useEffect, useState } from "react";
import { api } from "../../api";
import DashboardLayout from "./DashboardLayout";
import "./dashboard.css";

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
  FaTimesCircle,
  FaPenFancy,
  FaPercentage,
} from "react-icons/fa";

export default function AdminReports() {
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

  const [loading, setLoading] = useState(true);
  const [report, setReport] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get("/admin/reports");
        setReport(res.data);
      } catch (err) {
        console.error("REPORTS ERROR:", err.response?.data || err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <DashboardLayout title="Admin Panel" subtitle="View platform analytics." role="ADMIN" menu={menu}>
        <p className="section-title">Loading reports...</p>
      </DashboardLayout>
    );
  }

  if (!report) {
    return (
      <DashboardLayout title="Admin Panel" subtitle="View platform analytics." role="ADMIN" menu={menu}>
        <div className="glass-card" style={{ padding: 24, textAlign: "center" }}>
          <p className="section-title">Failed to load report data.</p>
        </div>
      </DashboardLayout>
    );
  }

  const statCards = [
    { label: "Total Users", value: report.users?.total ?? 0, icon: <FaUsers />, color: "#60a5fa" },
    { label: "Students", value: report.users?.students ?? 0, icon: <FaUserGraduate />, color: "#3b82f6" },
    { label: "Teachers", value: report.users?.teachers ?? 0, icon: <FaChalkboardTeacher />, color: "#a78bfa" },
    { label: "Admins", value: report.users?.admins ?? 0, icon: <FaUserShield />, color: "#fbbf24" },
    { label: "Total Exams", value: report.exams?.total ?? 0, icon: <FaBookOpen />, color: "#38bdf8" },
    { label: "Published", value: report.exams?.published ?? 0, icon: <FaCheckCircle />, color: "#34d399" },
    { label: "Unpublished", value: report.exams?.unpublished ?? 0, icon: <FaTimesCircle />, color: "#fb923c" },
    { label: "Total Attempts", value: report.attempts?.total ?? 0, icon: <FaPenFancy />, color: "#c084fc" },
    { label: "Passed", value: report.attempts?.passed ?? 0, icon: <FaCheckCircle />, color: "#34d399" },
    { label: "Failed", value: report.attempts?.failed ?? 0, icon: <FaTimesCircle />, color: "#f87171" },
  ];

  const passRate =
    report.attempts?.total > 0
      ? ((report.attempts.passed / report.attempts.total) * 100).toFixed(1)
      : "0.0";

  const fmtDate = (d) =>
    d ? new Date(d).toLocaleDateString(undefined, { dateStyle: "medium" }) : "—";

  return (
    <DashboardLayout title="Admin Panel" subtitle="View platform analytics." role="ADMIN" menu={menu}>
      {/* Stat Cards Grid */}
      <div className="reportGrid">
        {statCards.map((s) => (
          <div key={s.label} className="glass-card reportStatCard">
            <div className="reportStatIcon" style={{ background: `${s.color}18`, borderColor: `${s.color}40`, color: s.color }}>
              {s.icon}
            </div>
            <div>
              <div className="reportStatValue">{s.value}</div>
              <div className="reportStatLabel">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Pass Rate Banner */}
      <div className="glass-card reportBanner">
        <div className="reportBannerIcon">
          <FaPercentage size={20} />
        </div>
        <div>
          <div className="reportBannerValue">{passRate}%</div>
          <div className="reportBannerLabel">Overall Pass Rate</div>
        </div>
        <div className="reportBannerBar">
          <div className="reportBannerFill" style={{ width: `${passRate}%` }} />
        </div>
      </div>

      {/* Two-column: Recent Attempts + Top Exams */}
      <div className="reportColumns">
        {/* Recent Attempts */}
        <div className="glass-card table-wrap">
          <h4 className="section-title">Recent Attempts</h4>
          {report.recentAttempts?.length > 0 ? (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Exam</th>
                  <th>Score</th>
                  <th>Result</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {report.recentAttempts.map((a, i) => (
                  <tr key={i} className="hoverRow">
                    <td>
                      <div className="userName">{a.student?.name || "Unknown"}</div>
                      <div className="userEmail">{a.student?.email || ""}</div>
                    </td>
                    <td>
                      <div className="userName">{a.exam?.title || "—"}</div>
                      <div className="userEmail">{a.exam?.subject || ""}</div>
                    </td>
                    <td className="examMeta">{a.score ?? "—"}</td>
                    <td>
                      {a.passed ? (
                        <span className="examStatusPublished">Passed</span>
                      ) : (
                        <span className="examStatusDraft">Failed</span>
                      )}
                    </td>
                    <td className="dateCol">{fmtDate(a.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="reportEmptyText">No attempts recorded yet.</p>
          )}
        </div>

        {/* Top Exams */}
        <div className="glass-card table-wrap">
          <h4 className="section-title">Top Exams by Attempts</h4>
          {report.topExams?.length > 0 ? (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Exam</th>
                  <th>Attempts</th>
                  <th>Pass Rate</th>
                </tr>
              </thead>
              <tbody>
                {report.topExams.map((e, i) => (
                  <tr key={i} className="hoverRow">
                    <td>
                      <div className="userCell">
                        <div className="reportRankBadge">{i + 1}</div>
                        <div>
                          <div className="userName">{e.title}</div>
                          <div className="userEmail">{e.subject}</div>
                        </div>
                      </div>
                    </td>
                    <td className="examMeta">{e.attempts}</td>
                    <td>
                      <div className="reportPassBar">
                        <div className="reportPassFill" style={{ width: `${e.passRate?.toFixed(0) ?? 0}%` }} />
                        <span className="reportPassText">{e.passRate?.toFixed(1) ?? 0}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="reportEmptyText">No exam data yet.</p>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}