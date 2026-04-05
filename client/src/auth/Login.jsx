import React, { useState } from "react";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { loginUser, setAuth, getDashboardPathByRole } from "./auth";
import "./auth.css";

const Login = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const onChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();

    const email = form.email.trim();
    const password = form.password;

    if (!email || !password) {
      toast.error("Please enter email and password", { position: "top-right" });
      return;
    }

    try {
      // IMPORTANT: do NOT send role to backend for login
      const res = await loginUser({ email, password });

      const token = res?.data?.token;
      const user = res?.data?.user;

      // Prevent undefined token/user → avoids your crash
      if (!token || !user) {
        toast.error("Login failed: token/user missing from response", { position: "top-right" });
        return;
      }

      // Save token + user safely
      setAuth(token, user);

      // Role from DB determines which dashboard to navigate to
      const realRole = user?.role;

      toast.success(res?.data?.message || "Login successful", { position: "top-right" });

      // Redirect based on DB role
      navigate(getDashboardPathByRole(realRole));
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || "Login failed";
      toast.error(msg, { position: "top-right" });
    }
  };

  return (
    <div className="authPage">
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

          <form onSubmit={onSubmit}>
            <div className="formGroup">
              <label className="formLabel" htmlFor="email">
                Email
              </label>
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
              <label className="formLabel" htmlFor="password">
                Password
              </label>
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
              Login
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
