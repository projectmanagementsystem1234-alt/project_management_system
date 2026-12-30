import React, { useState } from "react";

function EyeIcon({ visible }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {visible ? (
        <>
          <path d="M3 3l18 18" />
          <path d="M10.6 10.6a2 2 0 002.8 2.8" />
          <path d="M9.9 5.2A10.7 10.7 0 0112 5c5.5 0 9 7 9 7a15.7 15.7 0 01-3.1 3.8" />
          <path d="M6.2 6.2C4.1 7.6 3 12 3 12s3.5 7 9 7a10 10 0 004.1-.9" />
        </>
      ) : (
        <>
          <path d="M2.8 12s3.3-7 9.2-7 9.2 7 9.2 7-3.3 7-9.2 7-9.2-7-9.2-7z" />
          <circle cx="12" cy="12" r="3" />
        </>
      )}
    </svg>
  );
}

export default function PasswordInput({
  id,
  name,
  placeholder,
  onChange,
  autoComplete = "new-password",
  minLength = 8,
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="password-input">
      <input
        autoComplete={autoComplete}
        id={id}
        minLength={minLength}
        name={name}
        onChange={onChange}
        placeholder={placeholder}
        required
        type={visible ? "text" : "password"}
      />
      <button
        aria-label={visible ? "Hide password" : "Show password"}
        className="visibility-button"
        onClick={() => setVisible((current) => !current)}
        type="button"
      >
        <EyeIcon visible={visible} />
      </button>
    </div>
  );
}
