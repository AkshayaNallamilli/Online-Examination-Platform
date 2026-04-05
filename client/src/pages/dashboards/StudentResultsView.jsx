import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../api";
import DashboardLayout from "./DashboardLayout";
import "./dashboard.css";

export default function StudentResults() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [attempts, setAttempts] = useState([]);

  const menu = useMemo(
    () => [
      { label: "Overview", path: "/dashboard/student" },
      { label: "My Exams", path: "/dashboard/student/exams" },
      { label: "Results", path: "/dashboard/student/results" },
    ],
    []
  );

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await api.get("/attempts");
        const list = Array.isArray(res.data)
          ? res.data
          : res.data?.attempts || [];
        setAttempts(list);
      } catch (e) {
        console.log(e?.response?.data || e.message);
        setAttempts([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <DashboardLayout title="Student Panel" subtitle="Your submitted exam results" role="Student" menu={menu}>
      <div className="card bigCard" style={{ padding: 18 }}>
        <h2 className="pageTitle" style={{ marginTop: 0 }}>Results</h2>

        {loading ? (
          <div style={{ padding: 10 }}>Loading...</div>
        ) : attempts.length === 0 ? (
          <div style={{ padding: 10, opacity: 0.85 }}>No results yet. Submit an exam to see results here.</div>
        ) : (
          <div style={{ display: "grid", gap: 12, marginTop: 12 }}>
            {attempts.map((a) => (
              <div key={a.attemptId} className="card" style={{ padding: 14, cursor: "pointer" }}
                   onClick={() => navigate(`/dashboard/student/results/${a.attemptId}`)}>
                <div style={{ fontWeight: 800, fontSize: 18 }}>{a.examTitle}</div>
                <div style={{ opacity: 0.9, marginTop: 4 }}>
                  <b>Subject:</b> {a.subject} &nbsp;|&nbsp;
                  <b>Status:</b> {a.status}
                </div>
                <div style={{ opacity: 0.9, marginTop: 4 }}>
                  <b>Score:</b>{" "}
                  {a.score === null || a.totalMarks === null ? "-" : `${a.score}/${a.totalMarks}`}
                </div>
                <div style={{ opacity: 0.75, marginTop: 4 }}>
                  {a.createdAt ? new Date(a.createdAt).toLocaleString() : ""}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}