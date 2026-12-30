
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";

import AuthProvider from "./context/AuthProvider";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import About from "./pages/About";
import Contact from "./pages/Contact";

import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";

import Categories from "./pages/Categories";
import AdminCategories from "./pages/AdminCategories";
import AdminUsers from "./pages/AdminUsers";

import Events from "./pages/Events.jsx";
import EventDetails from "./pages/EventDetails";
import BookingConfirmation from "./pages/BookingConfirmation";
import AdminEvents from "./pages/AdminEvents";
import OrganizerEvents from "./pages/OrganizerEvents";

import MyBookings from "./pages/MyBookings";
import MyPayments from "./pages/MyPayments";
import Payment from "./pages/Payment";

import OrganizerBookings from "./pages/OrganizerBookings";
import OrganizerAnalytics from "./pages/OrganizerAnalytics";


function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>

                    {/* Public Routes */}
                    <Route path="/" element={<Home />} />
                    <Route path="/about" element={<About />} />
                    <Route path="/contact" element={<Contact />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/events" element={<Events />} />
                    <Route path="/events/:id" element={<EventDetails />} />
                    <Route path="/categories" element={<Categories />} />

                    {/* User Routes */}
                    <Route
                        path="/dashboard"
                        element={<ProtectedRoute><Dashboard /></ProtectedRoute>}
                    />

                    <Route
                        path="/my-bookings"
                        element={<ProtectedRoute><MyBookings /></ProtectedRoute>}
                    />

                    <Route
                        path="/my-payments"
                        element={<ProtectedRoute><MyPayments /></ProtectedRoute>}
                    />

                    <Route
                        path="/payment/:bookingId"
                        element={<ProtectedRoute><Payment /></ProtectedRoute>}
                    />

                    <Route
                        path="/booking-confirmation/:bookingId"
                        element={<ProtectedRoute><BookingConfirmation /></ProtectedRoute>}
                    />

                    {/* Admin Routes */}
                    <Route
                        path="/admin/categories"
                        element={<ProtectedRoute><AdminCategories /></ProtectedRoute>}
                    />

                    <Route
                        path="/admin/users"
                        element={<ProtectedRoute><AdminUsers /></ProtectedRoute>}
                    />

                    <Route
                        path="/admin/events"
                        element={<ProtectedRoute><AdminEvents /></ProtectedRoute>}
                    />

                    {/* Organizer Routes */}
                    <Route
                        path="/organizer/events"
                        element={<ProtectedRoute><OrganizerEvents /></ProtectedRoute>}
                    />

                    <Route
                        path="/organizer/bookings"
                        element={<ProtectedRoute><OrganizerBookings /></ProtectedRoute>}
                    />

                    <Route
                        path="/organizer/analytics"
                        element={<ProtectedRoute><OrganizerAnalytics /></ProtectedRoute>}
                    />

                    <Route path="*" element={<Navigate to="/" replace />} />

                </Routes>

                <ToastContainer position="top-right" autoClose={3000} />

            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;