import React, { useMemo, useState, useRef } from "react";
import DashboardLayout from "./DashboardLayout";
import "./dashboard.css";
import toast from "react-hot-toast";

import { api } from "../../api";

import {
  FaHome,
  FaUserPlus,
  FaUsers,
  FaClipboardList,
  FaChartBar,
  FaShieldAlt,
  FaCog,
  FaUpload,
} from "react-icons/fa";

export default function AdminAddStudent() {
  const menu = useMemo(
    () => [
      { label: "Overview", path: "/dashboard/admin", icon: <FaHome size={18} /> },
      { label: "Add Teacher", path: "/dashboard/admin/add-teacher", icon: <FaUserPlus size={18} /> },
      { label: "Add Student", path: "/dashboard/admin/add-student", icon: <FaUserPlus size={18} /> },
      { label: "Manage Users", path: "/dashboard/admin/users", icon: <FaUsers size={18} /> },
      { label: "Exam Management", path: "/dashboard/admin/exams", icon: <FaClipboardList size={18} /> },
      { label: "Reports", path: "/dashboard/admin/reports", icon: <FaChartBar size={18} /> },
      { label: "Security", path: "/dashboard/admin/security", icon: <FaShieldAlt size={18} /> },
      { label: "Settings", path: "/dashboard/admin/settings", icon: <FaCog size={18} /> },
    ],
    []
  );

  // ========== SINGLE STUDENT FORM ==========
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // ========== BULK IMPORT STATE ==========
  const [activeTab, setActiveTab] = useState("single"); // "single" or "bulk"
  const [file, setFile] = useState(null);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [bulkResults, setBulkResults] = useState(null);
  const fileInputRef = useRef(null);

  // ========== SINGLE STUDENT SUBMIT ==========
  const onSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !password.trim()) {
      toast.error("Name, email, and password are required");
      return;
    }

    try {
      setLoading(true);

      await api.post("/admin/students", {
        name: name.trim(),
        email: email.trim(),
        password: password.trim(),
      });

      toast.success("Student created successfully!");

      setName("");
      setEmail("");
      setPassword("");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create student");
    } finally {
      setLoading(false);
    }
  };

  // ========== BULK IMPORT HANDLERS ==========
  const handleFileSelect = (e) => {
    const selectedFile = e.target.files?.[0];

    if (!selectedFile) return;

    const validTypes = [
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-excel",
    ];

    if (!validTypes.includes(selectedFile.type)) {
      toast.error("Only Excel files (.xlsx, .xls) are allowed");
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      toast.error("File size must be less than 5MB");
      return;
    }

    setFile(selectedFile);
    setBulkResults(null);
  };

  const handleBulkUpload = async (e) => {
    e.preventDefault();

    if (!file) {
      toast.error("Please select a file");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    setBulkLoading(true);

    try {
      const response = await api.post("/admin/students/bulk-import", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setBulkResults(response.data);
      toast.success(`Successfully imported ${response.data.summary.inserted} students!`);

      setFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      toast.error(message);
      console.error("Upload error:", error);
    } finally {
      setBulkLoading(false);
    }
  };

  return (
    <DashboardLayout
      title="Admin Panel"
      subtitle="Add student accounts."
      role="ADMIN"
      menu={menu}
    >
      <div className="card bigCard" style={{ maxWidth: 700 }}>
        {/* ========== TABS ========== */}
        <div
          style={{
            display: "flex",
            gap: "0.5rem",
            marginBottom: "2rem",
            borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
            paddingBottom: 0,
          }}
        >
          <button
            onClick={() => setActiveTab("single")}
            style={{
              flex: 1,
              padding: "1rem 1.5rem",
              background: activeTab === "single" ? "rgba(255, 255, 255, 0.08)" : "transparent",
              border: "none",
              borderBottom: activeTab === "single" ? "3px solid #4f9ff0" : "3px solid transparent",
              cursor: "pointer",
              fontSize: "0.95rem",
              fontWeight: activeTab === "single" ? "600" : "500",
              color: activeTab === "single" ? "#fff" : "rgba(255, 255, 255, 0.7)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.75rem",
              transition: "all 0.3s ease",
              borderRadius: "8px 8px 0 0",
            }}
            onMouseEnter={(e) => {
              if (activeTab !== "single") {
                e.target.style.backgroundColor = "rgba(255, 255, 255, 0.05)";
                e.target.style.color = "rgba(255, 255, 255, 0.9)";
              }
            }}
            onMouseLeave={(e) => {
              if (activeTab !== "single") {
                e.target.style.backgroundColor = "transparent";
                e.target.style.color = "rgba(255, 255, 255, 0.7)";
              }
            }}
          >
            <FaUserPlus size={16} />
            <span>Single Student</span>
          </button>
          <button
            onClick={() => setActiveTab("bulk")}
            style={{
              flex: 1,
              padding: "1rem 1.5rem",
              background: activeTab === "bulk" ? "rgba(255, 255, 255, 0.08)" : "transparent",
              border: "none",
              borderBottom: activeTab === "bulk" ? "3px solid #4f9ff0" : "3px solid transparent",
              cursor: "pointer",
              fontSize: "0.95rem",
              fontWeight: activeTab === "bulk" ? "600" : "500",
              color: activeTab === "bulk" ? "#fff" : "rgba(255, 255, 255, 0.7)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.75rem",
              transition: "all 0.3s ease",
              borderRadius: "8px 8px 0 0",
            }}
            onMouseEnter={(e) => {
              if (activeTab !== "bulk") {
                e.target.style.backgroundColor = "rgba(255, 255, 255, 0.05)";
                e.target.style.color = "rgba(255, 255, 255, 0.9)";
              }
            }}
            onMouseLeave={(e) => {
              if (activeTab !== "bulk") {
                e.target.style.backgroundColor = "transparent";
                e.target.style.color = "rgba(255, 255, 255, 0.7)";
              }
            }}
          >
            <FaUpload size={16} />
            <span>Bulk Import</span>
          </button>
        </div>

        {/* ========== SINGLE STUDENT TAB ========== */}
        {activeTab === "single" && (
          <>
            <h3 className="cardTitle">Add Student</h3>

            <form onSubmit={onSubmit} className="formGrid" style={{ maxWidth: 560 }}>
              <div>
                <label className="formLabel">Name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="dashInput"
                  placeholder="Enter student name"
                />
              </div>

              <div>
                <label className="formLabel">Email</label>
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="dashInput"
                  type="email"
                  placeholder="Enter student email"
                />
              </div>

              <div>
                <label className="formLabel">Password</label>
                <input
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="dashInput"
                  type="password"
                  placeholder="Enter password (min 6 chars)"
                />
              </div>

              <button className="primaryBtn" type="submit" disabled={loading}>
                <span className="btnIcon">
                  <FaUserPlus size={18} />
                </span>
                {loading ? "Creating..." : "Add Student"}
              </button>
            </form>
          </>
        )}

        {/* ========== BULK IMPORT TAB ========== */}
        {activeTab === "bulk" && (
          <>
            <h3 className="cardTitle">Bulk Import Students</h3>

            <form onSubmit={handleBulkUpload} className="formGrid" style={{ maxWidth: 560 }}>
              {/* File Input */}
              <div>
                <label className="formLabel">Upload Excel File</label>
                <div
                  style={{
                    border: "2px dashed rgba(79, 159, 240, 0.5)",
                    borderRadius: "10px",
                    padding: "2.5rem 2rem",
                    textAlign: "center",
                    backgroundColor: "rgba(79, 159, 240, 0.08)",
                    cursor: "pointer",
                    transition: "all 0.3s ease",
                    position: "relative",
                    overflow: "hidden",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = "rgba(79, 159, 240, 0.8)";
                    e.currentTarget.style.backgroundColor = "rgba(79, 159, 240, 0.15)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = "rgba(79, 159, 240, 0.5)";
                    e.currentTarget.style.backgroundColor = "rgba(79, 159, 240, 0.08)";
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.currentTarget.style.borderColor = "rgba(79, 159, 240, 0.9)";
                    e.currentTarget.style.backgroundColor = "rgba(79, 159, 240, 0.2)";
                  }}
                  onDragLeave={(e) => {
                    e.currentTarget.style.borderColor = "rgba(79, 159, 240, 0.5)";
                    e.currentTarget.style.backgroundColor = "rgba(79, 159, 240, 0.08)";
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.currentTarget.style.borderColor = "rgba(79, 159, 240, 0.5)";
                    e.currentTarget.style.backgroundColor = "rgba(79, 159, 240, 0.08)";
                    const droppedFile = e.dataTransfer.files?.[0];
                    if (droppedFile) {
                      const event = { target: { files: [droppedFile] } };
                      handleFileSelect(event);
                    }
                  }}
                >
                  <input
                    ref={fileInputRef}
                    id="file-input"
                    type="file"
                    accept=".xlsx,.xls"
                    onChange={handleFileSelect}
                    style={{ display: "none" }}
                  />
                  <label htmlFor="file-input" style={{ cursor: "pointer", display: "block", margin: 0 }}>
                    <div style={{ fontWeight: "600", color: "#fff", fontSize: "1rem", marginBottom: "0.25rem" }}>
                      {file ? file.name : "Click or drag Excel file here"}
                    </div>
                    {!file && (
                      <div style={{ color: "rgba(255, 255, 255, 0.7)", fontSize: "0.875rem" }}>
                        Supported formats: .xlsx, .xls (Max 5MB)
                      </div>
                    )}
                  </label>
                </div>
              </div>

              {/* Helper Text */}
              <div style={{ backgroundColor: "rgba(79, 159, 240, 0.1)", border: "1px solid rgba(79, 159, 240, 0.3)", borderRadius: "8px", padding: "1rem" }}>
                <p style={{ fontSize: "0.875rem", color: "rgba(79, 159, 240, 0.9)", margin: 0, display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <span>
                    <strong>Required columns:</strong> username, email, password
                  </span>
                </p>
              </div>

              {/* Action Button */}
              <button
                type="submit"
                disabled={!file || bulkLoading}
                className="primaryBtn"
                style={{
                  opacity: !file || bulkLoading ? 0.6 : 1,
                  transition: "all 0.3s ease",
                }}
              >
                <span className="btnIcon">
                  <FaUpload size={16} />
                </span>
                {bulkLoading ? "Uploading..." : "Upload File"}
              </button>
            </form>

            {/* Results Summary */}
            {bulkResults && (
              <div style={{ marginTop: "2.5rem", paddingTop: "2rem", borderTop: "1px solid rgba(255, 255, 255, 0.1)" }}>
                <h4 style={{ marginBottom: "1.5rem", color: "#fff", fontSize: "1.1rem" }}>Import Results</h4>

                {/* Summary Cards */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
                    gap: "1rem",
                    marginBottom: "2rem",
                  }}
                >
                  <div
                    style={{
                      padding: "1.25rem",
                      backgroundColor: "rgba(34, 197, 94, 0.1)",
                      borderLeft: "4px solid #22c55e",
                      borderRadius: "8px",
                      textAlign: "center",
                    }}
                  >
                    <div style={{ fontSize: "0.85rem", color: "#22c55e", fontWeight: "600", marginBottom: "0.5rem" }}>
                      Inserted
                    </div>
                    <div style={{ fontSize: "2rem", fontWeight: "700", color: "#22c55e" }}>
                      {bulkResults.summary.inserted}
                    </div>
                  </div>
                  <div
                    style={{
                      padding: "1.25rem",
                      backgroundColor: "rgba(234, 179, 8, 0.1)",
                      borderLeft: "4px solid #eab308",
                      borderRadius: "8px",
                      textAlign: "center",
                    }}
                  >
                    <div style={{ fontSize: "0.85rem", color: "#eab308", fontWeight: "600", marginBottom: "0.5rem" }}>
                      Skipped
                    </div>
                    <div style={{ fontSize: "2rem", fontWeight: "700", color: "#eab308" }}>
                      {bulkResults.summary.skipped}
                    </div>
                  </div>
                  <div
                    style={{
                      padding: "1.25rem",
                      backgroundColor: "rgba(79, 159, 240, 0.1)",
                      borderLeft: "4px solid #4f9ff0",
                      borderRadius: "8px",
                      textAlign: "center",
                    }}
                  >
                    <div style={{ fontSize: "0.85rem", color: "#4f9ff0", fontWeight: "600", marginBottom: "0.5rem" }}>
                      Total
                    </div>
                    <div style={{ fontSize: "2rem", fontWeight: "700", color: "#4f9ff0" }}>
                      {bulkResults.summary.totalRows}
                    </div>
                  </div>
                </div>

                {/* Inserted Students */}
                {bulkResults.inserted.length > 0 && (
                  <div style={{ marginBottom: "2rem" }}>
                    <h5 style={{ marginBottom: "1rem", color: "#fff", fontSize: "0.95rem" }}>
                      Successfully Imported ({bulkResults.inserted.length})
                    </h5>
                    <div style={{ overflowX: "auto", borderRadius: "8px", border: "1px solid rgba(255, 255, 255, 0.1)" }}>
                      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
                        <thead style={{ backgroundColor: "rgba(255, 255, 255, 0.05)", borderBottom: "1px solid rgba(255, 255, 255, 0.1)" }}>
                          <tr>
                            <th style={{ padding: "0.75rem 1rem", textAlign: "left", color: "rgba(255, 255, 255, 0.8)", fontWeight: "600" }}>Username</th>
                            <th style={{ padding: "0.75rem 1rem", textAlign: "left", color: "rgba(255, 255, 255, 0.8)", fontWeight: "600" }}>Email</th>
                            <th style={{ padding: "0.75rem 1rem", textAlign: "left", color: "rgba(255, 255, 255, 0.8)", fontWeight: "600" }}>Role</th>
                          </tr>
                        </thead>
                        <tbody>
                          {bulkResults.inserted.map((user) => (
                            <tr key={user._id} style={{ borderBottom: "1px solid rgba(255, 255, 255, 0.05)", transition: "background-color 0.2s" }} onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.03)";
                            }} onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = "transparent";
                            }}>
                              <td style={{ padding: "0.75rem 1rem", color: "#fff" }}>{user.username}</td>
                              <td style={{ padding: "0.75rem 1rem", color: "rgba(255, 255, 255, 0.7)", fontSize: "0.85rem" }}>{user.email}</td>
                              <td style={{ padding: "0.75rem 1rem" }}>
                                <span
                                  style={{
                                    display: "inline-block",
                                    padding: "0.35rem 0.75rem",
                                    backgroundColor: "rgba(79, 159, 240, 0.2)",
                                    color: "#4f9ff0",
                                    borderRadius: "6px",
                                    fontSize: "0.8rem",
                                    fontWeight: "600",
                                  }}
                                >
                                  {user.role}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Skipped Rows */}
                {bulkResults.skipped.length > 0 && (
                  <div style={{ backgroundColor: "rgba(239, 68, 68, 0.08)", border: "1px solid rgba(239, 68, 68, 0.2)", padding: "1.5rem", borderRadius: "8px" }}>
                    <h5 style={{ marginTop: 0, marginBottom: "1rem", color: "#ff6b6b", fontSize: "0.95rem" }}>
                      Skipped Rows ({bulkResults.skipped.length})
                    </h5>
                    <div style={{ overflowX: "auto", borderRadius: "6px", border: "1px solid rgba(239, 68, 68, 0.2)" }}>
                      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem", backgroundColor: "rgba(255, 255, 255, 0.02)" }}>
                        <thead style={{ backgroundColor: "rgba(239, 68, 68, 0.1)", borderBottom: "1px solid rgba(239, 68, 68, 0.2)" }}>
                          <tr>
                            <th style={{ padding: "0.75rem 1rem", textAlign: "left", color: "#ff6b6b", fontWeight: "600" }}>Row #</th>
                            <th style={{ padding: "0.75rem 1rem", textAlign: "left", color: "#ff6b6b", fontWeight: "600" }}>Email</th>
                            <th style={{ padding: "0.75rem 1rem", textAlign: "left", color: "#ff6b6b", fontWeight: "600" }}>Reason</th>
                          </tr>
                        </thead>
                        <tbody>
                          {bulkResults.skipped.map((skip, idx) => (
                            <tr key={idx} style={{ borderBottom: "1px solid rgba(239, 68, 68, 0.1)" }}>
                              <td style={{ padding: "0.75rem 1rem", color: "#fff", fontWeight: "500" }}>{skip.rowIndex}</td>
                              <td style={{ padding: "0.75rem 1rem", color: "rgba(255, 255, 255, 0.7)" }}>{skip.email}</td>
                              <td style={{ padding: "0.75rem 1rem", color: "#ff6b6b", fontWeight: "500", fontSize: "0.8rem" }}>
                                {skip.reason}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
