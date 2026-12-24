import React, { useState, useRef } from "react";
import { useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import { Toast } from "primereact/toast";
import { signupUser } from "../../services/slices/authSlice";
import AuthLayout from "../UserAuthentication/AuthLayout";
import PasswordInput from "../UserAuthentication/PasswordInput";

// Also holds the app-wide PrimeReact toast overrides
import "./EmployerRegister.css";

// Same benefits as the Pricing page
const EMPLOYER_POINTS = [
  "Simple Registration",
  "Easy-To-Use Interfaces And Application Tracking System",
  "Multiple Membership Plans To Fit Your Need",
];

const EmployerRegister = () => {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    companyName: "",
    companyId: "",
    phone: "",
    role: "employer",
    jobDescription: "employer",
  });
  const [submitting, setSubmitting] = useState(false);

  const toast = useRef(null);
  const dispatch = useDispatch();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const validateForm = () => {
    const { username, email, password, confirmPassword, companyId, phone } =
      formData;

    if (!username) return showToast("error", "Error", "Full Name is required");
    if (!email) return showToast("error", "Error", "Email Address is required");
    if (!password) return showToast("error", "Error", "Password is required");
    if (!companyId)
      return showToast("error", "Error", "Company ID is required");
    if (!confirmPassword)
      return showToast("error", "Error", "Confirm Password is required");
    if (password !== confirmPassword)
      return showToast("error", "Error", "Passwords do not match");
    if (!phone)
      return showToast("error", "Error", "Contact Number is required");
    return true;
  };

  const showToast = (severity, summary, detail) => {
    toast.current.show({ severity, summary, detail, life: 3000 });
    return false;
  };

  const passwordsMismatch =
    formData.confirmPassword !== "" &&
    formData.password !== formData.confirmPassword;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || !validateForm()) return;
    setSubmitting(true);
    dispatch(signupUser(formData))
      .unwrap()
      .then(() => {
        toast.current.show({
          severity: "success",
          summary: "Success",
          detail: "Signup Successful!",
          life: 3000,
        });
        setFormData({
          username: "",
          email: "",
          password: "",
          confirmPassword: "",
          companyName: "",
          companyId: "",
          phone: "",
        });
        setTimeout(() => (window.location.href = "/company-details"), 2000);
      })
      .catch((error) => {
        setSubmitting(false);
        toast.current.show({
          severity: "error",
          summary: "Error",
          detail: error || "Signup failed",
          life: 3000,
        });
      });
  };

  return (
    <AuthLayout
      wide
      eyebrow="For employers"
      title="Post Jobs In Just A Few Clicks"
      points={EMPLOYER_POINTS}
    >
      <Toast ref={toast} />
      <div className="auth-head">
        <h1>Employers Sign Up</h1>
        <p>Enter your details below</p>
      </div>

      <form onSubmit={handleSubmit} className="auth-form">
        <div className="auth-grid">
          <div className="auth-field">
            <label htmlFor="emp-name">Full Name</label>
            <input
              id="emp-name"
              type="text"
              name="username"
              autoComplete="name"
              placeholder="Enter your Full Name"
              value={formData.username}
              onChange={handleChange}
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="emp-email">Email Address</label>
            <input
              id="emp-email"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="Enter your Email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="emp-company-name">Company Name</label>
            <input
              id="emp-company-name"
              type="text"
              name="companyName"
              autoComplete="organization"
              placeholder="Enter your Company Name"
              value={formData.companyName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="emp-company-id">Company ID</label>
            <input
              id="emp-company-id"
              type="text"
              name="companyId"
              placeholder="Enter Company ID"
              value={formData.companyId}
              onChange={handleChange}
              required
            />
          </div>

          <div className="auth-field auth-field--full">
            <label htmlFor="emp-phone">Phone</label>
            <input
              id="emp-phone"
              type="tel"
              name="phone"
              autoComplete="tel"
              placeholder="Enter Phone Number"
              value={formData.phone}
              onChange={handleChange}
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="emp-password">Password</label>
            <PasswordInput
              id="emp-password"
              name="password"
              autoComplete="new-password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="emp-confirm">Confirm Password</label>
            <PasswordInput
              id="emp-confirm"
              name="confirmPassword"
              autoComplete="new-password"
              placeholder="Confirm Password"
              value={formData.confirmPassword}
              onChange={handleChange}
              aria-invalid={passwordsMismatch}
              aria-describedby={
                passwordsMismatch ? "emp-confirm-error" : undefined
              }
              required
            />
          </div>
          {passwordsMismatch && (
            <p
              id="emp-confirm-error"
              className="auth-hint auth-hint--error auth-field--full"
              role="alert"
            >
              Passwords do not match
            </p>
          )}
        </div>

        <button type="submit" className="auth-submit" disabled={submitting}>
          {submitting ? "Signing up..." : "Sign Up"}
        </button>
        {/* Social sign-up disabled until Google/LinkedIn auth is implemented */}
      </form>

      <p className="auth-switch">
        Already have an account?{" "}
        <Link to="/login" className="auth-link">
          Login
        </Link>
      </p>
      <p className="auth-switch">
        Looking for a job?{" "}
        <Link to="/signup" className="auth-link">
          Sign up as a job seeker
        </Link>
      </p>
    </AuthLayout>
  );
};

export default EmployerRegister;
