import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import "../styles/Home.css";

// Change this one line to rename the brand everywhere on this page.
const BRAND = "Event Hub";

const categories = [
    { icon: "bi-grid-fill", title: "All" },
    { icon: "bi-music-note-beamed", title: "Music" },
    { icon: "bi-briefcase-fill", title: "Conferences" },
    { icon: "bi-lightbulb-fill", title: "Workshops" },
    { icon: "bi-palette-fill", title: "Art" },
    { icon: "bi-trophy-fill", title: "Sports" },
    { icon: "bi-balloon-heart-fill", title: "Social" }
];

const stats = [
    { value: "500+", label: "Live Events" },
    { value: "50K+", label: "Happy Attendees" },
    { value: "25+", label: "Cities Covered" },
    { value: "100%", label: "Secure Checkout" }
];

const features = [
    {
        icon: "bi-compass",
        title: "Discover with Ease",
        text: "Explore concerts, conferences, workshops and festivals curated for every interest.",
        accent: "indigo"
    },
    {
        icon: "bi-ticket-perforated",
        title: "Seamless Booking",
        text: "Reserve tickets in a few clicks with a simple, secure and reliable checkout.",
        accent: "amber"
    },
    {
        icon: "bi-calendar-check",
        title: "Manage Bookings",
        text: "Track your reservations and booking history anytime from any device.",
        accent: "teal"
    },
    {
        icon: "bi-shield-lock",
        title: "Safe and Secure",
        text: "Your account and booking details are protected with secure authentication.",
        accent: "rose"
    }
];

const steps = [
    {
        icon: "bi-search",
        title: "Explore",
        text: "Browse upcoming events and pick the one that excites you."
    },
    {
        icon: "bi-ticket-detailed",
        title: "Book",
        text: "Choose the number of tickets and confirm your booking securely."
    },
    {
        icon: "bi-emoji-smile",
        title: "Enjoy",
        text: "Show up, have a great time and create memories that last."
    }
];

function Home() {
    const navigate = useNavigate();
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchText, setSearchText] = useState("");
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 40);
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    useEffect(() => {
        const fetchEvents = async () => {
            try {
                const response = await api.get("/events");
                const eventData = response.data.content
                    ? response.data.content
                    : response.data;

                setEvents(Array.isArray(eventData) ? eventData.slice(0, 4) : []);
            } catch (error) {
                console.error("Error fetching events:", error);
                setEvents([]);
            } finally {
                setLoading(false);
            }
        };

        fetchEvents();
    }, []);

    const formatDate = (date) => {
        if (!date) return "Date not available";
        const parsed = new Date(date);
        if (Number.isNaN(parsed.getTime())) return "Date not available";

        return parsed.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    const getDateBadge = (date) => {
        if (!date) return null;
        const parsed = new Date(date);
        if (Number.isNaN(parsed.getTime())) return null;

        return {
            day: parsed.toLocaleDateString("en-IN", { day: "2-digit" }),
            month: parsed.toLocaleDateString("en-IN", { month: "short" }).toUpperCase()
        };
    };

    const formatPrice = (price) => {
        return Number(price || 0).toLocaleString("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0
        });
    };

    const handleSearch = (e) => {
        e.preventDefault();
        const query = searchText.trim();
        navigate(query ? `/events?search=${encodeURIComponent(query)}` : "/events");
    };

    return (
        <div className="eh-home" id="top">
            {/* Fixed Glass Navbar */}
           {/* Fixed Glass Navbar — Balanced Left / Center / Right */}
<nav
    className={`navbar navbar-expand-lg navbar-dark fixed-top eh-navbar ${
        scrolled ? "eh-navbar--scrolled" : ""
    }`}
>
    <div className="container">
        {/* Left: Brand */}
        <Link className="navbar-brand eh-brand me-lg-4" to="/">
            <span className="eh-brand-mark">
                <i className="bi bi-ticket-perforated-fill"></i>
            </span>
            {BRAND}
        </Link>

        {/* Mobile Menu Button */}
        <button
            className="navbar-toggler eh-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#homeNavbar"
            aria-controls="homeNavbar"
            aria-expanded="false"
            aria-label="Toggle navigation"
        >
            <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="homeNavbar">
            {/* Center: Navigation Links */}
            <ul className="navbar-nav mx-auto align-items-lg-center gap-1 gap-lg-3 my-3 my-lg-0 text-center">
                <li className="nav-item">
                    <Link className="nav-link active text-nowrap" to="/">
                        Home
                    </Link>
                </li>
                <li className="nav-item">
                    <Link className="nav-link text-nowrap" to="/events">
                        Explore Events
                    </Link>
                </li>
                <li className="nav-item">
                    <Link className="nav-link text-nowrap" to="/about">
                        About Us
                    </Link>
                </li>
                <li className="nav-item">
                    <Link className="nav-link text-nowrap" to="/contact">
                        Contact Us
                    </Link>
                </li>
            </ul>

            {/* Right: Login & Register Buttons */}
            <div className="d-flex align-items-center justify-content-center gap-2 eh-nav-actions">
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

            {/* Hero Section — 100% Offline Stage-Light + Bokeh Background */}
            <header className="eh-hero">
                <div className="eh-hero-beams" aria-hidden="true"></div>
                <div className="eh-hero-orbs" aria-hidden="true">
                    <span className="eh-orb eh-orb-1"></span>
                    <span className="eh-orb eh-orb-2"></span>
                    <span className="eh-orb eh-orb-3"></span>
                </div>
                <div className="eh-hero-scene" aria-hidden="true"></div>
                <div className="eh-hero-overlay" aria-hidden="true"></div>

                <div className="container eh-hero-content text-center text-white">
                    <span className="eh-pill eh-animate eh-delay-1">
                        <i className="bi bi-stars me-2"></i>
                        Event management and ticket booking platform
                    </span>

                    <h1 className="eh-hero-title eh-animate eh-delay-2">
                        Discover Unforgettable
                        <br />
                        <span className="eh-text-gradient">Experiences Near You</span>
                    </h1>

                    <p className="eh-hero-text mx-auto eh-animate eh-delay-3">
                        Find the best concerts, conferences, workshops and festivals, then
                        book your tickets in minutes.
                    </p>

                    <form
                        className="eh-search mx-auto eh-animate eh-delay-3"
                        onSubmit={handleSearch}
                    >
                        <i className="bi bi-search eh-search-icon"></i>
                        <input
                            type="text"
                            className="eh-search-input"
                            placeholder="Search events by name or venue..."
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            aria-label="Search events"
                        />
                        <button type="submit" className="eh-search-btn">
                            Search
                            <i className="bi bi-arrow-right ms-2 d-none d-sm-inline"></i>
                        </button>
                    </form>

                    <div className="eh-chips eh-animate eh-delay-4">
                        {categories.map((category) => (
                            <Link
                                to={
                                    category.title === "All"
                                        ? "/events"
                                        : `/events?category=${encodeURIComponent(category.title)}`
                                }
                                className={`eh-chip ${
                                    category.title === "All" ? "eh-chip--active" : ""
                                }`}
                                key={category.title}
                            >
                                <i className={`bi ${category.icon} me-2`}></i>
                                {category.title}
                            </Link>
                        ))}
                    </div>

                    {/* Trust / Highlight Stats Bar */}
                    <div className="eh-stats eh-animate eh-delay-4 mx-auto">
                        {stats.map((item) => (
                            <div className="eh-stat" key={item.label}>
                                <span className="eh-stat-value">{item.value}</span>
                                <span className="eh-stat-label">{item.label}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </header>

            {/* Upcoming Events */}
            <section className="eh-section">
                <div className="container">
                    <div className="d-flex justify-content-between align-items-end mb-4 pb-1 flex-wrap gap-3">
                        <div>
                            <span className="eh-eyebrow">
                                <i className="bi bi-lightning-charge-fill me-1"></i>
                                Happening soon
                            </span>
                            <h2 className="eh-title mt-2 mb-0">Upcoming Events</h2>
                        </div>

                        <Link to="/events" className="eh-link-arrow">
                            View all events
                            <i className="bi bi-arrow-right ms-2"></i>
                        </Link>
                    </div>

                    {loading ? (
                        <div className="row g-4" aria-label="Loading events">
                            {[1, 2, 3, 4].map((skeleton) => (
                                <div className="col-sm-6 col-lg-3" key={skeleton}>
                                    <div className="eh-skeleton-card">
                                        <div className="eh-skeleton eh-skeleton-img"></div>
                                        <div className="p-3">
                                            <div className="eh-skeleton eh-skeleton-line w-75 mb-3"></div>
                                            <div className="eh-skeleton eh-skeleton-line w-50 mb-2"></div>
                                            <div className="eh-skeleton eh-skeleton-line w-60 mb-4"></div>
                                            <div className="eh-skeleton eh-skeleton-btn"></div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : events.length === 0 ? (
                        <div className="eh-empty text-center">
                            <div className="eh-empty-icon mx-auto">
                                <i className="bi bi-calendar-x"></i>
                            </div>
                            <h5 className="fw-bold mt-3">No upcoming events right now</h5>
                            <p className="text-muted mb-4">
                                Please check back soon for exciting new events near you.
                            </p>
                            <Link to="/events" className="eh-btn-primary d-inline-flex px-4">
                                Browse Event Archive
                            </Link>
                        </div>
                    ) : (
                        <div className="row g-4">
                            {events.map((event) => {
                                const badge = getDateBadge(event.eventDate);
                                return (
                                    <div className="col-sm-6 col-lg-3" key={event.id}>
                                        <article className="eh-card h-100">
                                            <div className="eh-card-media">
                                                {event.imageUrl ? (
                                                    <img
                                                        src={event.imageUrl}
                                                        alt={event.title}
                                                        loading="lazy"
                                                    />
                                                ) : (
                                                    <div className="eh-card-placeholder">
                                                        <i className="bi bi-calendar-event"></i>
                                                    </div>
                                                )}

                                                {badge && (
                                                    <div className="eh-date-badge">
                                                        <span className="eh-date-day">
                                                            {badge.day}
                                                        </span>
                                                        <span className="eh-date-month">
                                                            {badge.month}
                                                        </span>
                                                    </div>
                                                )}

                                                <span className="eh-price-tag">
                                                    {formatPrice(event.ticketPrice)}
                                                </span>
                                            </div>

                                            <div className="eh-card-body">
                                                <h5 className="eh-card-title">{event.title}</h5>

                                                <p className="eh-meta">
                                                    <i className="bi bi-geo-alt-fill"></i>
                                                    <span>
                                                        {event.venue || "Venue to be announced"}
                                                    </span>
                                                </p>

                                                <p className="eh-meta mb-3">
                                                    <i className="bi bi-calendar3"></i>
                                                    <span>{formatDate(event.eventDate)}</span>
                                                </p>

                                                <Link
                                                    to={`/events/${event.id}`}
                                                    className="eh-btn-primary mt-auto"
                                                >
                                                    View Details
                                                    <i className="bi bi-arrow-right ms-2"></i>
                                                </Link>
                                            </div>
                                        </article>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </section>

            {/* Features */}
            <section className="eh-section eh-section-soft">
                <div className="container">
                    <div className="text-center mb-5">
                        <span className="eh-eyebrow">Why choose us</span>
                        <h2 className="eh-title mt-2">A Better Way to Attend Events</h2>
                        <p className="text-muted mx-auto eh-lead">
                            Everything you need to find, book and manage your events in one place.
                        </p>
                    </div>

                    <div className="row g-4">
                        {features.map((feature) => (
                            <div className="col-md-6 col-lg-3" key={feature.title}>
                                <div className="eh-feature h-100">
                                    <div className={`eh-feature-icon eh-accent-${feature.accent}`}>
                                        <i className={`bi ${feature.icon}`}></i>
                                    </div>
                                    <h5 className="fw-bold mb-2">{feature.title}</h5>
                                    <p className="text-muted mb-0 small lh-lg">{feature.text}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* How It Works */}
            <section className="eh-section">
                <div className="container">
                    <div className="text-center mb-5">
                        <span className="eh-eyebrow">How it works</span>
                        <h2 className="eh-title mt-2">Book Tickets in 3 Easy Steps</h2>
                    </div>

                    <div className="row g-4 justify-content-center eh-steps-row">
                        {steps.map((step, index) => (
                            <div className="col-md-4" key={step.title}>
                                <div className="eh-step text-center h-100">
                                    <span className="eh-step-count">0{index + 1}</span>
                                    <div className="eh-step-icon">
                                        <i className={`bi ${step.icon}`}></i>
                                    </div>
                                    <h5 className="fw-bold mb-2">{step.title}</h5>
                                    <p className="text-muted mb-0">{step.text}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Call To Action Banner — 100% Offline String-Lights Background */}
            <section className="eh-cta-wrap">
                <div className="container">
                    <div className="eh-cta text-center text-white">
                        <div className="eh-cta-lights" aria-hidden="true"></div>
                        <div className="eh-cta-overlay" aria-hidden="true"></div>
                        <div className="eh-cta-inner">
                            <span className="eh-pill mb-3">
                                <i className="bi bi-stars me-2"></i>
                                Join thousands of event lovers
                            </span>
                            <h2 className="eh-cta-title">Ready for Your Next Experience?</h2>
                            <p className="eh-hero-text mx-auto mb-4">
                                Create your free account today and start booking the events you love.
                            </p>

                            <div className="d-flex justify-content-center flex-wrap gap-3">
                                <Link to="/events" className="btn eh-btn-white btn-lg px-5">
                                    Explore Events
                                </Link>
                                <Link to="/register" className="btn eh-btn-outline btn-lg px-5">
                                    Register Free
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="eh-footer">
                <div className="container">
                    <div className="row g-4">
                        <div className="col-md-5">
                            <Link to="/" className="eh-brand text-white text-decoration-none mb-3">
                                <span className="eh-brand-mark">
                                    <i className="bi bi-ticket-perforated-fill"></i>
                                </span>
                                {BRAND}
                            </Link>
                            <p className="eh-footer-text mb-3">
                                A modern event management and ticket booking platform that makes
                                discovering and attending events simple and reliable.
                            </p>
                            <div className="d-flex gap-2">
                                <a href="#top" className="eh-social" aria-label="Instagram">
                                    <i className="bi bi-instagram"></i>
                                </a>
                                <a href="#top" className="eh-social" aria-label="Twitter">
                                    <i className="bi bi-twitter-x"></i>
                                </a>
                                <a href="#top" className="eh-social" aria-label="Facebook">
                                    <i className="bi bi-facebook"></i>
                                </a>
                            </div>
                        </div>

                        <div className="col-6 col-md-3 offset-md-1">
                            <h6 className="eh-footer-heading">Quick Links</h6>
                            <ul className="list-unstyled mb-0">
                                <li className="mb-2">
                                    <Link to="/" className="eh-footer-link">Home</Link>
                                </li>
                                <li className="mb-2">
                                    <Link to="/events" className="eh-footer-link">Explore Events</Link>
                                </li>
                                <li className="mb-2">
                                    <Link to="/about" className="eh-footer-link">About Us</Link>
                                </li>
                                <li className="mb-2">
                                    <Link to="/contact" className="eh-footer-link">Contact Us</Link>
                                </li>
                            </ul>
                        </div>

                        <div className="col-6 col-md-3">
                            <h6 className="eh-footer-heading">Account</h6>
                            <ul className="list-unstyled mb-0">
                                <li className="mb-2">
                                    <Link to="/login" className="eh-footer-link">Login</Link>
                                </li>
                                <li className="mb-2">
                                    <Link to="/register" className="eh-footer-link">Register</Link>
                                </li>
                            </ul>
                        </div>
                    </div>

                    <hr className="eh-footer-line" />

                    <p className="text-white-50 small text-center mb-0">
                        © {new Date().getFullYear()} {BRAND}. All Rights Reserved.
                    </p>
                </div>
            </footer>
        </div>
    );
}

export default Home;