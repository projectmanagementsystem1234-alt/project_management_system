import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, ArrowLeft, KeyRound } from "lucide-react";
import logo from "../../assets/logo.webp";
import "./ForgotPassword.css";

function ForgotPassword() {

    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");

    const handleReset = (e) => {
        e.preventDefault();

        setMessage(
            "Email validation successful. Password reset requires backend integration."
        );
    };

    return (
        <div className="forgot-page">

            <div className="forgot-container">

                {/* ManageFlow Logo */}

                <img
                    src={logo}
                    alt="ManageFlow Logo"
                    className="forgot-logo"
                />

                {/* Key Icon and Heading */}

                <div className="forgot-heading">

                    <div className="forgot-icon">
                        <KeyRound size={26} />
                    </div>

                    <h1>Forgot Password?</h1>

                </div>

                {/* Description */}

                <p className="forgot-subtitle">
                    Enter your registered email address
                    to reset your password.
                </p>

                {/* Reset Password Form */}

                <form onSubmit={handleReset}>

                    <label htmlFor="resetEmail">
                        Email Address
                    </label>

                    <div className="forgot-input">

                        <Mail size={20} />

                        <input
                            id="resetEmail"
                            type="email"
                            placeholder="Enter your registered email"
                            value={email}
                            onChange={(e) =>
                                setEmail(e.target.value)
                            }
                            required
                        />

                    </div>

                    {/* Status Message */}

                    {message && (
                        <p className="forgot-message">
                            {message}
                        </p>
                    )}

                    {/* Send Reset Link */}

                    <button
                        type="submit"
                        className="reset-btn"
                    >
                        Send Reset Link
                    </button>

                </form>

                {/* Back to Login */}

                <Link to="/" className="back-login">

                    <ArrowLeft size={16} />

                    Back to Login

                </Link>

            </div>

        </div>
    );
}

export default ForgotPassword;