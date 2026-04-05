import React, { useState } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";
import { useNavigate, Link } from "react-router-dom";
import { setAuth } from "./auth";
import "./auth.css";

const Login = () => {
  const navigate = useNavigate();

  const [role, setRole] = useState("student"); // admin | teacher | student
  const [form, setForm] = useState({ email: "", password: "" });

  const onChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const getRedirectPath = (r) => {
    if (r === "admin") return "/dashboard/admin";
    if (r === "teacher") return "/dashboard/teacher";
    return "/dashboard/student";
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form, role }; // role is optional (backend can ignore)

      const res = await axios.post("http://localhost:8000/api/auth/login", payload);

      setAuth(res.data.token, res.data.user);

      toast.success(res.data?.message || "Login successful", { position: "top-right" });

      navigate(getRedirectPath(role));
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed", { position: "top-right" });
    }
  };

  const roleBtnStyle = (active) => ({
    flex: 1,
    padding: "12px 10px",
    borderRadius: "14px",
    border: active ? "2px solid rgba(37,99,235,0.9)" : "1px solid rgba(0,0,0,0.08)",
    background: active ? "rgba(37,99,235,0.14)" : "rgba(0,0,0,0.03)",
    color: active ? "#0b2a6f" : "#23324a",
    fontWeight: 900,
    cursor: "pointer",
  });

  return (
    <div className="authPage">
      {/* Floating Icons Background */}
      <span className="floatingIcon icon-book bottom" style={{ left: "4%", bottom: "8%", animationDuration: "14s" }} />
      <span className="floatingIcon icon-pencil bottom" style={{ left: "10%", bottom: "14%", animationDuration: "16s" }} />
      <span className="floatingIcon icon-paper bottom" style={{ left: "18%", bottom: "6%", animationDuration: "18s" }} />
      <span className="floatingIcon icon-clock bottom" style={{ left: "26%", bottom: "12%", animationDuration: "15s" }} />
      <span className="floatingIcon icon-cap bottom" style={{ left: "34%", bottom: "10%", animationDuration: "17s" }} />
      <span className="floatingIcon icon-book bottom" style={{ left: "42%", bottom: "6%", animationDuration: "19s" }} />
      <span className="floatingIcon icon-pencil bottom" style={{ left: "50%", bottom: "14%", animationDuration: "21s" }} />
      <span className="floatingIcon icon-paper bottom" style={{ left: "58%", bottom: "8%", animationDuration: "20s" }} />
      <span className="floatingIcon icon-clock bottom" style={{ left: "66%", bottom: "12%", animationDuration: "22s" }} />
      <span className="floatingIcon icon-cap bottom" style={{ left: "74%", bottom: "6%", animationDuration: "18s" }} />
      <span className="floatingIcon icon-book bottom" style={{ left: "82%", bottom: "10%", animationDuration: "16s" }} />
      <span className="floatingIcon icon-pencil bottom" style={{ left: "90%", bottom: "14%", animationDuration: "23s" }} />

      <span className="floatingIcon icon-paper" style={{ left: "8%", bottom: "40%", animationDuration: "24s" }} />
      <span className="floatingIcon icon-clock" style={{ left: "22%", bottom: "46%", animationDuration: "26s" }} />
      <span className="floatingIcon icon-cap" style={{ left: "38%", bottom: "42%", animationDuration: "28s" }} />
      <span className="floatingIcon icon-book" style={{ left: "54%", bottom: "48%", animationDuration: "25s" }} />
      <span className="floatingIcon icon-pencil" style={{ left: "70%", bottom: "44%", animationDuration: "27s" }} />
      <span className="floatingIcon icon-paper" style={{ left: "86%", bottom: "40%", animationDuration: "29s" }} />

      <span className="floatingIcon icon-cap top" style={{ left: "12%", bottom: "78%", animationDuration: "32s" }} />
      <span className="floatingIcon icon-clock top" style={{ left: "36%", bottom: "82%", animationDuration: "34s" }} />
      <span className="floatingIcon icon-book top" style={{ left: "62%", bottom: "80%", animationDuration: "36s" }} />
      <span className="floatingIcon icon-pencil top" style={{ left: "86%", bottom: "84%", animationDuration: "38s" }} />

      <div className="mainHeader">
        <h1>Online Examination Platform</h1>
        <p>Secure student access to exams & dashboard</p>
      </div>

      <div className="authCard">
        <div className="authBody">
          <h2 className="sectionTitle">Login</h2>

          {/* Role selector (NO CSS changes, inline styles only) */}
          <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
            <button
              type="button"
              style={roleBtnStyle(role === "admin")}
              onClick={() => setRole("admin")}
            >
              Admin
            </button>

            <button
              type="button"
              style={roleBtnStyle(role === "teacher")}
              onClick={() => setRole("teacher")}
            >
              Teacher
            </button>

            <button
              type="button"
              style={roleBtnStyle(role === "student")}
              onClick={() => setRole("student")}
            >
              Student
            </button>
          </div>

          <form onSubmit={onSubmit}>
            <div className="formGroup">
              <label className="formLabel" htmlFor="email">Email</label>
              <input
                className="formInput"
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={onChange}
                placeholder="Enter email"
                autoComplete="off"
              />
            </div>

            <div className="formGroup">
              <label className="formLabel" htmlFor="password">Password</label>
              <input
                className="formInput"
                id="password"
                name="password"
                type="password"
                value={form.password}
                onChange={onChange}
                placeholder="Enter password"
                autoComplete="off"
              />
            </div>

            <button className="primaryBtn" type="submit">
              Login as {role.charAt(0).toUpperCase() + role.slice(1)}
            </button>
          </form>

          <p className="bottomText">
            New user? <Link className="bottomLink" to="/register">Register</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
