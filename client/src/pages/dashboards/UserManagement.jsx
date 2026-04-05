import React, { useEffect, useMemo, useState } from "react";
import DashboardLayout from "./DashboardLayout";
import "./dashboard.css";
import toast from "react-hot-toast";
import {
  FaUsers,
  FaUserPlus,
  FaEdit,
  FaTrash,
  FaSearch,
  FaFilter,
  FaHome,
} from "react-icons/fa";

export default function UserManagement() {
  const menu = useMemo(
    () => [
      { label: "Overview", path: "/dashboard/admin", icon: <FaHome size={18} /> },
      { label: "User Management", path: "/dashboard/admin/users", icon: <FaUsers size={18} /> },
    ],
    []
  );

  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // modal
  const emptyForm = { id: "", name: "", email: "", role: "Student", status: "Active", password: "" };
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [mode, setMode] = useState("add"); // add | edit
  const [form, setForm] = useState(emptyForm);

  // ------------------ API HELPERS ------------------
  const loadUsers = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");

      // ✅ adjust URL if you use /api/admin/users instead of /api/users
      const res = await fetch("http://localhost:8000/api/admin/users", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error("Failed to load users");

      const data = await res.json();

      // backend => UI format
      const mapped = (Array.isArray(data) ? data : data.users || []).map((u) => ({
        _id: u._id, // keep for backend actions
        id: u._id, // display id (you can change to U-xxx later)
        name: u.name || "",
        email: u.email || "",
        role: capitalize(u.role || "student"), // "Student"/"Teacher"/"Admin"
        status: u.isBlocked ? "Blocked" : "Active",
        isBlocked: !!u.isBlocked,
      }));

      setUsers(mapped);
    } catch (e) {
      toast.error(e.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const createUserApi = async (payload) => {
    const token = localStorage.getItem("token");
    const res = await fetch("http://localhost:8000/api/admin/users", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.message || "Create failed");
    return data;
  };

  const updateRoleApi = async (id, role) => {
    const token = localStorage.getItem("token");
    const res = await fetch(`http://localhost:8000/api/admin/users/${id}/role`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ role: role.toLowerCase() }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.message || "Role update failed");
    return data;
  };

  const toggleBlockApi = async (id, block) => {
    const token = localStorage.getItem("token");
    const url = block
      ? `http://localhost:8000/api/admin/users/${id}/block`
      : `http://localhost:8000/api/admin/users/${id}/unblock`;

    const res = await fetch(url, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.message || "Update failed");
    return data;
  };

  const deleteUserApi = async (id) => {
    const token = localStorage.getItem("token");
    const res = await fetch(`http://localhost:8000/api/admin/users/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.message || "Delete failed");
    return data;
  };

  // ------------------ FILTERING ------------------
  const filtered = users.filter((u) => {
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      (u.id || "").toLowerCase().includes(q) ||
      (u.name || "").toLowerCase().includes(q) ||
      (u.email || "").toLowerCase().includes(q);

    const matchesRole = roleFilter === "All" || u.role === roleFilter;
    const matchesStatus = statusFilter === "All" || u.status === statusFilter;

    return matchesQuery && matchesRole && matchesStatus;
  });

  // ------------------ MODAL ACTIONS ------------------
  const openAdd = () => {
    setMode("add");
    setForm({ ...emptyForm }); // id will come from backend
    setIsModalOpen(true);
  };

  const openEdit = (u) => {
    setMode("edit");
    setForm({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      status: u.status,
      password: "", // not editable here
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setForm(emptyForm);
  };

  // Create/Edit Save
  const saveUser = async (e) => {
    e.preventDefault();

    if (!form.name.trim() || !form.email.trim()) {
      toast.error("Name and Email are required");
      return;
    }

    try {
      if (mode === "add") {
        if (!form.password.trim()) {
          toast.error("Password is required for new user");
          return;
        }

        // create user in backend
        await createUserApi({
          name: form.name,
          email: form.email,
          password: form.password,
          role: form.role.toLowerCase(), // admin/teacher/student
        });

        toast.success("User created");
        closeModal();
        loadUsers();
        return;
      }

      // edit mode: update role + block status (if changed)
      await updateRoleApi(form.id, form.role);

      const shouldBeBlocked = form.status === "Blocked";
      // compare with current list user
      const current = users.find((x) => x.id === form.id);
      if (current && current.isBlocked !== shouldBeBlocked) {
        await toggleBlockApi(form.id, shouldBeBlocked);
      }

      toast.success("User updated");
      closeModal();
      loadUsers();
    } catch (err) {
      toast.error(err.message || "Save failed");
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm("Delete this user?")) return;

    try {
      await deleteUserApi(id);
      toast.success("User deleted");
      loadUsers();
    } catch (err) {
      toast.error(err.message || "Delete failed");
    }
  };

  return (
    <DashboardLayout
      title="Admin Panel"
      subtitle="Manage users, roles, and access in one place."
      role="ADMIN"
      menu={menu}
    >
      <div className="umHeader">
        <div>
          <h2 className="pageTitle" style={{ margin: 0 }}>User Management</h2>
          <p className="pageSubTitle" style={{ marginTop: 6 }}>
            Add, edit, search, and manage users.
          </p>
        </div>

        <button className="navBtn primary" type="button" onClick={openAdd}>
          <FaUserPlus size={14} /> Add User
        </button>
      </div>

      <div className="umFilters">
        <div className="searchBox umSearch">
          <FaSearch size={14} />
          <input
            className="searchInput"
            placeholder="Search by ID, name, or email"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="filterPills">
          <div className="filterSelect">
            <FaFilter size={14} />
            <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
              <option value="All">All Roles</option>
              <option value="Admin">Admin</option>
              <option value="Teacher">Teacher</option>
              <option value="Student">Student</option>
            </select>
          </div>

          <div className="filterSelect">
            <FaFilter size={14} />
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Blocked">Blocked</option>
            </select>
          </div>
        </div>
      </div>

      <div className="leaderTableCard">
        <div className="formSectionTitle" style={{ margin: 0 }}>
          <FaUsers size={16} /> Users ({filtered.length})
        </div>

        {loading ? (
          <p className="cardText" style={{ marginTop: 12 }}>Loading...</p>
        ) : (
          <div className="tableWrap leaderWrap" style={{ marginTop: 12 }}>
            <table className="table">
              <thead>
                <tr>
                  <th style={{ width: 220 }}>User ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th style={{ width: 120 }}>Role</th>
                  <th style={{ width: 120 }}>Status</th>
                  <th style={{ width: 140 }}>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filtered.map((u) => (
                  <tr key={u.id}>
                    <td style={{ fontWeight: 900 }}>{u.id}</td>
                    <td style={{ fontWeight: 800 }}>{u.name}</td>
                    <td style={{ opacity: 0.95 }}>{u.email}</td>
                    <td>
                      <span className={`statusTag ${roleCls(u.role)}`}>{u.role}</span>
                    </td>
                    <td>
                      <span className={`statusTag ${statusCls(u.status)}`}>{u.status}</span>
                    </td>
                    <td>
                      <div className="rowActions">
                        <button className="iconBtn" type="button" onClick={() => openEdit(u)} title="Edit">
                          <FaEdit size={14} />
                        </button>
                        <button className="iconBtn danger" type="button" onClick={() => deleteUser(u.id)} title="Delete">
                          <FaTrash size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filtered.length === 0 && (
                  <tr>
                    <td colSpan="6" style={{ padding: 18, opacity: 0.85 }}>
                      No users found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="modalOverlay" onMouseDown={closeModal}>
          <div className="modalCard" onMouseDown={(e) => e.stopPropagation()}>
            <div className="modalHeader">
              <div className="modalTitle">
                <FaUsers size={16} />
                <span>{mode === "add" ? "Add User" : "Edit User"}</span>
              </div>
              <button className="modalClose" type="button" onClick={closeModal}>
                ✕
              </button>
            </div>

            <form onSubmit={saveUser} className="modalBody">
              <div className="grid2">
                <div className="field">
                  <label>User ID</label>
                  <input value={mode === "add" ? "(auto)" : form.id} disabled />
                </div>

                <div className="field">
                  <label>Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                  >
                    <option value="Active">Active</option>
                    <option value="Blocked">Blocked</option>
                  </select>
                </div>
              </div>

              <div className="grid2">
                <div className="field">
                  <label>Name</label>
                  <input
                    placeholder="Enter full name"
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  />
                </div>

                <div className="field">
                  <label>Email</label>
                  <input
                    placeholder="Enter email"
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                    disabled={mode === "edit"} // email change usually not allowed
                  />
                </div>
              </div>

              {/* password only for create */}
              {mode === "add" && (
                <div className="field">
                  <label>Password</label>
                  <input
                    placeholder="Set a password"
                    type="password"
                    value={form.password}
                    onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                  />
                </div>
              )}

              <div className="field">
                <label>Role</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
                >
                  <option value="Student">Student</option>
                  <option value="Teacher">Teacher</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>

              <div className="modalFooter">
                <button className="navBtn" type="button" onClick={closeModal}>
                  Cancel
                </button>
                <button className="navBtn primary" type="submit">
                  {mode === "add" ? "Create User" : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

// ---------- helpers ----------
function capitalize(s) {
  const v = (s || "").toLowerCase();
  if (!v) return "";
  return v.charAt(0).toUpperCase() + v.slice(1);
}

function roleCls(role) {
  if (role === "Admin") return "pillCompleted";
  if (role === "Teacher") return "pillOngoing";
  return "pillUpcoming";
}

function statusCls(status) {
  if (status === "Active") return "pillCompleted";
  return "pillUpcoming";
}
