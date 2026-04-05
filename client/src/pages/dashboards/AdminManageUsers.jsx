import React, { useEffect, useState } from "react";
import DashboardLayout from "./DashboardLayout";
import "./dashboard.css";
import toast from "react-hot-toast";
import { api } from "../../api";
import {
  FaHome, FaUserPlus, FaUsers, FaClipboardList, FaChartBar,
  FaShieldAlt, FaCog, FaSearch, FaBan, FaCheckCircle, FaTrash,
  FaUserGraduate, FaChalkboardTeacher, FaUserShield,
} from "react-icons/fa";

const roleIcon = { student: FaUserGraduate, teacher: FaChalkboardTeacher, admin: FaUserShield };

export default function AdminManageUsers() {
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

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [actionLoading, setActionLoading] = useState(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await api.get("/admin/users");
      setUsers(Array.isArray(res.data) ? res.data : res.data?.users || []);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleBlock = async (id, name) => {
    if (!window.confirm(`Block ${name}?`)) return;
    try {
      setActionLoading(id);
      await api.patch(`/admin/users/${id}/block`);
      toast.success(`${name} blocked`);
      fetchUsers();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Block failed");
    } finally { setActionLoading(null); }
  };

  const handleUnblock = async (id, name) => {
    try {
      setActionLoading(id);
      await api.patch(`/admin/users/${id}/unblock`);
      toast.success(`${name} unblocked`);
      fetchUsers();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Unblock failed");
    } finally { setActionLoading(null); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Permanently delete ${name}? This cannot be undone.`)) return;
    try {
      setActionLoading(id);
      await api.delete(`/admin/users/${id}`);
      toast.success(`${name} deleted`);
      fetchUsers();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Delete failed");
    } finally { setActionLoading(null); }
  };

  const filtered = users.filter((u) => {
    const matchesSearch = u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === "all" || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const counts = { all: users.length, student: 0, teacher: 0, admin: 0 };
  users.forEach((u) => { if (counts[u.role] !== undefined) counts[u.role]++; });

  return (
    <DashboardLayout menu={menu} title="Admin Panel" subtitle="Manage all users." role="ADMIN">
      <div className="dashboard-content">

        {/* search + filter bar */}
        <div className="manageToolbar">
          <div className="searchWrap">
            <FaSearch className="searchIcon" />
            <input
              className="dashInput searchInput"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="filterPills">
            <button className={`filterPill ${roleFilter === "all" ? "filterPillActive" : ""}`} onClick={() => setRoleFilter("all")}>All ({counts.all})</button>
            <button className={`filterPill filterPill-student ${roleFilter === "student" ? "filterPillActive" : ""}`} onClick={() => setRoleFilter("student")}>Students ({counts.student})</button>
            <button className={`filterPill filterPill-teacher ${roleFilter === "teacher" ? "filterPillActive" : ""}`} onClick={() => setRoleFilter("teacher")}>Teachers ({counts.teacher})</button>
            <button className={`filterPill filterPill-admin ${roleFilter === "admin" ? "filterPillActive" : ""}`} onClick={() => setRoleFilter("admin")}>Admins ({counts.admin})</button>
          </div>
        </div>

        {/* table card */}
        <div className="glass-card">
          {loading ? (
            <p className="cardText">Loading users...</p>
          ) : filtered.length === 0 ? (
            <p className="cardText">{search || roleFilter !== "all" ? "No users match your filters." : "No users found."}</p>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Joined</th>
                    <th className="actionsCol">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((u) => {
                    const RIcon = roleIcon[u.role] || FaUsers;
                    return (
                      <tr key={u._id} className="hoverRow">
                        <td>
                          <div className="userCell">
                            <div className={`userAvatar userAvatar-${u.role}`}>
                              <RIcon size={16} />
                            </div>
                            <div>
                              <div className="userName">{u.name}</div>
                              <div className="userEmail">{u.email}</div>
                            </div>
                          </div>
                        </td>
                        <td><span className={`role-badge role-${u.role}`}>{u.role}</span></td>
                        <td>
                          {u.isBlocked
                            ? <span className="statusBlocked">Blocked</span>
                            : <span className="statusActive">Active</span>
                          }
                        </td>
                        <td className="dateCol">
                          {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "\u2014"}
                        </td>
                        <td className="actionsCol">
                          {u.role !== "admin" && (
                            <div className="rowActions">
                              {u.isBlocked ? (
                                <button className="actionBtn actionBtn-unblock" disabled={actionLoading === u._id} onClick={() => handleUnblock(u._id, u.name)}>
                                  <FaCheckCircle size={12} /> Unblock
                                </button>
                              ) : (
                                <button className="actionBtn actionBtn-block" disabled={actionLoading === u._id} onClick={() => handleBlock(u._id, u.name)}>
                                  <FaBan size={12} /> Block
                                </button>
                              )}
                              <button className="actionBtn actionBtn-delete" disabled={actionLoading === u._id} onClick={() => handleDelete(u._id, u.name)}>
                                <FaTrash size={11} /> Delete
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="tableFooter">Showing {filtered.length} of {users.length} users</div>
      </div>
    </DashboardLayout>
  );
}
