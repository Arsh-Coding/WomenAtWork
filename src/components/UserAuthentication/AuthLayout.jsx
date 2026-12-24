import React from "react";
import { Check } from "lucide-react";
import "./auth.css";

// Shared two-panel layout for the login, sign-up and password pages:
// brand panel with the illustration on the left, the form card on the right.
const AuthLayout = ({ eyebrow, title, points = [], wide = false, children }) => (
  <div className="auth-page">
    <div className={`auth-shell${wide ? " auth-shell--wide" : ""}`}>
      <aside className="auth-visual">
        {eyebrow && <p className="auth-eyebrow">{eyebrow}</p>}
        {title && <p className="auth-visual-title">{title}</p>}
        {points.length > 0 && (
          <ul className="auth-points">
            {points.map((point) => (
              <li key={point}>
                <Check size={16} strokeWidth={2.5} aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
        )}
        <img className="auth-illustration" src="/loginimage.png" alt="" />
      </aside>
      <section className="auth-panel">{children}</section>
    </div>
  </div>
);

export default AuthLayout;
