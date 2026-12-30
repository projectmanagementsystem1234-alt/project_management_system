import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import logo from "../../assets/logo.webp";
import "./Login.css";

function Login() {

    const navigate = useNavigate();

    // Default Empty Fields

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const [error, setError] = useState("");

    // Team Lead Login Validation

    const handleLogin = (e) => {

        e.preventDefault();
        setError("");

        if (
            email.trim().toLowerCase() === "teamlead@gmail.com" &&
            password === "teamlead123"
        ) {

            localStorage.removeItem("rememberedEmail");
            localStorage.removeItem("teamLeadRememberedEmail");

            localStorage.setItem("accountRole", "teamlead");
            localStorage.setItem("userName", "Team Lead");

            navigate("/teamlead-dashboard");

        } else {

            setError("Invalid email or password");

        }
    };

    return (

        <div className="login-page">

            <div className="login-container">

                {/* Logo Section */}

                <div className="login-brand">

                    <img
                        src={logo}
                        alt="ManageFlow Logo"
                    />

                </div>

                {/* Login Form */}

                <div className="login-form">

                    <h1>Welcome Back!</h1>

                    <p className="login-subtitle">
                        Sign in to your Team Lead workspace
                    </p>

                    <form
                        onSubmit={handleLogin}
                        autoComplete="off"
                    >

                        {/* Email Address */}

                        <label htmlFor="teamLeadEmail">
                            Email Address
                        </label>

                        <div className="login-input">

                            <Mail size={20} />

                            <input
                                id="teamLeadEmail"
                                name="teamLeadEmail"
                                type="email"
                                placeholder="Enter your email"
                                autoComplete="off"
                                value={email}
                                onChange={(e) => {
                                    setEmail(e.target.value);
                                    setError("");
                                }}
                                required
                            />

                        </div>

                        {/* Password */}

                        <label htmlFor="teamLeadPassword">
                            Password
                        </label>

                        <div className="login-input">

                            <Lock size={20} />

                            <input
                                id="teamLeadPassword"
                                name="teamLeadPassword"
                                type={
                                    showPassword
                                        ? "text"
                                        : "password"
                                }
                                placeholder="Enter your password"
                                autoComplete="new-password"
                                value={password}
                                onChange={(e) => {
                                    setPassword(e.target.value);
                                    setError("");
                                }}
                                required
                            />

                            <button
                                type="button"
                                className="password-toggle"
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
                                    <EyeOff size={20} />
                                ) : (
                                    <Eye size={20} />
                                )}

                            </button>

                        </div>

                        {/* Remember Me and Forgot Password */}

                        <div className="login-options">

                            <label className="remember-me">

                                <input
                                    type="checkbox"
                                    checked={rememberMe}
                                    onChange={(e) =>
                                        setRememberMe(e.target.checked)
                                    }
                                />

                                <span>Remember me</span>

                            </label>

                            <Link
                                to="/forgot-password"
                                className="forgot-link"
                            >
                                Forgot Password?
                            </Link>

                        </div>

                        {/* Error Message */}

                        {error && (

                            <p className="login-error">
                                {error}
                            </p>

                        )}

                        {/* Login Button */}

                        <button
                            type="submit"
                            className="signin-btn"
                        >
                            Login
                        </button>

                    </form>

                    {/* OR Divider */}

                    <div className="login-divider">

                        <span>OR</span>

                    </div>

                    {/* Registration Link */}

                    <p className="register-text">

                        Don't have an account?

                        <Link to="/register">
                            Register Now
                        </Link>

                    </p>

                </div>

            </div>

        </div>
    );
}

export default Login;