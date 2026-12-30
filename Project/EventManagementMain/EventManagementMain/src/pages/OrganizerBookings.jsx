import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../api/axios";
import "../styles/OrganizerBookings.css";

function OrganizerBookings() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchText, setSearchText] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");

    useEffect(() => {
        const loadBookings = async () => {
            try {
                const response = await api.get("/bookings/organizer");
                setBookings(Array.isArray(response.data) ? response.data : []);
            } catch (error) {
                console.error("Error loading organizer bookings:", error);

                toast.error(
                    error.response?.data?.message || "Failed to load bookings"
                );
            } finally {
                setLoading(false);
            }
        };

        loadBookings();
    }, []);

    const formatDate = (date) => {
        if (!date) return "N/A";
        const parsed = new Date(date);
        if (Number.isNaN(parsed.getTime())) return date;

        return parsed.toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    const formatAmount = (amount) => {
        return Number(amount || 0).toLocaleString("en-IN", {
            style: "currency",
            currency: "INR"
        });
    };

    const confirmedBookings = bookings.filter((b) => b.status === "CONFIRMED");
    const cancelledCount = bookings.filter((b) => b.status === "CANCELLED").length;
    const totalTicketsSold = confirmedBookings.reduce(
        (sum, b) => sum + Number(b.quantity || 0),
        0
    );
    const totalRevenue = confirmedBookings.reduce(
        (sum, b) => sum + Number(b.totalAmount || 0),
        0
    );

    const filteredBookings = bookings.filter((booking) => {
        const matchesStatus =
            statusFilter === "ALL" || booking.status === statusFilter;

        const q = searchText.trim().toLowerCase();
        const matchesSearch =
            !q ||
            String(booking.id || "").includes(q) ||
            String(booking.eventTitle || "").toLowerCase().includes(q) ||
            String(booking.venue || "").toLowerCase().includes(q);

        return matchesStatus && matchesSearch;
    });

    const filteredTicketsTotal = filteredBookings.reduce(
        (sum, b) => sum + Number(b.quantity || 0),
        0
    );
    const filteredAmountTotal = filteredBookings.reduce(
        (sum, b) => sum + Number(b.totalAmount || 0),
        0
    );

    return (
        <div className="ob-page">
            {/* Dark Glass Navbar */}
            <nav className="navbar navbar-dark sticky-top ob-navbar">
                <div className="container">
                    <Link to="/dashboard" className="navbar-brand ob-brand">
                        <span className="ob-brand-mark">
                            <i className="bi bi-ticket-perforated-fill" />
                        </span>
                        Event Management
                    </Link>

                    <div className="d-flex align-items-center gap-2">
                        <Link
                            to="/organizer/events"
                            className="btn ob-nav-ghost btn-sm d-none d-md-inline-flex"
                        >
                            <i className="bi bi-calendar-event me-1" />
                            My Events
                        </Link>
                        <Link
                            to="/organizer/analytics"
                            className="btn ob-nav-ghost btn-sm d-none d-sm-inline-flex"
                        >
                            <i className="bi bi-bar-chart-line me-1" />
                            Analytics
                        </Link>
                        <Link to="/dashboard" className="btn ob-nav-white btn-sm">
                            <i className="bi bi-arrow-left me-1" />
                            Dashboard
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Dark Hero Header (100% Offline) */}
            <header className="ob-hero">
                <div className="ob-hero-glow" aria-hidden="true" />
                <div className="ob-hero-scene" aria-hidden="true" />

                <div className="container ob-hero-inner">
                    <div className="d-flex justify-content-between align-items-end flex-wrap gap-3">
                        <div>
                            <span className="ob-hero-pill">
                                <i className="bi bi-briefcase-fill me-2" />
                                Organizer Panel
                            </span>
                            <h1 className="ob-hero-title mb-1">Event Bookings</h1>
                            <p className="ob-hero-sub mb-0">
                                View and track all reservations made for your events.
                            </p>
                        </div>

                        <Link to="/dashboard" className="btn ob-hero-btn">
                            <i className="bi bi-arrow-left me-2" />
                            Back to Dashboard
                        </Link>
                    </div>
                </div>
            </header>

            <main className="container ob-main">
                {/* 4 Overlapping KPI Summary Cards */}
                <section className="row g-4 mb-4">
                    <div className="col-md-6 col-xl-3">
                        <div className="ob-kpi ob-kpi-indigo h-100">
                            <div className="d-flex justify-content-between align-items-start">
                                <div>
                                    <p className="ob-kpi-label">Total Bookings</p>
                                    <h3 className="ob-kpi-value">{bookings.length}</h3>
                                </div>
                                <span className="ob-kpi-icon ob-accent-indigo">
                                    <i className="bi bi-ticket-perforated-fill" />
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="col-md-6 col-xl-3">
                        <div className="ob-kpi ob-kpi-teal h-100">
                            <div className="d-flex justify-content-between align-items-start">
                                <div>
                                    <p className="ob-kpi-label">Confirmed</p>
                                    <h3 className="ob-kpi-value text-success">
                                        {confirmedBookings.length}
                                    </h3>
                                </div>
                                <span className="ob-kpi-icon ob-accent-teal">
                                    <i className="bi bi-check-circle-fill" />
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="col-md-6 col-xl-3">
                        <div className="ob-kpi ob-kpi-amber h-100">
                            <div className="d-flex justify-content-between align-items-start">
                                <div>
                                    <p className="ob-kpi-label">Tickets Sold</p>
                                    <h3 className="ob-kpi-value">{totalTicketsSold}</h3>
                                </div>
                                <span className="ob-kpi-icon ob-accent-amber">
                                    <i className="bi bi-people-fill" />
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="col-md-6 col-xl-3">
                        <div className="ob-kpi ob-kpi-violet h-100">
                            <div className="d-flex justify-content-between align-items-start">
                                <div>
                                    <p className="ob-kpi-label">Revenue</p>
                                    <h3 className="ob-kpi-value">
                                        {formatAmount(totalRevenue)}
                                    </h3>
                                </div>
                                <span className="ob-kpi-icon ob-accent-violet">
                                    <i className="bi bi-currency-rupee" />
                                </span>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Bookings Table Card */}
                <section className="ob-card overflow-hidden">
                    <div className="ob-card-head">
                        <div className="d-flex align-items-center gap-3">
                            <span className="ob-head-icon">
                                <i className="bi bi-ticket-detailed-fill" />
                            </span>
                            <div>
                                <h5 className="fw-bold mb-0">All Event Bookings</h5>
                                <small className="text-muted">
                                    Search and filter reservations for your events
                                </small>
                            </div>
                        </div>

                        <span className="ob-count-pill">
                            {filteredBookings.length} of {bookings.length} Bookings
                        </span>
                    </div>

                    {/* Search & Filter Toolbar */}
                    <div className="ob-toolbar">
                        <div className="ob-search-box">
                            <i className="bi bi-search" />
                            <input
                                type="text"
                                placeholder="Search by ID, event or venue..."
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                            />
                            {searchText && (
                                <button
                                    type="button"
                                    className="ob-search-clear"
                                    onClick={() => setSearchText("")}
                                    aria-label="Clear search"
                                >
                                    <i className="bi bi-x" />
                                </button>
                            )}
                        </div>

                        <div className="ob-filter-pills">
                            <button
                                type="button"
                                className={`ob-filter-pill ${
                                    statusFilter === "ALL" ? "is-active" : ""
                                }`}
                                onClick={() => setStatusFilter("ALL")}
                            >
                                All ({bookings.length})
                            </button>
                            <button
                                type="button"
                                className={`ob-filter-pill is-green ${
                                    statusFilter === "CONFIRMED" ? "is-active" : ""
                                }`}
                                onClick={() => setStatusFilter("CONFIRMED")}
                            >
                                Confirmed ({confirmedBookings.length})
                            </button>
                            <button
                                type="button"
                                className={`ob-filter-pill is-red ${
                                    statusFilter === "CANCELLED" ? "is-active" : ""
                                }`}
                                onClick={() => setStatusFilter("CANCELLED")}
                            >
                                Cancelled ({cancelledCount})
                            </button>
                        </div>
                    </div>

                    {loading ? (
                        <div className="text-center py-5">
                            <div className="spinner-border ob-spinner" role="status" />
                            <p className="text-muted mt-3 mb-0">Loading bookings...</p>
                        </div>
                    ) : filteredBookings.length === 0 ? (
                        <div className="text-center py-5 px-3">
                            <div className="ob-empty-icon mx-auto mb-3">
                                <i className="bi bi-calendar-x" />
                            </div>
                            <h5 className="fw-bold mb-1">No Bookings Found</h5>
                            <p className="text-muted small mb-0">
                                {bookings.length === 0
                                    ? "Your events do not have any bookings yet."
                                    : "Try clearing your search or switching the status filter."}
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="table-responsive">
                                <table className="table ob-table align-middle mb-0">
                                    <thead>
                                        <tr>
                                            <th>ID</th>
                                            <th>Event &amp; Venue</th>
                                            <th>Event Date</th>
                                            <th>Booking Date</th>
                                            <th className="text-center">Tickets</th>
                                            <th className="text-end">Total Amount</th>
                                            <th className="text-center">Status</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {filteredBookings.map((booking) => (
                                            <tr key={booking.id}>
                                                <td>
                                                    <span className="ob-id-pill">
                                                        #{booking.id}
                                                    </span>
                                                </td>

                                                <td>
                                                    <div className="ob-event-cell">
                                                        <strong>{booking.eventTitle}</strong>
                                                        <span>
                                                            <i className="bi bi-geo-alt-fill me-1" />
                                                            {booking.venue || "N/A"}
                                                        </span>
                                                    </div>
                                                </td>

                                                <td className="text-nowrap small">
                                                    <i className="bi bi-calendar3 me-1 text-muted" />
                                                    {formatDate(booking.eventDate)}
                                                </td>

                                                <td className="text-nowrap small">
                                                    {formatDate(booking.bookingDate)}
                                                </td>

                                                <td className="text-center">
                                                    <span className="ob-qty-pill">
                                                        ×{booking.quantity}
                                                    </span>
                                                </td>

                                                <td className="text-end fw-bold text-dark text-nowrap">
                                                    {formatAmount(booking.totalAmount)}
                                                </td>

                                                <td className="text-center">
                                                    <span
                                                        className={`ob-status-badge ${
                                                            booking.status === "CONFIRMED"
                                                                ? "is-confirmed"
                                                                : booking.status === "CANCELLED"
                                                                ? "is-cancelled"
                                                                : "is-default"
                                                        }`}
                                                    >
                                                        <span className="ob-dot" />
                                                        {booking.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <div className="ob-table-footer">
                                <span>
                                    Showing <strong>{filteredBookings.length}</strong>{" "}
                                    booking{filteredBookings.length !== 1 ? "s" : ""}
                                </span>
                                <div className="d-flex flex-wrap gap-3">
                                    <span>
                                        Total Tickets:{" "}
                                        <strong>{filteredTicketsTotal}</strong>
                                    </span>
                                    <span>
                                        Total Amount:{" "}
                                        <strong className="ob-text-primary">
                                            {formatAmount(filteredAmountTotal)}
                                        </strong>
                                    </span>
                                </div>
                            </div>
                        </>
                    )}
                </section>
            </main>
        </div>
    );
}

export default OrganizerBookings;