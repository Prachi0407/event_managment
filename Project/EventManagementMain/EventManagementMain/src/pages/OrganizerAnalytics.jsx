import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip
} from "recharts";
import { toast } from "react-toastify";
import api from "../api/axios";
import "../styles/OrganizerAnalytics.css";  


function formatCompactCurrency(amount) {
    const num = Number(amount || 0);
    if (num >= 100000) return `₹${(num / 100000).toFixed(1)}L`;
    if (num >= 1000) return `₹${(num / 1000).toFixed(1)}k`;
    return `₹${num}`;
}

function CustomTooltip({ active, payload, label, isCurrency = false, formatCurrency }) {
    if (!active || !payload || !payload.length) return null;

    return (
        <div className="oa-tooltip">
            {label && <div className="oa-tooltip-label">{label}</div>}
            {payload.map((entry, idx) => (
                <div className="oa-tooltip-row" key={idx}>
                    <span
                        className="oa-tooltip-dot"
                        style={{ backgroundColor: entry.color || "#6366f1" }}
                    />
                    <span className="oa-tooltip-name">{entry.name}:</span>
                    <strong>
                        {isCurrency ? formatCurrency(entry.value) : entry.value}
                    </strong>
                </div>
            ))}
        </div>
    );
}

function OrganizerAnalytics() {
    const [analytics, setAnalytics] = useState({
        totalEvents: 0,
        totalBookings: 0,
        totalTicketsSold: 0,
        totalRevenue: 0,
        eventPerformance: []
    });

    const [loading, setLoading] = useState(true);
    const [searchText, setSearchText] = useState("");

    useEffect(() => {
        const loadAnalytics = async () => {
            try {
                const response = await api.get("/organizer/analytics");
                const data = response.data || {};
                setAnalytics({
                    totalEvents: data.totalEvents ?? 0,
                    totalBookings: data.totalBookings ?? 0,
                    totalTicketsSold: data.totalTicketsSold ?? 0,
                    totalRevenue: data.totalRevenue ?? 0,
                    eventPerformance: Array.isArray(data.eventPerformance)
                        ? data.eventPerformance
                        : []
                });
            } catch (error) {
                console.error("Organizer analytics error:", error);
                toast.error(
                    error.response?.data?.message ||
                    "Failed to load organizer analytics"
                );
            } finally {
                setLoading(false);
            }
        };

        loadAnalytics();
    }, []);

    const formatCurrency = (amount) =>
        new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2
        }).format(amount || 0);

    if (loading) {
        return (
            <div className="oa-page oa-state-wrap">
                <div className="oa-state-card text-center">
                    <div className="spinner-border oa-spinner" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="mt-3 mb-0 fw-semibold text-muted">
                        Loading Analytics...
                    </p>
                </div>
            </div>
        );
    }

    const perfList = analytics.eventPerformance;
    const maxRevenue = Math.max(
        ...perfList.map((e) => Number(e.revenue || 0)),
        0
    );

    const filteredEvents = perfList.filter((event) => {
        const q = searchText.trim().toLowerCase();
        if (!q) return true;
        return (
            String(event.eventId || "").includes(q) ||
            String(event.eventTitle || "").toLowerCase().includes(q)
        );
    });

    const filteredBookings = filteredEvents.reduce(
        (sum, e) => sum + Number(e.bookings || 0),
        0
    );
    const filteredTickets = filteredEvents.reduce(
        (sum, e) => sum + Number(e.ticketsSold || 0),
        0
    );
    const filteredRevenue = filteredEvents.reduce(
        (sum, e) => sum + Number(e.revenue || 0),
        0
    );

    return (
        <div className="oa-page">
            {/* Dark Glass Navbar */}
            <nav className="navbar navbar-dark sticky-top oa-navbar">
                <div className="container">
                    <Link to="/dashboard" className="navbar-brand oa-brand">
                        <span className="oa-brand-mark">
                            <i className="bi bi-bar-chart-line-fill" />
                        </span>
                        Event Management
                    </Link>

                    <div className="d-flex align-items-center gap-2">
                        <Link
                            to="/organizer/events"
                            className="btn oa-nav-ghost btn-sm d-none d-md-inline-flex"
                        >
                            <i className="bi bi-calendar-event me-1" />
                            My Events
                        </Link>
                        <Link
                            to="/organizer/bookings"
                            className="btn oa-nav-ghost btn-sm d-none d-sm-inline-flex"
                        >
                            <i className="bi bi-ticket-perforated me-1" />
                            Bookings
                        </Link>
                        <Link to="/dashboard" className="btn oa-nav-white btn-sm">
                            <i className="bi bi-arrow-left me-1" />
                            Dashboard
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Dark Hero Header (100% Offline) */}
            <header className="oa-hero">
                <div className="oa-hero-glow" aria-hidden="true" />
                <div className="oa-hero-scene" aria-hidden="true" />

                <div className="container oa-hero-inner">
                    <div className="d-flex justify-content-between align-items-end flex-wrap gap-3">
                        <div>
                            <span className="oa-hero-pill">
                                <i className="bi bi-graph-up-arrow me-2" />
                                Insights &amp; Reports
                            </span>
                            <h1 className="oa-hero-title mb-1">Organizer Analytics</h1>
                            <p className="oa-hero-sub mb-0">
                                Track your events, bookings, tickets sold and revenue.
                            </p>
                        </div>

                        <Link to="/dashboard" className="btn oa-hero-btn">
                            <i className="bi bi-arrow-left me-2" />
                            Back to Dashboard
                        </Link>
                    </div>
                </div>
            </header>

            <main className="container oa-main">
                {/* 4 Overlapping KPI Summary Cards */}
                <section className="row g-4 mb-4">
                    <div className="col-md-6 col-xl-3">
                        <div className="oa-kpi oa-kpi-indigo h-100">
                            <div className="d-flex justify-content-between align-items-start">
                                <div>
                                    <p className="oa-kpi-label">Total Events</p>
                                    <h3 className="oa-kpi-value">
                                        {analytics.totalEvents}
                                    </h3>
                                </div>
                                <span className="oa-kpi-icon oa-accent-indigo">
                                    <i className="bi bi-calendar-event-fill" />
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="col-md-6 col-xl-3">
                        <div className="oa-kpi oa-kpi-teal h-100">
                            <div className="d-flex justify-content-between align-items-start">
                                <div>
                                    <p className="oa-kpi-label">Total Bookings</p>
                                    <h3 className="oa-kpi-value">
                                        {analytics.totalBookings}
                                    </h3>
                                </div>
                                <span className="oa-kpi-icon oa-accent-teal">
                                    <i className="bi bi-ticket-perforated-fill" />
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="col-md-6 col-xl-3">
                        <div className="oa-kpi oa-kpi-amber h-100">
                            <div className="d-flex justify-content-between align-items-start">
                                <div>
                                    <p className="oa-kpi-label">Tickets Sold</p>
                                    <h3 className="oa-kpi-value">
                                        {analytics.totalTicketsSold}
                                    </h3>
                                </div>
                                <span className="oa-kpi-icon oa-accent-amber">
                                    <i className="bi bi-people-fill" />
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="col-md-6 col-xl-3">
                        <div className="oa-kpi oa-kpi-violet h-100">
                            <div className="d-flex justify-content-between align-items-start">
                                <div>
                                    <p className="oa-kpi-label">Total Revenue</p>
                                    <h3 className="oa-kpi-value">
                                        {formatCurrency(analytics.totalRevenue)}
                                    </h3>
                                </div>
                                <span className="oa-kpi-icon oa-accent-violet">
                                    <i className="bi bi-currency-rupee" />
                                </span>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Gradient Charts */}
                <section className="row g-4 mb-4">
                    <div className="col-lg-6">
                        <div className="oa-chart-card h-100">
                            <div className="oa-chart-head">
                                <div className="d-flex align-items-center gap-3">
                                    <span className="oa-chart-icon oa-tint-teal">
                                        <i className="bi bi-cash-stack" />
                                    </span>
                                    <div>
                                        <h5 className="oa-chart-title mb-0">
                                            Event-wise Revenue
                                        </h5>
                                        <small className="text-muted">
                                            Total revenue generated per event
                                        </small>
                                    </div>
                                </div>
                                <span className="oa-chart-stat is-teal">
                                    {formatCompactCurrency(analytics.totalRevenue)}
                                </span>
                            </div>

                            {perfList.length === 0 ? (
                                <div className="oa-chart-empty">
                                    <i className="bi bi-bar-chart me-2" />
                                    No event data available.
                                </div>
                            ) : (
                                <ResponsiveContainer width="100%" height={310}>
                                    <BarChart
                                        data={perfList}
                                        margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
                                    >
                                        <defs>
                                            <linearGradient
                                                id="oaRevGrad"
                                                x1="0"
                                                y1="0"
                                                x2="0"
                                                y2="1"
                                            >
                                                <stop offset="0%" stopColor="#34d399" stopOpacity={1} />
                                                <stop offset="100%" stopColor="#059669" stopOpacity={0.85} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid
                                            strokeDasharray="4 4"
                                            vertical={false}
                                            stroke="#e5e7eb"
                                        />
                                        <XAxis
                                            dataKey="eventTitle"
                                            axisLine={false}
                                            tickLine={false}
                                            tick={{ fill: "#6b7280", fontSize: 11 }}
                                        />
                                        <YAxis
                                            axisLine={false}
                                            tickLine={false}
                                            tickFormatter={formatCompactCurrency}
                                            tick={{ fill: "#6b7280", fontSize: 12 }}
                                        />
                                        <Tooltip
                                            cursor={{ fill: "rgba(16, 185, 129, 0.06)" }}
                                            content={
                                                <CustomTooltip
                                                    isCurrency
                                                    formatCurrency={formatCurrency}
                                                />
                                            }
                                        />
                                        <Bar
                                            dataKey="revenue"
                                            name="Revenue"
                                            fill="url(#oaRevGrad)"
                                            radius={[10, 10, 0, 0]}
                                            maxBarSize={48}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            )}
                        </div>
                    </div>

                    <div className="col-lg-6">
                        <div className="oa-chart-card h-100">
                            <div className="oa-chart-head">
                                <div className="d-flex align-items-center gap-3">
                                    <span className="oa-chart-icon oa-tint-indigo">
                                        <i className="bi bi-bar-chart-fill" />
                                    </span>
                                    <div>
                                        <h5 className="oa-chart-title mb-0">
                                            Event-wise Bookings
                                        </h5>
                                        <small className="text-muted">
                                            Number of bookings per event
                                        </small>
                                    </div>
                                </div>
                                <span className="oa-chart-stat is-indigo">
                                    {analytics.totalBookings} total
                                </span>
                            </div>

                            {perfList.length === 0 ? (
                                <div className="oa-chart-empty">
                                    <i className="bi bi-bar-chart me-2" />
                                    No event data available.
                                </div>
                            ) : (
                                <ResponsiveContainer width="100%" height={310}>
                                    <BarChart
                                        data={perfList}
                                        margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
                                    >
                                        <defs>
                                            <linearGradient
                                                id="oaBookGrad"
                                                x1="0"
                                                y1="0"
                                                x2="0"
                                                y2="1"
                                            >
                                                <stop offset="0%" stopColor="#8b5cf6" stopOpacity={1} />
                                                <stop offset="100%" stopColor="#6366f1" stopOpacity={0.85} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid
                                            strokeDasharray="4 4"
                                            vertical={false}
                                            stroke="#e5e7eb"
                                        />
                                        <XAxis
                                            dataKey="eventTitle"
                                            axisLine={false}
                                            tickLine={false}
                                            tick={{ fill: "#6b7280", fontSize: 11 }}
                                        />
                                        <YAxis
                                            allowDecimals={false}
                                            axisLine={false}
                                            tickLine={false}
                                            tick={{ fill: "#6b7280", fontSize: 12 }}
                                        />
                                        <Tooltip
                                            cursor={{ fill: "rgba(99, 102, 241, 0.06)" }}
                                            content={
                                                <CustomTooltip
                                                    formatCurrency={formatCurrency}
                                                />
                                            }
                                        />
                                        <Bar
                                            dataKey="bookings"
                                            name="Bookings"
                                            fill="url(#oaBookGrad)"
                                            radius={[10, 10, 0, 0]}
                                            maxBarSize={48}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            )}
                        </div>
                    </div>
                </section>

                {/* Event Performance Table */}
                <section className="oa-card overflow-hidden">
                    <div className="oa-card-head">
                        <div className="d-flex align-items-center gap-3">
                            <span className="oa-chart-icon oa-tint-amber">
                                <i className="bi bi-trophy-fill" />
                            </span>
                            <div>
                                <h5 className="fw-bold mb-0">
                                    Event Performance Details
                                </h5>
                                <small className="text-muted">
                                    Compare bookings, ticket sales and revenue
                                </small>
                            </div>
                        </div>

                        <span className="oa-count-pill">
                            {filteredEvents.length} of {perfList.length} Events
                        </span>
                    </div>

                    {perfList.length > 0 && (
                        <div className="oa-toolbar">
                            <div className="oa-search-box">
                                <i className="bi bi-search" />
                                <input
                                    type="text"
                                    placeholder="Search by Event ID or name..."
                                    value={searchText}
                                    onChange={(e) => setSearchText(e.target.value)}
                                />
                                {searchText && (
                                    <button
                                        type="button"
                                        className="oa-search-clear"
                                        onClick={() => setSearchText("")}
                                        aria-label="Clear search"
                                    >
                                        <i className="bi bi-x" />
                                    </button>
                                )}
                            </div>
                        </div>
                    )}

                    <div className="table-responsive">
                        <table className="table oa-table align-middle mb-0">
                            <thead>
                                <tr>
                                    <th>Event ID</th>
                                    <th>Event Name</th>
                                    <th className="text-center">Bookings</th>
                                    <th className="text-center">Tickets Sold</th>
                                    <th>Share</th>
                                    <th className="text-end">Revenue</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredEvents.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="text-center text-muted py-5">
                                            No events found.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredEvents.map((event) => {
                                        const pct =
                                            maxRevenue > 0
                                                ? Math.round(
                                                      (Number(event.revenue || 0) /
                                                          maxRevenue) *
                                                          100
                                                  )
                                                : 0;

                                        return (
                                            <tr key={event.eventId}>
                                                <td>
                                                    <span className="oa-id-pill">
                                                        #{event.eventId}
                                                    </span>
                                                </td>
                                                <td className="fw-bold text-dark">
                                                    {event.eventTitle}
                                                </td>
                                                <td className="text-center">
                                                    <span className="oa-qty-pill">
                                                        {event.bookings}
                                                    </span>
                                                </td>
                                                <td className="text-center">
                                                    <span className="oa-ticket-pill">
                                                        {event.ticketsSold}
                                                    </span>
                                                </td>
                                                <td style={{ minWidth: "150px" }}>
                                                    <div className="oa-bar-track">
                                                        <div
                                                            className="oa-bar-fill"
                                                            style={{ width: `${pct}%` }}
                                                        />
                                                    </div>
                                                </td>
                                                <td className="text-end fw-bold text-success text-nowrap">
                                                    {formatCurrency(event.revenue)}
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    {filteredEvents.length > 0 && (
                        <div className="oa-table-footer">
                            <span>
                                Showing <strong>{filteredEvents.length}</strong>{" "}
                                event{filteredEvents.length !== 1 ? "s" : ""}
                            </span>
                            <div className="d-flex flex-wrap gap-3">
                                <span>
                                    Bookings: <strong>{filteredBookings}</strong>
                                </span>
                                <span>
                                    Tickets: <strong>{filteredTickets}</strong>
                                </span>
                                <span>
                                    Revenue:{" "}
                                    <strong className="text-success">
                                        {formatCurrency(filteredRevenue)}
                                    </strong>
                                </span>
                            </div>
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}

export default OrganizerAnalytics;