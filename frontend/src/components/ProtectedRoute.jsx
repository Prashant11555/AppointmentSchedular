import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function ProtectedRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="full-screen-message">Loading your workspace...</div>;
  }

  return user ? <Outlet /> : <Navigate to="/login" replace />;
}

export function RoleRoute({ role, children }) {
  const { user } = useAuth();

  if (!user || user.role !== role) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

export function DashboardRedirect() {
  const { user } = useAuth();
  return (
    <Navigate
      to={user?.role === "admin" ? "/admin/dashboard" : "/customer/dashboard"}
      replace
    />
  );
}
