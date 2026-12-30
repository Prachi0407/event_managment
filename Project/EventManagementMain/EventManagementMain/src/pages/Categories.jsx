import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import "../styles/Categories.css";

const ACCENTS = ["indigo", "amber", "teal", "violet", "rose", "blue"];

function getCategoryIcon(name) {
    const lower = String(name || "").toLowerCase();
    if (lower.includes("music") || lower.includes("concert")) return "bi-music-note-beamed";
    if (lower.includes("conf") || lower.includes("business")) return "bi-briefcase-fill";
    if (lower.includes("work") || lower.includes("seminar")) return "bi-lightbulb-fill";
    if (lower.includes("tech") || lower.includes("hack") || lower.includes("code")) return "bi-cpu-fill";
    if (lower.includes("art") || lower.includes("design") || lower.includes("expo")) return "bi-palette-fill";
    if (lower.includes("sport") || lower.includes("game") || lower.includes("fit")) return "bi-trophy-fill";
    if (lower.includes("social") || lower.includes("party") || lower.includes("meet")) return "bi-balloon-heart-fill";
    if (lower.includes("food") || lower.includes("drink") || lower.includes("fest")) return "bi-cup-hot-fill";
    if (lower.includes("film") || lower.includes("movie") || lower.includes("cinema")) return "bi-film";
    if (lower.includes("health") || lower.includes("yoga") || lower.includes("well")) return "bi-heart-pulse-fill";
    if (lower.includes("edu") || lower.includes("learn") || lower.includes("book")) return "bi-book-fill";
    return "bi-calendar-event-fill";
}

function Categories() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchText, setSearchText] = useState("");
    const [retry, setRetry] = useState(0);

    useEffect(() => {
        let active = true;

        const loadCategories = async () => {
            try {
                const response = await api.get("/categories");

                if (active) {
                    setCategories(Array.isArray(response.data) ? response.data : []);
                    setError("");
                }
            } catch (err) {
                console.error("Category API Error:", err);

                if (active) {
                    setError(
                        err.response?.data?.message ||
                        "Unable to load categories."
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadCategories();

        return () => {
            active = false;
        };
    }, [retry]);

    const filteredCategories = categories.filter((category) => {
        const q = searchText.trim().toLowerCase();
        if (!q) return true;
        return (
            String(category.name || "").toLowerCase().includes(q) ||
            String(category.description || "").toLowerCase().includes(q)
        );
    });

    if (error && !loading) {
        return (
            <div className="cat-page cat-state-wrap">
                <div className="cat-state-card text-center">
                    <div className="cat-error-icon mx-auto mb-3">
                        <i className="bi bi-exclamation-triangle-fill" />
                    </div>
                    <h4 className="fw-bold mb-2">Unable to Load Categories</h4>
                    <p className="text-muted mb-4">{error}</p>
                    <div className="d-flex justify-content-center flex-wrap gap-2">
                        <button
                            type="button"
                            className="btn cat-btn-primary"
                            onClick={() => {
                                setLoading(true);
                                setError("");
                                setRetry((v) => v + 1);
                            }}
                        >
                            <i className="bi bi-arrow-clockwise me-2" />
                            Try Again
                        </button>
                        <Link to="/dashboard" className="btn cat-btn-soft">
                            Back to Dashboard
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="cat-page">
            {/* Dark Glass Navbar */}
            <nav className="navbar navbar-dark sticky-top cat-navbar">
                <div className="container">
                    <Link to="/dashboard" className="navbar-brand cat-brand">
                        <span className="cat-brand-mark">
                            <i className="bi bi-grid-fill" />
                        </span>
                        Event Management
                    </Link>

                    <div className="d-flex align-items-center gap-2">
                        <Link
                            to="/"
                            className="btn cat-nav-ghost btn-sm d-none d-md-inline-flex"
                        >
                            <i className="bi bi-house me-1" />
                            Home
                        </Link>
                        <Link
                            to="/events"
                            className="btn cat-nav-ghost btn-sm d-none d-md-inline-flex"
                        >
                            <i className="bi bi-compass me-1" />
                            Events
                        </Link>
                        <Link to="/dashboard" className="btn cat-nav-white btn-sm">
                            <i className="bi bi-arrow-left me-1" />
                            Dashboard
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Dark Hero Header (100% Offline) */}
            <header className="cat-hero">
                <div className="cat-hero-glow" aria-hidden="true" />
                <div className="cat-hero-scene" aria-hidden="true" />

                <div className="container cat-hero-inner">
                    <div className="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-4">
                        <div>
                            <span className="cat-hero-pill">
                                <i className="bi bi-stars me-2" />
                                Discover by Interest
                            </span>
                            <h1 className="cat-hero-title mb-1">Event Categories</h1>
                            <p className="cat-hero-sub mb-0">
                                Explore different types of events curated for every passion.
                            </p>
                        </div>

                        {!loading && (
                            <div className="cat-stat-pill">
                                <strong>{categories.length}</strong>
                                <span>Categor{categories.length === 1 ? "y" : "ies"}</span>
                            </div>
                        )}
                    </div>

                    {/* Search Bar */}
                    {!loading && categories.length > 0 && (
                        <div className="cat-search-box">
                            <i className="bi bi-search" />
                            <input
                                type="text"
                                placeholder="Search categories..."
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                                aria-label="Search categories"
                            />
                            {searchText && (
                                <button
                                    type="button"
                                    className="cat-search-clear"
                                    onClick={() => setSearchText("")}
                                    aria-label="Clear search"
                                >
                                    <i className="bi bi-x" />
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </header>

            <main className="container cat-main">
                {loading ? (
                    <div className="row g-4" aria-label="Loading categories">
                        {[1, 2, 3, 4, 5, 6].map((item) => (
                            <div className="col-md-6 col-lg-4" key={item}>
                                <div className="cat-skel-card">
                                    <div className="cat-skel cat-skel-icon mb-3" />
                                    <div className="cat-skel cat-skel-title mb-2" />
                                    <div className="cat-skel cat-skel-line w-100 mb-2" />
                                    <div className="cat-skel cat-skel-line w-75 mb-4" />
                                    <div className="cat-skel cat-skel-link" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : filteredCategories.length === 0 ? (
                    <div className="cat-empty text-center">
                        <div className="cat-empty-icon mx-auto mb-3">
                            <i className="bi bi-grid" />
                        </div>
                        <h4 className="fw-bold mb-2">
                            {categories.length === 0
                                ? "No Categories Available Yet"
                                : "No Matching Categories"}
                        </h4>
                        <p className="text-muted mb-4">
                            {categories.length === 0
                                ? "Check back soon as new event categories are added."
                                : "Try searching with a different keyword."}
                        </p>
                        {searchText ? (
                            <button
                                type="button"
                                className="btn cat-btn-primary"
                                onClick={() => setSearchText("")}
                            >
                                Clear Search
                            </button>
                        ) : (
                            <Link to="/dashboard" className="btn cat-btn-primary">
                                Back to Dashboard
                            </Link>
                        )}
                    </div>
                ) : (
                    <div className="row g-4">
                        {filteredCategories.map((category, index) => {
                            const accent = ACCENTS[index % ACCENTS.length];
                            const icon = getCategoryIcon(category.name);

                            return (
                                <div className="col-md-6 col-lg-4" key={category.id}>
                                    <Link
                                        to={`/events`}
                                        className={`cat-card cat-stripe-${accent} h-100`}
                                    >
                                        <div className="d-flex justify-content-between align-items-start mb-3">
                                            <span className={`cat-icon cat-accent-${accent}`}>
                                                <i className={`bi ${icon}`} />
                                            </span>
                                            <span className="cat-arrow-chip">
                                                <i className="bi bi-arrow-up-right" />
                                            </span>
                                        </div>

                                        <h5 className="cat-card-title">{category.name}</h5>

                                        <p className="cat-card-desc mb-0">
                                            {category.description ||
                                                "Explore exciting events in this category."}
                                        </p>

                                        <div className="cat-card-foot mt-auto">
                                            <span>Explore events</span>
                                            <i className="bi bi-arrow-right" />
                                        </div>
                                    </Link>
                                </div>
                            );
                        })}
                    </div>
                )}
            </main>
        </div>
    );
}

export default Categories;