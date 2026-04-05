import React, { useMemo, useState } from "react";
import DashboardLayout from "./DashboardLayout";
import "./dashboard.css";
import { FaHome, FaTrophy, FaSearch, FaMedal, FaArrowUp } from "react-icons/fa";

export default function Leaderboard() {
  const menu = useMemo(
    () => [
      { label: "Overview", path: "/dashboard/student", icon: <FaHome size={18} /> },
      { label: "Results", path: "/dashboard/student/results", icon: <FaArrowUp size={18} /> },
      { label: "Leaderboard", path: "/dashboard/student/leaderboard", icon: <FaTrophy size={18} /> },
    ],
    []
  );

  const [query, setQuery] = useState("");

  // ✅ No real names — generic student labels
  const rows = [
    { rank: 1, name: "Student 001", score: 10, time: "18:20", badge: "Gold" },
    { rank: 2, name: "Student 002", score: 9, time: "19:05", badge: "Silver" },
    { rank: 3, name: "Student 003", score: 9, time: "21:10", badge: "Bronze" },
    { rank: 4, name: "Student 004", score: 8, time: "20:55", badge: "" },
    { rank: 5, name: "Student 005", score: 8, time: "22:12", badge: "" },
    { rank: 6, name: "Student 006", score: 7, time: "23:40", badge: "" },
  ];

  const filtered = rows.filter((r) =>
    r.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <DashboardLayout
      title="Student Panel"
      subtitle="See the top performers for this exam."
      role="Student"
      menu={menu}
    >
      <div className="leaderHeader">
        <div>
          <h2 className="pageTitle" style={{ margin: 0 }}>Leaderboard</h2>
          <p className="pageSubTitle" style={{ marginTop: 6 }}>
            Exam: Data Structures - Mid 1
          </p>
        </div>

        <div className="searchBox">
          <FaSearch size={14} />
          <input
            className="searchInput"
            placeholder="Search student"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="top3Grid">
        {filtered.slice(0, 3).map((p) => (
          <div className="topCard" key={p.rank}>
            <div className="topCardHeader">
              <FaMedal size={18} />
              <div className="topRank">Rank #{p.rank}</div>
            </div>
            <div className="topName">{p.name}</div>
            <div className="topStats">
              <span className="pill">Score: {p.score}/10</span>
              <span className="pill">Time: {p.time}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="leaderTableCard">
        <div className="formSectionTitle" style={{ margin: 0 }}>
          <FaTrophy size={16} /> All Ranks
        </div>

        <div className="tableWrap leaderWrap">
          <table className="table tableDark">
            <thead>
              <tr>
                <th style={{ width: 80 }}>Rank</th>
                <th>Name</th>
                <th style={{ width: 120 }}>Score</th>
                <th style={{ width: 120 }}>Time</th>
                <th style={{ width: 140 }}>Badge</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.rank}>
                  <td>#{r.rank}</td>
                  <td style={{ fontWeight: 1000 }}>{r.name}</td>
                  <td>{r.score}/10</td>
                  <td>{r.time}</td>
                  <td>
                    {r.badge ? (
                      <span className={`statusTag ${badgeCls(r.badge)}`}>
                        {r.badge}
                      </span>
                    ) : (
                      <span style={{ opacity: 0.7 }}>—</span>
                    )}
                  </td>
                </tr>
              ))}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan="5" style={{ padding: 16, opacity: 0.85 }}>
                    No students found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}

function badgeCls(b) {
  if (b === "Gold") return "pillCompleted";
  if (b === "Silver") return "pillOngoing";
  return "pillUpcoming";
}
