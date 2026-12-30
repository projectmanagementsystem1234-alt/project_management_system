import React, { useState } from "react";
import Field from "../components/Field.jsx";
import PasswordInput from "../components/PasswordInput.jsx";
import logo from "../assets/manageflow-logo.png";

const profile = JSON.parse(
  localStorage.getItem("manageflow.employee.profile") || "null",
);

export default function LoginPage({ message = "" }) {
  const [notice, setNotice] = useState(
    message ||
      (new URLSearchParams(window.location.search).has("registered")
        ? "Registration details saved in this browser. Sign in to continue."
        : ""),
  );

  function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;

    const email = form.elements.email.value.trim();
    localStorage.setItem(
      "manageflow.employee.session",
      JSON.stringify({
        email,
        name:
          profile?.email?.toLowerCase() === email.toLowerCase()
            ? profile.name
            : email.split("@")[0],
        employeeId:
          profile?.email?.toLowerCase() === email.toLowerCase()
            ? profile.employeeId
            : "EMP-DEMO",
      }),
    );
    if (form.elements.rememberMe.checked) {
      localStorage.setItem("manageflow.employee.rememberedEmail", email);
    } else {
      localStorage.removeItem("manageflow.employee.rememberedEmail");
    }
    window.location.assign("/dashboard");
  }

  function explainPasswordReset() {
    setNotice(
      "Password reset is not connected yet. Connect an authentication service to reset employee passwords.",
    );
  }

  return (
    <main className="employee-login-page">
      <section aria-labelledby="login-title" className="employee-login-card">
        <div className="employee-login-brand">
          <img src={logo} alt="ManageFlow" />
        </div>
        <div className="employee-login-content">
          <header className="employee-login-header">
            <h1 id="login-title">Welcome Back!</h1>
            <p>Sign in to your Employee workspace</p>
          </header>

          <form className="registration-form employee-login-form" onSubmit={handleSubmit}>
            <Field label="Email" htmlFor="loginEmail">
              <input
                autoComplete="email"
                defaultValue={
                  localStorage.getItem("manageflow.employee.rememberedEmail") ||
                  profile?.email ||
                  ""
                }
                id="loginEmail"
                name="email"
                placeholder="Enter your email"
                required
                type="email"
              />
            </Field>
            <Field label="Password" htmlFor="loginPassword">
              <PasswordInput
                autoComplete="current-password"
                id="loginPassword"
                minLength={undefined}
                name="password"
                placeholder="Enter your password"
              />
              <div className="login-options">
                <label className="remember-me">
                  <input name="rememberMe" type="checkbox" />
                  Remember me
                </label>
                <button
                  className="forgot-password-link"
                  onClick={explainPasswordReset}
                  type="button"
                >
                  Forgot password?
                </button>
              </div>
            </Field>

            {notice && (
              <p className="notice" role="status">
                {notice}
              </p>
            )}

            <button className="submit-button" type="submit">
              Login
            </button>
          </form>

          <div aria-hidden="true" className="login-divider">
            <span />
            <span>OR</span>
            <span />
          </div>

          <p className="login-prompt">
            Don&apos;t have an account?{" "}
            <a className="login-link" href="/register">
              Register Now
            </a>
          </p>
        </div>
      </section>
    </main>
  );
}
