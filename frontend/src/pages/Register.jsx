import React, { useState } from "react";
import API from "../services/api";
import { useNavigate, Link } from "react-router-dom";
import "./Register.css";

// where your login page is (change if needed)
const LOGIN_PATH = "/";

function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const isSuccess = message === "Registration Successful!";

  const handleRegister = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      setMessage("Passwords do not match!");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      await API.post("/auth/register", {
        name,
        email,
        password,
      });

      setMessage("Registration Successful!");

      setTimeout(() => {
        navigate("/");
      }, 1500);
    } catch (error) {
      setMessage(error.response?.data?.message || "Registration Failed");
      setLoading(false);
    }
  };

  return (
    <div className="reg-page">
      <div className="reg-glow reg-glow-1"></div>
      <div className="reg-glow reg-glow-2"></div>

      <div className="reg-card">
        <Link to="/" className="reg-logo">
          TRAKER <span>CRM</span>
        </Link>

        <div className="reg-head">
          <h1>Register</h1>
          <p>Fill in your details to get started.</p>
        </div>

        {message && (
          <div
            className={`reg-alert ${isSuccess ? "success" : "error"}`}
            role="alert"
          >
            {message}
          </div>
        )}

        <form onSubmit={handleRegister} className="reg-form">
          <div className="reg-field">
            <label htmlFor="reg-name">Name</label>
            <input
              id="reg-name"
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              required
            />
          </div>

          <div className="reg-field">
            <label htmlFor="reg-email">Email</label>
            <input
              id="reg-email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="reg-field">
            <label htmlFor="reg-password">Password</label>
            <div className="reg-pass">
              <input
                id="reg-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                required
              />
              <button
                type="button"
                className="reg-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <div className="reg-field">
            <label htmlFor="reg-confirm">Confirm Password</label>
            <input
              id="reg-confirm"
              type={showPassword ? "text" : "password"}
              placeholder="Confirm your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              className={
                confirmPassword && confirmPassword !== password ? "invalid" : ""
              }
              required
            />
            {confirmPassword && confirmPassword !== password && (
              <span className="reg-hint">Passwords do not match</span>
            )}
          </div>

          <button type="submit" className="reg-btn" disabled={loading}>
            {loading ? "Please wait..." : "Register"}
          </button>
        </form>

        <p className="reg-login">
          Already have an account? <Link to={LOGIN_PATH}>Login</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;