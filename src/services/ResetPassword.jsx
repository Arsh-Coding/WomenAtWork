import React, { useState, useRef } from "react";
import { Link, useParams } from "react-router-dom";
import { Toast } from "primereact/toast";
import { httpPost } from "./api"; // adjust this if needed
import { URLS } from "./urls";
import AuthLayout from "../components/UserAuthentication/AuthLayout";
import PasswordInput from "../components/UserAuthentication/PasswordInput";

const ResetPassword = () => {
  const { token } = useParams();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const toastRef = useRef(null);

  const handleReset = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toastRef.current.show({
        severity: "warn",
        summary: "Password Mismatch",
        detail: "New Password and Confirm Password must match.",
        life: 3000,
      });
      return;
    }
    setLoading(true);

    try {
      const response = await httpPost(URLS.resetPassword(token), {
        newPassword,
      });

      setDone(true);
      toastRef.current.show({
        severity: "success",
        summary: "Success",
        detail: response.message || "Password reset successfully",
        life: 3000,
      });
    } catch (err) {
      toastRef.current.show({
        severity: "error",
        summary: "Error",
        detail: err.response?.data?.message || "Reset failed",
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
      <Toast ref={toastRef} />
      <div className="auth-head">
        <h1>Reset Your Password</h1>
        <p>Please enter your new password below</p>
      </div>

      {done ? (
        <>
          <p className="auth-notice" role="status">
            Password reset successfully. You can now log in with your new
            password.
          </p>
          <Link to="/login" className="auth-submit">
            Login
          </Link>
        </>
      ) : (
        <form onSubmit={handleReset} className="auth-form">
          <div className="auth-field">
            <label htmlFor="rp-new">New password</label>
            <PasswordInput
              id="rp-new"
              autoComplete="new-password"
              placeholder="Enter new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </div>
          <div className="auth-field">
            <label htmlFor="rp-confirm">Confirm new password</label>
            <PasswordInput
              id="rp-confirm"
              autoComplete="new-password"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="auth-submit" disabled={loading}>
            {loading ? "Resetting..." : "Reset Password"}
          </button>
        </form>
      )}

      {!done && (
        <p className="auth-switch">
          <Link to="/login" className="auth-link">
            Back to Login
          </Link>
        </p>
      )}
    </AuthLayout>
  );
};

export default ResetPassword;
