import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../api/axios";
import "../styles/Events.css";

function Events() {
    const [searchParams] = useSearchParams();

    const [events, setEvents] = useState([]);
    const [categories, setCategories] = useState([]);

    const [keyword, setKeyword] = useState(searchParams.get("search") || "");
    const [categoryId, setCategoryId] = useState("");
    const [venue, setVenue] = useState("");
    const [eventDate, setEventDate] = useState("");

    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [totalElements, setTotalElements] = useState(0);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        const loadCategories = async () => {
            try {
                const response = await api.get("/categories");

                if (active) {
                    setCategories(Array.isArray(response.data) ? response.data : []);
                }
            } catch (err) {
                console.error("Categories Error:", err);
            }
        };

        loadCategories();

        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        let active = true;

        const loadEvents = async () => {
            try {
                setLoading(true);

                const response = await api.get("/events", {
                    params: {
                        keyword: keyword.trim() || undefined,
                        categoryId: categoryId || undefined,
                        venue: venue.trim() || undefined,
                        eventDate: eventDate || undefined,
                        page: page,
                        size: 9
                    }
                });

                if (active) {
                    const content = response.data.content || [];
                    setEvents(content);
                    setTotalPages(response.data.totalPages || 0);
                    setTotalElements(
                        response.data.totalElements ?? content.length
                    );
                    setError("");
                }
            } catch (err) {
                console.error("Events Error:", err);

                if (active) {
                    setError(
                        err.response?.data?.detail ||
                        err.response?.data?.message ||
                        "Unable to load events."
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadEvents();

        return () => {
            active = false;
        };
    }, [keyword, categoryId, venue, eventDate, page]);

    const clearFilters = () => {
        setKeyword("");
        setCategoryId("");
        setVenue("");
        setEventDate("");
        setPage(0);
    };

    const formatDateTime = (dateValue) => {
        if (!dateValue) return "Date not available";
        const parsed = new Date(dateValue);
        if (Number.isNaN(parsed.getTime())) return dateValue;

        return parsed.toLocaleString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    const getDateBadge = (dateValue) => {
        if (!dateValue) return null;
        const parsed = new Date(dateValue);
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

    const selectedCategoryName = categories.find(
        (cat) => String(cat.id) === String(categoryId)
    )?.name;

    const hasActiveFilters = Boolean(
        keyword.trim() || categoryId || venue.trim() || eventDate
    );

    return (
        <div className="ev-page">
            {/* Dark Glass Navbar */}
            <nav className="navbar navbar-dark sticky-top ev-navbar">
                <div className="container">
                    <Link to="/dashboard" className="navbar-brand ev-brand">
                        <span className="ev-brand-mark">
                            <i className="bi bi-calendar-event-fill"></i>
                        </span>
                        Event Management
                    </Link>

                    <div className="d-flex align-items-center gap-2">
                        <Link to="/" className="btn ev-nav-ghost btn-sm d-none d-sm-inline-flex">
                            <i className="bi bi-house me-1"></i>
                            Home
                        </Link>
                        <Link to="/dashboard" className="btn ev-nav-white btn-sm">
                            <i className="bi bi-grid me-1"></i>
                            Dashboard
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Dark Hero Header (100% Offline) */}
            <header className="ev-hero">
                <div className="ev-hero-glow" aria-hidden="true"></div>
                <div className="ev-hero-scene" aria-hidden="true"></div>

                <div className="container ev-hero-inner">
                    <span className="ev-hero-pill">
                        <i className="bi bi-stars me-2"></i>
                        Browse all upcoming experiences
                    </span>

                    <div className="d-flex justify-content-between align-items-end flex-wrap gap-3">
                        <div>
                            <h1 className="ev-hero-title">Explore Events</h1>
                            <p className="ev-hero-sub mb-0">
                                Discover upcoming concerts, workshops, conferences and more.
                            </p>
                        </div>

                        {!loading && (
                            <div className="ev-result-badge">
                                <strong>{totalElements}</strong>
                                <span>event{totalElements !== 1 ? "s" : ""} found</span>
                            </div>
                        )}
                    </div>
                </div>
            </header>

            <main className="container ev-main">
                {/* Floating Search & Filter Card */}
                <section className="ev-filter-card mb-4">
                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                        <h5 className="ev-filter-title mb-0">
                            <span className="ev-filter-icon">
                                <i className="bi bi-funnel-fill"></i>
                            </span>
                            Search &amp; Filter Events
                        </h5>

                        {hasActiveFilters && (
                            <button
                                type="button"
                                className="btn ev-clear-link"
                                onClick={clearFilters}
                            >
                                <i className="bi bi-arrow-counterclockwise me-1"></i>
                                Reset all
                            </button>
                        )}
                    </div>

                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            setPage(0);
                        }}
                    >
                        <div className="row g-3">
                            <div className="col-md-6 col-lg-3">
                                <label htmlFor="evKeyword" className="ev-label">
                                    Event Name
                                </label>
                                <div className="ev-input-wrap">
                                    <i className="bi bi-search"></i>
                                    <input
                                        id="evKeyword"
                                        type="text"
                                        className="form-control ev-input"
                                        placeholder="Search event name..."
                                        value={keyword}
                                        onChange={(event) => {
                                            setKeyword(event.target.value);
                                            setPage(0);
                                        }}
                                    />
                                </div>
                            </div>

                            <div className="col-md-6 col-lg-3">
                                <label htmlFor="evCategory" className="ev-label">
                                    Category
                                </label>
                                <div className="ev-input-wrap">
                                    <i className="bi bi-tag-fill"></i>
                                    <select
                                        id="evCategory"
                                        className="form-select ev-input"
                                        value={categoryId}
                                        onChange={(event) => {
                                            setCategoryId(event.target.value);
                                            setPage(0);
                                        }}
                                    >
                                        <option value="">All Categories</option>
                                        {categories.map((category) => (
                                            <option key={category.id} value={category.id}>
                                                {category.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="col-md-6 col-lg-3">
                                <label htmlFor="evVenue" className="ev-label">
                                    Venue
                                </label>
                                <div className="ev-input-wrap">
                                    <i className="bi bi-geo-alt-fill"></i>
                                    <input
                                        id="evVenue"
                                        type="text"
                                        className="form-control ev-input"
                                        placeholder="Search by venue..."
                                        value={venue}
                                        onChange={(event) => {
                                            setVenue(event.target.value);
                                            setPage(0);
                                        }}
                                    />
                                </div>
                            </div>

                            <div className="col-md-6 col-lg-3">
                                <label htmlFor="evDate" className="ev-label">
                                    Event Date
                                </label>
                                <div className="ev-input-wrap">
                                    <i className="bi bi-calendar3"></i>
                                    <input
                                        id="evDate"
                                        type="date"
                                        className="form-control ev-input"
                                        value={eventDate}
                                        onChange={(event) => {
                                            setEventDate(event.target.value);
                                            setPage(0);
                                        }}
                                    />
                                </div>
                            </div>

                            <div className="col-12 d-flex flex-wrap gap-2 pt-1">
                                <button type="submit" className="btn ev-btn-primary">
                                    <i className="bi bi-search me-2"></i>
                                    Search Events
                                </button>

                                <button
                                    type="button"
                                    className="btn ev-btn-soft"
                                    onClick={clearFilters}
                                >
                                    <i className="bi bi-x-circle me-2"></i>
                                    Clear Filters
                                </button>
                            </div>
                        </div>
                    </form>

                    {/* Active Filter Tags */}
                    {hasActiveFilters && (
                        <div className="ev-active-tags mt-3">
                            {keyword.trim() && (
                                <button
                                    type="button"
                                    className="ev-tag"
                                    onClick={() => {
                                        setKeyword("");
                                        setPage(0);
                                    }}
                                >
                                    <span>Name: {keyword}</span>
                                    <i className="bi bi-x"></i>
                                </button>
                            )}
                            {categoryId && (
                                <button
                                    type="button"
                                    className="ev-tag"
                                    onClick={() => {
                                        setCategoryId("");
                                        setPage(0);
                                    }}
                                >
                                    <span>
                                        Category: {selectedCategoryName || categoryId}
                                    </span>
                                    <i className="bi bi-x"></i>
                                </button>
                            )}
                            {venue.trim() && (
                                <button
                                    type="button"
                                    className="ev-tag"
                                    onClick={() => {
                                        setVenue("");
                                        setPage(0);
                                    }}
                                >
                                    <span>Venue: {venue}</span>
                                    <i className="bi bi-x"></i>
                                </button>
                            )}
                            {eventDate && (
                                <button
                                    type="button"
                                    className="ev-tag"
                                    onClick={() => {
                                        setEventDate("");
                                        setPage(0);
                                    }}
                                >
                                    <span>Date: {eventDate}</span>
                                    <i className="bi bi-x"></i>
                                </button>
                            )}
                        </div>
                    )}
                </section>

                {/* Quick Category Chips */}
                {categories.length > 0 && (
                    <div className="ev-chips mb-4">
                        <button
                            type="button"
                            className={`ev-chip ${categoryId === "" ? "is-active" : ""}`}
                            onClick={() => {
                                setCategoryId("");
                                setPage(0);
                            }}
                        >
                            All Events
                        </button>

                        {categories.map((category) => (
                            <button
                                type="button"
                                key={category.id}
                                className={`ev-chip ${
                                    String(categoryId) === String(category.id)
                                        ? "is-active"
                                        : ""
                                }`}
                                onClick={() => {
                                    setCategoryId(String(category.id));
                                    setPage(0);
                                }}
                            >
                                {category.name}
                            </button>
                        ))}
                    </div>
                )}

                {/* Error Alert */}
                {error && (
                    <div className="ev-alert mb-4" role="alert">
                        <i className="bi bi-exclamation-triangle-fill me-2"></i>
                        <span>{error}</span>
                    </div>
                )}

                {/* Events Grid / Loading / Empty */}
                {loading ? (
                    <div className="row g-4" aria-label="Loading events">
                        {[1, 2, 3, 4, 5, 6].map((item) => (
                            <div className="col-md-6 col-lg-4" key={item}>
                                <div className="ev-skel-card">
                                    <div className="ev-skel ev-skel-img"></div>
                                    <div className="p-4">
                                        <div className="ev-skel ev-skel-pill mb-3"></div>
                                        <div className="ev-skel ev-skel-title mb-3"></div>
                                        <div className="ev-skel ev-skel-line w-100 mb-2"></div>
                                        <div className="ev-skel ev-skel-line w-75 mb-4"></div>
                                        <div className="ev-skel ev-skel-btn"></div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : events.length === 0 ? (
                    <div className="ev-empty text-center">
                        <div className="ev-empty-icon mx-auto mb-3">
                            <i className="bi bi-calendar-x"></i>
                        </div>
                        <h4 className="fw-bold mb-2">No Events Found</h4>
                        <p className="text-muted mb-4">
                            No events match your current filters. Try changing or clearing them.
                        </p>
                        {hasActiveFilters && (
                            <button
                                type="button"
                                className="btn ev-btn-primary"
                                onClick={clearFilters}
                            >
                                <i className="bi bi-arrow-counterclockwise me-2"></i>
                                Clear Filters
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="row g-4">
                        {events.map((event) => {
                            const badge = getDateBadge(event.eventDate);
                            const available = Number(event.availableTickets ?? 0);
                            const isSoldOut = available <= 0;
                            const isLowStock = !isSoldOut && available <= 10;

                            return (
                                <div className="col-md-6 col-lg-4" key={event.id}>
                                    <article className="ev-card h-100">
                                        <div className="ev-card-media">
                                            {event.imageUrl ? (
                                                <img
                                                    src={event.imageUrl}
                                                    alt={event.title}
                                                    loading="lazy"
                                                />
                                            ) : (
                                                <div className="ev-card-placeholder">
                                                    <i className="bi bi-calendar-event"></i>
                                                </div>
                                            )}

                                            {badge && (
                                                <div className="ev-date-badge">
                                                    <span className="ev-date-day">
                                                        {badge.day}
                                                    </span>
                                                    <span className="ev-date-month">
                                                        {badge.month}
                                                    </span>
                                                </div>
                                            )}

                                            <span
                                                className={`ev-stock-badge ${
                                                    isSoldOut
                                                        ? "is-sold"
                                                        : isLowStock
                                                        ? "is-low"
                                                        : "is-ok"
                                                }`}
                                            >
                                                {isSoldOut
                                                    ? "Sold Out"
                                                    : isLowStock
                                                    ? `Only ${available} left`
                                                    : `${available} left`}
                                            </span>

                                            <span className="ev-price-tag">
                                                {formatPrice(event.ticketPrice)}
                                            </span>
                                        </div>

                                        <div className="ev-card-body">
                                            <span className="ev-category-tag">
                                                {event.categoryName || "General"}
                                            </span>

                                            <h5 className="ev-card-title">{event.title}</h5>

                                            <p className="ev-card-desc">
                                                {event.description ||
                                                    "Event details coming soon."}
                                            </p>

                                            <div className="ev-meta-list">
                                                <div className="ev-meta">
                                                    <i className="bi bi-geo-alt-fill"></i>
                                                    <span>
                                                        {event.venue || "Venue TBA"}
                                                    </span>
                                                </div>
                                                <div className="ev-meta">
                                                    <i className="bi bi-calendar3"></i>
                                                    <span>
                                                        {formatDateTime(event.eventDate)}
                                                    </span>
                                                </div>
                                                <div className="ev-meta">
                                                    <i className="bi bi-ticket-perforated-fill"></i>
                                                    <span>
                                                        {available} tickets available
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="ev-card-footer mt-auto">
                                                <div>
                                                    <small className="ev-price-label">
                                                        Price
                                                    </small>
                                                    <strong className="ev-price-value">
                                                        {formatPrice(event.ticketPrice)}
                                                    </strong>
                                                </div>

                                                <Link
                                                    to={`/events/${event.id}`}
                                                    className="ev-detail-btn"
                                                >
                                                    View Details
                                                    <i className="bi bi-arrow-right ms-2"></i>
                                                </Link>
                                            </div>
                                        </div>
                                    </article>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && !loading && (
                    <nav className="ev-pagination mt-5" aria-label="Events pagination">
                        <button
                            type="button"
                            className="ev-page-btn"
                            disabled={page === 0}
                            onClick={() => setPage((value) => value - 1)}
                        >
                            <i className="bi bi-chevron-left me-1"></i>
                            Previous
                        </button>

                        <span className="ev-page-info">
                            Page <strong>{page + 1}</strong> of <strong>{totalPages}</strong>
                        </span>

                        <button
                            type="button"
                            className="ev-page-btn"
                            disabled={page + 1 >= totalPages}
                            onClick={() => setPage((value) => value + 1)}
                        >
                            Next
                            <i className="bi bi-chevron-right ms-1"></i>
                        </button>
                    </nav>
                )}
            </main>
        </div>
    );
}

export default Events;