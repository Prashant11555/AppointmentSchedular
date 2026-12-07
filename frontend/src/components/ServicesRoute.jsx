import AppLayout from "./AppLayout.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import ServicesPage from "../pages/ServicesPage.jsx";

function ServicesRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="full-screen-message">Loading services...</div>;
  }

  return user ? (
    <AppLayout>
      <ServicesPage />
    </AppLayout>
  ) : (
    <ServicesPage />
  );
}

export default ServicesRoute;
