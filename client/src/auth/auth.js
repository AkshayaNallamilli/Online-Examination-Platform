import axios from "axios";

const API = (process.env.REACT_APP_API_URL || "http://localhost:8000/api") + "/auth";

export const registerUser = (data) => axios.post(`${API}/register`, data);
export const loginUser = (data) => axios.post(`${API}/login`, data);

export const setAuth = (token, user) => {
  if (!token) {
    throw new Error("Token missing from login response");
  }
  if (!user) {
    throw new Error("User missing from login response");
  }

  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
};

export const clearAuth = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

export const getToken = () => localStorage.getItem("token");

export const getUser = () => {
  const u = localStorage.getItem("user");
  try {
    return u ? JSON.parse(u) : null;
  } catch {
    return null;
  }
};

export const getDashboardPathByRole = (role) => {
  switch (role) {
    case "admin": return "/dashboard/admin";
    case "teacher": return "/dashboard/teacher";
    case "student": return "/dashboard/student";
    default: return "/login";
  }
};

export const logout = () => clearAuth();

export const isLoggedIn = () => !!getToken();
