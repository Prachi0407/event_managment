import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api/axios";
import { toast } from "react-toastify";
import "../styles/Payment.css";

const PAYMENT_METHODS = [
    {
        value: "UPI",
        label: "UPI",
        sub: "PhonePe, GPay, Paytm & more",
        icon: "bi-phone-fill"
    },
    {
        value: "CARD",
        label: "Card",
        sub: "Credit or Debit Card",
        icon: "bi-credit-card-2-front-fill"
    },
    {
        value: "NET_BANKING",
        label: "Net Banking",
        sub: "All major Indian banks",
        icon: "bi-bank2"
    }
];

function formatAmount(amount) {
    return Number(amount || 0).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function Payment() {
    const { bookingId } = useParams();

    const [booking, setBooking] = useState(null);
    const [paymentMethod, setPaymentMethod] = useState("UPI");
    const [simulateFailure, setSimulateFailure] = useState(false);
    const [loading, setLoading] = useState(true);
    const [paying, setPaying] = useState(false);
    const [payment, setPayment] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        let isMounted = true;

        const loadPaymentDetails = async () => {
            try {
                setLoading(true);
                setError("");

                const [bookingResponse, paymentResponse] = await Promise.all([
                    api.get("/bookings/my"),
                    api.get("/payments/my")
                ]);

                if (!isMounted) return;

                const bookingList = Array.isArray(bookingResponse.data)
                    ? bookingResponse.data
                    : [];
                const paymentList = Array.isArray(paymentResponse.data)
                    ? paymentResponse.data
                    : [];

                const selectedBooking = bookingList.find(
                    (item) => String(item.id) === String(bookingId)
                );

                if (!selectedBooking) {
                    setError("Booking not found.");
                    return;
                }

                setBooking(selectedBooking);

                const existingPayment = paymentList.find(
                    (item) => String(item.bookingId) === String(bookingId)
                );

                if (existingPayment) {
                    setPayment(existingPayment);
                    setPaymentMethod(existingPayment.paymentMethod || "UPI");
                }
            } catch (err) {
                if (isMounted) {
                    setError(
                        err.response?.data?.message ||
                        "Unable to load payment details."
                    );
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        loadPaymentDetails();

        return () => {
            isMounted = false;
        };
    }, [bookingId]);

    const handlePayment = async () => {
        if (!booking) return;

        if (booking.status !== "CONFIRMED") {
            toast.error("Only confirmed bookings can be paid.");
            return;
        }

        if (payment?.status === "SUCCESS") {
            toast.error("Payment is already completed.");
            return;
        }

        try {
            setPaying(true);
            setError("");

            const response = await api.post(
                `/payments/${bookingId}/process`,
                {
                    paymentMethod,
                    simulateFailure
                }
            );

            setPayment(response.data);

            if (response.data.status === "SUCCESS") {
                toast.success("Payment successful!");
            } else {
                toast.error("Payment failed. Please try again.");
            }
        } catch (err) {
            const message =
                err.response?.data?.message ||
                "Payment processing failed.";

            setError(message);
            toast.error(message);
        } finally {
            setPaying(false);
        }
    };

    if (loading) {
        return (
            <div className="pay-page pay-state-wrap">
                <div className="pay-state-card text-center">
                    <div className="spinner-border pay-spinner" role="status" />
                    <h5 className="fw-bold mt-3 mb-1">Loading payment details...</h5>
                    <p className="text-muted small mb-0">
                        Please wait while we prepare your checkout.
                    </p>
                </div>
            </div>
        );
    }

    if (error && !booking) {
        return (
            <div className="pay-page pay-state-wrap">
                <div className="pay-state-card text-center">
                    <div className="pay-error-icon mx-auto mb-3">
                        <i className="bi bi-exclamation-triangle-fill" />
                    </div>
                    <h4 className="fw-bold mb-2">Unable to Load Payment</h4>
                    <p className="text-muted mb-4">{error}</p>
                    <Link to="/my-bookings" className="btn pay-btn-primary px-4">
                        <i className="bi bi-arrow-left me-2" />
                        My Bookings
                    </Link>
                </div>
            </div>
        );
    }

    if (!booking) return null;

    if (booking.status !== "CONFIRMED") {
        return (
            <div className="pay-page pay-state-wrap">
                <div className="pay-state-card text-center">
                    <div className="pay-warn-icon mx-auto mb-3">
                        <i className="bi bi-info-circle-fill" />
                    </div>
                    <h4 className="fw-bold mb-2">Payment Unavailable</h4>
                    <p className="text-muted mb-4">
                        This booking cannot be paid because its status is{" "}
                        <strong>{booking.status}</strong>.
                    </p>
                    <Link to="/my-bookings" className="btn pay-btn-primary px-4">
                        <i className="bi bi-ticket-perforated me-2" />
                        My Bookings
                    </Link>
                </div>
            </div>
        );
    }

    const isSuccess = payment?.status === "SUCCESS";
    const isFailed = payment?.status === "FAILED";

    return (
        <div className="pay-page">
            {/* Dark Glass Navbar */}
            <nav className="navbar navbar-dark sticky-top pay-navbar">
                <div className="container">
                    <Link to="/" className="navbar-brand pay-brand">
                        <span className="pay-brand-mark">
                            <i className="bi bi-ticket-perforated-fill" />
                        </span>
                        Event Hub
                    </Link>

                    <div className="d-flex align-items-center gap-2">
                        <Link
                            to="/my-bookings"
                            className="btn pay-nav-ghost btn-sm"
                        >
                            My Bookings
                        </Link>
                        <Link
                            to="/my-payments"
                            className="btn pay-nav-ghost btn-sm d-none d-sm-inline-flex"
                        >
                            My Payments
                        </Link>
                        <Link to="/dashboard" className="btn pay-nav-white btn-sm">
                            Dashboard
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Dark Checkout Hero */}
            <header className="pay-hero">
                <div className="pay-hero-glow" aria-hidden="true" />
                <div className="container pay-hero-inner">
                    <div className="d-flex justify-content-between align-items-end flex-wrap gap-3">
                        <div>
                            <span className="pay-hero-pill">
                                <i className="bi bi-shield-lock-fill me-2" />
                                Secure Demo Checkout
                            </span>
                            <h1 className="pay-hero-title mb-1">Event Payment</h1>
                            <p className="pay-hero-sub mb-0">
                                Complete your payment to unlock your downloadable E-Ticket.
                            </p>
                        </div>

                        <span className="pay-booking-chip">
                            Booking <strong>#{booking.id}</strong>
                        </span>
                    </div>
                </div>
            </header>

            <main className="container pay-main">
                <div className="row g-4 align-items-start">
                    {/* Left Column: Order Summary */}
                    <aside className="col-lg-5">
                        <div className="pay-summary-card">
                            <div className="pay-summary-head">
                                <small>Order Summary</small>
                                <h4 className="mb-0 mt-1">{booking.eventTitle}</h4>
                            </div>

                            <div className="pay-summary-body">
                                <div className="pay-sum-row">
                                    <span>
                                        <i className="bi bi-hash me-2" />
                                        Booking ID
                                    </span>
                                    <strong>#{booking.id}</strong>
                                </div>

                                <div className="pay-sum-row">
                                    <span>
                                        <i className="bi bi-geo-alt-fill me-2" />
                                        Venue
                                    </span>
                                    <strong className="text-end">
                                        {booking.venue || "Not specified"}
                                    </strong>
                                </div>

                                <div className="pay-sum-row">
                                    <span>
                                        <i className="bi bi-ticket-perforated-fill me-2" />
                                        Quantity
                                    </span>
                                    <strong>
                                        {booking.quantity} Ticket
                                        {Number(booking.quantity) !== 1 ? "s" : ""}
                                    </strong>
                                </div>

                                <div className="pay-tear" />

                                <div className="pay-total-box">
                                    <span>Total Payable</span>
                                    <strong>₹{formatAmount(booking.totalAmount)}</strong>
                                </div>

                                <div className="pay-trust mt-3">
                                    <div>
                                        <i className="bi bi-check-circle-fill" />
                                        <span>Instant E-Ticket after payment</span>
                                    </div>
                                    <div>
                                        <i className="bi bi-info-circle-fill" />
                                        <span>Demo system — no real money charged</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </aside>

                    {/* Right Column: Payment Form / Result */}
                    <section className="col-lg-7">
                        <div className="pay-card p-4 p-md-5">
                            {error && (
                                <div className="pay-alert is-error mb-4" role="alert">
                                    <i className="bi bi-exclamation-triangle-fill me-2" />
                                    <span>{error}</span>
                                </div>
                            )}

                            {isSuccess ? (
                                <div className="pay-result is-success">
                                    <div className="pay-result-head text-center mb-4">
                                        <div className="pay-success-icon mx-auto mb-3">
                                            <i className="bi bi-check-lg" />
                                        </div>
                                        <h3 className="fw-bold mb-1">
                                            Payment Successful!
                                        </h3>
                                        <p className="text-muted mb-0 small">
                                            Your payment is confirmed and your E-Ticket is
                                            ready in My Bookings.
                                        </p>
                                    </div>

                                    <div className="pay-receipt-grid">
                                        <div className="pay-receipt-item">
                                            <small>Payment ID</small>
                                            <strong>#{payment.id}</strong>
                                        </div>
                                        <div className="pay-receipt-item">
                                            <small>Payment Method</small>
                                            <strong>{payment.paymentMethod}</strong>
                                        </div>
                                        <div className="pay-receipt-item">
                                            <small>Amount Paid</small>
                                            <strong className="text-success">
                                                ₹{formatAmount(payment.amount)}
                                            </strong>
                                        </div>
                                        <div className="pay-receipt-item">
                                            <small>Status</small>
                                            <span className="pay-status-badge is-success">
                                                <span className="pay-dot" />
                                                {payment.status}
                                            </span>
                                        </div>
                                        <div className="pay-receipt-item pay-receipt-full">
                                            <small>Transaction ID</small>
                                            <code className="pay-txn">
                                                {payment.transactionId}
                                            </code>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    {isFailed && (
                                        <div className="pay-alert is-error mb-4" role="alert">
                                            <div className="w-100">
                                                <div className="d-flex align-items-center fw-bold mb-1">
                                                    <i className="bi bi-x-circle-fill me-2" />
                                                    Payment Failed!
                                                </div>
                                                <p className="small mb-2">
                                                    Your previous payment attempt was
                                                    unsuccessful. You can retry your payment
                                                    below.
                                                </p>
                                                <small className="d-block">
                                                    Previous Transaction ID:{" "}
                                                    <code className="pay-txn-inline">
                                                        {payment.transactionId}
                                                    </code>
                                                </small>
                                            </div>
                                        </div>
                                    )}

                                    <span className="pay-eyebrow">Step 2 of 2</span>
                                    <h3 className="fw-bold mt-2 mb-1">
                                        Select Payment Method
                                    </h3>
                                    <p className="text-muted small mb-4">
                                        Choose your preferred payment option to proceed.
                                    </p>

                                    <div className="pay-methods mb-4">
                                        {PAYMENT_METHODS.map((method) => {
                                            const selected =
                                                paymentMethod === method.value;
                                            return (
                                                <button
                                                    type="button"
                                                    key={method.value}
                                                    className={`pay-method-card ${
                                                        selected ? "is-selected" : ""
                                                    }`}
                                                    onClick={() =>
                                                        setPaymentMethod(method.value)
                                                    }
                                                >
                                                    <span className="pay-method-icon">
                                                        <i className={`bi ${method.icon}`} />
                                                    </span>
                                                    <span className="pay-method-text">
                                                        <strong>{method.label}</strong>
                                                        <small>{method.sub}</small>
                                                    </span>
                                                    <span className="pay-method-check">
                                                        {selected && (
                                                            <i className="bi bi-check-lg" />
                                                        )}
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>

                                    {/* Demo Failure Simulation Switch */}
                                    <div
                                        className={`pay-demo-box mb-4 ${
                                            simulateFailure ? "is-on" : ""
                                        }`}
                                    >
                                        <div className="form-check form-switch mb-0">
                                            <input
                                                className="form-check-input"
                                                type="checkbox"
                                                id="simulateFailure"
                                                checked={simulateFailure}
                                                onChange={(e) =>
                                                    setSimulateFailure(e.target.checked)
                                                }
                                            />
                                            <label
                                                className="form-check-label fw-semibold"
                                                htmlFor="simulateFailure"
                                            >
                                                Simulate Payment Failure (Demo Testing)
                                            </label>
                                        </div>
                                        <small className="text-muted d-block mt-1">
                                            {simulateFailure
                                                ? "Next attempt will fail so you can test retry flow."
                                                : "Turn on only if you want to test failed payments."}
                                        </small>
                                    </div>

                                    <button
                                        type="button"
                                        className={`btn w-100 ${
                                            isFailed
                                                ? "pay-btn-amber"
                                                : "pay-btn-primary"
                                        } pay-submit-btn`}
                                        onClick={handlePayment}
                                        disabled={paying}
                                    >
                                        {paying ? (
                                            <>
                                                <span
                                                    className="spinner-border spinner-border-sm me-2"
                                                    role="status"
                                                    aria-hidden="true"
                                                />
                                                Processing Payment...
                                            </>
                                        ) : isFailed ? (
                                            <>
                                                <i className="bi bi-arrow-clockwise me-2" />
                                                Retry Payment · ₹{formatAmount(booking.totalAmount)}
                                            </>
                                        ) : (
                                            <>
                                                <i className="bi bi-lock-fill me-2" />
                                                Pay Now · ₹{formatAmount(booking.totalAmount)}
                                            </>
                                        )}
                                    </button>

                                    <p className="text-muted text-center small mt-3 mb-0">
                                        Demo payment system. No real money will be charged.
                                    </p>
                                </>
                            )}

                            {/* Bottom Navigation Links */}
                            <div className="pay-footer-links mt-4 pt-4">
                                <Link to="/my-bookings" className="btn pay-btn-soft">
                                    <i className="bi bi-ticket-perforated me-2" />
                                    My Bookings
                                </Link>

                                <Link to="/my-payments" className="btn pay-btn-soft">
                                    <i className="bi bi-credit-card me-2" />
                                    My Payments
                                </Link>

                                <Link to="/events" className="btn pay-btn-soft">
                                    <i className="bi bi-compass me-2" />
                                    Browse Events
                                </Link>
                            </div>
                        </div>
                    </section>
                </div>
            </main>
        </div>
    );
}

export default Payment;