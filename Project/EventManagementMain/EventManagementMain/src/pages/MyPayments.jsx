import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import "../styles/MyPayments.css";

function getMethodIcon(method) {
    if (method === "UPI") return "bi-phone-fill";
    if (method === "CARD") return "bi-credit-card-2-front-fill";
    if (method === "NET_BANKING") return "bi-bank2";
    return "bi-wallet2";
}

function formatAmount(amount) {
    return Number(amount || 0).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function MyPayments() {
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchText, setSearchText] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");

    useEffect(() => {
        const fetchPayments = async () => {
            try {
                const response = await api.get("/payments/my");
                setPayments(Array.isArray(response.data) ? response.data : []);
                setError("");
            } catch (err) {
                console.error("My Payments Error:", err);

                setError(
                    err.response?.data?.message ||
                    "Unable to load payment history."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchPayments();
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

    const successPayments = payments.filter((p) => p.status === "SUCCESS");
    const failedCount = payments.filter((p) => p.status === "FAILED").length;
    const totalSpent = successPayments.reduce(
        (sum, p) => sum + Number(p.amount || 0),
        0
    );

    const filteredPayments = payments.filter((payment) => {
        const matchesStatus =
            statusFilter === "ALL" || payment.status === statusFilter;

        const q = searchText.trim().toLowerCase();
        const matchesSearch =
            !q ||
            String(payment.id || "").includes(q) ||
            String(payment.bookingId || "").includes(q) ||
            String(payment.eventTitle || "").toLowerCase().includes(q) ||
            String(payment.transactionId || "").toLowerCase().includes(q);

        return matchesStatus && matchesSearch;
    });

    if (loading) {
        return (
            <div className="mp-page mp-state-wrap">
                <div className="mp-state-card text-center">
                    <div className="spinner-border mp-spinner" role="status" />
                    <p className="mt-3 mb-0 fw-semibold text-muted">
                        Loading payment history...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="mp-page">
            {/* Dark Glass Navbar */}
            <nav className="navbar navbar-dark sticky-top mp-navbar">
                <div className="container">
                    <Link to="/dashboard" className="navbar-brand mp-brand">
                        <span className="mp-brand-mark">
                            <i className="bi bi-credit-card-fill" />
                        </span>
                        Event Management
                    </Link>

                    <div className="d-flex align-items-center gap-2">
                        <Link
                            to="/"
                            className="btn mp-nav-ghost btn-sm d-none d-md-inline-flex"
                        >
                            <i className="bi bi-house me-1" />
                            Home
                        </Link>
                        <Link
                            to="/events"
                            className="btn mp-nav-ghost btn-sm d-none d-sm-inline-flex"
                        >
                            <i className="bi bi-compass me-1" />
                            Events
                        </Link>
                        <Link to="/dashboard" className="btn mp-nav-white btn-sm">
                            <i className="bi bi-grid me-1" />
                            Dashboard
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Dark Hero Header (100% Offline) */}
            <header className="mp-hero">
                <div className="mp-hero-glow" aria-hidden="true" />
                <div className="mp-hero-scene" aria-hidden="true" />

                <div className="container mp-hero-inner">
                    <div className="d-flex justify-content-between align-items-end flex-wrap gap-3">
                        <div>
                            <span className="mp-hero-pill">
                                <i className="bi bi-receipt me-2" />
                                Transaction History
                            </span>
                            <h1 className="mp-hero-title mb-1">My Payments</h1>
                            <p className="mp-hero-sub mb-0">
                                View your payment history and transaction details.
                            </p>
                        </div>

                        <Link to="/my-bookings" className="btn mp-hero-btn">
                            <i className="bi bi-ticket-perforated-fill me-2" />
                            My Bookings
                        </Link>
                    </div>
                </div>
            </header>

            <main className="container mp-main">
                {/* 3 Overlapping KPI Summary Cards */}
                <section className="row g-4 mb-4">
                    <div className="col-md-4">
                        <div className="mp-kpi mp-kpi-indigo h-100">
                            <div className="d-flex justify-content-between align-items-start">
                                <div>
                                    <p className="mp-kpi-label">Total Payments</p>
                                    <h3 className="mp-kpi-value">{payments.length}</h3>
                                </div>
                                <span className="mp-kpi-icon mp-accent-indigo">
                                    <i className="bi bi-receipt-cutoff" />
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="col-md-4">
                        <div className="mp-kpi mp-kpi-teal h-100">
                            <div className="d-flex justify-content-between align-items-start">
                                <div>
                                    <p className="mp-kpi-label">Successful</p>
                                    <h3 className="mp-kpi-value text-success">
                                        {successPayments.length}
                                    </h3>
                                </div>
                                <span className="mp-kpi-icon mp-accent-teal">
                                    <i className="bi bi-check-circle-fill" />
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="col-md-4">
                        <div className="mp-kpi mp-kpi-amber h-100">
                            <div className="d-flex justify-content-between align-items-start">
                                <div>
                                    <p className="mp-kpi-label">Total Spent</p>
                                    <h3 className="mp-kpi-value">
                                        ₹{formatAmount(totalSpent)}
                                    </h3>
                                </div>
                                <span className="mp-kpi-icon mp-accent-amber">
                                    <i className="bi bi-currency-rupee" />
                                </span>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Error Alert */}
                {error && (
                    <div className="mp-alert mb-4" role="alert">
                        <i className="bi bi-exclamation-triangle-fill me-2" />
                        <span>{error}</span>
                    </div>
                )}

                {/* Empty State */}
                {!error && payments.length === 0 && (
                    <div className="mp-empty text-center">
                        <div className="mp-empty-icon mx-auto mb-3">
                            <i className="bi bi-credit-card" />
                        </div>
                        <h4 className="fw-bold mb-2">No Payments Found</h4>
                        <p className="text-muted mb-4">
                            You have not made any payments yet.
                        </p>
                        <Link to="/events" className="btn mp-btn-primary px-4">
                            <i className="bi bi-compass me-2" />
                            Browse Events
                        </Link>
                    </div>
                )}

                {/* Payment History Table */}
                {payments.length > 0 && (
                    <section className="mp-card overflow-hidden">
                        <div className="mp-card-head">
                            <div className="d-flex align-items-center gap-3">
                                <span className="mp-head-icon">
                                    <i className="bi bi-credit-card-2-front-fill" />
                                </span>
                                <div>
                                    <h5 className="fw-bold mb-0">Payment Records</h5>
                                    <small className="text-muted">
                                        Search and filter your transactions
                                    </small>
                                </div>
                            </div>

                            <span className="mp-count-pill">
                                {filteredPayments.length} of {payments.length} Payments
                            </span>
                        </div>

                        {/* Search & Filter Toolbar */}
                        <div className="mp-toolbar">
                            <div className="mp-search-box">
                                <i className="bi bi-search" />
                                <input
                                    type="text"
                                    placeholder="Search by ID, event or transaction ID..."
                                    value={searchText}
                                    onChange={(e) => setSearchText(e.target.value)}
                                />
                                {searchText && (
                                    <button
                                        type="button"
                                        className="mp-search-clear"
                                        onClick={() => setSearchText("")}
                                        aria-label="Clear search"
                                    >
                                        <i className="bi bi-x" />
                                    </button>
                                )}
                            </div>

                            <div className="mp-filter-pills">
                                <button
                                    type="button"
                                    className={`mp-filter-pill ${
                                        statusFilter === "ALL" ? "is-active" : ""
                                    }`}
                                    onClick={() => setStatusFilter("ALL")}
                                >
                                    All ({payments.length})
                                </button>
                                <button
                                    type="button"
                                    className={`mp-filter-pill is-green ${
                                        statusFilter === "SUCCESS" ? "is-active" : ""
                                    }`}
                                    onClick={() => setStatusFilter("SUCCESS")}
                                >
                                    Success ({successPayments.length})
                                </button>
                                <button
                                    type="button"
                                    className={`mp-filter-pill is-red ${
                                        statusFilter === "FAILED" ? "is-active" : ""
                                    }`}
                                    onClick={() => setStatusFilter("FAILED")}
                                >
                                    Failed ({failedCount})
                                </button>
                            </div>
                        </div>

                        <div className="table-responsive">
                            <table className="table mp-table align-middle mb-0">
                                <thead>
                                    <tr>
                                        <th>Payment ID</th>
                                        <th>Booking</th>
                                        <th>Event Name</th>
                                        <th className="text-end">Amount</th>
                                        <th>Method</th>
                                        <th>Transaction ID</th>
                                        <th className="text-center">Status</th>
                                        <th>Payment Date</th>
                                        <th className="text-center">Action</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredPayments.length === 0 ? (
                                        <tr>
                                            <td colSpan="9" className="text-center py-5 text-muted">
                                                No payments match your filter.
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredPayments.map((payment) => {
                                            const isSuccess = payment.status === "SUCCESS";

                                            return (
                                                <tr key={payment.id}>
                                                    <td>
                                                        <span className="mp-id-pill">
                                                            #{payment.id}
                                                        </span>
                                                    </td>

                                                    <td className="text-muted fw-semibold">
                                                        #{payment.bookingId}
                                                    </td>

                                                    <td className="fw-bold text-dark">
                                                        {payment.eventTitle || "N/A"}
                                                    </td>

                                                    <td className="text-end fw-bold text-success text-nowrap">
                                                        ₹{formatAmount(payment.amount)}
                                                    </td>

                                                    <td>
                                                        <span className="mp-method-pill">
                                                            <i
                                                                className={`bi ${getMethodIcon(
                                                                    payment.paymentMethod
                                                                )} me-1`}
                                                            />
                                                            {payment.paymentMethod?.replace(
                                                                "_",
                                                                " "
                                                            ) || "N/A"}
                                                        </span>
                                                    </td>

                                                    <td>
                                                        <code className="mp-txn">
                                                            {payment.transactionId || "N/A"}
                                                        </code>
                                                    </td>

                                                    <td className="text-center">
                                                        <span
                                                            className={`mp-status-badge ${
                                                                isSuccess
                                                                    ? "is-success"
                                                                    : "is-failed"
                                                            }`}
                                                        >
                                                            <span className="mp-dot" />
                                                            {payment.status}
                                                        </span>
                                                    </td>

                                                    <td className="text-nowrap small">
                                                        <i className="bi bi-calendar3 me-1 text-muted" />
                                                        {formatDate(payment.paymentDate)}
                                                    </td>

                                                    <td className="text-center">
                                                        {isSuccess ? (
                                                            <Link
                                                                to="/my-bookings"
                                                                className="mp-action-link"
                                                            >
                                                                Ticket
                                                                <i className="bi bi-arrow-right ms-1" />
                                                            </Link>
                                                        ) : (
                                                            <Link
                                                                to={`/payment/${payment.bookingId}`}
                                                                className="mp-retry-link"
                                                            >
                                                                <i className="bi bi-arrow-clockwise me-1" />
                                                                Retry
                                                            </Link>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <div className="mp-table-footer">
                            <span>
                                Total Payments: <strong>{payments.length}</strong>
                            </span>
                            <span>
                                Total Paid:{" "}
                                <strong className="text-success">
                                    ₹{formatAmount(totalSpent)}
                                </strong>
                            </span>
                        </div>
                    </section>
                )}
            </main>
        </div>
    );
}

export default MyPayments;