import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../api/axios";
import "../styles/BookingConfirmation.css";

function BookingConfirmation() {
    const { bookingId } = useParams();

    const [booking, setBooking] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;

        const fetchBooking = async () => {
            try {
                const response = await api.get("/bookings/my");

                if (isMounted) {
                    const list = Array.isArray(response.data) ? response.data : [];
                    const foundBooking = list.find(
                        (item) => String(item.id) === String(bookingId)
                    );

                    if (foundBooking) {
                        setBooking(foundBooking);
                    } else {
                        toast.error("Booking details not found.");
                    }
                }
            } catch (error) {
                if (isMounted) {
                    toast.error(
                        error.response?.data?.message ||
                        "Unable to load booking details."
                    );
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchBooking();

        return () => {
            isMounted = false;
        };
    }, [bookingId]);

    const formatDate = (value) => {
        if (!value) return "Not available";
        const parsed = new Date(value);
        if (Number.isNaN(parsed.getTime())) return value;

        return parsed.toLocaleString("en-IN", {
            dateStyle: "long",
            timeStyle: "short"
        });
    };

    const formatAmount = (amount) => {
        return Number(amount || 0).toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    };

    if (loading) {
        return (
            <div className="bc-page bc-state-wrap">
                <div className="bc-state-card text-center">
                    <div className="spinner-border bc-spinner" role="status" />
                    <p className="mt-3 mb-0 fw-semibold text-muted">
                        Loading booking confirmation...
                    </p>
                </div>
            </div>
        );
    }

    if (!booking) {
        return (
            <div className="bc-page bc-state-wrap">
                <div className="bc-state-card text-center">
                    <div className="bc-notfound-icon mx-auto mb-3">
                        <i className="bi bi-ticket-detailed" />
                    </div>
                    <h3 className="fw-bold mb-2">Booking Not Found</h3>
                    <p className="text-muted mb-4">
                        We couldn&apos;t find the details for this booking.
                    </p>
                    <div className="d-flex justify-content-center flex-wrap gap-2">
                        <Link to="/my-bookings" className="btn bc-btn-primary px-4">
                            <i className="bi bi-ticket-perforated me-2" />
                            My Bookings
                        </Link>
                        <Link to="/events" className="btn bc-btn-soft px-4">
                            Browse Events
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    const isConfirmed = booking.status === "CONFIRMED";
    const isCancelled = booking.status === "CANCELLED";

    return (
        <div className="bc-page">
            {/* Dark Glass Navbar */}
            <nav className="navbar navbar-dark sticky-top bc-navbar bc-no-print">
                <div className="container">
                    <Link to="/" className="navbar-brand bc-brand">
                        <span className="bc-brand-mark">
                            <i className="bi bi-ticket-perforated-fill" />
                        </span>
                        Event Hub
                    </Link>

                    <div className="d-flex align-items-center gap-2">
                        <Link
                            to="/events"
                            className="btn bc-nav-ghost btn-sm d-none d-sm-inline-flex"
                        >
                            Events
                        </Link>
                        <Link to="/my-bookings" className="btn bc-nav-ghost btn-sm">
                            My Bookings
                        </Link>
                        <Link to="/dashboard" className="btn bc-nav-white btn-sm">
                            Dashboard
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Atmospheric Header Strip */}
            <header className="bc-backdrop bc-no-print" aria-hidden="true">
                <div className="bc-backdrop-glow" />
            </header>

            <main className="container bc-main">
                {/* Digital Ticket Confirmation Card */}
                <div className="bc-ticket mx-auto">
                    {/* Top Ticket Header */}
                    <div className="bc-ticket-head text-center">
                        <div className="bc-check-wrap mx-auto">
                            <i className="bi bi-check-lg" />
                        </div>

                        <h1 className="bc-title mt-3 mb-2">Booking Confirmed!</h1>
                        <p className="bc-subtitle mb-3">
                            Your event booking has been created successfully.
                        </p>

                        <span className="bc-id-pill">
                            <i className="bi bi-hash me-1" />
                            Booking ID: <strong>{booking.id}</strong>
                        </span>
                    </div>

                    {/* Ticket Body */}
                    <div className="bc-ticket-body">
                        <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-4">
                            <div>
                                <small className="bc-eyebrow">Event Pass</small>
                                <h2 className="bc-event-title mt-1 mb-0">
                                    {booking.eventTitle}
                                </h2>
                            </div>

                            <span
                                className={`bc-status-badge ${
                                    isConfirmed
                                        ? "is-confirmed"
                                        : isCancelled
                                        ? "is-cancelled"
                                        : "is-default"
                                }`}
                            >
                                <span className="bc-status-dot" />
                                {booking.status}
                            </span>
                        </div>

                        <div className="bc-info-grid">
                            <div className="bc-info-tile">
                                <span className="bc-info-icon bc-tint-amber">
                                    <i className="bi bi-geo-alt-fill" />
                                </span>
                                <div>
                                    <small>Venue</small>
                                    <strong>{booking.venue || "Not available"}</strong>
                                </div>
                            </div>

                            <div className="bc-info-tile">
                                <span className="bc-info-icon bc-tint-indigo">
                                    <i className="bi bi-calendar3" />
                                </span>
                                <div>
                                    <small>Event Date</small>
                                    <strong>{formatDate(booking.eventDate)}</strong>
                                </div>
                            </div>

                            <div className="bc-info-tile">
                                <span className="bc-info-icon bc-tint-teal">
                                    <i className="bi bi-clock-history" />
                                </span>
                                <div>
                                    <small>Booking Date</small>
                                    <strong>{formatDate(booking.bookingDate)}</strong>
                                </div>
                            </div>

                            <div className="bc-info-tile">
                                <span className="bc-info-icon bc-tint-violet">
                                    <i className="bi bi-ticket-perforated-fill" />
                                </span>
                                <div>
                                    <small>Number of Tickets</small>
                                    <strong>
                                        {booking.quantity} Ticket
                                        {Number(booking.quantity) !== 1 ? "s" : ""}
                                    </strong>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Perforated Ticket Tear Line */}
                    <div className="bc-tear" aria-hidden="true">
                        <span className="bc-notch bc-notch-left" />
                        <span className="bc-tear-line" />
                        <span className="bc-notch bc-notch-right" />
                    </div>

                    {/* Bottom Summary & Actions */}
                    <div className="bc-ticket-foot">
                        <div className="bc-total-row">
                            <div>
                                <small>Total Amount</small>
                                <span className="bc-total-note">
                                    {isConfirmed
                                        ? "Complete payment to finalize your ticket"
                                        : "Booking summary amount"}
                                </span>
                            </div>
                            <strong className="bc-total-amount">
                                ₹{formatAmount(booking.totalAmount)}
                            </strong>
                        </div>

                        <div className="d-flex flex-wrap justify-content-center gap-2 mt-4 bc-no-print">
                            {isConfirmed && (
                                <Link
                                    to={`/payment/${booking.id}`}
                                    className="btn bc-btn-success"
                                >
                                    <i className="bi bi-credit-card-fill me-2" />
                                    Pay Now
                                </Link>
                            )}

                            <Link to="/my-bookings" className="btn bc-btn-primary">
                                <i className="bi bi-ticket-perforated-fill me-2" />
                                My Bookings
                            </Link>

                            <button
                                type="button"
                                className="btn bc-btn-soft"
                                onClick={() => window.print()}
                            >
                                <i className="bi bi-printer me-2" />
                                Print
                            </button>

                            <Link to="/events" className="btn bc-btn-soft">
                                Browse More Events
                            </Link>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}

export default BookingConfirmation;