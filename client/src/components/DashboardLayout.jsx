import { NavLink, useNavigate } from "react-router-dom";
import "../pages/dashboards/dashboard.css";

export default function DashboardLayout({ sidebarTitle, topTitle, links, children }) {
  const navigate = useNavigate();
  const role = (localStorage.getItem("role") || "guest").toUpperCase();

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/login");
  };

  return (
    <div className="dashboardPage">
      <aside className="sidebar">
        <div className="brand">{sidebarTitle}</div>
        <div className="rolePill">ROLE: {role}</div>

        <nav className="nav">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `navLink ${isActive ? "navLinkActive" : ""}`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="content">
        <div className="topbar">
          <div className="topTitle">{topTitle}</div>
          <button className="logoutBtn" onClick={logout}>
            Logout
          </button>
        </div>

        <div className="mainCard">{children}</div>
      </div>
    </div>
  );
}
