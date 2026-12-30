import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../api/axios";
import "../styles/EventDetails.css";

function EventDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [event, setEvent] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [loading, setLoading] = useState(true);
    const [bookingLoading, setBookingLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        let isMounted = true;

        const fetchEvent = async () => {
            try {
                const response = await api.get(`/events/${id}`);

                if (isMounted) {
                    setEvent(response.data);
                    setError("");
                }
            } catch (err) {
                if (isMounted) {
                    setError(
                        err.response?.data?.message ||
                        "Unable to load event details. Please try again."
                    );
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchEvent();

        return () => {
            isMounted = false;
        };
    }, [id]);

    const formatDate = (dateValue) => {
        if (!dateValue) return "Date not available";

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) {
            return dateValue;
        }

        return date.toLocaleString("en-IN", {
            dateStyle: "long",
            timeStyle: "short",
        });
    };

    const availableTickets = Number(event?.availableTickets ?? 0);
    const totalCapacity = Number(event?.capacity ?? 0);
    const ticketPrice = Number(event?.ticketPrice ?? 0);
    const numericQty = Number(quantity) || 0;
    const totalAmount = ticketPrice * numericQty;

    const soldTickets = Math.max(0, totalCapacity - availableTickets);
    const soldPercent =
        totalCapacity > 0
            ? Math.min(100, Math.round((soldTickets / totalCapacity) * 100))
            : 0;
    const fillingFast = totalCapacity > 0 && availableTickets > 0 && soldPercent >= 75;

    const handleDecrement = () => {
        const current = Number(quantity) || 1;
        setQuantity(Math.max(1, current - 1));
    };

    const handleIncrement = () => {
        const current = Number(quantity) || 1;
        setQuantity(Math.min(availableTickets, current + 1));
    };

    const handleBooking = async () => {
        const token = localStorage.getItem("token");

        if (!token) {
            toast.info("Please login before booking tickets.");
            navigate("/login");
            return;
        }

        if (!event?.active || availableTickets <= 0) {
            toast.error("Tickets are not available.");
            return;
        }

        if (
            !quantity ||
            Number(quantity) < 1 ||
            Number(quantity) > availableTickets
        ) {
            toast.error("Please select a valid ticket quantity.");
            return;
        }

        try {
            setBookingLoading(true);

            const response = await api.post("/bookings", {
                eventId: Number(id),
                quantity: Number(quantity),
            });

            toast.success("Booking created successfully!");

            navigate(`/booking-confirmation/${response.data.id}`);
        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                "Booking failed. Please try again."
            );
        } finally {
            setBookingLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="ed-page">
                <div className="ed-hero">
                    <div className="container">
                        <div className="ed-skel ed-skel-dark ed-skel-pill mb-3" />
                        <div className="ed-skel ed-skel-dark ed-skel-title mb-3" />
                        <div className="ed-skel ed-skel-dark ed-skel-sub" />
                    </div>
                </div>
                <div className="container ed-main">
                    <div className="row g-4">
                        <div className="col-lg-8">
                            <div className="ed-card p-3 mb-4">
                                <div className="ed-skel ed-skel-media" />
                            </div>
                            <div className="ed-card p-4">
                                <div className="ed-skel ed-skel-line w-50 mb-3" />
                                <div className="ed-skel ed-skel-line w-100 mb-2" />
                                <div className="ed-skel ed-skel-line w-75" />
                            </div>
                        </div>
                        <div className="col-lg-4">
                            <div className="ed-card p-4">
                                <div className="ed-skel ed-skel-line w-60 mb-3" />
                                <div className="ed-skel ed-skel-btn mb-3" />
                                <div className="ed-skel ed-skel-btn" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (error || !event) {
        return (
            <div className="ed-page ed-state-wrap">
                <div className="ed-state-card text-center">
                    <div className="ed-state-icon mx-auto">
                        <i className="bi bi-calendar-x" />
                    </div>
                    <h2 className="ed-state-title mt-3">Event Not Found</h2>
                    <p className="text-muted mb-4">
                        {error || "The requested event does not exist."}
                    </p>
                    <Link to="/events" className="ed-btn-primary d-inline-flex px-4">
                        <i className="bi bi-arrow-left me-2" />
                        Back to Events
                    </Link>
                </div>
            </div>
        );
    }

    const bookingAvailable = event.active && availableTickets > 0;

    return (
        <div className="ed-page">
            {/* Dark Hero Header (100% Offline) */}
            <header className="ed-hero">
                <div className="ed-hero-glow" aria-hidden="true" />
                <div className="ed-hero-scene" aria-hidden="true" />

                <div className="container ed-hero-inner">
                    <Link to="/events" className="ed-back-link">
                        <i className="bi bi-arrow-left me-2" />
                        Back to Events
                    </Link>

                    <div className="ed-badges">
                        <span className="ed-category-pill">
                            <i className="bi bi-tag-fill me-2" />
                            {event.categoryName || "General"}
                        </span>

                        <span
                            className={`ed-status-pill ${
                                event.active ? "is-active" : "is-inactive"
                            }`}
                        >
                            <span className="ed-status-dot" />
                            {event.active ? "Active" : "Inactive"}
                        </span>

                        {fillingFast && event.active && (
                            <span className="ed-hot-pill">
                                <i className="bi bi-fire me-1" />
                                Filling Fast
                            </span>
                        )}
                    </div>

                    <h1 className="ed-hero-title">{event.title}</h1>

                    <div className="ed-hero-meta">
                        <span>
                            <i className="bi bi-calendar3" />
                            {formatDate(event.eventDate)}
                        </span>
                        <span>
                            <i className="bi bi-geo-alt-fill" />
                            {event.venue || "Venue not specified"}
                        </span>
                        <span>
                            <i className="bi bi-person-badge-fill" />
                            {event.organizerName || "Organizer not specified"}
                        </span>
                    </div>
                </div>
            </header>

            {/* Main 2-Column Content */}
            <main className="container ed-main">
                <div className="row g-4 align-items-start">
                    {/* Left Column: Image + Description + Details Grid */}
                    <div className="col-lg-8">
                        {/* Featured Banner */}
                        <div className="ed-media-card mb-4">
                            {event.imageUrl ? (
                                <img
                                    src={event.imageUrl}
                                    alt={event.title}
                                    className="ed-media-img"
                                />
                            ) : (
                                <div className="ed-media-placeholder">
                                    <i className="bi bi-calendar-event" />
                                    <span>{event.categoryName || "Featured Event"}</span>
                                </div>
                            )}

                            <div className="ed-media-price">
                                <small>Starting at</small>
                                <strong>₹{ticketPrice.toLocaleString("en-IN")}</strong>
                            </div>
                        </div>

                        {/* About Section */}
                        <section className="ed-card p-4 p-md-4 mb-4">
                            <span className="ed-eyebrow">Overview</span>
                            <h2 className="ed-section-title mt-2 mb-3">About This Event</h2>
                            <p className="ed-description mb-0">
                                {event.description || "No description available."}
                            </p>
                        </section>

                        {/* Event Information Grid */}
                        <section className="ed-card p-4">
                            <span className="ed-eyebrow">Key Information</span>
                            <h2 className="ed-section-title mt-2 mb-3">Event Details</h2>

                            <div className="ed-info-grid">
                                <div className="ed-info-item">
                                    <span className="ed-info-icon ed-tint-indigo">
                                        <i className="bi bi-calendar3" />
                                    </span>
                                    <div>
                                        <small>Event Date</small>
                                        <strong>{formatDate(event.eventDate)}</strong>
                                    </div>
                                </div>

                                <div className="ed-info-item">
                                    <span className="ed-info-icon ed-tint-amber">
                                        <i className="bi bi-geo-alt-fill" />
                                    </span>
                                    <div>
                                        <small>Venue</small>
                                        <strong>{event.venue || "Not specified"}</strong>
                                    </div>
                                </div>

                                <div className="ed-info-item">
                                    <span className="ed-info-icon ed-tint-teal">
                                        <i className="bi bi-ticket-perforated-fill" />
                                    </span>
                                    <div>
                                        <small>Ticket Price</small>
                                        <strong>₹{ticketPrice.toLocaleString("en-IN")}</strong>
                                    </div>
                                </div>

                                <div className="ed-info-item">
                                    <span className="ed-info-icon ed-tint-rose">
                                        <i className="bi bi-people-fill" />
                                    </span>
                                    <div>
                                        <small>Available Tickets</small>
                                        <strong>{availableTickets}</strong>
                                    </div>
                                </div>

                                <div className="ed-info-item">
                                    <span className="ed-info-icon ed-tint-violet">
                                        <i className="bi bi-person-badge-fill" />
                                    </span>
                                    <div>
                                        <small>Organizer</small>
                                        <strong>{event.organizerName || "Not specified"}</strong>
                                    </div>
                                </div>

                                <div className="ed-info-item">
                                    <span className="ed-info-icon ed-tint-blue">
                                        <i className="bi bi-ticket-detailed-fill" />
                                    </span>
                                    <div>
                                        <small>Total Capacity</small>
                                        <strong>{totalCapacity}</strong>
                                    </div>
                                </div>
                            </div>

                            {totalCapacity > 0 && (
                                <div className="ed-capacity-box mt-4">
                                    <div className="d-flex justify-content-between align-items-center mb-2">
                                        <span className="ed-capacity-label">
                                            <i className="bi bi-bar-chart-fill me-2" />
                                            Seat Availability
                                        </span>
                                        <span className="ed-capacity-count">
                                            <strong>{availableTickets}</strong> of {totalCapacity} left
                                        </span>
                                    </div>
                                    <div className="ed-progress">
                                        <div
                                            className={`ed-progress-fill ${
                                                fillingFast ? "is-hot" : ""
                                            }`}
                                            style={{ width: `${soldPercent}%` }}
                                        />
                                    </div>
                                    <small className="text-muted mt-2 d-block">
                                        {soldPercent}% booked
                                        {fillingFast ? " — reserve soon before it sells out!" : ""}
                                    </small>
                                </div>
                            )}
                        </section>
                    </div>

                    {/* Right Column: Sticky Booking Sidebar */}
                    <aside className="col-lg-4">
                        <div className="ed-booking-card">
                            <div className="ed-booking-header">
                                <span className="ed-booking-kicker">Book Your Tickets</span>
                                <div className="ed-booking-price">
                                    <strong>₹{ticketPrice.toLocaleString("en-IN")}</strong>
                                    <span>/ ticket</span>
                                </div>
                            </div>

                            <div className="ed-booking-body">
                                {bookingAvailable ? (
                                    <>
                                        <div className="ed-qty-block">
                                            <label htmlFor="ticketQuantity" className="ed-qty-label">
                                                Number of Tickets
                                            </label>

                                            <div className="ed-stepper">
                                                <button
                                                    type="button"
                                                    className="ed-step-btn"
                                                    onClick={handleDecrement}
                                                    disabled={numericQty <= 1}
                                                    aria-label="Decrease ticket quantity"
                                                >
                                                    <i className="bi bi-dash-lg" />
                                                </button>

                                                <input
                                                    id="ticketQuantity"
                                                    type="number"
                                                    min="1"
                                                    max={availableTickets}
                                                    value={quantity}
                                                    onChange={(e) => {
                                                        const value = e.target.value;

                                                        if (value === "") {
                                                            setQuantity("");
                                                            return;
                                                        }

                                                        const numberValue = Number(value);

                                                        if (
                                                            numberValue >= 1 &&
                                                            numberValue <= availableTickets
                                                        ) {
                                                            setQuantity(numberValue);
                                                        }
                                                    }}
                                                    onBlur={() => {
                                                        if (!quantity || Number(quantity) < 1) {
                                                            setQuantity(1);
                                                        } else if (
                                                            Number(quantity) > availableTickets
                                                        ) {
                                                            setQuantity(availableTickets);
                                                        }
                                                    }}
                                                />

                                                <button
                                                    type="button"
                                                    className="ed-step-btn"
                                                    onClick={handleIncrement}
                                                    disabled={numericQty >= availableTickets}
                                                    aria-label="Increase ticket quantity"
                                                >
                                                    <i className="bi bi-plus-lg" />
                                                </button>
                                            </div>

                                            <small className="ed-qty-hint">
                                                {availableTickets} ticket
                                                {availableTickets !== 1 ? "s" : ""} currently available
                                            </small>
                                        </div>

                                        <div className="ed-breakdown">
                                            <div className="ed-breakdown-row">
                                                <span>
                                                    ₹{ticketPrice.toLocaleString("en-IN")} × {numericQty} ticket
                                                    {numericQty !== 1 ? "s" : ""}
                                                </span>
                                                <span>₹{totalAmount.toLocaleString("en-IN")}</span>
                                            </div>

                                            <div className="ed-breakdown-divider" />

                                            <div className="ed-breakdown-total">
                                                <span>Total Amount</span>
                                                <strong>₹{totalAmount.toLocaleString("en-IN")}</strong>
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            className="ed-btn-primary ed-book-btn"
                                            onClick={handleBooking}
                                            disabled={
                                                bookingLoading ||
                                                !quantity ||
                                                Number(quantity) < 1 ||
                                                Number(quantity) > availableTickets
                                            }
                                        >
                                            {bookingLoading ? (
                                                <>
                                                    <span className="spinner-border spinner-border-sm me-2" />
                                                    Booking...
                                                </>
                                            ) : (
                                                <>
                                                    <i className="bi bi-check-circle-fill me-2" />
                                                    Confirm Booking
                                                </>
                                            )}
                                        </button>

                                        <p className="ed-booking-note">
                                            Please verify your ticket quantity before confirming.
                                        </p>

                                        <div className="ed-trust-list">
                                            <div>
                                                <i className="bi bi-lightning-charge-fill" />
                                                <span>Instant booking confirmation</span>
                                            </div>
                                            <div>
                                                <i className="bi bi-shield-lock-fill" />
                                                <span>Protected & secure checkout</span>
                                            </div>
                                            <div>
                                                <i className="bi bi-patch-check-fill" />
                                                <span>Verified event listing</span>
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    <div className="ed-unavailable text-center">
                                        <div className="ed-unavailable-icon mx-auto mb-3">
                                            <i className="bi bi-slash-circle" />
                                        </div>
                                        <h5 className="fw-bold mb-2">Tickets Unavailable</h5>
                                        <p className="text-muted small mb-4">
                                            {!event.active
                                                ? "This event is currently inactive."
                                                : "All tickets for this event have been sold out."}
                                        </p>
                                        <Link
                                            to="/events"
                                            className="ed-btn-primary w-100"
                                        >
                                            Explore Other Events
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </div>
                    </aside>
                </div>
            </main>
        </div>
    );
}

export default EventDetails;