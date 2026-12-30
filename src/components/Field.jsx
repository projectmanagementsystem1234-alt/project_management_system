import React from "react";

export default function Field({ label, htmlFor, children, className = "" }) {
  return (
    <div className={`field ${className}`}>
      <label htmlFor={htmlFor}>{label}</label>
      {children}
    </div>
  );
}
