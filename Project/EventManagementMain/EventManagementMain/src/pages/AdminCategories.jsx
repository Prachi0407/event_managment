import { useEffect, useState } from "react";
import api from "../api/axios";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import "../styles/AdminCategories.css";

function AdminCategories() {
    const [categories, setCategories] = useState([]);
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [searchText, setSearchText] = useState("");
    const [refresh, setRefresh] = useState(0);

    useEffect(() => {
        let active = true;

        const loadCategories = async () => {
            try {
                const response = await api.get("/categories");

                if (active) {
                    setCategories(Array.isArray(response.data) ? response.data : []);
                }
            } catch (error) {
                console.error(error);

                if (active) {
                    toast.error("Unable to load categories");
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadCategories();

        return () => {
            active = false;
        };
    }, [refresh]);

    const resetForm = () => {
        setName("");
        setDescription("");
        setEditingId(null);
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!name.trim()) {
            toast.warning("Please enter category name");
            return;
        }

        const categoryData = {
            name: name.trim(),
            description: description.trim()
        };

        try {
            setSaving(true);

            if (editingId) {
                await api.put(`/categories/${editingId}`, categoryData);
                toast.success("Category updated successfully");
            } else {
                await api.post("/categories", categoryData);
                toast.success("Category created successfully");
            }

            resetForm();
            setRefresh((value) => value + 1);
        } catch (error) {
            console.error(error);

            if (error.response?.status === 409) {
                toast.error("Category name already exists");
            } else if (error.response?.status === 403) {
                toast.error("Only admin can manage categories");
            } else {
                toast.error(
                    error.response?.data?.message || "Something went wrong"
                );
            }
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (category) => {
        setEditingId(category.id);
        setName(category.name);
        setDescription(category.description || "");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this category?"
        );

        if (!confirmed) {
            return;
        }

        try {
            await api.delete(`/categories/${id}`);
            toast.success("Category deleted successfully");
            setRefresh((value) => value + 1);

            if (editingId === id) {
                resetForm();
            }
        } catch (error) {
            console.error(error);

            toast.error(
                error.response?.data?.message || "Unable to delete category"
            );
        }
    };

    const filteredCategories = categories.filter((category) => {
        const q = searchText.trim().toLowerCase();
        if (!q) return true;
        return (
            String(category.id || "").includes(q) ||
            String(category.name || "").toLowerCase().includes(q) ||
            String(category.description || "").toLowerCase().includes(q)
        );
    });

    return (
        <div className="ac-page">
            {/* Dark Glass Navbar */}
            <nav className="navbar navbar-dark sticky-top ac-navbar">
                <div className="container">
                    <Link to="/dashboard" className="navbar-brand ac-brand">
                        <span className="ac-brand-mark">
                            <i className="bi bi-grid-fill" />
                        </span>
                        Event Management Admin
                    </Link>

                    <div className="d-flex align-items-center gap-2">
                        <Link
                            to="/"
                            className="btn ac-nav-ghost btn-sm d-none d-md-inline-flex"
                        >
                            <i className="bi bi-house me-1" />
                            Home
                        </Link>
                        <Link
                            to="/categories"
                            className="btn ac-nav-ghost btn-sm d-none d-md-inline-flex"
                        >
                            <i className="bi bi-eye me-1" />
                            View Categories
                        </Link>
                        <Link to="/dashboard" className="btn ac-nav-white btn-sm">
                            <i className="bi bi-arrow-left me-1" />
                            Dashboard
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Dark Hero Header (100% Offline) */}
            <header className="ac-hero">
                <div className="ac-hero-glow" aria-hidden="true" />
                <div className="ac-hero-scene" aria-hidden="true" />

                <div className="container ac-hero-inner">
                    <div className="d-flex justify-content-between align-items-end flex-wrap gap-3">
                        <div>
                            <span className="ac-hero-pill">
                                <i className="bi bi-shield-lock-fill me-2" />
                                Admin Panel
                            </span>
                            <h1 className="ac-hero-title mb-1">Category Management</h1>
                            <p className="ac-hero-sub mb-0">
                                Create, organize and manage event categories.
                            </p>
                        </div>

                        <div className="ac-stat-pill">
                            <strong>{categories.length}</strong>
                            <span>Categor{categories.length === 1 ? "y" : "ies"}</span>
                        </div>
                    </div>
                </div>
            </header>

            <main className="container ac-main">
                <div className="row g-4 align-items-start">
                    {/* Left: Sticky Add / Update Category Form */}
                    <div className="col-lg-4">
                        <section
                            className={`ac-card ac-form-card ${
                                editingId ? "is-editing" : ""
                            }`}
                        >
                            <div className="ac-card-head">
                                <div className="d-flex align-items-center gap-3">
                                    <span
                                        className={`ac-head-icon ${
                                            editingId ? "is-amber" : "is-indigo"
                                        }`}
                                    >
                                        <i
                                            className={`bi ${
                                                editingId
                                                    ? "bi-pencil-square"
                                                    : "bi-plus-lg"
                                            }`}
                                        />
                                    </span>
                                    <div>
                                        <div className="d-flex align-items-center gap-2 flex-wrap">
                                            <h5 className="fw-bold mb-0">
                                                {editingId
                                                    ? "Update Category"
                                                    : "Add New Category"}
                                            </h5>
                                            {editingId && (
                                                <span className="ac-edit-badge">
                                                    #{editingId}
                                                </span>
                                            )}
                                        </div>
                                        <small className="text-muted">
                                            {editingId
                                                ? "Editing selected category"
                                                : "Create a new event group"}
                                        </small>
                                    </div>
                                </div>
                            </div>

                            <div className="p-4">
                                <form onSubmit={handleSubmit}>
                                    <div className="mb-3">
                                        <div className="d-flex justify-content-between align-items-center mb-1">
                                            <label
                                                htmlFor="catName"
                                                className="ac-label mb-0"
                                            >
                                                Category Name
                                            </label>
                                            <small className="ac-counter">
                                                {name.length}/100
                                            </small>
                                        </div>

                                        <div className="ac-input-wrap">
                                            <i className="bi bi-tag-fill" />
                                            <input
                                                id="catName"
                                                type="text"
                                                className="form-control ac-input"
                                                placeholder="e.g. Music, Workshops"
                                                value={name}
                                                onChange={(event) =>
                                                    setName(event.target.value)
                                                }
                                                maxLength={100}
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="mb-4">
                                        <div className="d-flex justify-content-between align-items-center mb-1">
                                            <label
                                                htmlFor="catDesc"
                                                className="ac-label mb-0"
                                            >
                                                Description
                                            </label>
                                            <small className="ac-counter">
                                                {description.length}/500
                                            </small>
                                        </div>

                                        <div className="ac-input-wrap">
                                            <i className="bi bi-text-paragraph ac-textarea-icon" />
                                            <textarea
                                                id="catDesc"
                                                className="form-control ac-input ac-textarea"
                                                rows="4"
                                                placeholder="Write a short description..."
                                                value={description}
                                                onChange={(event) =>
                                                    setDescription(event.target.value)
                                                }
                                                maxLength={500}
                                            />
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        className={`btn w-100 ${
                                            editingId ? "ac-btn-amber" : "ac-btn-primary"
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
                                                Please wait...
                                            </>
                                        ) : editingId ? (
                                            <>
                                                <i className="bi bi-check2-circle me-2" />
                                                Update Category
                                            </>
                                        ) : (
                                            <>
                                                <i className="bi bi-plus-circle-fill me-2" />
                                                Add Category
                                            </>
                                        )}
                                    </button>

                                    {editingId && (
                                        <button
                                            type="button"
                                            className="btn ac-btn-soft w-100 mt-2"
                                            onClick={resetForm}
                                        >
                                            <i className="bi bi-x-lg me-2" />
                                            Cancel Edit
                                        </button>
                                    )}
                                </form>
                            </div>
                        </section>
                    </div>

                    {/* Right: All Categories Table */}
                    <div className="col-lg-8">
                        <section className="ac-card overflow-hidden">
                            <div className="ac-card-head">
                                <div className="d-flex align-items-center gap-3">
                                    <span className="ac-head-icon is-teal">
                                        <i className="bi bi-collection-fill" />
                                    </span>
                                    <div>
                                        <h5 className="fw-bold mb-0">All Categories</h5>
                                        <small className="text-muted">
                                            Edit or delete existing categories
                                        </small>
                                    </div>
                                </div>

                                <span className="ac-count-pill">
                                    {filteredCategories.length} of {categories.length}
                                </span>
                            </div>

                            {/* Quick Search Toolbar */}
                            <div className="ac-toolbar">
                                <div className="ac-search-box">
                                    <i className="bi bi-search" />
                                    <input
                                        type="text"
                                        placeholder="Search by ID, name or description..."
                                        value={searchText}
                                        onChange={(e) => setSearchText(e.target.value)}
                                    />
                                    {searchText && (
                                        <button
                                            type="button"
                                            className="ac-search-clear"
                                            onClick={() => setSearchText("")}
                                            aria-label="Clear search"
                                        >
                                            <i className="bi bi-x" />
                                        </button>
                                    )}
                                </div>
                            </div>

                            {loading ? (
                                <div className="text-center py-5">
                                    <div className="spinner-border ac-spinner" />
                                    <p className="mt-2 mb-0 text-muted">
                                        Loading categories...
                                    </p>
                                </div>
                            ) : filteredCategories.length === 0 ? (
                                <div className="text-center py-5 px-3">
                                    <div className="ac-empty-icon mx-auto mb-3">
                                        <i className="bi bi-grid" />
                                    </div>
                                    <h5 className="fw-bold mb-1">No Categories Found</h5>
                                    <p className="text-muted small mb-0">
                                        {categories.length === 0
                                            ? "Add your first category using the form."
                                            : "Try clearing your search keyword."}
                                    </p>
                                </div>
                            ) : (
                                <div className="table-responsive">
                                    <table className="table ac-table align-middle mb-0">
                                        <thead>
                                            <tr>
                                                <th>ID</th>
                                                <th>Name</th>
                                                <th>Description</th>
                                                <th className="text-center">Actions</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {filteredCategories.map((category) => (
                                                <tr
                                                    key={category.id}
                                                    className={
                                                        editingId === category.id
                                                            ? "ac-row-editing"
                                                            : ""
                                                    }
                                                >
                                                    <td>
                                                        <span className="ac-id-pill">
                                                            #{category.id}
                                                        </span>
                                                    </td>

                                                    <td>
                                                        <div className="ac-name-cell">
                                                            <span className="ac-cat-chip">
                                                                <i className="bi bi-tag-fill" />
                                                            </span>
                                                            <strong>{category.name}</strong>
                                                        </div>
                                                    </td>

                                                    <td className="ac-desc-cell">
                                                        {category.description || (
                                                            <span className="text-muted fst-italic">
                                                                No description
                                                            </span>
                                                        )}
                                                    </td>

                                                    <td className="text-center">
                                                        <div className="d-inline-flex gap-2">
                                                            <button
                                                                type="button"
                                                                className="ac-icon-btn is-edit"
                                                                onClick={() =>
                                                                    handleEdit(category)
                                                                }
                                                                title="Edit"
                                                            >
                                                                <i className="bi bi-pencil-fill" />
                                                            </button>

                                                            <button
                                                                type="button"
                                                                className="ac-icon-btn is-delete"
                                                                onClick={() =>
                                                                    handleDelete(category.id)
                                                                }
                                                                title="Delete"
                                                            >
                                                                <i className="bi bi-trash-fill" />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>
                    </div>
                </div>
            </main>
        </div>
    );
}

export default AdminCategories;