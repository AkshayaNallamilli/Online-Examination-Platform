// client/src/pages/dashboards/studentMenu.js
import React from "react";
import {
  FaHome,
  FaClipboardList,
  FaChartLine,
  FaBookOpen,
  FaBell,
  FaUser,
} from "react-icons/fa";

export const studentMenu = [
  { label: "Overview", path: "/dashboard/student", icon: <FaHome size={18} /> },
  { label: "My Exams", path: "/dashboard/student/exams", icon: <FaClipboardList size={18} /> },
  { label: "Results", path: "/dashboard/student/results", icon: <FaChartLine size={18} /> },
  { label: "Study Material", path: "/dashboard/student/study", icon: <FaBookOpen size={18} /> },
  { label: "Notifications", path: "/dashboard/student/notifications", icon: <FaBell size={18} /> },
  { label: "Profile", path: "/dashboard/student/profile", icon: <FaUser size={18} /> },
];
