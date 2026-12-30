import React, { useState } from "react";
import BrandPanel from "../components/BrandPanel.jsx";
import Field from "../components/Field.jsx";
import PasswordInput from "../components/PasswordInput.jsx";
import logo from "../assets/manageflow-logo.png";
import { getCountries, getCountryCallingCode } from "libphonenumber-js";

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });

function countryFlag(countryCode) {
  if (!/^[A-Z]{2}$/.test(countryCode)) return "";
  return String.fromCodePoint(
    ...Array.from(countryCode, (letter) => letter.charCodeAt(0) + 127397),
  );
}

const countries = getCountries()
  .map((countryCode) => ({
    countryCode,
    flag: countryFlag(countryCode),
    name: regionNames.of(countryCode) || countryCode,
    dialCode: `+${getCountryCallingCode(countryCode)}`,
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

export default function RegisterPage() {
  const [notice, setNotice] = useState("");
  const [countryCode, setCountryCode] = useState("IN");

  function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const password = form.elements.password;
    const confirmPassword = form.elements.confirmPassword;

    confirmPassword.setCustomValidity(
      password.value === confirmPassword.value ? "" : "Passwords do not match.",
    );

    if (!form.reportValidity()) return;

    const country = countries.find(
      (item) => item.countryCode === form.elements.countryCode.value,
    );
    localStorage.setItem(
      "manageflow.employee.profile",
      JSON.stringify({
        name: form.elements.fullName.value.trim(),
        employeeId: form.elements.employeeId.value.trim(),
        email: form.elements.email.value.trim(),
        phone: `${country?.dialCode ?? ""} ${form.elements.phone.value.trim()}`,
        jobTitle: form.elements.jobTitle.value.trim(),
      }),
    );
    window.location.assign("/login?registered=1");
  }

  function handlePasswordChange(event) {
    const confirmPassword = event.currentTarget.form.elements.confirmPassword;
    if (confirmPassword.value) {
      confirmPassword.setCustomValidity(
        event.currentTarget.value === confirmPassword.value
          ? ""
          : "Passwords do not match.",
      );
    }
  }

  function handleConfirmChange(event) {
    const password = event.currentTarget.form.elements.password;
    event.currentTarget.setCustomValidity(
      event.currentTarget.value === password.value
        ? ""
        : "Passwords do not match.",
    );
  }

  function explainOtp(channel) {
    setNotice(
      `${channel} OTP verification needs an email/SMS service and backend endpoint. It is not enabled in this frontend-only form yet.`,
    );
  }

  return (
    <main className="page-shell employee-register-page">
      <BrandPanel className="employee-brand-panel" />

      <section className="form-panel employee-register-panel">
        <div className="form-wrap">
          <header className="form-header">
            <div className="mobile-brand employee-mobile-brand">
              <img src={logo} alt="ManageFlow" />
              <span>ManageFlow</span>
            </div>
            <h1>Create your account</h1>
            <p>Join your organization&apos;s workspace</p>
          </header>

          <form className="registration-form" onSubmit={handleSubmit}>
            <div className="field-grid">
              <Field label="Full Name" htmlFor="fullName">
                <input
                  autoComplete="name"
                  id="fullName"
                  name="fullName"
                  placeholder="Enter full name"
                  required
                />
              </Field>
              <Field label="Employee ID" htmlFor="employeeId">
                <input
                  autoComplete="off"
                  id="employeeId"
                  name="employeeId"
                  placeholder="EMP001"
                  required
                />
              </Field>
            </div>

            <Field label="Email Address" htmlFor="email">
              <input
                autoComplete="email"
                id="email"
                name="email"
                placeholder="example@company.com"
                required
                type="email"
              />
              <div className="verification-row">
                <span>Email OTP verification required</span>
                <button
                  className="verify-button"
                  onClick={() => explainOtp("Email")}
                  type="button"
                >
                  Verify OTP
                </button>
              </div>
            </Field>

            <Field label="Phone Number" htmlFor="phone">
              <div className="phone-input-row">
                <select
                  aria-label="Country code"
                  name="countryCode"
                  onChange={(event) => setCountryCode(event.target.value)}
                  value={countryCode}
                >
                  {countries.map((country) => (
                    <option key={country.countryCode} value={country.countryCode}>
                      {country.flag} {country.name} ({country.dialCode})
                    </option>
                  ))}
                </select>
                <input
                  autoComplete="tel-national"
                  id="phone"
                  name="phone"
                  placeholder="Phone number"
                  required
                  type="tel"
                />
              </div>
            </Field>

            <Field label="Job Title" htmlFor="jobTitle">
              <input
                autoComplete="organization-title"
                id="jobTitle"
                name="jobTitle"
                placeholder="e.g. Software Developer"
                required
              />
            </Field>

            <Field label="Password" htmlFor="password">
              <PasswordInput
                id="password"
                name="password"
                onChange={handlePasswordChange}
                placeholder="Create a strong password"
              />
              <p className="field-hint">Use at least 8 characters.</p>
            </Field>

            <Field label="Confirm Password" htmlFor="confirmPassword">
              <PasswordInput
                id="confirmPassword"
                name="confirmPassword"
                onChange={handleConfirmChange}
                placeholder="Re-enter password"
              />
            </Field>

            <label className="terms-row">
              <input name="terms" required type="checkbox" />
              <span>
                I agree to the <strong>Terms and Conditions</strong> and{" "}
                <strong>Privacy Policy</strong>.
              </span>
            </label>

            {notice && (
              <p className="notice" role="status">
                {notice}
              </p>
            )}

            <button className="submit-button" type="submit">
              Create Account
              <span aria-hidden="true">→</span>
            </button>
          </form>

          <p className="login-prompt">
            Already have an account?{" "}
            <a className="login-link" href="/login">
              Login
            </a>
          </p>
        </div>
      </section>
    </main>
  );
}
