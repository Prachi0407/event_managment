import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import "../styles/Contact.css";

// Change this one line to rename the brand everywhere on this page.
const BRAND = "EventEase";

const contactItems = [
    {
        icon: "bi-calendar-event-fill",
        title: BRAND,
        text: "Discover Events. Create Memories."
    },
    {
        icon: "bi-ticket-perforated-fill",
        title: "Booking Support",
        text: "Get help with your event bookings and reservations."
    },
    {
        icon: "bi-people-fill",
        title: "Event Management",
        text: "Learn more about event management and organizer features."
    }
];

function Contact() {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        subject: "",
        message: ""
    });

    const [notice, setNotice] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 40);
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);
        setNotice("");
        setError(false);

        try {
            const response = await api.post("/contact", formData);

            setNotice(
                response.data.message || "Your message has been submitted successfully!"
            );

            setFormData({
                name: "",
                email: "",
                subject: "",
                message: ""
            });
        } catch (err) {
            setError(true);

            setNotice(
                err.response?.data?.message ||
                "Unable to submit your message. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="ct-page" id="top">
            {/* Fixed Glass Navbar — Balanced Left / Center / Right */}
            <nav
                className={`navbar navbar-expand-lg navbar-dark fixed-top ct-navbar ${
                    scrolled ? "ct-navbar--scrolled" : ""
                }`}
            >
                <div className="container">
                    {/* Left: Brand */}
                    <Link className="navbar-brand ct-brand me-lg-4" to="/">
                        <span className="ct-brand-mark">
                            <i className="bi bi-calendar-event-fill"></i>
                        </span>
                        {BRAND}
                    </Link>

                    <button
                        className="navbar-toggler ct-toggler"
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target="#contactNavbar"
                        aria-controls="contactNavbar"
                        aria-expanded="false"
                        aria-label="Toggle navigation"
                    >
                        <span className="navbar-toggler-icon"></span>
                    </button>

                    <div className="collapse navbar-collapse" id="contactNavbar">
                        {/* Center: Navigation Links */}
                        <ul className="navbar-nav mx-auto align-items-lg-center gap-1 gap-lg-3 my-3 my-lg-0 text-center">
                            <li className="nav-item">
                                <Link className="nav-link text-nowrap" to="/">
                                    Home
                                </Link>
                            </li>
                            <li className="nav-item">
                                <Link className="nav-link text-nowrap" to="/events">
                                    Events
                                </Link>
                            </li>
                            <li className="nav-item">
                                <Link className="nav-link text-nowrap" to="/about">
                                    About Us
                                </Link>
                            </li>
                            <li className="nav-item">
                                <Link className="nav-link active text-nowrap" to="/contact">
                                    Contact Us
                                </Link>
                            </li>
                        </ul>

                        {/* Right: Login & Register Buttons */}
                        <div className="d-flex align-items-center justify-content-center gap-2 ct-nav-actions">
                            <Link
                                className="btn btn-outline-light fw-semibold px-3 py-2 rounded-pill text-nowrap"
                                to="/login"
                            >
                                <i className="bi bi-box-arrow-in-right me-1"></i>
                                Login
                            </Link>
                            <Link
                                className="btn btn-warning fw-bold text-dark px-3 py-2 rounded-pill text-nowrap"
                                to="/register"
                            >
                                <i className="bi bi-person-plus-fill me-1"></i>
                                Register
                            </Link>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Hero Header (100% Offline) */}
            <header className="ct-hero text-white text-center">
                <div className="ct-hero-glow" aria-hidden="true"></div>
                <div className="ct-hero-scene" aria-hidden="true"></div>

                <div className="container ct-hero-inner">
                    <span className="ct-pill">
                        <i className="bi bi-chat-dots-fill me-2"></i>
                        We&apos;re here to help
                    </span>
                    <h1 className="ct-hero-title">
                        Contact <span className="ct-text-gradient">Us</span>
                    </h1>
                    <p className="ct-hero-sub mx-auto mb-0">
                        Have a question about events, bookings or our platform? We would
                        love to hear from you.
                    </p>
                </div>
            </header>

            {/* Contact Info + Form */}
            <section className="ct-main">
                <div className="container">
                    <div className="row g-4 align-items-stretch">
                        {/* Left Info Card */}
                        <div className="col-lg-5">
                            <div className="ct-info-card h-100">
                                <div className="ct-info-rings" aria-hidden="true"></div>
                                <div className="ct-info-inner">
                                    <span className="ct-info-eyebrow">Support &amp; Help</span>
                                    <h2 className="ct-info-title mt-2 mb-3">Get in Touch</h2>
                                    <p className="ct-info-copy mb-4">
                                        If you have questions about events, bookings or our
                                        platform, you can reach out to us through the contact
                                        form.
                                    </p>

                                    <div className="ct-info-list">
                                        {contactItems.map((item) => (
                                            <div className="ct-info-item" key={item.title}>
                                                <span className="ct-info-icon">
                                                    <i className={`bi ${item.icon}`}></i>
                                                </span>
                                                <div>
                                                    <h5 className="ct-info-item-title">
                                                        {item.title}
                                                    </h5>
                                                    <p className="ct-info-item-text mb-0">
                                                        {item.text}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="ct-response-note mt-4">
                                        <i className="bi bi-clock-fill me-2"></i>
                                        <span>We typically respond as soon as possible.</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right Form Card */}
                        <div className="col-lg-7">
                            <div className="ct-form-card h-100">
                                <span className="ct-eyebrow">Contact Form</span>
                                <h2 className="ct-form-title mt-2 mb-2">
                                    Send Us a Message
                                </h2>
                                <p className="text-muted mb-4">
                                    Fill in the details below and we&apos;ll get back to you.
                                </p>

                                {notice && (
                                    <div
                                        className={`ct-alert ${
                                            error ? "is-error" : "is-success"
                                        }`}
                                        role="alert"
                                    >
                                        <i
                                            className={`bi ${
                                                error
                                                    ? "bi-exclamation-triangle-fill"
                                                    : "bi-check-circle-fill"
                                            } me-2`}
                                        ></i>
                                        <span>{notice}</span>
                                    </div>
                                )}

                                <form onSubmit={handleSubmit}>
                                    <div className="row g-3">
                                        <div className="col-md-6">
                                            <label htmlFor="contactName" className="ct-label">
                                                Your Name
                                            </label>
                                            <div className="ct-input-wrap">
                                                <i className="bi bi-person-fill ct-input-icon"></i>
                                                <input
                                                    id="contactName"
                                                    type="text"
                                                    name="name"
                                                    className="form-control ct-input"
                                                    placeholder="Enter your name"
                                                    value={formData.name}
                                                    onChange={handleChange}
                                                    maxLength="100"
                                                    required
                                                />
                                            </div>
                                        </div>

                                        <div className="col-md-6">
                                            <label htmlFor="contactEmail" className="ct-label">
                                                Email Address
                                            </label>
                                            <div className="ct-input-wrap">
                                                <i className="bi bi-envelope-fill ct-input-icon"></i>
                                                <input
                                                    id="contactEmail"
                                                    type="email"
                                                    name="email"
                                                    className="form-control ct-input"
                                                    placeholder="Enter your email"
                                                    value={formData.email}
                                                    onChange={handleChange}
                                                    maxLength="150"
                                                    required
                                                />
                                            </div>
                                        </div>

                                        <div className="col-12">
                                            <label htmlFor="contactSubject" className="ct-label">
                                                Subject
                                            </label>
                                            <div className="ct-input-wrap">
                                                <i className="bi bi-tag-fill ct-input-icon"></i>
                                                <input
                                                    id="contactSubject"
                                                    type="text"
                                                    name="subject"
                                                    className="form-control ct-input"
                                                    placeholder="Enter subject"
                                                    value={formData.subject}
                                                    onChange={handleChange}
                                                    maxLength="200"
                                                    required
                                                />
                                            </div>
                                        </div>

                                        <div className="col-12">
                                            <label htmlFor="contactMessage" className="ct-label">
                                                Message
                                            </label>
                                            <div className="ct-input-wrap ct-textarea-wrap">
                                                <i className="bi bi-chat-left-text-fill ct-input-icon ct-textarea-icon"></i>
                                                <textarea
                                                    id="contactMessage"
                                                    name="message"
                                                    className="form-control ct-input ct-textarea"
                                                    rows="5"
                                                    placeholder="Write your message..."
                                                    value={formData.message}
                                                    onChange={handleChange}
                                                    required
                                                ></textarea>
                                            </div>
                                        </div>

                                        <div className="col-12 pt-1">
                                            <button
                                                type="submit"
                                                className="btn ct-submit-btn w-100"
                                                disabled={loading}
                                            >
                                                {loading ? (
                                                    <>
                                                        <span
                                                            className="spinner-border spinner-border-sm me-2"
                                                            role="status"
                                                            aria-hidden="true"
                                                        ></span>
                                                        Submitting...
                                                    </>
                                                ) : (
                                                    <>
                                                        Submit Message
                                                        <i className="bi bi-send-fill ms-2"></i>
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Banner (100% Offline String-Lights) */}
            <section className="ct-cta-wrap">
                <div className="container">
                    <div className="ct-cta text-center text-white">
                        <div className="ct-cta-lights" aria-hidden="true"></div>
                        <div className="ct-cta-overlay" aria-hidden="true"></div>
                        <div className="ct-cta-inner">
                            <h2 className="ct-cta-title">
                                Explore Events with {BRAND}
                            </h2>
                            <p className="ct-hero-sub mx-auto mb-4">
                                Discover exciting concerts, conferences and workshops happening
                                around you.
                            </p>
                            <Link to="/events" className="btn ct-btn-white btn-lg px-5">
                                Explore Events
                                <i className="bi bi-arrow-right ms-2"></i>
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="ct-footer">
                <div className="container">
                    <div className="row g-4 align-items-center text-center text-md-start">
                        <div className="col-md-5">
                            <Link to="/" className="ct-brand text-white text-decoration-none mb-2">
                                <span className="ct-brand-mark">
                                    <i className="bi bi-calendar-event-fill"></i>
                                </span>
                                {BRAND}
                            </Link>
                            <p className="ct-footer-text mb-0 mt-2">
                                Discover Events. Create Memories.
                            </p>
                        </div>

                        <div className="col-md-7 text-md-end">
                            <div className="ct-footer-links">
                                <Link to="/" className="ct-footer-link">Home</Link>
                                <Link to="/events" className="ct-footer-link">Events</Link>
                                <Link to="/about" className="ct-footer-link">About Us</Link>
                                <Link to="/contact" className="ct-footer-link">Contact Us</Link>
                                <Link to="/login" className="ct-footer-link">Login</Link>
                                <Link to="/register" className="ct-footer-link">Register</Link>
                            </div>
                        </div>
                    </div>

                    <hr className="ct-footer-line" />

                    <p className="text-white-50 small text-center mb-0">
                        © {new Date().getFullYear()} {BRAND}. All Rights Reserved.
                    </p>
                </div>
            </footer>
        </div>
    );
}

export default Contact;