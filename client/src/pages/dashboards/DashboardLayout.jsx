import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./dashboard.css";

/**
 * DashboardLayout — supports two sidebar modes:
 *
 * 1. Link mode (default): menu items have `path` → uses <Link> for navigation.
 * 2. Tab mode: pass `activeTab` (string) + `onTabClick` (fn) → sidebar items
 *    are buttons that call onTabClick(item.key) without navigating.
 *    Each menu item needs a `key` field.
 */
export default function DashboardLayout({
  title, subtitle, role, menu, children,
  activeTab, onTabClick,
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const tabMode = typeof onTabClick === "function";

  const onLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  const roleText = String(role || "").toUpperCase();

  return (
    <div className="dashboardPage">
      <div className="watermark" />

      <div className="topBar">
        <div className="brandBlock">
          <h1>Online Examination Platform</h1>
          <p>{subtitle}</p>
        </div>

        <div className="topRight">
          {roleText && (
            <span className={`rolePill ${roleText === "ADMIN" ? "rolePillAdmin" : ""}`}>
              {roleText}
            </span>
          )}

          <button className="logoutBtn" onClick={onLogout}>
            Logout
          </button>
        </div>
      </div>

      <div className="shell">
        <aside className="sidebar">
          <div className="sidebarTitle">{title}</div>

          <nav className="nav">
            {menu.map((item) => {
              if (tabMode) {
                const active = activeTab === (item.key || item.label);
                return (
                  <button
                    key={item.key || item.label}
                    type="button"
                    className={`navItem ${active ? "active" : ""}`}
                    onClick={() => onTabClick(item.key || item.label)}
                  >
                    <span className="icon">{item.icon}</span>
                    <span className="navText">{item.label}</span>
                  </button>
                );
              }

              const active = location.pathname === item.path;
              return (
                <Link key={item.path} to={item.path} className={`navItem ${active ? "active" : ""}`}>
                  <span className="icon">{item.icon}</span>
                  <span className="navText">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="main">{children}</main>
      </div>
    </div>
  );
}