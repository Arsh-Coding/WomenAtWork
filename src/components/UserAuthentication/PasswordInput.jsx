import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

// Password field with a show / hide toggle. Other props go to the <input>.
const PasswordInput = ({ id, ...inputProps }) => {
  const [visible, setVisible] = useState(false);

  return (
    <div className="auth-password">
      <input id={id} {...inputProps} type={visible ? "text" : "password"} />
      <button
        type="button"
        className="auth-password-toggle"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Hide password" : "Show password"}
        aria-controls={id}
        aria-pressed={visible}
      >
        {visible ? (
          <EyeOff size={18} aria-hidden="true" />
        ) : (
          <Eye size={18} aria-hidden="true" />
        )}
      </button>
    </div>
  );
};

export default PasswordInput;
