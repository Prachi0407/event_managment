import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/axios";
import { toast } from "react-toastify";
import "../styles/Register.css";

// Change this one line to rename the brand on this page.
const BRAND = "Event Hub";

const perks = [
    {
        icon: "bi-lightning-charge-fill",
        text: "Fast & easy ticket booking in a few clicks"
    },
    {
        icon: "bi-calendar-check-fill",
        text: "Track all your upcoming bookings anytime"
    },
    {
        icon: "bi-shield-check",
        text: "Free account with secure authentication"
    }
];

const Register = () => {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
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
            await API.post("/auth/register", formData);

            toast.success("Registration successful!");

            navigate("/login");
        } catch (error) {
            const message =
                error.response?.data?.message ||
                error.response?.data?.error ||
                "Registration failed. Please try again.";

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
                                Free &amp; quick sign up
                            </span>
                            <h1 className="au-visual-title">
                                Join the community of{" "}
                                <span className="au-text-gradient">event lovers.</span>
                            </h1>
                            <p className="au-visual-sub">
                                Create your account to discover exciting events near you,
                                reserve seats and never miss a moment.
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

                {/* Right Register Form Panel */}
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
                                    <i className="bi bi-person-plus-fill"></i>
                                </div>
                                <h2 className="au-title">Create Account</h2>
                                <p className="au-subtitle mb-0">
                                    Join our Event Management Platform
                                </p>
                            </div>

                            <form onSubmit={handleSubmit}>
                                <div className="mb-3">
                                    <label htmlFor="registerName" className="au-label">
                                        Full Name
                                    </label>
                                    <div className="au-input-wrap">
                                        <i className="bi bi-person-fill au-input-icon"></i>
                                        <input
                                            id="registerName"
                                            type="text"
                                            name="name"
                                            className="form-control au-input"
                                            placeholder="Enter your name"
                                            value={formData.name}
                                            onChange={handleChange}
                                            autoComplete="name"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="mb-3">
                                    <label htmlFor="registerEmail" className="au-label">
                                        Email Address
                                    </label>
                                    <div className="au-input-wrap">
                                        <i className="bi bi-envelope-fill au-input-icon"></i>
                                        <input
                                            id="registerEmail"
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

                                <div className="mb-3">
                                    <label htmlFor="registerPhone" className="au-label">
                                        Phone Number
                                    </label>
                                    <div className="au-input-wrap">
                                        <i className="bi bi-telephone-fill au-input-icon"></i>
                                        <input
                                            id="registerPhone"
                                            type="tel"
                                            name="phone"
                                            className="form-control au-input"
                                            placeholder="Enter your phone number"
                                            value={formData.phone}
                                            onChange={handleChange}
                                            autoComplete="tel"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="mb-4">
                                    <label htmlFor="registerPassword" className="au-label">
                                        Password
                                    </label>
                                    <div className="au-input-wrap">
                                        <i className="bi bi-lock-fill au-input-icon"></i>
                                        <input
                                            id="registerPassword"
                                            type={showPassword ? "text" : "password"}
                                            name="password"
                                            className="form-control au-input au-input-pw"
                                            placeholder="Create password"
                                            value={formData.password}
                                            onChange={handleChange}
                                            autoComplete="new-password"
                                            minLength="8"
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
                                    <small className="text-muted d-block mt-1">
                                        Minimum 8 characters required
                                    </small>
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
                                            Registering...
                                        </>
                                    ) : (
                                        <>
                                            Create Account
                                            <i className="bi bi-arrow-right ms-2"></i>
                                        </>
                                    )}
                                </button>
                            </form>

                            <div className="au-divider">
                                <span>Already registered?</span>
                            </div>

                            <p className="text-center mb-0 au-switch">
                                Already have an account?{" "}
                                <Link to="/login" className="au-switch-link">
                                    Login
                                </Link>
                            </p>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Register;