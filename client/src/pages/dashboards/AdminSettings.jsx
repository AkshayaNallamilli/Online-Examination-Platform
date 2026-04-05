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
  FaSave,
  FaClock,
  FaPercentage,
} from "react-icons/fa";

export default function AdminSettings() {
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

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    allowRetake: false,
    showAnswersAfterSubmit: false,
    passPercentage: 35,
    defaultExamDurationMinutes: 30,
    negativeMarking: false,
    negativeMarksPerQuestion: 0,
  });

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get("/admin/settings");
        if (res.data) {
          setSettings({
            allowRetake: res.data.allowRetake ?? false,
            showAnswersAfterSubmit: res.data.showAnswersAfterSubmit ?? false,
            passPercentage: res.data.passPercentage ?? 35,
            defaultExamDurationMinutes: res.data.defaultExamDurationMinutes ?? 30,
            negativeMarking: res.data.negativeMarking ?? false,
            negativeMarksPerQuestion: res.data.negativeMarksPerQuestion ?? 0,
          });
        }
      } catch (err) {
        console.error("SETTINGS LOAD ERROR:", err.response?.data || err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put("/admin/settings", settings);
      alert("Settings saved successfully!");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  const update = (key, val) => setSettings((s) => ({ ...s, [key]: val }));

  if (loading) {
    return (
      <DashboardLayout title="Admin Panel" subtitle="Portal configuration settings." role="ADMIN" menu={menu}>
        <p className="section-title">Loading settings...</p>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Admin Panel" subtitle="Portal configuration settings." role="ADMIN" menu={menu}>
      {/* Exam Rules Heading */}
      <h4 style={{ margin: "0 22px 16px", fontSize: "26px", fontWeight: 900, color: "#ffffff", letterSpacing: "0.3px" }}>Exam Rules</h4>
      
      {/* Exam Rules Card */}
      <div className="glass-card" style={{ padding: 24, marginBottom: 18 }}>
        <div className="securityPolicyGrid">
          <div className="securityField">
            <label className="securityLabel"><FaClock size={11} /> Default Duration (mins)</label>
            <input
              className="dashInput"
              type="number"
              min={1}
              max={300}
              value={settings.defaultExamDurationMinutes}
              onChange={(e) => update("defaultExamDurationMinutes", Number(e.target.value))}
            />
          </div>
          <div className="securityField">
            <label className="securityLabel"><FaPercentage size={11} /> Pass Percentage</label>
            <input
              className="dashInput"
              type="number"
              min={0}
              max={100}
              value={settings.passPercentage}
              onChange={(e) => update("passPercentage", Number(e.target.value))}
            />
          </div>
          <div className="securityField">
            <label className="securityLabel">Negative Marks Per Question</label>
            <input
              className="dashInput"
              type="number"
              min={0}
              step={0.25}
              value={settings.negativeMarksPerQuestion}
              onChange={(e) => update("negativeMarksPerQuestion", Number(e.target.value))}
              disabled={!settings.negativeMarking}
            />
          </div>
        </div>

        <div className="securityToggles" style={{ marginTop: 14 }}>
          {[
            { key: "allowRetake", label: "Allow Students to Retake Exams" },
            { key: "showAnswersAfterSubmit", label: "Show Correct Answers After Submit" },
            { key: "negativeMarking", label: "Enable Negative Marking" },
          ].map((t) => (
            <div
              key={t.key}
              className={`securityToggle ${settings[t.key] ? "securityToggle-on" : ""}`}
              onClick={() => update(t.key, !settings[t.key])}
            >
              <div className="securityToggleSwitch">
                <div className="securityToggleKnob" />
              </div>
              <span>{t.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Save Button */}
      <button className="primaryBtn" onClick={handleSave} disabled={saving}>
        <FaSave size={12} /> {saving ? "Saving..." : "Save Settings"}
      </button>
    </DashboardLayout>
  );
}
