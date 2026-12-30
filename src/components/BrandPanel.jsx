import React from "react";
import logo from "../assets/manageflow-logo.png";

export default function BrandPanel({ className = "" }) {
  return (
    <aside
      className={`brand-panel ${className}`.trim()}
      aria-label="ManageFlow project management"
    >
      <div className="brand-orb brand-orb-one" />
      <div className="brand-orb brand-orb-two" />
      <div className="brand-content">
        <img
          className="brand-logo"
          src={logo}
          alt="ManageFlow — Project Management System"
        />
      </div>
    </aside>
  );
}
