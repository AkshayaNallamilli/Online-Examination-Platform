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
  FaPlus,
  FaTrash,
  FaToggleOn,
  FaToggleOff,
  FaCalendarAlt,
  FaSearch,
  FaClock,
  FaBookOpen,
  FaTimes,
  FaCheck,
} from "react-icons/fa";

export default function AdminExamManagement() {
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

  const [exams, setExams] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [showAdd, setShowAdd] = useState(false);
  const [busy, setBusy] = useState(null);

  // add form
  const [form, setForm] = useState({ title: "", subject: "", durationMinutes: "", totalMarks: "" });

  // inline edit states
  const [assigningId, setAssigningId] = useState(null);
  const [selectedTeacher, setSelectedTeacher] = useState("");
  const [schedulingId, setSchedulingId] = useState(null);
  const [scheduleDate, setScheduleDate] = useState("");

  const fetchExams = async () => {
    try {
      const res = await api.get("/admin/exams");
      setExams(res.data);
    } catch (err) {
      console.error("FETCH EXAMS ERROR:", err.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchTeachers = async () => {
    try {
      const res = await api.get("/admin/users");
      setTeachers(res.data.filter((u) => u.role === "teacher"));
    } catch (err) {
      console.error("FETCH TEACHERS ERROR:", err.response?.data || err.message);
    }
  };

  useEffect(() => {
    fetchExams();
    fetchTeachers();
  }, []);

  // CRUD handlers
  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.title || !form.subject || !form.durationMinutes || !form.totalMarks) return;
    try {
      setBusy("create");
      await api.post("/admin/exams", {
        title: form.title,
        subject: form.subject,
        durationMinutes: Number(form.durationMinutes),
        totalMarks: Number(form.totalMarks),
      });
      setForm({ title: "", subject: "", durationMinutes: "", totalMarks: "" });
      setShowAdd(false);
      await fetchExams();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to create exam");
    } finally {
      setBusy(null);
    }
  };

  const handlePublishToggle = async (exam) => {
    try {
      setBusy(exam._id);
      await api.patch(`/admin/exams/${exam._id}/publish`, { isPublished: !exam.isPublished });
      await fetchExams();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to toggle publish");
    } finally {
      setBusy(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this exam permanently?")) return;
    try {
      setBusy(id);
      await api.delete(`/admin/exams/${id}`);
      await fetchExams();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete exam");
    } finally {
      setBusy(null);
    }
  };

  const handleAssignTeacher = async (examId) => {
    if (!selectedTeacher) return;
    try {
      setBusy(examId);
      await api.patch(`/admin/exams/${examId}/assign-teacher`, { teacherId: selectedTeacher });
      setAssigningId(null);
      setSelectedTeacher("");
      await fetchExams();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to assign teacher");
    } finally {
      setBusy(null);
    }
  };

  const handleSetSchedule = async (examId) => {
    if (!scheduleDate) return;
    try {
      setBusy(examId);
      await api.patch(`/admin/exams/${examId}/schedule`, { scheduledAt: scheduleDate });
      setSchedulingId(null);
      setScheduleDate("");
      await fetchExams();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to set schedule");
    } finally {
      setBusy(null);
    }
  };

  // filtering
  const filtered = exams.filter((ex) => {
    const matchSearch =
      ex.title.toLowerCase().includes(search.toLowerCase()) ||
      ex.subject.toLowerCase().includes(search.toLowerCase());
    if (filter === "published") return matchSearch && ex.isPublished;
    if (filter === "draft") return matchSearch && !ex.isPublished;
    if (filter === "scheduled") return matchSearch && ex.scheduledAt;
    return matchSearch;
  });

  const counts = {
    all: exams.length,
    published: exams.filter((e) => e.isPublished).length,
    draft: exams.filter((e) => !e.isPublished).length,
    scheduled: exams.filter((e) => e.scheduledAt).length,
  };

  const fmtDateTime = (d) =>
    d
      ? new Date(d).toLocaleString(undefined, {
          dateStyle: "medium",
          timeStyle: "short",
        })
      : "Not set";

  return (
    <DashboardLayout
      title="Admin Panel"
      subtitle="Create, publish, and manage exams."
      role="ADMIN"
      menu={menu}
    >
      {/* Toolbar */}
      <div className="manageToolbar">
        <div className="searchWrap">
          <FaSearch className="searchIcon" />
          <input
            className="dashInput searchInput"
            placeholder="Search exams..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="filterPills">
          {["all", "published", "draft", "scheduled"].map((f) => (
            <button
              key={f}
              className={`filterPill filterPill-exam-${f} ${filter === f ? "filterPillActive" : ""}`}
              onClick={() => setFilter(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)} ({counts[f]})
            </button>
          ))}
        </div>
        <button className="examAddBtn" onClick={() => setShowAdd(!showAdd)}>
          {showAdd ? <FaTimes /> : <FaPlus />}
          {showAdd ? " Cancel" : " Add Exam"}
        </button>
      </div>

      {/* Add Exam Form */}
      {showAdd && (
        <div className="glass-card examFormCard">
          <h4 className="section-title" style={{ marginBottom: 14 }}>
            New Exam
          </h4>
          <form onSubmit={handleCreate} className="examForm">
            <input
              className="dashInput"
              placeholder="Exam Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            <input
              className="dashInput"
              placeholder="Subject"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
            />
            <input
              className="dashInput"
              type="number"
              placeholder="Duration (mins)"
              value={form.durationMinutes}
              onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })}
            />
            <input
              className="dashInput"
              type="number"
              placeholder="Total Marks"
              value={form.totalMarks}
              onChange={(e) => setForm({ ...form, totalMarks: e.target.value })}
            />
            <button className="primaryBtn" type="submit" disabled={busy === "create"}>
              {busy === "create" ? "Creating..." : "Create Exam"}
            </button>
          </form>
        </div>
      )}

      {/* Exam Table */}
      {loading ? (
        <p className="section-title">Loading exams...</p>
      ) : filtered.length === 0 ? (
        <div className="glass-card" style={{ padding: 24, textAlign: "center" }}>
          <p className="section-title">No exams found.</p>
        </div>
      ) : (
        <div className="glass-card table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Exam</th>
                <th>Duration</th>
                <th>Marks</th>
                <th>Teacher</th>
                <th>Schedule</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((exam) => (
                <tr key={exam._id} className="hoverRow">
                  {/* Exam info */}
                  <td>
                    <div className="userCell">
                      <div className="examIcon">
                        <FaBookOpen size={14} />
                      </div>
                      <div>
                        <div className="userName">{exam.title}</div>
                        <div className="userEmail">{exam.subject}</div>
                      </div>
                    </div>
                  </td>

                  {/* Duration */}
                  <td>
                    <span className="examMeta">
                      <FaClock size={11} /> {exam.durationMinutes} min
                    </span>
                  </td>

                  {/* Marks */}
                  <td>
                    <span className="examMeta">{exam.totalMarks}</span>
                  </td>

                  {/* Teacher */}
                  <td>
                    {assigningId === exam._id ? (
                      <div className="examInlineEdit">
                        <select
                          className="dashInput examSelect"
                          value={selectedTeacher}
                          onChange={(e) => setSelectedTeacher(e.target.value)}
                        >
                          <option value="">Select teacher</option>
                          {teachers.map((t) => (
                            <option key={t._id} value={t._id}>
                              {t.name}
                            </option>
                          ))}
                        </select>
                        <button
                          className="examInlineBtn examInlineBtn-ok"
                          onClick={() => handleAssignTeacher(exam._id)}
                          disabled={busy === exam._id}
                        >
                          <FaCheck size={10} />
                        </button>
                        <button
                          className="examInlineBtn examInlineBtn-cancel"
                          onClick={() => { setAssigningId(null); setSelectedTeacher(""); }}
                        >
                          <FaTimes size={10} />
                        </button>
                      </div>
                    ) : (
                      <span
                        className={`examTeacherLabel ${exam.teacher ? "" : "examTeacherLabel-unset"}`}
                        onClick={() => { setAssigningId(exam._id); setSelectedTeacher(exam.teacher?._id || ""); }}
                        title="Click to assign teacher"
                      >
                        {exam.teacher ? exam.teacher.name : "Unassigned"}
                      </span>
                    )}
                  </td>

                  {/* Schedule */}
                  <td>
                    {schedulingId === exam._id ? (
                      <div className="examInlineEdit">
                        <input
                          type="datetime-local"
                          className="dashInput examDateInput"
                          value={scheduleDate}
                          onChange={(e) => setScheduleDate(e.target.value)}
                        />
                        <button
                          className="examInlineBtn examInlineBtn-ok"
                          onClick={() => handleSetSchedule(exam._id)}
                          disabled={busy === exam._id}
                        >
                          <FaCheck size={10} />
                        </button>
                        <button
                          className="examInlineBtn examInlineBtn-cancel"
                          onClick={() => { setSchedulingId(null); setScheduleDate(""); }}
                        >
                          <FaTimes size={10} />
                        </button>
                      </div>
                    ) : (
                      <span
                        className={`examScheduleLabel ${exam.scheduledAt ? "" : "examScheduleLabel-unset"}`}
                        onClick={() => { setSchedulingId(exam._id); setScheduleDate(exam.scheduledAt ? new Date(exam.scheduledAt).toISOString().slice(0, 16) : ""); }}
                        title="Click to set schedule"
                      >
                        <FaCalendarAlt size={10} /> {fmtDateTime(exam.scheduledAt)}
                      </span>
                    )}
                  </td>

                  {/* Status */}
                  <td>
                    {exam.isPublished ? (
                      <span className="examStatusPublished">Published</span>
                    ) : (
                      <span className="examStatusDraft">Draft</span>
                    )}
                  </td>

                  {/* Actions */}
                  <td className="actionsCol">
                    <button
                      className={`actionBtn ${exam.isPublished ? "actionBtn-unblock" : "actionBtn-block"}`}
                      onClick={() => handlePublishToggle(exam)}
                      disabled={busy === exam._id}
                      title={exam.isPublished ? "Unpublish" : "Publish"}
                    >
                      {exam.isPublished ? <FaToggleOn size={13} /> : <FaToggleOff size={13} />}
                      {exam.isPublished ? " Unpublish" : " Publish"}
                    </button>
                    <button
                      className="actionBtn actionBtn-delete"
                      onClick={() => handleDelete(exam._id)}
                      disabled={busy === exam._id}
                      title="Delete exam"
                    >
                      <FaTrash size={11} /> Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="tableFooter">
            Showing {filtered.length} of {exams.length} exams
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}