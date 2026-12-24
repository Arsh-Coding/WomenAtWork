import React, { useState, useRef } from "react";
import { useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import { loginUser } from "../../../services/slices/authSlice";
import { Toast } from "primereact/toast";
import AuthLayout from "../AuthLayout";
import PasswordInput from "../PasswordInput";

const LoginPage = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const toast = useRef(null);
  const dispatch = useDispatch();

  // Handle input changes
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Validate form fields
  const validateForm = () => {
    if (!formData.email) {
      toast.current.show({
        severity: "error",
        summary: "Error",
        detail: "Email Address is required",
        life: 3000,
      });
      return false;
    }
    if (!formData.password) {
      toast.current.show({
        severity: "error",
        summary: "Error",
        detail: "Password is required",
        life: 3000,
      });
      return false;
    }
    return true;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || !validateForm()) return;
    setSubmitting(true);

    dispatch(loginUser(formData))
      .unwrap()
      .then(() => {
        toast.current.show({
          severity: "success",
          summary: "Success",
          detail: "Login Successful!",
          life: 3000,
        });
        // stays "submitting" until the redirect so it can't be sent twice
        setTimeout(() => (window.location.href = "/"), 2000);
      })
      .catch((err) => {
        setSubmitting(false);
        toast.current.show({
          severity: "error",
          summary: "Error",
          // loginUser rejects with the server's message as a string
          detail:
            (typeof err === "string" ? err : err?.message) ||
            "An error occurred",
          life: 3000,
        });
      });
  };

  return (
    <AuthLayout
      eyebrow="Find Best Jobs at any location"
      title={
        <>
          Discover <span>Best Jobs For</span> Career Growth
        </>
      }
    >
      <Toast ref={toast} />
      <div className="auth-head">
        <h1>Login</h1>
        <p>Please login to your account</p>
      </div>

      <form onSubmit={handleSubmit} className="auth-form">
        <div className="auth-field">
          <label htmlFor="login-email">E-mail address</label>
          <input
            id="login-email"
            type="email"
            name="email"
            autoComplete="email"
            placeholder="Enter your Email here"
            value={formData.email}
            onChange={handleChange}
          />
        </div>

        <div className="auth-field">
          <div className="auth-label-row">
            <label htmlFor="login-password">Password</label>
            <Link to="/forgot-password" className="auth-link auth-link--small">
              Forgot password?
            </Link>
          </div>
          <PasswordInput
            id="login-password"
            name="password"
            autoComplete="current-password"
            placeholder="Enter your password here"
            value={formData.password}
            onChange={handleChange}
          />
        </div>

        <button className="auth-submit" type="submit" disabled={submitting}>
          {submitting ? "Logging in..." : "Login"}
        </button>
        {/* Social login disabled until Google/LinkedIn auth is implemented */}
      </form>

      <p className="auth-switch">
        Not a Member?{" "}
        <Link to="/signup" className="auth-link">
          Sign Up
        </Link>
      </p>
      <p className="auth-switch">
        Hiring?{" "}
        <Link to="/EmployerRegister" className="auth-link">
          Register as Employer
        </Link>
      </p>
    </AuthLayout>
  );
};

export default LoginPage;
