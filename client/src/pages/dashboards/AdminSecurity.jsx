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
  FaLock,
  FaUnlock,
  FaKey,
  FaSearch,
  FaCheckCircle,
  FaTimesCircle,
  FaDesktop,
  FaSave,
} from "react-icons/fa";

export default function AdminSecurity() {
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

  const [tab, setTab] = useState("policy");
  const [loading, setLoading] = useState(true);

  // Policy
  const [policy, setPolicy] = useState({
    minPasswordLength: 6,
    requireUppercase: false,
    requireNumber: false,
    requireSpecialChar: false,
    maxLoginAttempts: 5,
    lockMinutes: 15,
  });
  const [policySaving, setPolicySaving] = useState(false);

  // Users for password reset / lock
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState("");
  const [busy, setBusy] = useState(null);
  const [resetPasswords, setResetPasswords] = useState({});

  // Login history
  const [loginHistory, setLoginHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [pRes, uRes] = await Promise.all([
          api.get("/admin/security/policy"),
          api.get("/admin/users"),
        ]);
        if (pRes.data) {
          setPolicy({
            minPasswordLength: pRes.data.minPasswordLength ?? 6,
            requireUppercase: pRes.data.requireUppercase ?? false,
            requireNumber: pRes.data.requireNumber ?? false,
            requireSpecialChar: pRes.data.requireSpecialChar ?? false,
            maxLoginAttempts: pRes.data.maxLoginAttempts ?? 5,
            lockMinutes: pRes.data.lockMinutes ?? 15,
          });
        }
        setUsers(uRes.data || []);
      } catch (err) {
        console.error("SECURITY LOAD ERROR:", err.response?.data || err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const loadHistory = async () => {
    setHistoryLoading(true);
    try {
      const res = await api.get("/admin/security/login-history");
      setLoginHistory(res.data || []);
    } catch (err) {
      console.error("LOGIN HISTORY ERROR:", err.response?.data || err.message);
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    if (tab === "history" && loginHistory.length === 0) loadHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  // Policy save
  const savePolicy = async () => {
    setPolicySaving(true);
    try {
      await api.put("/admin/security/policy", policy);
      alert("Policy updated successfully!");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update policy");
    } finally {
      setPolicySaving(false);
    }
  };

  // Lock / Unlock
  const handleLock = async (id) => {
    try {
      setBusy(id);
      await api.patch(`/admin/security/users/${id}/lock`);
      setUsers((prev) => prev.map((u) => (u._id === id ? { ...u, isBlocked: true } : u)));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to lock user");
    } finally {
      setBusy(null);
    }
  };

  const handleUnlock = async (id) => {
    try {
      setBusy(id);
      await api.patch(`/admin/security/users/${id}/unlock`);
      setUsers((prev) => prev.map((u) => (u._id === id ? { ...u, isBlocked: false } : u)));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to unlock user");
    } finally {
      setBusy(null);
    }
  };

  // Reset password
  const handleResetPassword = async (id) => {
    const pw = resetPasswords[id];
    if (!pw || pw.length < 6) return alert("Password must be at least 6 characters");
    try {
      setBusy(id);
      await api.post(`/admin/security/users/${id}/reset-password`, { newPassword: pw });
      setResetPasswords((p) => ({ ...p, [id]: "" }));
      alert("Password reset successfully!");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to reset password");
    } finally {
      setBusy(null);
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.name?.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email?.toLowerCase().includes(userSearch.toLowerCase())
  );

  const fmtDate = (d) =>
    d ? new Date(d).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) : "—";

  const tabs = [
    { key: "policy", label: "Password Policy" },
    { key: "users", label: "User Security" },
    { key: "history", label: "Login History" },
  ];

  return (
    <DashboardLayout
      title="Admin Panel"
      subtitle="Security controls and audit logs."
      role="ADMIN"
      menu={menu}
    >
      {/* Tab Pills */}
      <div className="filterPills" style={{ marginBottom: 18 }}>
        {tabs.map((t) => (
          <button
            key={t.key}
            className={`filterPill ${tab === t.key ? "filterPillActive" : ""}`}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="section-title">Loading security data...</p>
      ) : (
        <>
          {/* PASSWORD POLICY TAB */}
          {tab === "policy" && (
            <div className="glass-card" style={{ padding: 24 }}>
              <h4 className="section-title">Password Policy Settings</h4>
              <div className="securityPolicyGrid">
                <div className="securityField">
                  <label className="securityLabel">Minimum Password Length</label>
                  <input
                    className="dashInput"
                    type="number"
                    min={4}
                    max={32}
                    value={policy.minPasswordLength}
                    onChange={(e) => setPolicy({ ...policy, minPasswordLength: Number(e.target.value) })}
                  />
                </div>
                <div className="securityField">
                  <label className="securityLabel">Max Login Attempts</label>
                  <input
                    className="dashInput"
                    type="number"
                    min={1}
                    max={20}
                    value={policy.maxLoginAttempts}
                    onChange={(e) => setPolicy({ ...policy, maxLoginAttempts: Number(e.target.value) })}
                  />
                </div>
                <div className="securityField">
                  <label className="securityLabel">Lock Duration (minutes)</label>
                  <input
                    className="dashInput"
                    type="number"
                    min={1}
                    max={120}
                    value={policy.lockMinutes}
                    onChange={(e) => setPolicy({ ...policy, lockMinutes: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div className="securityToggles">
                {[
                  { key: "requireUppercase", label: "Require Uppercase Letter" },
                  { key: "requireNumber", label: "Require Number" },
                  { key: "requireSpecialChar", label: "Require Special Character" },
                ].map((t) => (
                  <div
                    key={t.key}
                    className={`securityToggle ${policy[t.key] ? "securityToggle-on" : ""}`}
                    onClick={() => setPolicy({ ...policy, [t.key]: !policy[t.key] })}
                  >
                    <div className="securityToggleSwitch">
                      <div className="securityToggleKnob" />
                    </div>
                    <span>{t.label}</span>
                  </div>
                ))}
              </div>

              <button className="primaryBtn" onClick={savePolicy} disabled={policySaving} style={{ marginTop: 18 }}>
                <FaSave size={12} /> {policySaving ? "Saving..." : "Save Policy"}
              </button>
            </div>
          )}

          {/* USER SECURITY TAB */}
          {tab === "users" && (
            <div>
              <div className="manageToolbar" style={{ marginBottom: 14 }}>
                <div className="searchWrap">
                  <FaSearch className="searchIcon" />
                  <input
                    className="dashInput searchInput"
                    placeholder="Search users..."
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                  />
                </div>
              </div>

              <div className="glass-card table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Reset Password</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((u) => (
                      <tr key={u._id} className="hoverRow">
                        <td>
                          <div className="userCell">
                            <div className={`userAvatar userAvatar-${u.role}`}>
                              <FaShieldAlt size={14} />
                            </div>
                            <div>
                              <div className="userName">{u.name}</div>
                              <div className="userEmail">{u.email}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className={`role-badge role-${u.role}`}>{u.role}</span>
                        </td>
                        <td>
                          {u.isBlocked ? (
                            <span className="statusBlocked">Locked</span>
                          ) : (
                            <span className="statusActive">Active</span>
                          )}
                        </td>
                        <td>
                          <div className="securityResetWrap">
                            <input
                              className="dashInput securityResetInput"
                              type="password"
                              placeholder="New password"
                              value={resetPasswords[u._id] || ""}
                              onChange={(e) => setResetPasswords({ ...resetPasswords, [u._id]: e.target.value })}
                            />
                            <button
                              className="actionBtn actionBtn-block"
                              onClick={() => handleResetPassword(u._id)}
                              disabled={busy === u._id}
                            >
                              <FaKey size={10} /> Reset
                            </button>
                          </div>
                        </td>
                        <td className="actionsCol">
                          {u.isBlocked ? (
                            <button
                              className="actionBtn actionBtn-unblock"
                              onClick={() => handleUnlock(u._id)}
                              disabled={busy === u._id}
                            >
                              <FaUnlock size={11} /> Unlock
                            </button>
                          ) : (
                            <button
                              className="actionBtn actionBtn-delete"
                              onClick={() => handleLock(u._id)}
                              disabled={busy === u._id}
                            >
                              <FaLock size={11} /> Lock
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="tableFooter">
                  Showing {filteredUsers.length} of {users.length} users
                </div>
              </div>
            </div>
          )}

          {/* LOGIN HISTORY TAB */}
          {tab === "history" && (
            <div className="glass-card table-wrap">
              <h4 className="section-title">Login History</h4>
              {historyLoading ? (
                <p className="reportEmptyText">Loading login history...</p>
              ) : loginHistory.length === 0 ? (
                <p className="reportEmptyText">No login records found.</p>
              ) : (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Email</th>
                      <th>Status</th>
                      <th>IP Address</th>
                      <th>Browser</th>
                      <th>Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loginHistory.map((log, i) => (
                      <tr key={i} className="hoverRow">
                        <td className="userName">{log.email}</td>
                        <td>
                          {log.success ? (
                            <span className="securityLoginSuccess">
                              <FaCheckCircle size={11} /> Success
                            </span>
                          ) : (
                            <span className="securityLoginFailed">
                              <FaTimesCircle size={11} /> Failed
                            </span>
                          )}
                        </td>
                        <td className="examMeta">{log.ip || "—"}</td>
                        <td className="examMeta">
                          <FaDesktop size={10} /> {log.userAgent ? log.userAgent.slice(0, 30) + "..." : "—"}
                        </td>
                        <td className="dateCol">{fmtDate(log.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </>
      )}
    </DashboardLayout>
  );
}