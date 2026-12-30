import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { toast } from "react-toastify";
import "../styles/MyBookings.css";

function MyBookings() {
    const [bookings, setBookings] = useState([]);
    const [paidBookingIds, setPaidBookingIds] = useState([]);
    const [loading, setLoading] = useState(true);
    const [cancellingId, setCancellingId] = useState(null);
    const [downloadingId, setDownloadingId] = useState(null);
    const [filter, setFilter] = useState("ALL");

    useEffect(() => {
        let isMounted = true;

        const fetchBookings = async () => {
            try {
                const [bookingResponse, paymentResponse] = await Promise.all([
                    api.get("/bookings/my"),
                    api.get("/payments/my")
                ]);

                if (isMounted) {
                    const bookingList = Array.isArray(bookingResponse.data)
                        ? bookingResponse.data
                        : [];
                    const paymentList = Array.isArray(paymentResponse.data)
                        ? paymentResponse.data
                        : [];

                    setBookings(bookingList);

                    const successfulBookingIds = paymentList
                        .filter((payment) => payment.status === "SUCCESS")
                        .map((payment) => payment.bookingId);

                    setPaidBookingIds(successfulBookingIds);
                }
            } catch (error) {
                if (isMounted) {
                    toast.error(
                        error.response?.data?.message ||
                        "Unable to load bookings."
                    );
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchBookings();

        return () => {
            isMounted = false;
        };
    }, []);

    const handleCancel = async (bookingId) => {
        const confirmed = window.confirm(
            "Are you sure you want to cancel this booking?"
        );

        if (!confirmed) return;

        try {
            setCancellingId(bookingId);

            const response = await api.patch(`/bookings/${bookingId}/cancel`);

            setBookings((previousBookings) =>
                previousBookings.map((booking) =>
                    booking.id === bookingId ? response.data : booking
                )
            );

            toast.success("Booking cancelled successfully.");
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Unable to cancel booking."
            );
        } finally {
            setCancellingId(null);
        }
    };

    const handleDownloadTicket = async (bookingId) => {
        try {
            setDownloadingId(bookingId);

            const response = await api.get(
                `/tickets/booking/${bookingId}/download`,
                {
                    responseType: "blob"
                }
            );

            const blob = new Blob([response.data], {
                type: "application/pdf"
            });

            const downloadUrl = window.URL.createObjectURL(blob);

            const link = document.createElement("a");
            link.href = downloadUrl;
            link.download = `Event-Ticket-${bookingId}.pdf`;

            document.body.appendChild(link);
            link.click();
            link.remove();

            window.URL.revokeObjectURL(downloadUrl);

            toast.success("Ticket downloaded successfully.");
        } catch {
            toast.error(
                "Unable to download ticket. Please check your payment status."
            );
        } finally {
            setDownloadingId(null);
        }
    };

    const formatDate = (date) => {
        if (!date) return "Not available";
        const parsed = new Date(date);
        if (Number.isNaN(parsed.getTime())) return date;

        return parsed.toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short"
        });
    };

    const formatAmount = (amount) => {
        return Number(amount || 0).toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    };

    const confirmedCount = bookings.filter(
        (b) => b.status === "CONFIRMED"
    ).length;
    const paidCount = bookings.filter(
        (b) => b.status === "CONFIRMED" && paidBookingIds.includes(b.id)
    ).length;
    const cancelledCount = bookings.filter(
        (b) => b.status !== "CONFIRMED"
    ).length;

    const filteredBookings = bookings.filter((booking) => {
        const isPaid = paidBookingIds.includes(booking.id);
        if (filter === "CONFIRMED") return booking.status === "CONFIRMED";
        if (filter === "PAID") return booking.status === "CONFIRMED" && isPaid;
        if (filter === "CANCELLED") return booking.status !== "CONFIRMED";
        return true;
    });

    return (
        <div className="bk-page">
            {/* Dark Glass Navbar */}
            <nav className="navbar navbar-dark sticky-top bk-navbar">
                <div className="container">
                    <Link to="/" className="navbar-brand bk-brand">
                        <span className="bk-brand-mark">
                            <i className="bi bi-ticket-perforated-fill" />
                        </span>
                        Event Hub
                    </Link>

                    <div className="d-flex align-items-center gap-2">
                        <Link
                            to="/"
                            className="btn bk-nav-ghost btn-sm d-none d-md-inline-flex"
                        >
                            <i className="bi bi-house me-1" />
                            Home
                        </Link>
                        <Link
                            to="/events"
                            className="btn bk-nav-ghost btn-sm d-none d-sm-inline-flex"
                        >
                            <i className="bi bi-compass me-1" />
                            Events
                        </Link>
                        <Link to="/dashboard" className="btn bk-nav-white btn-sm">
                            <i className="bi bi-grid me-1" />
                            Dashboard
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Dark Hero Header (100% Offline) */}
            <header className="bk-hero">
                <div className="bk-hero-glow" aria-hidden="true" />
                <div className="bk-hero-scene" aria-hidden="true" />

                <div className="container bk-hero-inner">
                    <div className="d-flex justify-content-between align-items-end flex-wrap gap-3">
                        <div>
                            <span className="bk-hero-pill">
                                <i className="bi bi-ticket-detailed-fill me-2" />
                                Your Passes
                            </span>
                            <h1 className="bk-hero-title mb-1">My Bookings</h1>
                            <p className="bk-hero-sub mb-0">
                                View, pay for, download and manage all your event bookings.
                            </p>
                        </div>

                        <div className="d-flex align-items-center flex-wrap gap-2">
                            {!loading && (
                                <>
                                    <div className="bk-stat-pill">
                                        <strong>{bookings.length}</strong>
                                        <span>Total</span>
                                    </div>
                                    <div className="bk-stat-pill is-green">
                                        <strong>{paidCount}</strong>
                                        <span>Paid</span>
                                    </div>
                                </>
                            )}
                            <Link to="/events" className="btn bk-hero-btn">
                                <i className="bi bi-calendar-event me-2" />
                                Browse Events
                            </Link>
                        </div>
                    </div>
                </div>
            </header>

            <main className="container bk-main">
                {/* Filter Pills */}
                {!loading && bookings.length > 0 && (
                    <div className="bk-filter-bar mb-4">
                        <button
                            type="button"
                            className={`bk-filter-pill ${
                                filter === "ALL" ? "is-active" : ""
                            }`}
                            onClick={() => setFilter("ALL")}
                        >
                            All ({bookings.length})
                        </button>
                        <button
                            type="button"
                            className={`bk-filter-pill is-indigo ${
                                filter === "CONFIRMED" ? "is-active" : ""
                            }`}
                            onClick={() => setFilter("CONFIRMED")}
                        >
                            Confirmed ({confirmedCount})
                        </button>
                        <button
                            type="button"
                            className={`bk-filter-pill is-green ${
                                filter === "PAID" ? "is-active" : ""
                            }`}
                            onClick={() => setFilter("PAID")}
                        >
                            Paid Tickets ({paidCount})
                        </button>
                        <button
                            type="button"
                            className={`bk-filter-pill is-red ${
                                filter === "CANCELLED" ? "is-active" : ""
                            }`}
                            onClick={() => setFilter("CANCELLED")}
                        >
                            Cancelled ({cancelledCount})
                        </button>
                    </div>
                )}

                {loading ? (
                    <div className="row g-4" aria-label="Loading bookings">
                        {[1, 2, 3].map((item) => (
                            <div className="col-12" key={item}>
                                <div className="bk-skel-card">
                                    <div className="bk-skel bk-skel-title mb-3" />
                                    <div className="bk-skel bk-skel-line w-50 mb-2" />
                                    <div className="bk-skel bk-skel-line w-75 mb-4" />
                                    <div className="d-flex gap-2">
                                        <div className="bk-skel bk-skel-btn" />
                                        <div className="bk-skel bk-skel-btn" />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : bookings.length === 0 ? (
                    <div className="bk-empty text-center">
                        <div className="bk-empty-icon mx-auto mb-3">
                            <i className="bi bi-ticket-perforated" />
                        </div>
                        <h4 className="fw-bold mb-2">No Bookings Found</h4>
                        <p className="text-muted mb-4">
                            You have not booked any events yet. Start exploring!
                        </p>
                        <Link to="/events" className="btn bk-btn-primary px-4">
                            <i className="bi bi-compass me-2" />
                            Explore Events
                        </Link>
                    </div>
                ) : filteredBookings.length === 0 ? (
                    <div className="bk-empty text-center">
                        <div className="bk-empty-icon mx-auto mb-3">
                            <i className="bi bi-funnel" />
                        </div>
                        <h5 className="fw-bold mb-2">No matching bookings</h5>
                        <p className="text-muted mb-4">
                            Try switching the filter tab above.
                        </p>
                        <button
                            type="button"
                            className="btn bk-btn-soft px-4"
                            onClick={() => setFilter("ALL")}
                        >
                            Show All Bookings
                        </button>
                    </div>
                ) : (
                    <div className="row g-4">
                        {filteredBookings.map((booking) => {
                            const isPaid = paidBookingIds.includes(booking.id);
                            const isConfirmed = booking.status === "CONFIRMED";
                            const cardTone = !isConfirmed
                                ? "is-cancelled"
                                : isPaid
                                ? "is-paid"
                                : "is-pending";

                            return (
                                <div className="col-12" key={booking.id}>
                                    <article className={`bk-ticket-card ${cardTone}`}>
                                        <div className="bk-ticket-inner">
                                            {/* Header Row */}
                                            <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-3">
                                                <div>
                                                    <div className="d-flex align-items-center flex-wrap gap-2 mb-2">
                                                        <span className="bk-id-pill">
                                                            #{booking.id}
                                                        </span>
                                                        <span
                                                            className={`bk-status-badge ${
                                                                isConfirmed
                                                                    ? "is-confirmed"
                                                                    : "is-cancelled"
                                                            }`}
                                                        >
                                                            <span className="bk-dot" />
                                                            {booking.status}
                                                        </span>
                                                        {isConfirmed && (
                                                            <span
                                                                className={`bk-pay-badge ${
                                                                    isPaid
                                                                        ? "is-paid"
                                                                        : "is-pending"
                                                                }`}
                                                            >
                                                                <i
                                                                    className={`bi ${
                                                                        isPaid
                                                                            ? "bi-patch-check-fill"
                                                                            : "bi-hourglass-split"
                                                                    } me-1`}
                                                                />
                                                                {isPaid
                                                                    ? "PAID"
                                                                    : "PAYMENT PENDING"}
                                                            </span>
                                                        )}
                                                    </div>

                                                    <h3 className="bk-event-title mb-2">
                                                        {booking.eventTitle}
                                                    </h3>

                                                    <div className="bk-meta-row">
                                                        <span>
                                                            <i className="bi bi-geo-alt-fill" />
                                                            {booking.venue || "Venue TBA"}
                                                        </span>
                                                        <span>
                                                            <i className="bi bi-calendar3" />
                                                            Event: {formatDate(booking.eventDate)}
                                                        </span>
                                                        <span>
                                                            <i className="bi bi-clock" />
                                                            Booked: {formatDate(booking.bookingDate)}
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="bk-price-box">
                                                    <small>Total Amount</small>
                                                    <strong>
                                                        ₹{formatAmount(booking.totalAmount)}
                                                    </strong>
                                                </div>
                                            </div>

                                            {/* Perforated Divider */}
                                            <div className="bk-tear" />

                                            {/* Bottom Summary & Actions */}
                                            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
                                                <div className="d-flex flex-wrap gap-3 bk-summary-pills">
                                                    <div>
                                                        <small>Booking ID</small>
                                                        <strong>#{booking.id}</strong>
                                                    </div>
                                                    <div>
                                                        <small>Tickets</small>
                                                        <strong>
                                                            {booking.quantity} Pass
                                                            {Number(booking.quantity) !== 1
                                                                ? "es"
                                                                : ""}
                                                        </strong>
                                                    </div>
                                                </div>

                                                <div className="d-flex flex-wrap gap-2">
                                                    <Link
                                                        to={`/events/${booking.eventId}`}
                                                        className="btn bk-btn-soft"
                                                    >
                                                        <i className="bi bi-eye me-2" />
                                                        View Event
                                                    </Link>

                                                    {isConfirmed && !isPaid && (
                                                        <Link
                                                            to={`/payment/${booking.id}`}
                                                            className="btn bk-btn-success"
                                                        >
                                                            <i className="bi bi-credit-card-fill me-2" />
                                                            Pay Now
                                                        </Link>
                                                    )}

                                                    {isConfirmed && isPaid && (
                                                        <button
                                                            type="button"
                                                            className="btn bk-btn-primary"
                                                            onClick={() =>
                                                                handleDownloadTicket(booking.id)
                                                            }
                                                            disabled={
                                                                downloadingId === booking.id
                                                            }
                                                        >
                                                            {downloadingId === booking.id ? (
                                                                <>
                                                                    <span className="spinner-border spinner-border-sm me-2" />
                                                                    Downloading...
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <i className="bi bi-file-earmark-pdf-fill me-2" />
                                                                    Download Ticket PDF
                                                                </>
                                                            )}
                                                        </button>
                                                    )}

                                                    {isConfirmed && (
                                                        <button
                                                            type="button"
                                                            className="btn bk-btn-danger-soft"
                                                            onClick={() =>
                                                                handleCancel(booking.id)
                                                            }
                                                            disabled={
                                                                cancellingId === booking.id
                                                            }
                                                        >
                                                            {cancellingId === booking.id ? (
                                                                <>
                                                                    <span className="spinner-border spinner-border-sm me-2" />
                                                                    Cancelling...
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <i className="bi bi-x-circle me-2" />
                                                                    Cancel Booking
                                                                </>
                                                            )}
                                                        </button>
                                                    )}
                                                </div>
                                            </div>

                                            {isPaid && isConfirmed && (
                                                <div className="bk-paid-banner mt-3">
                                                    <i className="bi bi-check-circle-fill me-2" />
                                                    <span>
                                                        Payment Successful! Your E-Ticket is
                                                        ready to download.
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </article>
                                </div>
                            );
                        })}
                    </div>
                )}
            </main>
        </div>
    );
}

export default MyBookings;