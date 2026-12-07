import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "./components/AppLayout.jsx";
import {
  DashboardRedirect,
  ProtectedRoute,
  RoleRoute,
} from "./components/ProtectedRoute.jsx";
import ServicesRoute from "./components/ServicesRoute.jsx";
import AdminDashboardPage from "./pages/AdminDashboardPage.jsx";
import BookingPage from "./pages/BookingPage.jsx";
import CalendarPage from "./pages/CalendarPage.jsx";
import CustomerDashboardPage from "./pages/CustomerDashboardPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import ManageAppointmentsPage from "./pages/ManageAppointmentsPage.jsx";
import MyAppointmentsPage from "./pages/MyAppointmentsPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/services" element={<ServicesRoute />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardRedirect />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route
            path="/customer/dashboard"
            element={
              <RoleRoute role="customer">
                <CustomerDashboardPage />
              </RoleRoute>
            }
          />
          <Route
            path="/book"
            element={
              <RoleRoute role="customer">
                <BookingPage />
              </RoleRoute>
            }
          />
          <Route
            path="/appointments"
            element={
              <RoleRoute role="customer">
                <MyAppointmentsPage />
              </RoleRoute>
            }
          />
          <Route
            path="/admin/dashboard"
            element={
              <RoleRoute role="admin">
                <AdminDashboardPage />
              </RoleRoute>
            }
          />
          <Route
            path="/manage-appointments"
            element={
              <RoleRoute role="admin">
                <ManageAppointmentsPage />
              </RoleRoute>
            }
          />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
