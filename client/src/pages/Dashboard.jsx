import React, { useCallback, useMemo } from "react";
import {
  FaUserPlus,
  FaUsers,
  FaUserEdit,
  FaClipboardList,
  FaChartLine,
  FaShieldAlt,
  FaCog,
  FaHome,
  FaSignOutAlt,
} from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import { getUser, logout } from "../auth/auth";

function shuffle(array) {
  const a = [...array];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const Dashboard = () => {
  const navigate = useNavigate();
  const user = getUser();

  const handleLogout = useCallback(() => {
    logout();
    navigate("/login");
  }, [navigate]);

  const items = useMemo(() => {
    const menu = [
      { title: "Home", path: "/", icon: <FaHome size={22} /> },
      { title: "Users", path: "/", icon: <FaUsers size={22} /> },
      { title: "Add User", path: "/add", icon: <FaUserPlus size={22} /> },
      { title: "Update User", path: "/update/1", icon: <FaUserEdit size={22} /> },
      { title: "Reports", path: "/dashboard", icon: <FaClipboardList size={22} /> },
      { title: "Analytics", path: "/dashboard", icon: <FaChartLine size={22} /> },
      { title: "Security", path: "/dashboard", icon: <FaShieldAlt size={22} /> },
      { title: "Settings", path: "/dashboard", icon: <FaCog size={22} /> },
      { title: "Logout", path: "#", icon: <FaSignOutAlt size={22} />, action: handleLogout },
    ];

    return shuffle(menu);
  }, [handleLogout]);

  return (
    <div style={{ padding: 30 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <h2>Dashboard</h2>
        <button onClick={handleLogout}>Logout</button>
      </div>

      <p style={{ marginTop: 20 }}>
        Welcome, <b>{user?.name}</b> ({user?.email})
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: 14,
          marginTop: 16,
        }}
      >
        {items.map((item) =>
          item.action ? (
            <button
              key={item.title}
              onClick={item.action}
              style={{
                cursor: "pointer",
                background: "transparent",
                textAlign: "left",
                border: "1px solid #ddd",
                borderRadius: 12,
                padding: 14,
                display: "flex",
                alignItems: "center",
                gap: 12,
              }}
            >
              <div>{item.icon}</div>
              <div style={{ fontWeight: 600 }}>{item.title}</div>
            </button>
          ) : (
            <Link
              key={item.title}
              to={item.path}
              style={{
                textDecoration: "none",
                color: "inherit",
                border: "1px solid #ddd",
                borderRadius: 12,
                padding: 14,
                display: "flex",
                alignItems: "center",
                gap: 12,
              }}
            >
              <div>{item.icon}</div>
              <div style={{ fontWeight: 600 }}>{item.title}</div>
            </Link>
          )
        )}
      </div>
    </div>
  );
};

export default Dashboard;
