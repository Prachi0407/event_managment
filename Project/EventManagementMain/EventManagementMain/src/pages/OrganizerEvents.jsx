import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../api/axios";
import "../styles/OrganizerEvents.css";

const initialForm = {
    title: "",
    description: "",
    venue: "",
    eventDate: "",
    ticketPrice: "",
    capacity: "",
    imageUrl: "",
    categoryId: "",
    active: true
};

function formatDateTime(dateValue) {
    if (!dateValue) return "N/A";
    const parsed = new Date(dateValue);
    if (Number.isNaN(parsed.getTime())) return dateValue;

    return parsed.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}

function formatPrice(price) {
    return Number(price || 0).toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    });
}

function OrganizerEvents() {
    const [events, setEvents] = useState([]);
    const [categories, setCategories] = useState([]);
    const [form, setForm] = useState(initialForm);
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [refresh, setRefresh] = useState(0);

    const [searchText, setSearchText] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");

    useEffect(() => {
        let active = true;

        const loadData = async () => {
            try {
                const [eventResponse, categoryResponse] = await Promise.all([
                    api.get("/events/my", {
                        params: { page: 0, size: 100 }
                    }),
                    api.get("/categories")
                ]);

                if (active) {
                    setEvents(eventResponse.data.content || []);
                    setCategories(
                        Array.isArray(categoryResponse.data)
                            ? categoryResponse.data
                            : []
                    );
                }
            } catch (error) {
                console.error(error);

                if (active) {
                    toast.error("Unable to load your events");
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadData();

        return () => {
            active = false;
        };
    }, [refresh]);

    const handleChange = (event) => {
        const { name, value, type, checked } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: type === "checkbox" ? checked : value
        }));
    };

    const resetForm = () => {
        setForm(initialForm);
        setEditingId(null);
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!form.categoryId) {
            toast.warning("Please select a category");
            return;
        }

        const payload = {
            ...form,
            ticketPrice: Number(form.ticketPrice),
            capacity: Number(form.capacity),
            categoryId: Number(form.categoryId),
            active: Boolean(form.active)
        };

        try {
            setSaving(true);

            if (editingId) {
                await api.put(`/events/${editingId}`, payload);
                toast.success("Event updated successfully");
            } else {
                await api.post("/events", payload);
                toast.success("Event created successfully");
            }

            resetForm();
            setLoading(true);
            setRefresh((value) => value + 1);
        } catch (error) {
            console.error(error);

            if (error.response?.status === 403) {
                toast.error("You are not allowed to manage this event");
            } else {
                toast.error(
                    error.response?.data?.detail ||
                    error.response?.data?.message ||
                    "Unable to save event"
                );
            }
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (event) => {
        setEditingId(event.id);

        setForm({
            title: event.title || "",
            description: event.description || "",
            venue: event.venue || "",
            eventDate: event.eventDate ? event.eventDate.slice(0, 16) : "",
            ticketPrice: String(event.ticketPrice ?? ""),
            capacity: String(event.capacity ?? ""),
            imageUrl: event.imageUrl || "",
            categoryId: String(event.categoryId),
            active: Boolean(event.active)
        });

        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this event?")) {
            return;
        }

        try {
            await api.delete(`/events/${id}`);
            toast.success("Event deleted successfully");

            if (editingId === id) {
                resetForm();
            }

            setLoading(true);
            setRefresh((value) => value + 1);
        } catch (error) {
            console.error(error);

            toast.error(
                error.response?.data?.detail ||
                error.response?.data?.message ||
                "Unable to delete event. Check if bookings exist."
            );
        }
    };

    // Live stats & table filtering
    const activeEventsCount = events.filter((e) => e.active).length;
    const inactiveEventsCount = events.length - activeEventsCount;

    const filteredEvents = events.filter((event) => {
        const matchesStatus =
            statusFilter === "ALL" ||
            (statusFilter === "ACTIVE" && event.active) ||
            (statusFilter === "INACTIVE" && !event.active);

        const q = searchText.trim().toLowerCase();
        const matchesSearch =
            !q ||
            String(event.id || "").includes(q) ||
            String(event.title || "").toLowerCase().includes(q) ||
            String(event.venue || "").toLowerCase().includes(q) ||
            String(event.categoryName || "").toLowerCase().includes(q);

        return matchesStatus && matchesSearch;
    });

    return (
        <div className="ae-page">
            {/* Dark Glass Navbar */}
            <nav className="navbar navbar-dark sticky-top ae-navbar">
                <div className="container">
                    <Link to="/dashboard" className="navbar-brand ae-brand">
                        <span className="ae-brand-mark">
                            <i className="bi bi-calendar-plus-fill" />
                        </span>
                        Event Management Organizer
                    </Link>

                    <div className="d-flex align-items-center gap-2">
                        <Link
                            to="/organizer/bookings"
                            className="btn ae-nav-ghost btn-sm d-none d-md-inline-flex"
                        >
                            <i className="bi bi-ticket-perforated me-1" />
                            Bookings
                        </Link>
                        <Link
                            to="/organizer/analytics"
                            className="btn ae-nav-ghost btn-sm d-none d-md-inline-flex"
                        >
                            <i className="bi bi-bar-chart-line me-1" />
                            Analytics
                        </Link>
                        <Link to="/dashboard" className="btn ae-nav-white btn-sm">
                            <i className="bi bi-arrow-left me-1" />
                            Dashboard
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Dark Hero Header (100% Offline) */}
            <header className="ae-hero">
                <div className="ae-hero-glow" aria-hidden="true" />
                <div className="ae-hero-scene" aria-hidden="true" />

                <div className="container ae-hero-inner">
                    <div className="d-flex justify-content-between align-items-end flex-wrap gap-3">
                        <div>
                            <span className="ae-hero-pill">
                                <i className="bi bi-briefcase-fill me-2" />
                                Organizer Panel
                            </span>
                            <h1 className="ae-hero-title mb-1">My Events</h1>
                            <p className="ae-hero-sub mb-0">
                                Create, update and manage your own events.
                            </p>
                        </div>

                        <div className="d-flex flex-wrap gap-2">
                            <div className="ae-stat-pill">
                                <strong>{events.length}</strong>
                                <span>Total</span>
                            </div>
                            <div className="ae-stat-pill is-green">
                                <strong>{activeEventsCount}</strong>
                                <span>Active</span>
                            </div>
                            <div className="ae-stat-pill is-indigo">
                                <strong>{categories.length}</strong>
                                <span>Categories</span>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            <main className="container ae-main">
                {/* Create / Update Event Form Card */}
                <section className={`ae-card mb-4 ${editingId ? "is-editing" : ""}`}>
                    <div className="ae-card-head">
                        <div className="d-flex align-items-center gap-3">
                            <span
                                className={`ae-head-icon ${
                                    editingId ? "is-amber" : "is-indigo"
                                }`}
                            >
                                <i
                                    className={`bi ${
                                        editingId ? "bi-pencil-square" : "bi-plus-lg"
                                    }`}
                                />
                            </span>
                            <div>
                                <div className="d-flex align-items-center gap-2 flex-wrap">
                                    <h4 className="fw-bold mb-0">
                                        {editingId ? "Update Event" : "Create New Event"}
                                    </h4>
                                    {editingId && (
                                        <span className="ae-edit-badge">
                                            Editing #{editingId}
                                        </span>
                                    )}
                                </div>
                                <small className="text-muted">
                                    {editingId
                                        ? "Modify your event details and click Update Event."
                                        : "Fill in the details below to publish your event."}
                                </small>
                            </div>
                        </div>

                        {editingId && (
                            <button
                                type="button"
                                className="btn ae-btn-soft btn-sm"
                                onClick={resetForm}
                            >
                                <i className="bi bi-x-lg me-1" />
                                Cancel Edit
                            </button>
                        )}
                    </div>

                    <div className="p-4">
                        <form onSubmit={handleSubmit}>
                            <div className="row g-3">
                                <div className="col-md-6">
                                    <label htmlFor="orgTitle" className="ae-label">
                                        Event Title
                                    </label>
                                    <div className="ae-input-wrap">
                                        <i className="bi bi-type-h1" />
                                        <input
                                            id="orgTitle"
                                            className="form-control ae-input"
                                            name="title"
                                            placeholder="e.g. Tech Meetup 2026"
                                            value={form.title}
                                            onChange={handleChange}
                                            maxLength={150}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="col-md-6">
                                    <label htmlFor="orgVenue" className="ae-label">
                                        Venue
                                    </label>
                                    <div className="ae-input-wrap">
                                        <i className="bi bi-geo-alt-fill" />
                                        <input
                                            id="orgVenue"
                                            className="form-control ae-input"
                                            name="venue"
                                            placeholder="Enter venue or city"
                                            value={form.venue}
                                            onChange={handleChange}
                                            maxLength={200}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="col-md-6 col-lg-3">
                                    <label htmlFor="orgCategory" className="ae-label">
                                        Category
                                    </label>
                                    <div className="ae-input-wrap">
                                        <i className="bi bi-tag-fill" />
                                        <select
                                            id="orgCategory"
                                            className="form-select ae-input"
                                            name="categoryId"
                                            value={form.categoryId}
                                            onChange={handleChange}
                                            required
                                        >
                                            <option value="">Select Category</option>
                                            {categories.map((category) => (
                                                <option
                                                    key={category.id}
                                                    value={category.id}
                                                >
                                                    {category.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="col-md-6 col-lg-3">
                                    <label htmlFor="orgDate" className="ae-label">
                                        Event Date &amp; Time
                                    </label>
                                    <div className="ae-input-wrap">
                                        <i className="bi bi-calendar3" />
                                        <input
                                            id="orgDate"
                                            type="datetime-local"
                                            className="form-control ae-input"
                                            name="eventDate"
                                            value={form.eventDate}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="col-md-6 col-lg-3">
                                    <label htmlFor="orgPrice" className="ae-label">
                                        Ticket Price (₹)
                                    </label>
                                    <div className="ae-input-wrap">
                                        <i className="bi bi-currency-rupee" />
                                        <input
                                            id="orgPrice"
                                            type="number"
                                            className="form-control ae-input"
                                            name="ticketPrice"
                                            placeholder="0.00"
                                            min="0"
                                            step="0.01"
                                            value={form.ticketPrice}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="col-md-6 col-lg-3">
                                    <label htmlFor="orgCapacity" className="ae-label">
                                        Total Capacity
                                    </label>
                                    <div className="ae-input-wrap">
                                        <i className="bi bi-people-fill" />
                                        <input
                                            id="orgCapacity"
                                            type="number"
                                            className="form-control ae-input"
                                            name="capacity"
                                            placeholder="100"
                                            min="1"
                                            value={form.capacity}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="col-12">
                                    <label htmlFor="orgImage" className="ae-label">
                                        Image URL (Optional)
                                    </label>
                                    <div className="d-flex align-items-center gap-3 flex-wrap flex-sm-nowrap">
                                        <div className="ae-input-wrap flex-grow-1 w-100">
                                            <i className="bi bi-image-fill" />
                                            <input
                                                id="orgImage"
                                                type="url"
                                                className="form-control ae-input"
                                                name="imageUrl"
                                                value={form.imageUrl}
                                                onChange={handleChange}
                                                placeholder="https://example.com/event.jpg"
                                            />
                                        </div>

                                        {form.imageUrl && (
                                            <div className="ae-preview-thumb flex-shrink-0">
                                                <img
                                                    src={form.imageUrl}
                                                    alt="Preview"
                                                    onError={(e) => {
                                                        e.currentTarget.style.display = "none";
                                                    }}
                                                />
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="col-12">
                                    <label htmlFor="orgDesc" className="ae-label">
                                        Description
                                    </label>
                                    <div className="ae-input-wrap">
                                        <i className="bi bi-text-paragraph ae-textarea-icon" />
                                        <textarea
                                            id="orgDesc"
                                            className="form-control ae-input ae-textarea"
                                            name="description"
                                            rows="4"
                                            placeholder="Describe your event..."
                                            value={form.description}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>

                                <div className="col-12">
                                    <div className="ae-switch-box">
                                        <div className="form-check form-switch mb-0">
                                            <input
                                                type="checkbox"
                                                className="form-check-input"
                                                id="organizerEventActive"
                                                name="active"
                                                checked={form.active}
                                                onChange={handleChange}
                                            />
                                            <label
                                                className="form-check-label fw-bold"
                                                htmlFor="organizerEventActive"
                                            >
                                                Active Event
                                            </label>
                                        </div>
                                        <small className="text-muted">
                                            {form.active
                                                ? "Visible to users and open for booking"
                                                : "Hidden / inactive for ticket booking"}
                                        </small>
                                    </div>
                                </div>

                                <div className="col-12 d-flex flex-wrap gap-2 pt-2">
                                    <button
                                        type="submit"
                                        className={`btn ${
                                            editingId ? "ae-btn-amber" : "ae-btn-primary"
                                        }`}
                                        disabled={saving}
                                    >
                                        {saving ? (
                                            <>
                                                <span
                                                    className="spinner-border spinner-border-sm me-2"
                                                    role="status"
                                                    aria-hidden="true"
                                                />
                                                Saving...
                                            </>
                                        ) : editingId ? (
                                            <>
                                                <i className="bi bi-check2-circle me-2" />
                                                Update Event
                                            </>
                                        ) : (
                                            <>
                                                <i className="bi bi-plus-circle-fill me-2" />
                                                Create Event
                                            </>
                                        )}
                                    </button>

                                    {editingId && (
                                        <button
                                            type="button"
                                            className="btn ae-btn-soft"
                                            onClick={resetForm}
                                        >
                                            Cancel
                                        </button>
                                    )}
                                </div>
                            </div>
                        </form>
                    </div>
                </section>

                {/* My Events Table Card */}
                <section className="ae-card overflow-hidden">
                    <div className="ae-card-head">
                        <div className="d-flex align-items-center gap-3">
                            <span className="ae-head-icon is-teal">
                                <i className="bi bi-calendar-event-fill" />
                            </span>
                            <div>
                                <h4 className="fw-bold mb-0">
                                    My Events ({events.length})
                                </h4>
                                <small className="text-muted">
                                    Search, filter, edit or delete your events
                                </small>
                            </div>
                        </div>

                        <span className="ae-count-pill">
                            {filteredEvents.length} of {events.length} Events
                        </span>
                    </div>

                    {/* Search & Filter Toolbar */}
                    <div className="ae-toolbar">
                        <div className="ae-search-box">
                            <i className="bi bi-search" />
                            <input
                                type="text"
                                placeholder="Search by ID, title, venue or category..."
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                            />
                            {searchText && (
                                <button
                                    type="button"
                                    className="ae-search-clear"
                                    onClick={() => setSearchText("")}
                                    aria-label="Clear search"
                                >
                                    <i className="bi bi-x" />
                                </button>
                            )}
                        </div>

                        <div className="ae-filter-pills">
                            <button
                                type="button"
                                className={`ae-filter-pill ${
                                    statusFilter === "ALL" ? "is-active" : ""
                                }`}
                                onClick={() => setStatusFilter("ALL")}
                            >
                                All ({events.length})
                            </button>
                            <button
                                type="button"
                                className={`ae-filter-pill is-green ${
                                    statusFilter === "ACTIVE" ? "is-active" : ""
                                }`}
                                onClick={() => setStatusFilter("ACTIVE")}
                            >
                                Active ({activeEventsCount})
                            </button>
                            <button
                                type="button"
                                className={`ae-filter-pill is-red ${
                                    statusFilter === "INACTIVE" ? "is-active" : ""
                                }`}
                                onClick={() => setStatusFilter("INACTIVE")}
                            >
                                Inactive ({inactiveEventsCount})
                            </button>
                        </div>
                    </div>

                    {loading ? (
                        <div className="text-center py-5">
                            <div className="spinner-border ae-spinner" />
                            <p className="mt-2 mb-0 text-muted">
                                Loading your events...
                            </p>
                        </div>
                    ) : filteredEvents.length === 0 ? (
                        <div className="text-center py-5 px-3">
                            <div className="ae-empty-icon mx-auto mb-3">
                                <i className="bi bi-calendar-x" />
                            </div>
                            <h5 className="fw-bold mb-1">No events found</h5>
                            <p className="text-muted small mb-0">
                                {events.length === 0
                                    ? "You have not created any events yet."
                                    : "Try clearing your search or switching the status filter."}
                            </p>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table ae-table align-middle mb-0">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Event</th>
                                        <th>Category</th>
                                        <th>Date</th>
                                        <th className="text-end">Price</th>
                                        <th className="text-center">Available</th>
                                        <th className="text-center">Status</th>
                                        <th className="text-center">Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredEvents.map((event) => {
                                        const available = Number(
                                            event.availableTickets ?? 0
                                        );
                                        const cap = Number(event.capacity ?? 0);
                                        const isLow = available > 0 && available <= 10;

                                        return (
                                            <tr
                                                key={event.id}
                                                className={
                                                    editingId === event.id
                                                        ? "ae-row-editing"
                                                        : ""
                                                }
                                            >
                                                <td>
                                                    <span className="ae-id-pill">
                                                        #{event.id}
                                                    </span>
                                                </td>
                                                <td>
                                                    <div className="ae-event-cell">
                                                        {event.imageUrl ? (
                                                            <img
                                                                src={event.imageUrl}
                                                                alt={event.title}
                                                                className="ae-row-thumb"
                                                            />
                                                        ) : (
                                                            <span className="ae-row-thumb ae-row-thumb-ph">
                                                                <i className="bi bi-calendar-event" />
                                                            </span>
                                                        )}
                                                        <div>
                                                            <strong>{event.title}</strong>
                                                            <span>
                                                                <i className="bi bi-geo-alt-fill me-1" />
                                                                {event.venue || "Venue TBA"}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>
                                                    <span className="ae-cat-pill">
                                                        {event.categoryName || "General"}
                                                    </span>
                                                </td>
                                                <td className="text-nowrap small">
                                                    <i className="bi bi-calendar3 me-1 text-muted" />
                                                    {formatDateTime(event.eventDate)}
                                                </td>
                                                <td className="text-end fw-bold text-dark text-nowrap">
                                                    {formatPrice(event.ticketPrice)}
                                                </td>
                                                <td className="text-center">
                                                    <span
                                                        className={`ae-stock-pill ${
                                                            available <= 0
                                                                ? "is-sold"
                                                                : isLow
                                                                ? "is-low"
                                                                : "is-ok"
                                                        }`}
                                                    >
                                                        {available}
                                                        {cap > 0 ? ` / ${cap}` : ""}
                                                    </span>
                                                </td>
                                                <td className="text-center">
                                                    <span
                                                        className={`ae-status-badge ${
                                                            event.active
                                                                ? "is-active"
                                                                : "is-inactive"
                                                        }`}
                                                    >
                                                        <span className="ae-status-dot" />
                                                        {event.active ? "Active" : "Inactive"}
                                                    </span>
                                                </td>
                                                <td className="text-center">
                                                    <div className="d-inline-flex gap-2">
                                                        <Link
                                                            to={`/events/${event.id}`}
                                                            className="ae-icon-btn is-view"
                                                            title="View Event"
                                                        >
                                                            <i className="bi bi-eye" />
                                                        </Link>

                                                        <button
                                                            type="button"
                                                            className="ae-icon-btn is-edit"
                                                            onClick={() => handleEdit(event)}
                                                            title="Edit Event"
                                                        >
                                                            <i className="bi bi-pencil-fill" />
                                                        </button>

                                                        <button
                                                            type="button"
                                                            className="ae-icon-btn is-delete"
                                                            onClick={() =>
                                                                handleDelete(event.id)
                                                            }
                                                            title="Delete Event"
                                                        >
                                                            <i className="bi bi-trash-fill" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}

export default OrganizerEvents;