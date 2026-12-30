
import { useState } from "react";
import { Link } from "react-router-dom";

import {
  User,
  Contact,
  Mail,
  Phone,
  Briefcase,
  Lock,
  Eye,
  EyeOff,
  ArrowRight
} from "lucide-react";

import PhoneInput, {
  isValidPhoneNumber
} from "react-phone-number-input";

import "react-phone-number-input/style.css";
import logo from "../../assets/logo.webp";
import "./Register.css";

function Register() {

  const [formData, setFormData] = useState({
    fullName: "",
    employeeId: "",
    email: "",
    phone: "",
    jobTitle: "",
    password: "",
    confirmPassword: ""
  });

  const [showPassword, setShowPassword] = useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [terms, setTerms] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [emailMessage, setEmailMessage] = useState("");

  // Handle Input Changes

  const handleChange = (e) => {

    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));

    setError("");
    setMessage("");

    if (name === "email") {
      setEmailMessage("");
    }
  };

  // Handle Phone Number

  const handlePhoneChange = (value) => {

    setFormData((previous) => ({
      ...previous,
      phone: value || ""
    }));

    setError("");
    setMessage("");
  };

  // Email OTP Verification

  const handleEmailOTP = () => {

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(formData.email.trim())) {

      setEmailMessage("Please enter a valid email address.");
      return;

    }

    setEmailMessage(
      "Email OTP verification requires backend integration."
    );
  };

  // Registration Validation

  const handleRegister = (e) => {

    e.preventDefault();

    setError("");
    setMessage("");

    if (
      !formData.fullName.trim() ||
      !formData.employeeId.trim() ||
      !formData.email.trim() ||
      !formData.phone ||
      !formData.jobTitle.trim() ||
      !formData.password ||
      !formData.confirmPassword
    ) {

      setError("Please fill in all required fields.");
      return;

    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(formData.email.trim())) {

      setError("Please enter a valid email address.");
      return;

    }

    if (!isValidPhoneNumber(formData.phone)) {

      setError("Please enter a valid phone number.");
      return;

    }

    if (formData.password.length < 8) {

      setError("Password must contain at least 8 characters.");
      return;

    }

    if (formData.password !== formData.confirmPassword) {

      setError("Passwords do not match.");
      return;

    }

    if (!terms) {

      setError("Please accept the Terms and Conditions.");
      return;

    }

    setMessage(
      "Form validation successful. Account creation and email verification require backend integration."
    );
  };

  return (

    <div className="register-page">

      <div className="register-container">

        {/* Left Logo Section */}

        <div className="register-brand">

          <div className="register-decoration top-circle"></div>

          <div className="register-decoration bottom-circle"></div>

          <div className="register-brand-content">

            <img
              src={logo}
              alt="ManageFlow Logo"
            />

          </div>

        </div>

        {/* Right Registration Section */}

        <div className="register-form">

          {/* Heading */}

          <div className="register-heading">

            <h1>Create your account</h1>

            <p className="register-subtitle">
              Join your organization's workspace
            </p>

          </div>

          <form
            onSubmit={handleRegister}
            autoComplete="off"
          >

            {/* Full Name and Employee ID */}

            <div className="register-row">

              <div>

                <label htmlFor="fullName">
                  Full Name
                </label>

                <div className="register-input">

                  <User size={17} />

                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    placeholder="Enter full name"
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                  />

                </div>

              </div>

              <div>

                <label htmlFor="employeeId">
                  Employee ID
                </label>

                <div className="register-input">

                  <Contact size={17} />

                  <input
                    id="employeeId"
                    name="employeeId"
                    type="text"
                    placeholder="EMP001"
                    value={formData.employeeId}
                    onChange={handleChange}
                    required
                  />

                </div>

              </div>

            </div>

            {/* Email Address */}

            <label htmlFor="registerEmail">
              Email Address
            </label>

            <div className="register-input">

              <Mail size={17} />

              <input
                id="registerEmail"
                name="email"
                type="email"
                placeholder="example@company.com"
                value={formData.email}
                onChange={handleChange}
                required
              />

            </div>

            {/* Email OTP */}

            <div className="otp-row">

              <span>
                Email OTP verification required
              </span>

              <button
                type="button"
                className="otp-btn"
                onClick={handleEmailOTP}
              >
                Verify OTP
              </button>

            </div>

            {emailMessage && (

              <p className="otp-message" role="status">
                {emailMessage}
              </p>

            )}

            {/* Phone Number */}

            <label htmlFor="phone">
              Phone Number
            </label>

            <div className="register-input international-phone">

              <Phone size={17} />

              <PhoneInput
                id="phone"
                name="phone"
                defaultCountry="IN"
                international
                countryCallingCodeEditable={false}
                placeholder="Enter phone number"
                value={formData.phone || undefined}
                onChange={handlePhoneChange}
                required
              />

            </div>

            {/* Job Title */}

            <label htmlFor="jobTitle">
              Job Title
            </label>

            <div className="register-input">

              <Briefcase size={17} />

              <input
                id="jobTitle"
                name="jobTitle"
                type="text"
                placeholder="e.g. Software Team Lead"
                value={formData.jobTitle}
                onChange={handleChange}
                required
              />

            </div>

            {/* Password */}

            <label htmlFor="registerPassword">
              Password
            </label>

            <div className="register-input">

              <Lock size={17} />

              <input
                id="registerPassword"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Create a strong password"
                autoComplete="new-password"
                value={formData.password}
                onChange={handleChange}
                required
              />

              <button
                type="button"
                className="register-eye"
                aria-label={
                  showPassword
                    ? "Hide password"
                    : "Show password"
                }
                onClick={() =>
                  setShowPassword(!showPassword)
                }
              >

                {showPassword ? (
                  <EyeOff size={17} />
                ) : (
                  <Eye size={17} />
                )}

              </button>

            </div>

            <p className="password-hint">
              Use at least 8 characters.
            </p>

            {/* Confirm Password */}

            <label htmlFor="confirmPassword">
              Confirm Password
            </label>

            <div className="register-input">

              <Lock size={17} />

              <input
                id="confirmPassword"
                name="confirmPassword"
                type={
                  showConfirmPassword
                    ? "text"
                    : "password"
                }
                placeholder="Re-enter password"
                autoComplete="new-password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />

              <button
                type="button"
                className="register-eye"
                aria-label={
                  showConfirmPassword
                    ? "Hide confirm password"
                    : "Show confirm password"
                }
                onClick={() =>
                  setShowConfirmPassword(
                    !showConfirmPassword
                  )
                }
              >

                {showConfirmPassword ? (
                  <EyeOff size={17} />
                ) : (
                  <Eye size={17} />
                )}

              </button>

            </div>

            {/* Terms and Conditions */}

            <label className="register-terms">

              <input
                type="checkbox"
                checked={terms}
                onChange={(e) => {

                  setTerms(e.target.checked);
                  setError("");
                  setMessage("");

                }}
              />

              <span>
                I agree to the{" "}
                <strong>Terms and Conditions</strong>
                {" "}and{" "}
                <strong>Privacy Policy.</strong>
              </span>

            </label>

            {/* Error Message */}

            {error && (

              <p className="register-error" role="alert">
                {error}
              </p>

            )}

            {/* Validation Success Message */}

            {message && (

              <p className="register-success" role="status">
                {message}
              </p>

            )}

            {/* Create Account Button */}

            <button
              type="submit"
              className="register-btn"
              disabled={!terms}
            >

              Create Account

              <ArrowRight size={17} />

            </button>

          </form>

          {/* Login Link */}

          <p className="register-login-text">

            Already have an account?

            <Link to="/">Login</Link>

          </p>

          {/* Form Footer */}

          <p className="register-footer">

            By continuing, you're setting up your
            ManageFlow workspace profile.

          </p>

        </div>

      </div>

    </div>

  );
}

export default Register;

