// client/src/App.js
import React, { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import Login from "./auth/Login";
// import Register from "./auth/Register";

import ProtectedRoute from "./auth/ProtectedRoute";
import ErrorBoundary from "./components/ErrorBoundary";

/* ===================== LAZY-LOADED PAGES ===================== */
const Dashboard = lazy(() => import("./pages/Dashboard"));

// Admin
const AdminDashboard = lazy(() => import("./pages/dashboards/AdminDashboard"));
const AdminAddTeacher = lazy(() => import("./pages/dashboards/AdminAddTeacher"));
const AdminAddStudent = lazy(() => import("./pages/dashboards/AdminAddStudent"));
const AdminManageUsers = lazy(() => import("./pages/dashboards/AdminManageUsers"));
const AdminExamManagement = lazy(() => import("./pages/dashboards/AdminExamManagement"));
const AdminReports = lazy(() => import("./pages/dashboards/AdminReports"));
const AdminSecurity = lazy(() => import("./pages/dashboards/AdminSecurity"));
const AdminSettings = lazy(() => import("./pages/dashboards/AdminSettings"));

// Teacher
const TeacherDashboard = lazy(() => import("./pages/dashboards/TeacherDashboard"));
const CreateExam = lazy(() => import("./pages/dashboards/CreateExam"));
const QuestionBank = lazy(() => import("./pages/dashboards/QuestionBank"));
const TeacherStudents = lazy(() => import("./pages/dashboards/TeacherStudents"));
const TeacherReports = lazy(() => import("./pages/dashboards/TeacherReports"));
const TeacherProfile = lazy(() => import("./pages/dashboards/TeacherProfile"));

// Student
const StudentDashboard = lazy(() => import("./pages/dashboards/StudentDashboard"));
const TakeExam = lazy(() => import("./pages/dashboards/TakeExam"));
const Results = lazy(() => import("./pages/dashboards/Results"));

/* ===================== 404 PAGE ===================== */
function NotFound() {
  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      background: "#0f172a",
      color: "#fff",
    }}>
      <h1 style={{ fontSize: 72, fontWeight: 1000, margin: 0, opacity: 0.3 }}>404</h1>
      <p style={{ fontSize: 18, fontWeight: 700, opacity: 0.7, marginTop: 8 }}>Page not found</p>
      <a href="/login" style={{
        marginTop: 20,
        padding: "10px 24px",
        borderRadius: 12,
        background: "rgba(59,130,246,.85)",
        color: "#fff",
        textDecoration: "none",
        fontWeight: 800,
        fontSize: 14,
      }}>
        Go to Login
      </a>
    </div>
  );
}

/* ===================== LOADING FALLBACK ===================== */
function PageLoader() {
  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "#0f172a",
      color: "#fff",
      fontSize: 16,
      fontWeight: 700,
    }}>
      Loading...
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" />

      <ErrorBoundary>
        <Suspense fallback={<PageLoader />}>
          <Routes>
        {/* Default */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Auth */}
        <Route path="/login" element={<Login />} />
        {/* <Route path="/register" element={<Register />} /> */}

        {/* Optional common dashboard */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* ===================== ADMIN ===================== */}
        <Route
          path="/dashboard/admin"
          element={
            <ProtectedRoute allowRoles={["admin"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/admin/add-teacher"
          element={
            <ProtectedRoute allowRoles={["admin"]}>
              <AdminAddTeacher />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/admin/add-student"
          element={
            <ProtectedRoute allowRoles={["admin"]}>
              <AdminAddStudent />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/admin/users"
          element={
            <ProtectedRoute allowRoles={["admin"]}>
              <AdminManageUsers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/admin/exams"
          element={
            <ProtectedRoute allowRoles={["admin"]}>
              <AdminExamManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/admin/reports"
          element={
            <ProtectedRoute allowRoles={["admin"]}>
              <AdminReports />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/admin/security"
          element={
            <ProtectedRoute allowRoles={["admin"]}>
              <AdminSecurity />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/admin/settings"
          element={
            <ProtectedRoute allowRoles={["admin"]}>
              <AdminSettings />
            </ProtectedRoute>
          }
        />

        {/* ===================== TEACHER ===================== */}
        <Route
          path="/dashboard/teacher"
          element={
            <ProtectedRoute allowRoles={["teacher"]}>
              <TeacherDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/teacher/create-exam"
          element={
            <ProtectedRoute allowRoles={["teacher"]}>
              <CreateExam />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/teacher/question-bank"
          element={
            <ProtectedRoute allowRoles={["teacher"]}>
              <QuestionBank />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/teacher/students"
          element={
            <ProtectedRoute allowRoles={["teacher"]}>
              <TeacherStudents />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/teacher/reports"
          element={
            <ProtectedRoute allowRoles={["teacher"]}>
              <TeacherReports />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/teacher/profile"
          element={
            <ProtectedRoute allowRoles={["teacher"]}>
              <TeacherProfile />
            </ProtectedRoute>
          }
        />

        {/* ===================== STUDENT ===================== */}
        <Route
          path="/dashboard/student"
          element={
            <ProtectedRoute allowRoles={["student"]}>
              <StudentDashboard />
            </ProtectedRoute>
          }
        />

        {/* Take exam (full-screen, separate page) */}
        <Route
          path="/dashboard/student/exams/:examId"
          element={
            <ProtectedRoute allowRoles={["student"]}>
              <TakeExam />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/student/take-exam/:examId"
          element={
            <ProtectedRoute allowRoles={["student"]}>
              <TakeExam />
            </ProtectedRoute>
          }
        />

        {/* Result list */}
        <Route
          path="/dashboard/student/results"
          element={
            <ProtectedRoute allowRoles={["student"]}>
              <Results />
            </ProtectedRoute>
          }
        />

        {/* Result detail (navigated from View button) */}
        <Route
          path="/dashboard/student/results/:attemptId"
          element={
            <ProtectedRoute allowRoles={["student"]}>
              <Results />
            </ProtectedRoute>
          }
        />

        {/* 404 Page */}
        <Route path="*" element={<NotFound />} />
      </Routes>
        </Suspense>
      </ErrorBoundary>
    </BrowserRouter>
  );
}

export default App;