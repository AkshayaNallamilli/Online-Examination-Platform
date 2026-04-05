import React from "react";
import DashboardLayout from "./DashboardLayout";
import {
  FaHome,
  FaClipboardList,
  FaChartLine,
  FaBookOpen,
  FaBell,
  FaUser,
  FaFilePdf,
  FaLink,
  FaExternalLinkAlt,
} from "react-icons/fa";

export default function StudentStudyMaterial({ embedded = false }) {
  const menu = [
    { label: "Overview", path: "/dashboard/student", icon: <FaHome size={18} /> },
    { label: "My Exams", path: "/dashboard/student/exams", icon: <FaClipboardList size={18} /> },
    { label: "Results", path: "/dashboard/student/results", icon: <FaChartLine size={18} /> },
    { label: "Study Material", path: "/dashboard/student/study", icon: <FaBookOpen size={18} /> },
    { label: "Notifications", path: "/dashboard/student/notifications", icon: <FaBell size={18} /> },
    { label: "Profile", path: "/dashboard/student/profile", icon: <FaUser size={18} /> },
  ];

  const resources = [
    {
      title: "Data Structures & Algorithms Notes",
      type: "PDF",
      link: "https://www.cs.bham.ac.uk/~jxb/DSA/dsa.pdf",
      icon: <FaFilePdf size={22} />,
      color: "#ef4444",
    },
    {
      title: "Introduction to Algorithms (MIT)",
      type: "PDF",
      link: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/resources/mit6_006s20_lec1/",
      icon: <FaFilePdf size={22} />,
      color: "#ef4444",
    },
    {
      title: "JavaScript — The Definitive Guide (Summary)",
      type: "PDF",
      link: "https://eloquentjavascript.net/Eloquent_JavaScript.pdf",
      icon: <FaFilePdf size={22} />,
      color: "#ef4444",
    },
    {
      title: "Operating Systems Concepts Notes",
      type: "PDF",
      link: "https://www.cs.uic.edu/~jbell/CourseNotes/OperatingSystems/",
      icon: <FaFilePdf size={22} />,
      color: "#ef4444",
    },
    {
      title: "React Official Documentation",
      type: "LINK",
      link: "https://react.dev/learn",
      icon: <FaLink size={22} />,
      color: "#3b82f6",
    },
    {
      title: "Node.js Best Practices Guide",
      type: "LINK",
      link: "https://github.com/goldbergyoni/nodebestpractices#readme",
      icon: <FaLink size={22} />,
      color: "#3b82f6",
    },
    {
      title: "MongoDB University — Free Courses",
      type: "LINK",
      link: "https://learn.mongodb.com/",
      icon: <FaLink size={22} />,
      color: "#22c55e",
    },
    {
      title: "Computer Networks Notes (PDF)",
      type: "PDF",
      link: "https://www.cse.iitk.ac.in/users/dheeraj/cs425/lec01.html",
      icon: <FaFilePdf size={22} />,
      color: "#ef4444",
    },
  ];

  const content = (
    <div className="card bigCard">
      <h3 className="cardTitle">Study Material</h3>

      <div style={{ marginTop: 12, display: "grid", gap: 12 }}>
        {resources.map((r, idx) => (
          <div
            key={idx}
            style={{
              padding: "14px 18px",
              borderRadius: 14,
              border: "1px solid rgba(255,255,255,0.14)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              background: "rgba(255,255,255,0.05)",
              transition: "background 0.2s, transform 0.15s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(255,255,255,0.10)";
              e.currentTarget.style.transform = "translateY(-1px)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "rgba(255,255,255,0.05)";
              e.currentTarget.style.transform = "translateY(0)";
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 10,
                  background: `${r.color}22`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: r.color,
                  flexShrink: 0,
                }}
              >
                {r.icon}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{r.title}</div>
                <div style={{ opacity: 0.7, fontSize: 12, marginTop: 2 }}>{r.type}</div>
              </div>
            </div>

            <a
              href={r.link}
              target="_blank"
              rel="noreferrer"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "8px 18px",
                borderRadius: 10,
                background: "linear-gradient(135deg, #3b82f6, #6366f1)",
                color: "#fff",
                fontWeight: 700,
                fontSize: 13,
                textDecoration: "none",
                border: "none",
                cursor: "pointer",
                boxShadow: "0 4px 14px rgba(99,102,241,0.35)",
                transition: "transform 0.15s, box-shadow 0.15s",
                flexShrink: 0,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "scale(1.05)";
                e.currentTarget.style.boxShadow = "0 6px 20px rgba(99,102,241,0.5)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "scale(1)";
                e.currentTarget.style.boxShadow = "0 4px 14px rgba(99,102,241,0.35)";
              }}
            >
              Open <FaExternalLinkAlt size={11} />
            </a>
          </div>
        ))}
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
