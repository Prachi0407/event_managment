import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../api/axios";
import "../styles/AdminUsers.css";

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

function getErrorMessage(error, fallback) {
    const data = error.response?.data;

    if (typeof data === "string") {
        return data;
    }

    return data?.message || data?.error || fallback;
}

function getInitials(name) {
    if (!name) return "U";
    const parts = String(name).trim().split(/\s+/);
    return parts
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() || "")
        .join("");
}

function getRoleClass(role) {
    if (role === "ADMIN") return "is-admin";
    if (role === "ORGANIZER") return "is-organizer";
    return "is-user";
}

function AdminUsers() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchInput, setSearchInput] = useState("");
    const [keyword, setKeyword] = useState("");
    const [roleFilter, setRoleFilter] = useState("ALL");
    const [selectedUser, setSelectedUser] = useState(null);
    const [actionLoading, setActionLoading] = useState(null);

    const loadUsers = async (search = "") => {
        try {
            setLoading(true);

            const response = await api.get("/admin/users", {
                params: search ? { keyword: search } : {}
            });

            setUsers(Array.isArray(response.data) ? response.data : []);
        } catch (error) {
            console.error("Load users error:", error);

            toast.error(
                getErrorMessage(
                    error,
                    "Unable to load users. Please try again."
                )
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let isMounted = true;

        const fetchUsers = async () => {
            try {
                const response = await api.get("/admin/users");

                if (isMounted) {
                    setUsers(Array.isArray(response.data) ? response.data : []);
                }
            } catch (error) {
                console.error("Load users error:", error);

                if (isMounted) {
                    toast.error(
                        getErrorMessage(
                            error,
                            "Unable to load users. Please try again."
                        )
                    );
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchUsers();

        return () => {
            isMounted = false;
        };
    }, []);

    const handleSearch = (event) => {
        event.preventDefault();

        const search = searchInput.trim();
        setKeyword(search);
        loadUsers(search);
    };

    const handleClearSearch = () => {
        setSearchInput("");
        setKeyword("");
        setRoleFilter("ALL");
        loadUsers("");
    };

    const handleRoleChange = async (userId, newRole) => {
        const confirmed = window.confirm(
            `Are you sure you want to change this user's role to ${newRole}?`
        );

        if (!confirmed) {
            return;
        }

        try {
            setActionLoading(userId);

            const response = await api.patch(`/admin/users/${userId}/role`, {
                role: newRole
            });

            setUsers((previous) =>
                previous.map((user) =>
                    user.id === userId ? response.data : user
                )
            );

            if (selectedUser?.id === userId) {
                setSelectedUser(response.data);
            }

            toast.success("User role updated successfully.");
        } catch (error) {
            console.error("Update role error:", error);

            toast.error(
                getErrorMessage(error, "Unable to update user role.")
            );

            loadUsers(keyword);
        } finally {
            setActionLoading(null);
        }
    };

    const handleStatusChange = async (user) => {
        const newStatus = !user.active;
        const action = newStatus ? "activate" : "deactivate";

        const confirmed = window.confirm(
            `Are you sure you want to ${action} ${user.name}'s account?`
        );

        if (!confirmed) {
            return;
        }

        try {
            setActionLoading(user.id);

            const response = await api.patch(`/admin/users/${user.id}/status`, {
                active: newStatus
            });

            setUsers((previous) =>
                previous.map((item) =>
                    item.id === user.id ? response.data : item
                )
            );

            if (selectedUser?.id === user.id) {
                setSelectedUser(response.data);
            }

            toast.success(
                newStatus
                    ? "User account activated successfully."
                    : "User account deactivated successfully."
            );
        } catch (error) {
            console.error("Update status error:", error);

            toast.error(
                getErrorMessage(error, "Unable to update user status.")
            );

            loadUsers(keyword);
        } finally {
            setActionLoading(null);
        }
    };

    const handleDelete = async (user) => {
        const confirmed = window.confirm(
            `Are you sure you want to permanently delete ${user.name}?\n\nThis action cannot be undone.`
        );

        if (!confirmed) {
            return;
        }

        try {
            setActionLoading(user.id);

            await api.delete(`/admin/users/${user.id}`);

            setUsers((previous) =>
                previous.filter((item) => item.id !== user.id)
            );

            if (selectedUser?.id === user.id) {
                setSelectedUser(null);
            }

            toast.success("User deleted successfully.");
        } catch (error) {
            console.error("Delete user error:", error);

            toast.error(
                getErrorMessage(
                    error,
                    "Unable to delete user. The user may have related records."
                )
            );
        } finally {
            setActionLoading(null);
        }
    };

    const activeCount = users.filter((u) => u.active).length;
    const adminCount = users.filter((u) => u.role === "ADMIN").length;
    const organizerCount = users.filter((u) => u.role === "ORGANIZER").length;
    const regularCount = users.filter((u) => u.role === "USER").length;

    const filteredUsers = users.filter(
        (user) => roleFilter === "ALL" || user.role === roleFilter
    );

    return (
        <div className="usr-page">
            {/* Dark Glass Navbar */}
            <nav className="navbar navbar-dark sticky-top usr-navbar">
                <div className="container">
                    <Link to="/dashboard" className="navbar-brand usr-brand">
                        <span className="usr-brand-mark">
                            <i className="bi bi-people-fill" />
                        </span>
                        Event Management
                    </Link>

                    <div className="d-flex align-items-center gap-2">
                        <Link
                            to="/"
                            className="btn usr-nav-ghost btn-sm d-none d-md-inline-flex"
                        >
                            <i className="bi bi-house me-1" />
                            Home
                        </Link>
                        <Link to="/dashboard" className="btn usr-nav-white btn-sm">
                            <i className="bi bi-arrow-left me-1" />
                            Back to Dashboard
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Dark Hero Header (100% Offline) */}
            <header className="usr-hero">
                <div className="usr-hero-glow" aria-hidden="true" />
                <div className="usr-hero-scene" aria-hidden="true" />

                <div className="container usr-hero-inner">
                    <div className="d-flex justify-content-between align-items-end flex-wrap gap-3">
                        <div>
                            <span className="usr-hero-pill">
                                <i className="bi bi-shield-lock-fill me-2" />
                                Admin Panel
                            </span>
                            <h1 className="usr-hero-title mb-1">User Management</h1>
                            <p className="usr-hero-sub mb-0">
                                View, search, assign roles and manage registered accounts.
                            </p>
                        </div>

                        <div className="d-flex flex-wrap gap-2">
                            <div className="usr-stat-pill">
                                <strong>{users.length}</strong>
                                <span>Total</span>
                            </div>
                            <div className="usr-stat-pill is-green">
                                <strong>{activeCount}</strong>
                                <span>Active</span>
                            </div>
                            <div className="usr-stat-pill is-amber">
                                <strong>{organizerCount}</strong>
                                <span>Organizers</span>
                            </div>
                            <div className="usr-stat-pill is-rose">
                                <strong>{adminCount}</strong>
                                <span>Admins</span>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            <main className="container usr-main">
                {/* Search & Refresh Card */}
                <section className="usr-card p-4 mb-4">
                    <form onSubmit={handleSearch} className="row g-2 align-items-center">
                        <div className="col-lg-7 col-md-6">
                            <div className="usr-input-wrap">
                                <i className="bi bi-search" />
                                <input
                                    type="text"
                                    className="form-control usr-input"
                                    placeholder="Search by name or email..."
                                    value={searchInput}
                                    onChange={(event) =>
                                        setSearchInput(event.target.value)
                                    }
                                />
                            </div>
                        </div>

                        <div className="col-lg-2 col-md-3 col-6">
                            <button
                                type="submit"
                                className="btn usr-btn-primary w-100"
                                disabled={loading}
                            >
                                <i className="bi bi-search me-1" />
                                Search
                            </button>
                        </div>

                        <div className="col-lg-1 col-md-1 col-3">
                            <button
                                type="button"
                                className="btn usr-btn-soft w-100"
                                onClick={handleClearSearch}
                                disabled={loading}
                                title="Clear search"
                            >
                                <i className="bi bi-x-lg" />
                            </button>
                        </div>

                        <div className="col-lg-2 col-md-2 col-3">
                            <button
                                type="button"
                                className="btn usr-btn-soft w-100"
                                onClick={() => loadUsers(keyword)}
                                disabled={loading}
                                title="Refresh users"
                            >
                                <i className="bi bi-arrow-clockwise me-lg-1" />
                                <span className="d-none d-lg-inline">Refresh</span>
                            </button>
                        </div>
                    </form>

                    {/* Role Filter Pills */}
                    <div className="usr-filter-pills mt-3 pt-3">
                        <button
                            type="button"
                            className={`usr-filter-pill ${
                                roleFilter === "ALL" ? "is-active" : ""
                            }`}
                            onClick={() => setRoleFilter("ALL")}
                        >
                            All ({users.length})
                        </button>
                        <button
                            type="button"
                            className={`usr-filter-pill is-indigo ${
                                roleFilter === "USER" ? "is-active" : ""
                            }`}
                            onClick={() => setRoleFilter("USER")}
                        >
                            Users ({regularCount})
                        </button>
                        <button
                            type="button"
                            className={`usr-filter-pill is-amber ${
                                roleFilter === "ORGANIZER" ? "is-active" : ""
                            }`}
                            onClick={() => setRoleFilter("ORGANIZER")}
                        >
                            Organizers ({organizerCount})
                        </button>
                        <button
                            type="button"
                            className={`usr-filter-pill is-rose ${
                                roleFilter === "ADMIN" ? "is-active" : ""
                            }`}
                            onClick={() => setRoleFilter("ADMIN")}
                        >
                            Admins ({adminCount})
                        </button>
                    </div>
                </section>

                {/* Registered Users Table Card */}
                <section className="usr-card overflow-hidden">
                    <div className="usr-card-head">
                        <div className="d-flex align-items-center gap-3">
                            <span className="usr-head-icon">
                                <i className="bi bi-people-fill" />
                            </span>
                            <div>
                                <h5 className="fw-bold mb-0">Registered Users</h5>
                                <small className="text-muted">
                                    Change roles, toggle active status or inspect profiles
                                </small>
                            </div>
                        </div>

                        <span className="usr-count-pill">
                            {filteredUsers.length} of {users.length} Users
                        </span>
                    </div>

                    {loading ? (
                        <div className="text-center py-5">
                            <div className="spinner-border usr-spinner" />
                            <p className="text-muted mt-3 mb-0">Loading users...</p>
                        </div>
                    ) : filteredUsers.length === 0 ? (
                        <div className="text-center py-5 px-3">
                            <div className="usr-empty-icon mx-auto mb-3">
                                <i className="bi bi-people" />
                            </div>
                            <h5 className="fw-bold mb-1">No users found</h5>
                            <p className="text-muted small mb-0">
                                Try searching with another name or email, or clear filters.
                            </p>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table usr-table align-middle mb-0">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>User</th>
                                        <th>Phone</th>
                                        <th>Role</th>
                                        <th className="text-center">Status</th>
                                        <th>Registered</th>
                                        <th className="text-center">Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredUsers.map((user) => {
                                        const roleClass = getRoleClass(user.role);

                                        return (
                                            <tr key={user.id}>
                                                <td>
                                                    <span className="usr-id-pill">
                                                        #{user.id}
                                                    </span>
                                                </td>

                                                <td>
                                                    <div className="usr-user-cell">
                                                        <span
                                                            className={`usr-avatar ${roleClass}`}
                                                        >
                                                            {getInitials(user.name)}
                                                        </span>
                                                        <div>
                                                            <strong>{user.name}</strong>
                                                            <span>{user.email}</span>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td className="text-nowrap">
                                                    {user.phone ? (
                                                        <>
                                                            <i className="bi bi-telephone me-1 text-muted" />
                                                            {user.phone}
                                                        </>
                                                    ) : (
                                                        <span className="text-muted">N/A</span>
                                                    )}
                                                </td>

                                                <td>
                                                    <div className="d-flex align-items-center gap-2 flex-wrap">
                                                        <select
                                                            className="form-select form-select-sm usr-role-select"
                                                            value={user.role}
                                                            disabled={actionLoading === user.id}
                                                            onChange={(event) =>
                                                                handleRoleChange(
                                                                    user.id,
                                                                    event.target.value
                                                                )
                                                            }
                                                        >
                                                            <option value="USER">USER</option>
                                                            <option value="ORGANIZER">
                                                                ORGANIZER
                                                            </option>
                                                            <option value="ADMIN">ADMIN</option>
                                                        </select>

                                                        <span
                                                            className={`usr-role-badge ${roleClass}`}
                                                        >
                                                            {user.role}
                                                        </span>
                                                    </div>
                                                </td>

                                                <td className="text-center">
                                                    <span
                                                        className={`usr-status-badge ${
                                                            user.active
                                                                ? "is-active"
                                                                : "is-inactive"
                                                        }`}
                                                    >
                                                        <span className="usr-status-dot" />
                                                        {user.active ? "ACTIVE" : "INACTIVE"}
                                                    </span>
                                                </td>

                                                <td className="text-nowrap small">
                                                    <i className="bi bi-calendar3 me-1 text-muted" />
                                                    {formatDate(user.createdAt)}
                                                </td>

                                                <td className="text-center">
                                                    <div className="d-inline-flex gap-2">
                                                        <button
                                                            type="button"
                                                            className="usr-icon-btn is-view"
                                                            title="View details"
                                                            onClick={() =>
                                                                setSelectedUser(user)
                                                            }
                                                        >
                                                            <i className="bi bi-eye" />
                                                        </button>

                                                        <button
                                                            type="button"
                                                            className={`usr-icon-btn ${
                                                                user.active
                                                                    ? "is-warn"
                                                                    : "is-activate"
                                                            }`}
                                                            title={
                                                                user.active
                                                                    ? "Deactivate user"
                                                                    : "Activate user"
                                                            }
                                                            disabled={actionLoading === user.id}
                                                            onClick={() =>
                                                                handleStatusChange(user)
                                                            }
                                                        >
                                                            {actionLoading === user.id ? (
                                                                <span className="spinner-border spinner-border-sm" />
                                                            ) : (
                                                                <i
                                                                    className={`bi ${
                                                                        user.active
                                                                            ? "bi-person-x-fill"
                                                                            : "bi-person-check-fill"
                                                                    }`}
                                                                />
                                                            )}
                                                        </button>

                                                        <button
                                                            type="button"
                                                            className="usr-icon-btn is-delete"
                                                            title="Delete user"
                                                            disabled={actionLoading === user.id}
                                                            onClick={() => handleDelete(user)}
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

                {/* Upgraded User Details Modal */}
                {selectedUser && (
                    <div
                        className="usr-modal-backdrop"
                        role="dialog"
                        aria-modal="true"
                        onClick={() => setSelectedUser(null)}
                    >
                        <div
                            className="usr-modal-card"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="usr-modal-head">
                                <button
                                    type="button"
                                    className="usr-modal-close"
                                    onClick={() => setSelectedUser(null)}
                                    aria-label="Close modal"
                                >
                                    <i className="bi bi-x-lg" />
                                </button>

                                <div
                                    className={`usr-modal-avatar mx-auto ${getRoleClass(
                                        selectedUser.role
                                    )}`}
                                >
                                    {getInitials(selectedUser.name)}
                                </div>

                                <h4 className="fw-bold mt-3 mb-1">
                                    {selectedUser.name}
                                </h4>
                                <p className="usr-modal-email mb-3">
                                    {selectedUser.email}
                                </p>

                                <div className="d-flex justify-content-center gap-2 flex-wrap">
                                    <span
                                        className={`usr-role-badge ${getRoleClass(
                                            selectedUser.role
                                        )}`}
                                    >
                                        {selectedUser.role}
                                    </span>
                                    <span
                                        className={`usr-status-badge ${
                                            selectedUser.active
                                                ? "is-active"
                                                : "is-inactive"
                                        }`}
                                    >
                                        <span className="usr-status-dot" />
                                        {selectedUser.active ? "ACTIVE" : "INACTIVE"}
                                    </span>
                                </div>
                            </div>

                            <div className="usr-modal-body">
                                <div className="usr-detail-grid">
                                    <div className="usr-detail-item">
                                        <small>User ID</small>
                                        <strong>#{selectedUser.id}</strong>
                                    </div>
                                    <div className="usr-detail-item">
                                        <small>Phone</small>
                                        <strong>{selectedUser.phone || "N/A"}</strong>
                                    </div>
                                    <div className="usr-detail-item usr-detail-full">
                                        <small>Registration Date</small>
                                        <strong>
                                            {formatDate(selectedUser.createdAt)}
                                        </strong>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    className="btn usr-btn-primary w-100 mt-4"
                                    onClick={() => setSelectedUser(null)}
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

export default AdminUsers;