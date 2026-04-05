import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { getToken, getUser, getDashboardPathByRole } from "./auth";

export default function ProtectedRoute({ children, allowRoles }) {
  const token = getToken();
  const user = getUser();
  const location = useLocation();

  // ✅ Must have token
  if (!token) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  // ✅ FIXED: If token exists but user data is corrupted/missing, force re-login
  if (!user || !user.role) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    return <Navigate to="/login" replace />;
  }

  const role = user.role;

  // ✅ If allowRoles is provided, enforce it
  if (Array.isArray(allowRoles) && allowRoles.length > 0) {
    if (!allowRoles.includes(role)) {
      return <Navigate to={getDashboardPathByRole(role)} replace />;
    }
    return children;
  }

  // ✅ Otherwise, fallback to role-based dashboard path protection
  const path = location.pathname;
  const isAdminRoute = path.startsWith("/dashboard/admin");
  const isTeacherRoute = path.startsWith("/dashboard/teacher");
  const isStudentRoute = path.startsWith("/dashboard/student");

  if (isAdminRoute && role !== "admin") return <Navigate to={getDashboardPathByRole(role)} replace />;
  if (isTeacherRoute && role !== "teacher") return <Navigate to={getDashboardPathByRole(role)} replace />;
  if (isStudentRoute && role !== "student") return <Navigate to={getDashboardPathByRole(role)} replace />;

  return children;
}