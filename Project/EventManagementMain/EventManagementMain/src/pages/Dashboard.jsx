import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { toast } from "react-toastify";
import "../styles/Dashboard.css";

import {
    ResponsiveContainer,
    BarChart,
    Bar,
    AreaChart,
    Area,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend
} from "recharts";

function formatDate(date) {
    if (!date) return "N/A";

    return new Date(date).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}

function formatCurrency(amount) {
    return Number(amount || 0).toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    });
}

function formatCompactCurrency(amount) {
    const num = Number(amount || 0);
    if (num >= 100000) return `₹${(num / 100000).toFixed(1)}L`;
    if (num >= 1000) return `₹${(num / 1000).toFixed(1)}k`;
    return `₹${num}`;
}

function getInitials(name) {
    if (!name) return "U";
    const parts = String(name).trim().split(/\s+/);
    return parts
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() || "")
        .join("");
}

function CustomChartTooltip({ active, payload, label, isCurrency = false }) {
    if (!active || !payload || !payload.length) return null;

    return (
        <div className="db-tooltip">
            {label && <div className="db-tooltip-label">{label}</div>}
            {payload.map((entry, idx) => (
                <div className="db-tooltip-row" key={idx}>
                    <span
                        className="db-tooltip-dot"
                        style={{ backgroundColor: entry.color || "#6366f1" }}
                    />
                    <span className="db-tooltip-name">{entry.name}:</span>
                    <strong className="db-tooltip-val">
                        {isCurrency ? formatCurrency(entry.value) : entry.value}
                    </strong>
                </div>
            ))}
        </div>
    );
}

function Dashboard() {
    const navigate = useNavigate();

    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [retry, setRetry] = useState(0);
    const [bookings, setBookings] = useState([]);
    const [payments, setPayments] = useState([]);

    const [bookingSearch, setBookingSearch] = useState("");
    const [bookingFilter, setBookingFilter] = useState("ALL");

    const [analytics, setAnalytics] = useState({
        monthlyRevenue: [],
        monthlyBookings: [],
        bookingStatus: [],
        paymentStatus: []
    });

    const [adminLoading, setAdminLoading] = useState(false);
    const [adminError, setAdminError] = useState("");

    useEffect(() => {
        let active = true;

        const loadProfile = async () => {
            try {
                const response = await api.get("/user/profile");

                if (active) {
                    setProfile(response.data);
                    setError("");
                }
            } catch (err) {
                console.error("Dashboard profile error:", err);

                if (!active) return;

                if (
                    err.response?.status === 401 ||
                    err.response?.status === 403
                ) {
                    localStorage.removeItem("token");
                    localStorage.removeItem("user");
                    navigate("/login", { replace: true });
                } else {
                    setError(
                        err.response?.data?.message ||
                        "Unable to load your profile. Please try again."
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadProfile();

        return () => {
            active = false;
        };
    }, [navigate, retry]);

    const isAdmin = profile?.role === "ADMIN";
    const isOrganizer = profile?.role === "ORGANIZER";

    // Load Admin dashboard data
    useEffect(() => {
        if (!isAdmin) return;

        let active = true;

        const loadAdminData = async () => {
            setAdminLoading(true);
            setAdminError("");

            try {
                const results = await Promise.allSettled([
                    api.get("/admin/dashboard/summary"),
                    api.get("/admin/bookings"),
                    api.get("/admin/payments"),
                    api.get("/admin/analytics")
                ]);

                if (!active) return;

                const [
                    summaryResult,
                    bookingsResult,
                    paymentsResult,
                    analyticsResult
                ] = results;

                if (summaryResult.status === "fulfilled") {
                    // eslint-disable-next-line no-undef
                    setSummary(summaryResult.value.data);
                } else {
                    console.error("Admin summary error:", summaryResult.reason);
                }

                if (bookingsResult.status === "fulfilled") {
                    setBookings(bookingsResult.value.data || []);
                } else {
                    console.error("Admin bookings error:", bookingsResult.reason);
                }

                if (paymentsResult.status === "fulfilled") {
                    setPayments(paymentsResult.value.data || []);
                } else {
                    console.error("Admin payments error:", paymentsResult.reason);
                }

                if (analyticsResult.status === "fulfilled") {
                    setAnalytics({
                        monthlyRevenue: analyticsResult.value.data.monthlyRevenue || [],
                        monthlyBookings: analyticsResult.value.data.monthlyBookings || [],
                        bookingStatus: analyticsResult.value.data.bookingStatus || [],
                        paymentStatus: analyticsResult.value.data.paymentStatus || []
                    });
                } else {
                    console.error("Admin analytics error:", analyticsResult.reason);
                }

                const hasError = results.some(
                    (result) => result.status === "rejected"
                );

                if (hasError) {
                    setAdminError(
                        "Some Admin dashboard information could not be loaded. Please check the console."
                    );
                }
            } catch (err) {
                console.error("Admin dashboard error:", err);

                if (active) {
                    setAdminError(
                        "Unable to load Admin dashboard information."
                    );
                }
            } finally {
                if (active) {
                    setAdminLoading(false);
                }
            }
        };

        loadAdminData();

        return () => {
            active = false;
        };
    }, [isAdmin]);


    // Logout
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        toast.success("Logged out successfully");

        navigate("/login", { replace: true });
    };

    if (loading) {
        return (
            <div className="db-page db-state-wrap">
                <div className="db-state-card text-center">
                    <div className="spinner-border db-spinner" role="status" />
                    <p className="mt-3 mb-0 fw-semibold text-muted">
                        Loading your dashboard...
                    </p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="db-page db-state-wrap">
                <div className="db-state-card text-center">
                    <div className="db-error-icon mx-auto mb-3">
                        <i className="bi bi-exclamation-triangle-fill" />
                    </div>
                    <h4 className="fw-bold mb-2">Something went wrong</h4>
                    <p className="text-muted mb-4">{error}</p>
                    <button
                        className="btn db-pill-btn db-pill-primary px-4"
                        onClick={() => {
                            setLoading(true);
                            setRetry((value) => value + 1);
                        }}
                    >
                        <i className="bi bi-arrow-clockwise me-2" />
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    if (!profile) return null;

    const getBookingStatusColor = (status) => {
        if (status === "CONFIRMED") return "#10b981";
        if (status === "CANCELLED") return "#ef4444";
        return "#6366f1";
    };

    const getPaymentStatusColor = (status) => {
        if (status === "SUCCESS") return "#10b981";
        if (status === "FAILED") return "#ef4444";
        return "#f59e0b";
    };

    // Computed analytics totals for sleek chart headers & donut centers
    const totalChartRevenue = analytics.monthlyRevenue.reduce(
        (sum, item) => sum + Number(item.revenue || 0),
        0
    );
    const totalChartBookings = analytics.monthlyBookings.reduce(
        (sum, item) => sum + Number(item.bookings || 0),
        0
    );
    const totalBookingStatusCount = analytics.bookingStatus.reduce(
        (sum, item) => sum + Number(item.count || 0),
        0
    );
    const totalPaymentStatusCount = analytics.paymentStatus.reduce(
        (sum, item) => sum + Number(item.count || 0),
        0
    );

    // Booking table filter + search
    const confirmedCount = bookings.filter((b) => b.status === "CONFIRMED").length;
    const cancelledCount = bookings.filter((b) => b.status === "CANCELLED").length;

    const filteredBookings = bookings.filter((booking) => {
        const matchesStatus =
            bookingFilter === "ALL" || booking.status === bookingFilter;
        const q = bookingSearch.trim().toLowerCase();
        const matchesQuery =
            !q ||
            String(booking.id || "").includes(q) ||
            String(booking.eventTitle || "").toLowerCase().includes(q) ||
            String(booking.venue || "").toLowerCase().includes(q);
        return matchesStatus && matchesQuery;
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
        <div className="db-page">
            {/* Dark Glass Navbar */}
            <nav className="navbar navbar-dark sticky-top db-navbar">
                <div className="container">
                    <Link className="navbar-brand db-brand" to="/dashboard">
                        <span className="db-brand-mark">
                            <i className="bi bi-calendar-event-fill" />
                        </span>
                        Event Management
                    </Link>

                    <div className="d-flex align-items-center gap-2 gap-sm-3">
                        <Link
                            to="/"
                            className="btn db-nav-ghost btn-sm d-none d-md-inline-flex"
                        >
                            <i className="bi bi-house me-1" />
                            Home
                        </Link>
                        <Link
                            to="/events"
                            className="btn db-nav-ghost btn-sm d-none d-md-inline-flex"
                        >
                            <i className="bi bi-compass me-1" />
                            Events
                        </Link>

                        <div className="db-user-pill d-none d-sm-inline-flex">
                            <span className="db-avatar">{getInitials(profile.name)}</span>
                            <span className="db-user-name">Hello, {profile.name}</span>
                        </div>

                        <button
                            className="btn db-nav-white btn-sm"
                            onClick={handleLogout}
                        >
                            <i className="bi bi-box-arrow-right me-1" />
                            Logout
                        </button>
                    </div>
                </div>
            </nav>

            {/* Welcome Hero Header (100% Offline) */}
            <header className="db-hero">
                <div className="db-hero-glow" aria-hidden="true" />
                <div className="db-hero-scene" aria-hidden="true" />

                <div className="container db-hero-inner">
                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
                        <div>
                            <div className="d-flex align-items-center flex-wrap gap-2 mb-2">
                                <span
                                    className={`db-role-pill ${
                                        isAdmin
                                            ? "is-admin"
                                            : isOrganizer
                                            ? "is-organizer"
                                            : "is-user"
                                    }`}
                                >
                                    <i className="bi bi-shield-check me-1" />
                                    {profile.role}
                                </span>
                                <span className="db-status-chip">
                                    <span
                                        className={`db-status-dot ${
                                            profile.active ? "is-on" : "is-off"
                                        }`}
                                    />
                                    {profile.active ? "Active Account" : "Inactive"}
                                </span>
                            </div>

                            <h1 className="db-hero-title mb-1">
                                Welcome,{" "}
                                <span className="db-text-gradient">{profile.name}!</span>
                            </h1>
                            <p className="db-hero-sub mb-0">
                                Manage your events, track bookings and explore available
                                categories.
                            </p>
                        </div>

                        <div className="d-flex flex-wrap gap-2">
                            <Link to="/events" className="btn db-btn-amber">
                                <i className="bi bi-compass me-2" />
                                Browse Events
                            </Link>
                            <Link to="/my-bookings" className="btn db-btn-glass">
                                <i className="bi bi-ticket-perforated me-2" />
                                My Bookings
                            </Link>
                        </div>
                    </div>
                </div>
            </header>

            <main className="container db-main">
                {/* Admin KPI Cards + Management Action Tiles */}
                {isAdmin && (
                    <section className="mb-4">
                        {adminLoading && (
                            <div className="db-card text-center py-4 mb-4">
                                <div className="spinner-border db-spinner" />
                                <p className="mt-2 mb-0 text-muted">
                                    Loading Admin information...
                                </p>
                            </div>
                        )}

                        {adminError && (
                            <div className="db-alert is-warn mb-4" role="alert">
                                <i className="bi bi-exclamation-triangle-fill me-2" />
                                <span>{adminError}</span>
                            </div>
                        )}

                   

                        {/* Upgraded Admin Action Tile Buttons */}
                        <div className="db-card p-4 mt-4">
                            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                                <div>
                                    <span className="db-eyebrow">Admin Controls</span>
                                    <h4 className="fw-bold mt-2 mb-0">
                                        <i className="bi bi-speedometer2 me-2 db-text-primary" />
                                        Admin Dashboard
                                    </h4>
                                </div>
                                <small className="text-muted">
                                    Quickly manage your platform
                                </small>
                            </div>

                            <div className="db-action-grid">
                                <Link
                                    to="/admin/events"
                                    className="db-action-tile db-tile-indigo"
                                >
                                    <span className="db-tile-icon db-accent-indigo">
                                        <i className="bi bi-calendar-plus-fill" />
                                    </span>
                                    <span className="db-tile-body">
                                        <strong>Manage Events</strong>
                                        <small>Create, edit &amp; update</small>
                                    </span>
                                    <i className="bi bi-arrow-right db-tile-arrow" />
                                </Link>

                                <Link
                                    to="/admin/categories"
                                    className="db-action-tile db-tile-violet"
                                >
                                    <span className="db-tile-icon db-accent-violet">
                                        <i className="bi bi-grid-fill" />
                                    </span>
                                    <span className="db-tile-body">
                                        <strong>Manage Categories</strong>
                                        <small>Organize event types</small>
                                    </span>
                                    <i className="bi bi-arrow-right db-tile-arrow" />
                                </Link>

                                <Link
                                    to="/admin/users"
                                    className="db-action-tile db-tile-teal"
                                >
                                    <span className="db-tile-icon db-accent-teal">
                                        <i className="bi bi-people-fill" />
                                    </span>
                                    <span className="db-tile-body">
                                        <strong>Manage Users</strong>
                                        <small>Roles &amp; active status</small>
                                    </span>
                                    <i className="bi bi-arrow-right db-tile-arrow" />
                                </Link>


                            </div>
                        </div>
                    </section>
                )}

                {/* Organizer Dashboard */}
                {isOrganizer && (
                    <section className="mb-4">
                        <div className="db-card db-organizer-card p-4">
                            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
                                <div className="d-flex align-items-center gap-3">
                                    <span className="db-kpi-icon db-accent-indigo">
                                        <i className="bi bi-calendar-event-fill" />
                                    </span>
                                    <div>
                                        <span className="db-eyebrow">Organizer Panel</span>
                                        <h3 className="fw-bold mb-1 mt-1">
                                            Organizer Dashboard
                                        </h3>
                                        <p className="text-muted mb-0 small">
                                            Create events and manage their bookings.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="db-action-grid">
                                <Link
                                    to="/organizer/events"
                                    className="db-action-tile db-tile-indigo"
                                >
                                    <span className="db-tile-icon db-accent-indigo">
                                        <i className="bi bi-calendar-plus-fill" />
                                    </span>
                                    <span className="db-tile-body">
                                        <strong>Manage My Events</strong>
                                        <small>Add &amp; edit your events</small>
                                    </span>
                                    <i className="bi bi-arrow-right db-tile-arrow" />
                                </Link>

                                <Link
                                    to="/organizer/bookings"
                                    className="db-action-tile db-tile-teal"
                                >
                                    <span className="db-tile-icon db-accent-teal">
                                        <i className="bi bi-ticket-perforated-fill" />
                                    </span>
                                    <span className="db-tile-body">
                                        <strong>View Event Bookings</strong>
                                        <small>See attendee lists</small>
                                    </span>
                                    <i className="bi bi-arrow-right db-tile-arrow" />
                                </Link>

                                <Link
                                    to="/organizer/analytics"
                                    className="db-action-tile db-tile-amber"
                                >
                                    <span className="db-tile-icon db-accent-amber">
                                        <i className="bi bi-bar-chart-line-fill" />
                                    </span>
                                    <span className="db-tile-body">
                                        <strong>View Analytics</strong>
                                        <small>Track performance</small>
                                    </span>
                                    <i className="bi bi-arrow-right db-tile-arrow" />
                                </Link>

                            </div>
                        </div>
                    </section>
                )}

                {/* User Profile Cards */}
                <section className="row g-4 mb-4">
                    <div className="col-md-4">
                        <div className="db-card db-info-card h-100 p-4">
                            <div className="db-mini-icon db-tint-indigo mb-3">
                                <i className="bi bi-person-circle" />
                            </div>
                            <h5 className="fw-bold mb-2">My Profile</h5>
                            <p className="fw-semibold text-dark mb-1">{profile.name}</p>
                            <p className="text-muted small mb-0">{profile.email}</p>
                        </div>
                    </div>

                    <div className="col-md-4">
                        <div className="db-card db-info-card h-100 p-4">
                            <div className="db-mini-icon db-tint-teal mb-3">
                                <i className="bi bi-shield-check" />
                            </div>
                            <h5 className="fw-bold mb-2">Account Role</h5>
                            <span
                                className={`db-table-badge ${
                                    isAdmin
                                        ? "is-danger"
                                        : isOrganizer
                                        ? "is-warning"
                                        : "is-primary"
                                }`}
                            >
                                <span className="db-badge-dot" />
                                {profile.role}
                            </span>
                            <p className="text-muted small mt-2 mb-0">
                                Account status:{" "}
                                <strong className="text-dark">
                                    {profile.active ? "Active" : "Inactive"}
                                </strong>
                            </p>
                        </div>
                    </div>

                    <div className="col-md-4">
                        <div className="db-card db-info-card h-100 p-4">
                            <div className="db-mini-icon db-tint-amber mb-3">
                                <i className="bi bi-calendar2-week" />
                            </div>
                            <h5 className="fw-bold mb-2">Events</h5>
                            <p className="text-muted small mb-3">
                                Explore event categories and discover exciting upcoming events.
                            </p>
                            <Link to="/categories" className="btn db-pill-btn db-pill-soft btn-sm">
                                View Categories
                                <i className="bi bi-arrow-right ms-2" />
                            </Link>
                        </div>
                    </div>
                </section>

                {/* Upgraded Admin Analytics & Reports */}
                {isAdmin && (
                    <section className="mb-4">
                        <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-3">
                            <div>
                                <span className="db-eyebrow">
                                    <i className="bi bi-graph-up-arrow me-1" />
                                    Insights &amp; Trends
                                </span>
                                <h3 className="fw-bold mt-2 mb-0">
                                    Analytics &amp; Reports
                                </h3>
                            </div>
                            <small className="text-muted">
                                Live visual summary of revenue, bookings &amp; payments
                            </small>
                        </div>

                        <div className="row g-4">
                            {/* Monthly Revenue BarChart with Gradient */}
                            <div className="col-lg-6">
                                <div className="db-chart-card h-100">
                                    <div className="db-chart-head">
                                        <div className="d-flex align-items-center gap-3">
                                            <span className="db-chart-icon db-tint-indigo">
                                                <i className="bi bi-bar-chart-fill" />
                                            </span>
                                            <div>
                                                <h5 className="db-chart-title mb-0">
                                                    Monthly Revenue
                                                </h5>
                                                <small className="text-muted">
                                                    Revenue earned per month
                                                </small>
                                            </div>
                                        </div>
                                        <span className="db-chart-stat is-indigo">
                                            {formatCompactCurrency(totalChartRevenue)}
                                        </span>
                                    </div>

                                    {analytics.monthlyRevenue.length === 0 ? (
                                        <div className="db-chart-empty">
                                            <i className="bi bi-bar-chart me-2" />
                                            No revenue data yet
                                        </div>
                                    ) : (
                                        <ResponsiveContainer width="100%" height={290}>
                                            <BarChart
                                                data={analytics.monthlyRevenue}
                                                margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
                                            >
                                                <defs>
                                                    <linearGradient
                                                        id="ehRevenueGrad"
                                                        x1="0"
                                                        y1="0"
                                                        x2="0"
                                                        y2="1"
                                                    >
                                                        <stop
                                                            offset="0%"
                                                            stopColor="#8b5cf6"
                                                            stopOpacity={1}
                                                        />
                                                        <stop
                                                            offset="100%"
                                                            stopColor="#6366f1"
                                                            stopOpacity={0.85}
                                                        />
                                                    </linearGradient>
                                                </defs>
                                                <CartesianGrid
                                                    strokeDasharray="4 4"
                                                    vertical={false}
                                                    stroke="#e5e7eb"
                                                />
                                                <XAxis
                                                    dataKey="month"
                                                    axisLine={false}
                                                    tickLine={false}
                                                    tick={{ fill: "#6b7280", fontSize: 12 }}
                                                />
                                                <YAxis
                                                    axisLine={false}
                                                    tickLine={false}
                                                    tickFormatter={formatCompactCurrency}
                                                    tick={{ fill: "#6b7280", fontSize: 12 }}
                                                />
                                                <Tooltip
                                                    cursor={{ fill: "rgba(99, 102, 241, 0.06)" }}
                                                    content={
                                                        <CustomChartTooltip isCurrency />
                                                    }
                                                />
                                                <Bar
                                                    dataKey="revenue"
                                                    name="Revenue"
                                                    fill="url(#ehRevenueGrad)"
                                                    radius={[10, 10, 0, 0]}
                                                    maxBarSize={46}
                                                />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    )}
                                </div>
                            </div>

                            {/* Monthly Bookings Smooth AreaChart */}
                            <div className="col-lg-6">
                                <div className="db-chart-card h-100">
                                    <div className="db-chart-head">
                                        <div className="d-flex align-items-center gap-3">
                                            <span className="db-chart-icon db-tint-teal">
                                                <i className="bi bi-graph-up" />
                                            </span>
                                            <div>
                                                <h5 className="db-chart-title mb-0">
                                                    Monthly Bookings
                                                </h5>
                                                <small className="text-muted">
                                                    Booking growth over time
                                                </small>
                                            </div>
                                        </div>
                                        <span className="db-chart-stat is-teal">
                                            {totalChartBookings} total
                                        </span>
                                    </div>

                                    {analytics.monthlyBookings.length === 0 ? (
                                        <div className="db-chart-empty">
                                            <i className="bi bi-graph-up me-2" />
                                            No booking data yet
                                        </div>
                                    ) : (
                                        <ResponsiveContainer width="100%" height={290}>
                                            <AreaChart
                                                data={analytics.monthlyBookings}
                                                margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
                                            >
                                                <defs>
                                                    <linearGradient
                                                        id="ehBookingsGrad"
                                                        x1="0"
                                                        y1="0"
                                                        x2="0"
                                                        y2="1"
                                                    >
                                                        <stop
                                                            offset="0%"
                                                            stopColor="#10b981"
                                                            stopOpacity={0.32}
                                                        />
                                                        <stop
                                                            offset="100%"
                                                            stopColor="#10b981"
                                                            stopOpacity={0.02}
                                                        />
                                                    </linearGradient>
                                                </defs>
                                                <CartesianGrid
                                                    strokeDasharray="4 4"
                                                    vertical={false}
                                                    stroke="#e5e7eb"
                                                />
                                                <XAxis
                                                    dataKey="month"
                                                    axisLine={false}
                                                    tickLine={false}
                                                    tick={{ fill: "#6b7280", fontSize: 12 }}
                                                />
                                                <YAxis
                                                    allowDecimals={false}
                                                    axisLine={false}
                                                    tickLine={false}
                                                    tick={{ fill: "#6b7280", fontSize: 12 }}
                                                />
                                                <Tooltip content={<CustomChartTooltip />} />
                                                <Area
                                                    type="monotone"
                                                    dataKey="bookings"
                                                    name="Bookings"
                                                    stroke="#10b981"
                                                    strokeWidth={3}
                                                    fill="url(#ehBookingsGrad)"
                                                    dot={{
                                                        r: 4,
                                                        fill: "#fff",
                                                        stroke: "#10b981",
                                                        strokeWidth: 2.5
                                                    }}
                                                    activeDot={{
                                                        r: 7,
                                                        fill: "#10b981",
                                                        stroke: "#d1fae5",
                                                        strokeWidth: 4
                                                    }}
                                                />
                                            </AreaChart>
                                        </ResponsiveContainer>
                                    )}
                                </div>
                            </div>

                            {/* Booking Status Donut Chart with Center Total */}
                            <div className="col-lg-6">
                                <div className="db-chart-card h-100">
                                    <div className="db-chart-head">
                                        <div className="d-flex align-items-center gap-3">
                                            <span className="db-chart-icon db-tint-amber">
                                                <i className="bi bi-pie-chart-fill" />
                                            </span>
                                            <div>
                                                <h5 className="db-chart-title mb-0">
                                                    Booking Status
                                                </h5>
                                                <small className="text-muted">
                                                    Confirmed vs cancelled ratio
                                                </small>
                                            </div>
                                        </div>
                                        <span className="db-chart-stat is-amber">
                                            {totalBookingStatusCount} records
                                        </span>
                                    </div>

                                    {analytics.bookingStatus.length === 0 ? (
                                        <div className="db-chart-empty">
                                            <i className="bi bi-pie-chart me-2" />
                                            No status data yet
                                        </div>
                                    ) : (
                                        <div className="db-donut-wrap">
                                            <div className="db-donut-center">
                                                <strong>{totalBookingStatusCount}</strong>
                                                <span>Bookings</span>
                                            </div>
                                            <ResponsiveContainer width="100%" height={290}>
                                                <PieChart>
                                                    <Pie
                                                        data={analytics.bookingStatus}
                                                        dataKey="count"
                                                        nameKey="status"
                                                        cx="50%"
                                                        cy="46%"
                                                        innerRadius={66}
                                                        outerRadius={100}
                                                        paddingAngle={4}
                                                        cornerRadius={6}
                                                    >
                                                        {analytics.bookingStatus.map(
                                                            (entry, index) => (
                                                                <Cell
                                                                    key={`booking-${index}`}
                                                                    fill={getBookingStatusColor(
                                                                        entry.status
                                                                    )}
                                                                    stroke="none"
                                                                />
                                                            )
                                                        )}
                                                    </Pie>
                                                    <Tooltip content={<CustomChartTooltip />} />
                                                    <Legend
                                                        iconType="circle"
                                                        verticalAlign="bottom"
                                                    />
                                                </PieChart>
                                            </ResponsiveContainer>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Payment Status Donut Chart with Center Total */}
                            <div className="col-lg-6">
                                <div className="db-chart-card h-100">
                                    <div className="db-chart-head">
                                        <div className="d-flex align-items-center gap-3">
                                            <span className="db-chart-icon db-tint-violet">
                                                <i className="bi bi-wallet2" />
                                            </span>
                                            <div>
                                                <h5 className="db-chart-title mb-0">
                                                    Payment Status
                                                </h5>
                                                <small className="text-muted">
                                                    Success vs failed breakdown
                                                </small>
                                            </div>
                                        </div>
                                        <span className="db-chart-stat is-violet">
                                            {totalPaymentStatusCount} records
                                        </span>
                                    </div>

                                    {analytics.paymentStatus.length === 0 ? (
                                        <div className="db-chart-empty">
                                            <i className="bi bi-wallet2 me-2" />
                                            No payment data yet
                                        </div>
                                    ) : (
                                        <div className="db-donut-wrap">
                                            <div className="db-donut-center">
                                                <strong>{totalPaymentStatusCount}</strong>
                                                <span>Payments</span>
                                            </div>
                                            <ResponsiveContainer width="100%" height={290}>
                                                <PieChart>
                                                    <Pie
                                                        data={analytics.paymentStatus}
                                                        dataKey="count"
                                                        nameKey="status"
                                                        cx="50%"
                                                        cy="46%"
                                                        innerRadius={66}
                                                        outerRadius={100}
                                                        paddingAngle={4}
                                                        cornerRadius={6}
                                                    >
                                                        {analytics.paymentStatus.map(
                                                            (entry, index) => (
                                                                <Cell
                                                                    key={`payment-${index}`}
                                                                    fill={getPaymentStatusColor(
                                                                        entry.status
                                                                    )}
                                                                    stroke="none"
                                                                />
                                                            )
                                                        )}
                                                    </Pie>
                                                    <Tooltip content={<CustomChartTooltip />} />
                                                    <Legend
                                                        iconType="circle"
                                                        verticalAlign="bottom"
                                                    />
                                                </PieChart>
                                            </ResponsiveContainer>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </section>
                )}

                {/* Upgraded Admin All Bookings Table with Search & Status Filter */}
                {isAdmin && (
                    <section className="mb-4">
                        <div className="db-card overflow-hidden">
                            <div className="db-table-header">
                                <div className="d-flex align-items-center gap-3">
                                    <span className="db-chart-icon db-tint-teal">
                                        <i className="bi bi-ticket-perforated-fill" />
                                    </span>
                                    <div>
                                        <h4 className="fw-bold mb-0">All Bookings</h4>
                                        <small className="text-muted">
                                            Search, filter and inspect every reservation
                                        </small>
                                    </div>
                                </div>

                                <span className="db-count-pill">
                                    {filteredBookings.length} of {bookings.length} Records
                                </span>
                            </div>

                            {/* Table Toolbar: Search + Status Filter Pills */}
                            <div className="db-table-toolbar">
                                <div className="db-search-box">
                                    <i className="bi bi-search" />
                                    <input
                                        type="text"
                                        placeholder="Search by ID, event or venue..."
                                        value={bookingSearch}
                                        onChange={(e) => setBookingSearch(e.target.value)}
                                    />
                                    {bookingSearch && (
                                        <button
                                            type="button"
                                            className="db-search-clear"
                                            onClick={() => setBookingSearch("")}
                                            aria-label="Clear search"
                                        >
                                            <i className="bi bi-x" />
                                        </button>
                                    )}
                                </div>

                                <div className="db-filter-pills">
                                    <button
                                        type="button"
                                        className={`db-filter-pill ${
                                            bookingFilter === "ALL" ? "is-active" : ""
                                        }`}
                                        onClick={() => setBookingFilter("ALL")}
                                    >
                                        All ({bookings.length})
                                    </button>
                                    <button
                                        type="button"
                                        className={`db-filter-pill is-green ${
                                            bookingFilter === "CONFIRMED" ? "is-active" : ""
                                        }`}
                                        onClick={() => setBookingFilter("CONFIRMED")}
                                    >
                                        Confirmed ({confirmedCount})
                                    </button>
                                    <button
                                        type="button"
                                        className={`db-filter-pill is-red ${
                                            bookingFilter === "CANCELLED" ? "is-active" : ""
                                        }`}
                                        onClick={() => setBookingFilter("CANCELLED")}
                                    >
                                        Cancelled ({cancelledCount})
                                    </button>
                                </div>
                            </div>

                            <div className="table-responsive">
                                <table className="table db-table align-middle mb-0">
                                    <thead>
                                        <tr>
                                            <th>ID</th>
                                            <th>Event &amp; Venue</th>
                                            <th>Event Date</th>
                                            <th className="text-center">Tickets</th>
                                            <th className="text-end">Amount</th>
                                            <th>Booked On</th>
                                            <th className="text-center">Status</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {filteredBookings.length === 0 ? (
                                            <tr>
                                                <td colSpan="7" className="text-center py-5">
                                                    <div className="db-empty-row">
                                                        <i className="bi bi-inbox" />
                                                        <p className="mb-0 mt-2 fw-semibold text-dark">
                                                            No bookings match your filter
                                                        </p>
                                                        <small className="text-muted">
                                                            Try clearing the search or choosing
                                                            &ldquo;All&rdquo;.
                                                        </small>
                                                    </div>
                                                </td>
                                            </tr>
                                        ) : (
                                            filteredBookings.map((booking) => (
                                                <tr key={booking.id}>
                                                    <td>
                                                        <span className="db-id-pill">
                                                            #{booking.id}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <div className="db-event-cell">
                                                            <strong>{booking.eventTitle}</strong>
                                                            <span>
                                                                <i className="bi bi-geo-alt-fill me-1" />
                                                                {booking.venue || "Venue TBA"}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="text-nowrap">
                                                        <i className="bi bi-calendar3 me-1 db-cell-icon" />
                                                        {formatDate(booking.eventDate)}
                                                    </td>
                                                    <td className="text-center">
                                                        <span className="db-qty-pill">
                                                            ×{booking.quantity}
                                                        </span>
                                                    </td>
                                                    <td className="text-end fw-bold db-amount-cell text-nowrap">
                                                        {formatCurrency(booking.totalAmount)}
                                                    </td>
                                                    <td className="text-nowrap small">
                                                        {formatDate(booking.bookingDate)}
                                                    </td>
                                                    <td className="text-center">
                                                        <span
                                                            className={`db-table-badge ${
                                                                booking.status === "CONFIRMED"
                                                                    ? "is-success"
                                                                    : booking.status === "CANCELLED"
                                                                    ? "is-danger"
                                                                    : "is-muted"
                                                            }`}
                                                        >
                                                            <span className="db-badge-dot" />
                                                            {booking.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {filteredBookings.length > 0 && (
                                <div className="db-table-footer">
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
                                            <strong className="db-text-primary">
                                                {formatCurrency(filteredAmountTotal)}
                                            </strong>
                                        </span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </section>
                )}

                {/* Admin All Payments */}
                {isAdmin && (
                    <section className="mb-4">
                        <div className="db-card overflow-hidden">
                            <div className="db-table-header">
                                <div className="d-flex align-items-center gap-3">
                                    <span className="db-chart-icon db-tint-indigo">
                                        <i className="bi bi-credit-card-fill" />
                                    </span>
                                    <div>
                                        <h4 className="fw-bold mb-0">All Payments</h4>
                                        <small className="text-muted">
                                            Transaction log &amp; payment statuses
                                        </small>
                                    </div>
                                </div>
                                <span className="db-count-pill is-indigo">
                                    {payments.length} Records
                                </span>
                            </div>

                            <div className="table-responsive">
                                <table className="table db-table align-middle mb-0">
                                    <thead>
                                        <tr>
                                            <th>Payment ID</th>
                                            <th>Booking</th>
                                            <th>Event</th>
                                            <th className="text-end">Amount</th>
                                            <th>Method</th>
                                            <th>Transaction ID</th>
                                            <th>Payment Date</th>
                                            <th className="text-center">Status</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {payments.length === 0 ? (
                                            <tr>
                                                <td colSpan="8" className="text-center text-muted py-5">
                                                    No payments found.
                                                </td>
                                            </tr>
                                        ) : (
                                            payments.map((payment) => (
                                                <tr key={payment.id}>
                                                    <td>
                                                        <span className="db-id-pill">
                                                            #{payment.id}
                                                        </span>
                                                    </td>
                                                    <td className="text-muted fw-semibold">
                                                        #{payment.bookingId}
                                                    </td>
                                                    <td className="fw-semibold text-dark">
                                                        {payment.eventTitle}
                                                    </td>
                                                    <td className="text-end fw-bold db-amount-cell text-nowrap">
                                                        {formatCurrency(payment.amount)}
                                                    </td>
                                                    <td>
                                                        <span className="db-method-pill">
                                                            {payment.paymentMethod}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <code className="db-txn">
                                                            {payment.transactionId}
                                                        </code>
                                                    </td>
                                                    <td className="text-nowrap small">
                                                        {formatDate(payment.paymentDate)}
                                                    </td>
                                                    <td className="text-center">
                                                        <span
                                                            className={`db-table-badge ${
                                                                payment.status === "SUCCESS"
                                                                    ? "is-success"
                                                                    : payment.status === "FAILED"
                                                                    ? "is-danger"
                                                                    : "is-muted"
                                                            }`}
                                                        >
                                                            <span className="db-badge-dot" />
                                                            {payment.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </section>
                )}

                {/* Quick Actions & Account Information */}
                <section className="db-card p-4">
                    <div className="mb-3">
                        <span className="db-eyebrow">Shortcuts</span>
                        <h4 className="fw-bold mt-2 mb-0">Quick Actions</h4>
                    </div>

                    <div className="d-flex flex-wrap gap-2 mb-4">
                        <Link to="/events" className="btn db-pill-btn db-pill-indigo">
                            <i className="bi bi-calendar-event me-2" />
                            Browse Events
                        </Link>

                        <Link to="/my-bookings" className="btn db-pill-btn db-pill-teal">
                            <i className="bi bi-ticket-perforated me-2" />
                            My Bookings
                        </Link>

                        <Link to="/my-payments" className="btn db-pill-btn db-pill-soft">
                            <i className="bi bi-credit-card me-2" />
                            My Payments
                        </Link>

                        <Link to="/categories" className="btn db-pill-btn db-pill-soft">
                            <i className="bi bi-grid me-2" />
                            View Categories
                        </Link>

                        {isOrganizer && (
                            <>
                                <Link
                                    to="/organizer/events"
                                    className="btn db-pill-btn db-pill-primary"
                                >
                                    <i className="bi bi-calendar-plus me-2" />
                                    Manage My Events
                                </Link>

                                <Link
                                    to="/organizer/bookings"
                                    className="btn db-pill-btn db-pill-teal"
                                >
                                    <i className="bi bi-ticket-perforated me-2" />
                                    View Event Bookings
                                </Link>

                                <Link
                                    to="/organizer/analytics"
                                    className="btn db-pill-btn db-pill-amber"
                                >
                                    <i className="bi bi-bar-chart-line me-2" />
                                    View Analytics
                                </Link>
                            </>
                        )}

                        {isAdmin && (
                            <>
                                <Link
                                    to="/admin/events"
                                    className="btn db-pill-btn db-pill-primary"
                                >
                                    <i className="bi bi-plus-circle me-2" />
                                    Manage Events
                                </Link>

                                <Link
                                    to="/admin/categories"
                                    className="btn db-pill-btn db-pill-primary"
                                >
                                    <i className="bi bi-gear me-2" />
                                    Manage Categories
                                </Link>

                                <Link
                                    to="/admin/users"
                                    className="btn db-pill-btn db-pill-teal"
                                >
                                    <i className="bi bi-people-fill me-2" />
                                    Manage Users
                                </Link>

                            </>
                        )}
                    </div>

                    <hr className="db-divider" />

                    <h5 className="fw-bold mb-3">Account Information</h5>

                    <div className="db-account-grid">
                        <div className="db-account-item">
                            <small>User ID</small>
                            <strong>#{profile.id}</strong>
                        </div>
                        <div className="db-account-item">
                            <small>Full Name</small>
                            <strong>{profile.name}</strong>
                        </div>
                        <div className="db-account-item">
                            <small>Email Address</small>
                            <strong>{profile.email}</strong>
                        </div>
                        <div className="db-account-item">
                            <small>Role</small>
                            <strong>{profile.role}</strong>
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
}

export default Dashboard;