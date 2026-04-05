export const auth = {
  loginAs(role = "student") {
    localStorage.setItem("token", "demo-token");
    localStorage.setItem("role", role); // "admin" | "student" | "teacher"
  },

  logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
  },

  isLoggedIn() {
    return Boolean(localStorage.getItem("token"));
  },

  getRole() {
    return localStorage.getItem("role") || "student";
  },
};
