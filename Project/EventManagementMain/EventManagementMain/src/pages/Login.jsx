import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/axios";
import { useAuth } from "../context/useAuth";
import { toast } from "react-toastify";
import "../styles/Login.css";

// Change this one line to rename the brand on this page.
const BRAND = "Event Hub";

const perks = [
    {
        icon: "bi-compass-fill",
        text: "Discover concerts, conferences & workshops"
    },
    {
        icon: "bi-ticket-perforated-fill",
        text: "Book & manage tickets in seconds"
    },
    {
        icon: "bi-shield-lock-fill",
        text: "Protected & secure account access"
    }
];

const Login = () => {
    const navigate = useNavigate();
    const { login } = useAuth();

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);

        try {
            const response = await API.post("/auth/login", formData);

            // Save JWT and user details
            login(response.data);

            toast.success("Login successful!");

            navigate("/dashboard");
        } catch (error) {
            const message =
                error.response?.data?.message ||
                error.response?.data?.error ||
                "Invalid email or password.";

            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="au-page">
            <div className="au-shell">
                {/* Left Brand Panel (100% Offline Spotlight Scene) */}
                <aside className="au-visual">
                    <div className="au-visual-beams" aria-hidden="true"></div>
                    <div className="au-visual-orbs" aria-hidden="true">
                        <span className="au-orb au-orb-1"></span>
                        <span className="au-orb au-orb-2"></span>
                    </div>
                    <div className="au-visual-scene" aria-hidden="true"></div>

                    <div className="au-visual-inner">
                        <Link to="/" className="au-brand">
                            <span className="au-brand-mark">
                                <i className="bi bi-ticket-perforated-fill"></i>
                            </span>
                            {BRAND}
                        </Link>

                        <div className="au-visual-body">
                            <span className="au-badge">
                                <i className="bi bi-stars me-2"></i>
                                Your ticket to great moments
                            </span>
                            <h1 className="au-visual-title">
                                Welcome back to{" "}
                                <span className="au-text-gradient">unforgettable</span>{" "}
                                experiences.
                            </h1>
                            <p className="au-visual-sub">
                                Sign in to view upcoming events, reserve seats and manage
                                all your bookings in one place.
                            </p>

                            <ul className="au-perks">
                                {perks.map((perk) => (
                                    <li key={perk.text}>
                                        <span className="au-perk-icon">
                                            <i className={`bi ${perk.icon}`}></i>
                                        </span>
                                        <span>{perk.text}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <p className="au-visual-foot mb-0">
                            © {new Date().getFullYear()} {BRAND}. All Rights Reserved.
                        </p>
                    </div>
                </aside>

                {/* Right Login Form Panel */}
                <main className="au-form-panel">
                    <div className="au-form-wrap">
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <Link to="/" className="au-back-link">
                                <i className="bi bi-arrow-left me-2"></i>
                                Back to Home
                            </Link>

                            <span className="au-mobile-brand d-lg-none">
                                <span className="au-brand-mark au-brand-mark-sm">
                                    <i className="bi bi-ticket-perforated-fill"></i>
                                </span>
                                {BRAND}
                            </span>
                        </div>

                        <div className="au-card">
                            <div className="au-card-header mb-4">
                                <div className="au-login-icon mb-3">
                                    <i className="bi bi-person-lock"></i>
                                </div>
                                <h2 className="au-title">Welcome Back!</h2>
                                <p className="au-subtitle mb-0">
                                    Login to your Event Management account
                                </p>
                            </div>

                            <form onSubmit={handleSubmit}>
                                <div className="mb-3">
                                    <label htmlFor="loginEmail" className="au-label">
                                        Email Address
                                    </label>
                                    <div className="au-input-wrap">
                                        <i className="bi bi-envelope-fill au-input-icon"></i>
                                        <input
                                            id="loginEmail"
                                            type="email"
                                            name="email"
                                            className="form-control au-input"
                                            placeholder="Enter your email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            autoComplete="email"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="mb-4">
                                    <label htmlFor="loginPassword" className="au-label">
                                        Password
                                    </label>
                                    <div className="au-input-wrap">
                                        <i className="bi bi-lock-fill au-input-icon"></i>
                                        <input
                                            id="loginPassword"
                                            type={showPassword ? "text" : "password"}
                                            name="password"
                                            className="form-control au-input au-input-pw"
                                            placeholder="Enter your password"
                                            value={formData.password}
                                            onChange={handleChange}
                                            autoComplete="current-password"
                                            required
                                        />
                                        <button
                                            type="button"
                                            className="au-pw-toggle"
                                            onClick={() => setShowPassword((prev) => !prev)}
                                            aria-label={
                                                showPassword ? "Hide password" : "Show password"
                                            }
                                        >
                                            <i
                                                className={`bi ${
                                                    showPassword ? "bi-eye-slash" : "bi-eye"
                                                }`}
                                            ></i>
                                        </button>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    className="btn au-submit-btn w-100"
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <>
                                            <span
                                                className="spinner-border spinner-border-sm me-2"
                                                role="status"
                                                aria-hidden="true"
                                            ></span>
                                            Logging in...
                                        </>
                                    ) : (
                                        <>
                                            Login
                                            <i className="bi bi-arrow-right ms-2"></i>
                                        </>
                                    )}
                                </button>
                            </form>

                            <div className="au-divider">
                                <span>New here?</span>
                            </div>

                            <p className="text-center mb-0 au-switch">
                                Don&apos;t have an account?{" "}
                                <Link to="/register" className="au-switch-link">
                                    Register
                                </Link>
                            </p>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Login;