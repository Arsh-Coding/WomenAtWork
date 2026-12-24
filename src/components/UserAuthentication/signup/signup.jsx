import React, { useState, useRef } from "react";
import { useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import { Toast } from "primereact/toast";
import { signupUser } from "../../../services/slices/authSlice";
import AuthLayout from "../AuthLayout";
import PasswordInput from "../PasswordInput";

// Also holds the app-wide PrimeReact toast overrides
import "./SignupPage.css";

const SignupPage = () => {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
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
    const { username, email, password, confirmPassword } = formData;

    if (!username) return showToast("error", "Error", "Full Name is required");
    if (!email) return showToast("error", "Error", "Email Address is required");
    if (!password) return showToast("error", "Error", "Password is required");
    if (!confirmPassword)
      return showToast("error", "Error", "Confirm Password is required");
    if (password !== confirmPassword)
      return showToast("error", "Error", "Passwords do not match");
    return true;
  };

  const showToast = (severity, summary, detail) => {
    toast.current.show({ severity, summary, detail, life: 3000 });
    return false;
  };

  const passwordsMismatch =
    formData.confirmPassword !== "" &&
    formData.password !== formData.confirmPassword;

  // Handle form submission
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
          detail: "Sign Up Successful!",
          life: 3000,
        });
        setFormData({
          username: "",
          email: "",
          password: "",
          confirmPassword: "",
        });
        setTimeout(() => (window.location.href = "/"), 2000);
      })
      .catch((error) => {
        setSubmitting(false);
        toast.current.show({
          severity: "error",
          summary: "Error",
          detail: error || "signup failed",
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
        <h1>Sign Up</h1>
        <p>Enter your details below</p>
      </div>

      <form onSubmit={handleSubmit} className="auth-form">
        <div className="auth-field">
          <label htmlFor="signup-name">Full Name</label>
          <input
            id="signup-name"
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
          <label htmlFor="signup-email">E-mail address</label>
          <input
            id="signup-email"
            type="email"
            name="email"
            autoComplete="email"
            placeholder="Enter your Email Address"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>

        <div className="auth-field">
          <label htmlFor="signup-password">Password</label>
          <PasswordInput
            id="signup-password"
            name="password"
            autoComplete="new-password"
            placeholder="Enter your Password"
            value={formData.password}
            onChange={handleChange}
            required
          />
        </div>

        <div className="auth-field">
          <label htmlFor="signup-confirm">Confirm Password</label>
          <PasswordInput
            id="signup-confirm"
            name="confirmPassword"
            autoComplete="new-password"
            placeholder="Re-Enter your Password"
            value={formData.confirmPassword}
            onChange={handleChange}
            aria-invalid={passwordsMismatch}
            aria-describedby={
              passwordsMismatch ? "signup-confirm-error" : undefined
            }
            required
          />
        </div>
        {passwordsMismatch && (
          <p
            id="signup-confirm-error"
            className="auth-hint auth-hint--error"
            role="alert"
          >
            Passwords do not match
          </p>
        )}

        <button className="auth-submit" type="submit" disabled={submitting}>
          {submitting ? "Signing up..." : "Sign Up"}
        </button>
        {/* Social login disabled until Google/LinkedIn auth is implemented */}
      </form>

      <p className="auth-switch">
        Already have an account?{" "}
        <Link to="/login" className="auth-link">
          Login
        </Link>
      </p>

      <div className="auth-divider">or</div>
      <Link to="/EmployerRegister" className="auth-secondary">
        Register as Employer
      </Link>
    </AuthLayout>
  );
};

export default SignupPage;
