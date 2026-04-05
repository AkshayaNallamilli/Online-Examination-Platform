import React, { useEffect, useState } from "react";
import { api } from "../../api";
import DashboardLayout from "./DashboardLayout";
import {
  FaHome,
  FaPlusCircle,
  FaUsers,
  FaChartLine,
  FaFileAlt,
  FaUser,
} from "react-icons/fa";
import { toast } from "react-hot-toast";

export default function TeacherProfile() {
  const menu = [
    { label: "Overview", path: "/dashboard/teacher", icon: <FaHome size={18} /> },
    { label: "Create Exam", path: "/dashboard/teacher/create-exam", icon: <FaPlusCircle size={18} /> },
    { label: "Students", path: "/dashboard/teacher/students", icon: <FaUsers size={18} /> },
    { label: "Reports", path: "/dashboard/teacher/reports", icon: <FaChartLine size={18} /> },
    { label: "Question Bank", path: "/dashboard/teacher/question-bank", icon: <FaFileAlt size={18} /> },
    { label: "Profile", path: "/dashboard/teacher/profile", icon: <FaUser size={18} /> },
  ];

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    department: "",
    designation: "",
    experience: "",
    bio: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Fetch profile from MongoDB on mount
  useEffect(() => {
    api
      .get("/teacher/profile")
      .then((res) => {
        const { user, profile } = res.data;
        setForm({
          name: user?.name || "",
          email: user?.email || "",
          phone: profile?.phone || "",
          department: profile?.department || "",
          designation: profile?.designation || "",
          experience: profile?.experience || "",
          bio: profile?.bio || "",
        });
      })
      .catch((err) => {
        console.error("Profile fetch error:", err);
        toast.error("Failed to load profile");
      })
      .finally(() => setLoading(false));
  }, []);

  const onChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const onSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.put("/teacher/profile", form);
      const { user, profile } = res.data;
      setForm({
        name: user?.name || form.name,
        email: user?.email || form.email,
        phone: profile?.phone || form.phone,
        department: profile?.department || form.department,
        designation: profile?.designation || form.designation,
        experience: profile?.experience || form.experience,
        bio: profile?.bio || form.bio,
      });
      toast.success("Profile saved");
    } catch (err) {
      console.error("Profile save error:", err);
      toast.error(err.response?.data?.message || "Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      title="Teacher Panel"
      subtitle="View and update your profile."
      role="TEACHER"
      menu={menu}
    >
      {loading ? (
        <p style={{ color: "rgba(255,255,255,0.6)", marginTop: 30 }}>Loading profile...</p>
      ) : (
      <div style={{ display: "grid", gridTemplateColumns: "1.1fr 1.9fr", gap: 18 }}>
        {/* Summary */}
        <div style={{ borderRadius: 18, padding: "20px", background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)", backdropFilter: "blur(10px)", boxShadow: "0 8px 32px rgba(0,0,0,0.1)" }}>
          <h3 style={{ margin: "0 0 20px 0", fontSize: 18, fontWeight: 900, color: "#fff", letterSpacing: 0.2 }}>Profile Summary</h3>

          <div style={{ marginTop: 10, display: "grid", gap: 14 }}>
            <Info label="Name" value={form.name} />
            <Info label="Email" value={form.email} />
            <Info label="Phone" value={form.phone} />
            <Info label="Department" value={form.department} />
            <Info label="Designation" value={form.designation} />
            <Info label="Experience" value={form.experience} />
          </div>

          <div style={{ marginTop: 18, padding: 14, borderRadius: 12, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.12)" }}>
            <div style={{ fontSize: 11, opacity: 0.75, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8 }}>Bio</div>
            <div style={{ fontSize: 13, color: "rgba(255,255,255,0.85)", lineHeight: 1.6 }}>{form.bio || "No bio added yet"}</div>
          </div>
        </div>

        {/* Edit form */}
        <div style={{ borderRadius: 18, padding: "24px", background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)", backdropFilter: "blur(10px)", boxShadow: "0 8px 32px rgba(0,0,0,0.1)" }}>
          <h3 style={{ margin: "0 0 20px 0", fontSize: 18, fontWeight: 900, color: "#fff", letterSpacing: 0.2 }}>Edit Profile</h3>

          <form onSubmit={onSave} style={{ marginTop: 10, display: "grid", gap: 14 }}>
            <Row>
              <Field label="Full Name">
                <Input name="name" value={form.name} onChange={onChange} />
              </Field>
              <Field label="Phone">
                <Input name="phone" value={form.phone} onChange={onChange} />
              </Field>
            </Row>

            <Row>
              <Field label="Email">
                <Input name="email" value={form.email} onChange={onChange} />
              </Field>
              <Field label="Designation">
                <Input name="designation" value={form.designation} onChange={onChange} />
              </Field>
            </Row>

            <Row>
              <Field label="Department">
                <Input name="department" value={form.department} onChange={onChange} />
              </Field>
              <Field label="Experience">
                <Input name="experience" value={form.experience} onChange={onChange} />
              </Field>
            </Row>

            <Field label="Bio">
              <Textarea name="bio" value={form.bio} onChange={onChange} />
            </Field>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 8 }}>
              <button
                type="submit"
                disabled={saving}
                style={{
                  padding: "12px 20px",
                  borderRadius: 12,
                  border: "none",
                  background: saving ? "rgba(59,130,246,0.5)" : "linear-gradient(135deg, #3b82f6, #2563eb)",
                  color: "#fff",
                  cursor: saving ? "not-allowed" : "pointer",
                  fontWeight: 900,
                  fontSize: 13,
                  opacity: saving ? 0.7 : 1,
                  boxShadow: "0 4px 12px rgba(59, 130, 246, 0.3)",
                  transition: "all 0.3s ease",
                }}
                onMouseEnter={(e) => {
                  if (!saving) {
                    e.currentTarget.style.transform = "translateY(-2px)";
                    e.currentTarget.style.boxShadow = "0 6px 16px rgba(59, 130, 246, 0.4)";
                  }
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "0 4px 12px rgba(59, 130, 246, 0.3)";
                }}
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>

            
          </form>
        </div>
      </div>
      )}
    </DashboardLayout>
  );
}

function Info({ label, value }) {
  return (
    <div
      style={{
        padding: 14,
        borderRadius: 12,
        border: "1px solid rgba(255,255,255,0.12)",
        background: "rgba(255,255,255,0.05)",
        backdropFilter: "blur(5px)",
        transition: "all 0.2s ease",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = "rgba(255,255,255,0.08)";
        e.currentTarget.style.borderColor = "rgba(255,255,255,0.2)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = "rgba(255,255,255,0.05)";
        e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)";
      }}
    >
      <div style={{ fontSize: 11, opacity: 0.75, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 6 }}>
        {label}
      </div>
      <div
        style={{
          fontWeight: 800,
          fontSize: 15,
          color: "#fff",
        }}
      >
        {value || "--"}
      </div>
    </div>
  );
}

function Row({ children }) {
  return <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>{children}</div>;
}

function Field({ label, children }) {
  return (
    <div style={{ display: "grid", gap: 8 }}>
      <div style={{ fontSize: 11, opacity: 0.75, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5 }}>{label}</div>
      {children}
    </div>
  );
}

function Input(props) {
  return (
    <input
      {...props}
      style={{
        width: "100%",
        padding: "12px 14px",
        borderRadius: 12,
        border: "1px solid rgba(255,255,255,0.14)",
        background: "rgba(0,0,0,0.15)",
        color: "#fff",
        outline: "none",
        fontSize: 13,
        fontWeight: 500,
        transition: "all 0.2s ease",
      }}
      onFocus={(e) => {
        e.currentTarget.style.background = "rgba(0,0,0,0.2)";
        e.currentTarget.style.borderColor = "rgba(255,255,255,0.25)";
      }}
      onBlur={(e) => {
        e.currentTarget.style.background = "rgba(0,0,0,0.15)";
        e.currentTarget.style.borderColor = "rgba(255,255,255,0.14)";
      }}
    />
  );
}

function Textarea(props) {
  return (
    <textarea
      {...props}
      rows={5}
      style={{
        width: "100%",
        padding: "12px 14px",
        borderRadius: 12,
        border: "1px solid rgba(255,255,255,0.14)",
        background: "rgba(0,0,0,0.15)",
        color: "#fff",
        outline: "none",
        resize: "vertical",
        fontSize: 13,
        fontWeight: 500,
        fontFamily: "inherit",
        transition: "all 0.2s ease",
      }}
      onFocus={(e) => {
        e.currentTarget.style.background = "rgba(0,0,0,0.2)";
        e.currentTarget.style.borderColor = "rgba(255,255,255,0.25)";
      }}
      onBlur={(e) => {
        e.currentTarget.style.background = "rgba(0,0,0,0.15)";
        e.currentTarget.style.borderColor = "rgba(255,255,255,0.14)";
      }}
    />
  );
}
