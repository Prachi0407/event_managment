import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../styles/About.css";

// Change this one line to rename the brand everywhere on this page.
const BRAND = "EventEase";

const stats = [
    { value: "500+", label: "Events Hosted" },
    { value: "50K+", label: "Happy Attendees" },
    { value: "25+", label: "Active Cities" },
    { value: "99.9%", label: "Booking Reliability" }
];

const offerings = [
    {
        icon: "bi-search",
        title: "Event Discovery",
        text: "Browse events and explore their details, venues, dates and ticket prices.",
        accent: "indigo"
    },
    {
        icon: "bi-ticket-perforated",
        title: "Ticket Booking",
        text: "Book tickets and manage your reservations through your account.",
        accent: "teal"
    },
    {
        icon: "bi-graph-up-arrow",
        title: "Event Management",
        text: "Manage events, monitor bookings and view useful analytics.",
        accent: "amber"
    }
];

const highlights = [
    {
        icon: "bi-shield-check",
        title: "Secure Platform",
        text: "Protected user accounts and secure access.",
        accent: "indigo"
    },
    {
        icon: "bi-lightning-charge",
        title: "Easy Booking",
        text: "A simple ticket booking experience.",
        accent: "amber"
    },
    {
        icon: "bi-clock-history",
        title: "Booking History",
        text: "Access and manage your bookings.",
        accent: "teal"
    },
    {
        icon: "bi-bar-chart",
        title: "Useful Analytics",
        text: "Track event and booking performance.",
        accent: "rose"
    }
];

function About() {
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 40);
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    return (
        <div className="ab-page" id="top">
            {/* Fixed Glass Navbar */}
            <nav
                className={`navbar navbar-expand-lg navbar-dark fixed-top ab-navbar ${
                    scrolled ? "ab-navbar--scrolled" : ""
                }`}
            >
                <div className="container">
                    <Link className="navbar-brand ab-brand" to="/">
                        <span className="ab-brand-mark">
                            <i className="bi bi-calendar-event-fill"></i>
                        </span>
                        {BRAND}
                    </Link>

                    <button
                        className="navbar-toggler ab-toggler"
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target="#aboutNavbar"
                        aria-controls="aboutNavbar"
                        aria-expanded="false"
                        aria-label="Toggle navigation"
                    >
                        <span className="navbar-toggler-icon"></span>
                    </button>

                    <div className="collapse navbar-collapse" id="aboutNavbar">
                        <ul className="navbar-nav mx-auto align-items-lg-center gap-lg-2">
                            <li className="nav-item">
                                <Link className="nav-link" to="/">Home</Link>
                            </li>
                            <li className="nav-item">
                                <Link className="nav-link" to="/events">Events</Link>
                            </li>
                            <li className="nav-item">
                                <Link className="nav-link active" to="/about">About Us</Link>
                            </li>
                        </ul>

                        <div className="d-flex align-items-center gap-2 mt-3 mt-lg-0 ab-nav-actions">
                            <Link className="btn ab-btn-ghost" to="/login">
                                Login
                            </Link>
                            <Link className="btn ab-btn-white" to="/register">
                                Register
                            </Link>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Hero Section (100% Offline) */}
            <header className="ab-hero text-white text-center">
                <div className="ab-hero-glow" aria-hidden="true"></div>
                <div className="ab-hero-orbs" aria-hidden="true">
                    <span className="ab-orb ab-orb-1"></span>
                    <span className="ab-orb ab-orb-2"></span>
                </div>
                <div className="ab-hero-scene" aria-hidden="true"></div>

                <div className="container ab-hero-inner">
                    <span className="ab-pill ab-animate ab-delay-1">
                        <i className="bi bi-stars me-2"></i>
                        Our Story &amp; Purpose
                    </span>

                    <h1 className="ab-hero-title ab-animate ab-delay-2">
                        About <span className="ab-text-gradient">{BRAND}</span>
                    </h1>

                    <p className="ab-hero-sub mx-auto ab-animate ab-delay-3">
                        Making event discovery and ticket booking simple, reliable and
                        convenient for everyone.
                    </p>

                    <div className="ab-stats mx-auto ab-animate ab-delay-3">
                        {stats.map((item) => (
                            <div className="ab-stat" key={item.label}>
                                <span className="ab-stat-value">{item.value}</span>
                                <span className="ab-stat-label">{item.label}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </header>

            {/* Who We Are */}
            <section className="ab-section">
                <div className="container">
                    <div className="row align-items-center g-5">
                        <div className="col-lg-6">
                            <div className="ab-visual-card text-center">
                                <div className="ab-visual-rings" aria-hidden="true"></div>
                                <div className="ab-visual-inner">
                                    <div className="ab-visual-icon mx-auto">
                                        <i className="bi bi-calendar2-heart-fill"></i>
                                    </div>
                                    <h3 className="ab-visual-brand mt-4 mb-2">{BRAND}</h3>
                                    <p className="ab-visual-tagline mb-4">
                                        Discover Events. Create Memories.
                                    </p>

                                    <div className="ab-visual-chips">
                                        <span>
                                            <i className="bi bi-music-note-beamed me-1"></i>
                                            Concerts
                                        </span>
                                        <span>
                                            <i className="bi bi-briefcase me-1"></i>
                                            Conferences
                                        </span>
                                        <span>
                                            <i className="bi bi-lightbulb me-1"></i>
                                            Workshops
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="col-lg-6">
                            <span className="ab-eyebrow">Who We Are</span>
                            <h2 className="ab-title mt-2 mb-3">
                                Connecting People With Unforgettable Moments
                            </h2>

                            <p className="ab-copy">
                                {BRAND} is an online Event Booking and Management platform
                                designed to make discovering and booking events easier.
                            </p>

                            <p className="ab-copy">
                                Users can explore upcoming events, view event details, book
                                tickets, manage their bookings and cancel eligible
                                reservations.
                            </p>

                            <p className="ab-copy mb-4">
                                Our platform also provides event organizers and
                                administrators with tools to manage events, monitor bookings
                                and track event performance.
                            </p>

                            <div className="d-flex flex-wrap gap-3">
                                <Link to="/events" className="ab-btn-primary">
                                    Explore Events
                                    <i className="bi bi-arrow-right ms-2"></i>
                                </Link>
                                <Link to="/register" className="ab-btn-soft">
                                    Create Free Account
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Mission and Vision */}
            <section className="ab-section ab-section-soft">
                <div className="container">
                    <div className="text-center mb-5">
                        <span className="ab-eyebrow">What Drives Us</span>
                        <h2 className="ab-title mt-2">Our Mission &amp; Vision</h2>
                    </div>

                    <div className="row g-4">
                        <div className="col-md-6">
                            <div className="ab-mv-card ab-mv-indigo h-100">
                                <div className="ab-mv-icon ab-accent-indigo">
                                    <i className="bi bi-bullseye"></i>
                                </div>
                                <h3 className="fw-bold mt-4 mb-3">Our Mission</h3>
                                <p className="ab-copy mb-0">
                                    To provide a simple, reliable and convenient platform
                                    where users can discover events and book tickets without
                                    unnecessary complexity.
                                </p>
                            </div>
                        </div>

                        <div className="col-md-6">
                            <div className="ab-mv-card ab-mv-teal h-100">
                                <div className="ab-mv-icon ab-accent-teal">
                                    <i className="bi bi-eye"></i>
                                </div>
                                <h3 className="fw-bold mt-4 mb-3">Our Vision</h3>
                                <p className="ab-copy mb-0">
                                    To make event discovery and management accessible through
                                    a user-friendly digital platform.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* What We Offer */}
            <section className="ab-section">
                <div className="container">
                    <div className="text-center mb-5">
                        <span className="ab-eyebrow">Platform Features</span>
                        <h2 className="ab-title mt-2">What We Offer</h2>
                        <p className="text-muted mx-auto ab-lead">
                            Useful features designed for attendees, organizers and
                            administrators.
                        </p>
                    </div>

                    <div className="row g-4">
                        {offerings.map((item) => (
                            <div className="col-md-4" key={item.title}>
                                <div className="ab-offer-card text-center h-100">
                                    <div className={`ab-offer-icon ab-accent-${item.accent}`}>
                                        <i className={`bi ${item.icon}`}></i>
                                    </div>
                                    <h5 className="fw-bold mt-4 mb-2">{item.title}</h5>
                                    <p className="text-muted mb-0 lh-lg">{item.text}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Why Choose Us */}
            <section className="ab-section ab-section-soft">
                <div className="container text-center">
                    <span className="ab-eyebrow">Built With Care</span>
                    <h2 className="ab-title mt-2 mb-5">Why Choose {BRAND}?</h2>

                    <div className="row g-4">
                        {highlights.map((item) => (
                            <div className="col-sm-6 col-lg-3" key={item.title}>
                                <div className="ab-why-card h-100">
                                    <div className={`ab-why-icon ab-accent-${item.accent}`}>
                                        <i className={`bi ${item.icon}`}></i>
                                    </div>
                                    <h6 className="fw-bold mt-3 mb-2">{item.title}</h6>
                                    <p className="text-muted small mb-0 lh-lg">{item.text}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Call To Action (100% Offline String-Lights Banner) */}
            <section className="ab-cta-wrap">
                <div className="container">
                    <div className="ab-cta text-center text-white">
                        <div className="ab-cta-lights" aria-hidden="true"></div>
                        <div className="ab-cta-overlay" aria-hidden="true"></div>
                        <div className="ab-cta-inner">
                            <span className="ab-pill mb-3">
                                <i className="bi bi-stars me-2"></i>
                                Start exploring today
                            </span>
                            <h2 className="ab-cta-title">Be Part of the Experience!</h2>
                            <p className="ab-hero-sub mx-auto mb-4">
                                Explore exciting events and create unforgettable memories.
                            </p>

                            <div className="d-flex justify-content-center flex-wrap gap-3">
                                <Link to="/events" className="btn ab-btn-white btn-lg px-5">
                                    Explore Events
                                </Link>
                                <Link to="/register" className="btn ab-btn-outline btn-lg px-5">
                                    Register Free
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="ab-footer">
                <div className="container">
                    <div className="row g-4 align-items-center text-center text-md-start">
                        <div className="col-md-5">
                            <Link to="/" className="ab-brand text-white text-decoration-none mb-2">
                                <span className="ab-brand-mark">
                                    <i className="bi bi-calendar-event-fill"></i>
                                </span>
                                {BRAND}
                            </Link>
                            <p className="ab-footer-text mb-0 mt-2">
                                Discover Events. Create Memories.
                            </p>
                        </div>

                        <div className="col-md-7 text-md-end">
                            <div className="ab-footer-links">
                                <Link to="/" className="ab-footer-link">Home</Link>
                                <Link to="/events" className="ab-footer-link">Events</Link>
                                <Link to="/about" className="ab-footer-link">About Us</Link>
                                <Link to="/login" className="ab-footer-link">Login</Link>
                                <Link to="/register" className="ab-footer-link">Register</Link>
                            </div>
                        </div>
                    </div>

                    <hr className="ab-footer-line" />

                    <p className="text-white-50 small text-center mb-0">
                        © {new Date().getFullYear()} {BRAND}. All Rights Reserved.
                    </p>
                </div>
            </footer>
        </div>
    );
}

export default About;