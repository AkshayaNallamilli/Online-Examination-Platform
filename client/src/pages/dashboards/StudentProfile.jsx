import React, { useEffect, useMemo, useState } from "react";
import DashboardLayout from "./DashboardLayout";
import toast from "react-hot-toast";
import { api } from "../../api";
import {
  FaHome,
  FaClipboardList,
  FaChartLine,
  FaBookOpen,
  FaBell,
  FaUser,
  FaEnvelope,
  FaIdCard,
  FaGraduationCap,
  FaPhone,
  FaLock,
  FaSave,
} from "react-icons/fa";

export default function StudentProfile({ embedded = false }) {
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

  const [name, setName] = useState("Student 001");
  const [email, setEmail] = useState("student1@test.com");
  const [rollNo, setRollNo] = useState("");
  const [className, setClassName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(true);
  const roleValue = "student";

  useEffect(() => {
    const loadProfile = async () => {
      setLoading(true);
      try {
        const { data } = await api.get("/student/me");
        setName(data?.user?.name || "");
        setEmail(data?.user?.email || "");
        setRollNo(data?.profile?.rollNo || "");
        setClassName(data?.profile?.className || "");
        setPhone(data?.profile?.phone || "");
      } catch (error) {
        toast.error(error?.response?.data?.message || "Failed to load profile");
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  const onSave = async (e) => {
    e.preventDefault();

    try {
      await api.put("/student/me", { name, email, rollNo, className, phone });
      toast.success("Profile saved successfully!");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to save profile");
    }
  };

  const content = (
    <>
      <h3 style={{ margin: "0 22px 20px", fontSize: 18, fontWeight: 900, color: "#fff" }}>My Profile</h3>

      {loading && <p className="muted-text" style={{ marginLeft: 22 }}>Loading profile...</p>}

      <form onSubmit={onSave} style={{ maxWidth: 800, margin: "0 22px 24px" }}>
        {/* Profile Header Card */}
        <div style={{ borderRadius: 16, padding: "20px", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.10)", marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ width: 64, height: 64, borderRadius: 14, background: "linear-gradient(135deg, rgba(59,130,246,0.35), rgba(37,99,235,0.22))", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <FaUser size={28} color="#ffffff" />
            </div>
            <div>
              <p style={{ margin: 0, fontSize: 16, fontWeight: 900, color: "#fff" }}>Hello, {name || "Student"}!</p>
              <p style={{ margin: "4px 0 0 0", fontSize: 12, color: "rgba(255,255,255,0.6)" }}>Update your profile information below</p>
            </div>
          </div>
        </div>

        {/* Form Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
          {/* Name */}
          <div style={{ borderRadius: 14, padding: "16px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.10)" }}>
            <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, fontWeight: 900, color: "rgba(255,255,255,0.9)", marginBottom: 8 }}>
              <FaUser size={14} /> Name
            </label>
            <input
              style={{ width: "100%", padding: "11px 12px", borderRadius: 10, border: "1px solid rgba(255,255,255,0.14)", background: "rgba(0,0,0,0.2)", color: "#fff", fontSize: 14, outline: "none" }}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
            />
          </div>

          {/* Email */}
          <div style={{ borderRadius: 14, padding: "16px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.10)" }}>
            <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, fontWeight: 900, color: "rgba(255,255,255,0.9)", marginBottom: 8 }}>
              <FaEnvelope size={14} /> Email
            </label>
            <input
              style={{ width: "100%", padding: "11px 12px", borderRadius: 10, border: "1px solid rgba(255,255,255,0.14)", background: "rgba(0,0,0,0.2)", color: "#fff", fontSize: 14, outline: "none" }}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
            />
          </div>

          {/* Roll No */}
          <div style={{ borderRadius: 14, padding: "16px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.10)" }}>
            <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, fontWeight: 900, color: "rgba(255,255,255,0.9)", marginBottom: 8 }}>
              <FaIdCard size={14} /> Roll No
            </label>
            <input
              style={{ width: "100%", padding: "11px 12px", borderRadius: 10, border: "1px solid rgba(255,255,255,0.14)", background: "rgba(0,0,0,0.2)", color: "#fff", fontSize: 14, outline: "none" }}
              value={rollNo}
              onChange={(e) => setRollNo(e.target.value)}
              placeholder="e.g., 24B11CS311"
            />
          </div>

          {/* Class */}
          <div style={{ borderRadius: 14, padding: "16px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.10)" }}>
            <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, fontWeight: 900, color: "rgba(255,255,255,0.9)", marginBottom: 8 }}>
              <FaGraduationCap size={14} /> Class
            </label>
            <input
              style={{ width: "100%", padding: "11px 12px", borderRadius: 10, border: "1px solid rgba(255,255,255,0.14)", background: "rgba(0,0,0,0.2)", color: "#fff", fontSize: 14, outline: "none" }}
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              placeholder="e.g., CSE - 4"
            />
          </div>

          {/* Phone */}
          <div style={{ borderRadius: 14, padding: "16px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.10)" }}>
            <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, fontWeight: 900, color: "rgba(255,255,255,0.9)", marginBottom: 8 }}>
              <FaPhone size={14} /> Phone
            </label>
            <input
              style={{ width: "100%", padding: "11px 12px", borderRadius: 10, border: "1px solid rgba(255,255,255,0.14)", background: "rgba(0,0,0,0.2)", color: "#fff", fontSize: 14, outline: "none" }}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g., 9347549999"
            />
          </div>

          {/* Role - Disabled */}
          <div style={{ borderRadius: 14, padding: "16px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.10)", opacity: 0.7 }}>
            <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, fontWeight: 900, color: "rgba(255,255,255,0.9)", marginBottom: 8 }}>
              <FaLock size={14} /> Role
            </label>
            <input
              style={{ width: "100%", padding: "11px 12px", borderRadius: 10, border: "1px solid rgba(255,255,255,0.14)", background: "rgba(0,0,0,0.2)", color: "#fff", fontSize: 14, outline: "none", cursor: "not-allowed" }}
              value={roleValue}
              disabled
              placeholder="Student"
            />
          </div>
        </div>

        {/* Save Button */}
        <button
          type="submit"
          style={{
            background: "linear-gradient(135deg, #3b82f6, #2563eb)",
            color: "#ffffff",
            border: "none",
            borderRadius: 99,
            padding: "12px 28px",
            fontSize: "15px",
            fontWeight: 700,
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            boxShadow: "0 4px 12px rgba(59, 130, 246, 0.3)",
            transition: "all 0.3s ease",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = "translateY(-2px)";
            e.currentTarget.style.boxShadow = "0 6px 16px rgba(59, 130, 246, 0.4)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "0 4px 12px rgba(59, 130, 246, 0.3)";
          }}
        >
          <FaSave size={15} /> Save Changes
        </button>
      </form>
    </>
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
