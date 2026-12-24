import React, { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { resetPassword } from "../../../services/api"; // adjust the path if needed
import { Toast } from "primereact/toast";
import AuthLayout from "../AuthLayout";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const toast = useRef(null);
  const [loading, setLoading] = useState(false);
  // the address the last reset link was sent to, shown under the form
  const [sentTo, setSentTo] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await resetPassword(email);
      setSentTo(email);
      toast.current.show({
        severity: "success",
        summary: "Success",
        detail: "Password reset email sent. Check your inbox!",
        life: 3000,
      });
    } catch (error) {
      toast.current.show({
        severity: "error",
        summary: "Error",
        detail: error.response?.data?.message || "Something went wrong",
        life: 3000,
      });
    } finally {
      setLoading(false);
    }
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
        <h1>Forgot Password</h1>
        <p>Enter your registered email to receive a reset link</p>
      </div>

      <form onSubmit={handleSubmit} className="auth-form">
        <div className="auth-field">
          <label htmlFor="fp-email">E-mail address</label>
          <input
            id="fp-email"
            type="email"
            autoComplete="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        {sentTo && (
          <p className="auth-notice" role="status">
            Password reset email sent to <strong>{sentTo}</strong>. Check your
            inbox!
          </p>
        )}

        <button type="submit" className="auth-submit" disabled={loading}>
          {loading ? "Sending..." : "Send Reset Link"}
        </button>
      </form>

      <p className="auth-switch">
        <Link to="/login" className="auth-link">
          Back to Login
        </Link>
      </p>
    </AuthLayout>
  );
};

export default ForgotPassword;
