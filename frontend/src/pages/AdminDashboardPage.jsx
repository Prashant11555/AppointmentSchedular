import { useEffect, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  CircleX,
  Clock3,
} from "lucide-react";
import { Link } from "react-router-dom";
import AppointmentCard from "../components/AppointmentCard.jsx";
import api from "../services/api";

function AdminDashboardPage() {
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    cancelled: 0,
  });
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.get("/appointments/stats"), api.get("/appointments")])
      .then(([statsResponse, appointmentsResponse]) => {
        setStats(statsResponse.data.stats);
        const recentAppointments = appointmentsResponse.data.appointments
          .sort(
            (left, right) =>
              new Date(right.createdAt).getTime() -
              new Date(left.createdAt).getTime()
          )
          .slice(0, 5);
        setAppointments(recentAppointments);
      })
      .catch((requestError) => {
        setError(requestError.response?.data?.message || "Could not load the dashboard.");
      })
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    { label: "Total appointments", value: stats.total, icon: CalendarDays, color: "indigo" },
    { label: "Pending", value: stats.pending, icon: Clock3, color: "amber" },
    { label: "Approved", value: stats.approved, icon: CheckCircle2, color: "green" },
    { label: "Cancelled", value: stats.cancelled, icon: CircleX, color: "red" },
  ];

  return (
    <section>
      <div className="page-heading page-heading-row">
        <div>
          <p className="eyebrow">BUSINESS OVERVIEW</p>
          <h1>Dashboard</h1>
          <p>Here’s what’s happening with your appointments.</p>
        </div>
        <Link className="button button-outline" to="/calendar">
          View calendar <ArrowRight size={16} />
        </Link>
      </div>
      {error && <div className="form-alert">{error}</div>}
      <div className="stats-grid">
        {cards.map(({ label, value, icon: Icon, color }) => (
          <article className="stat-card" key={label}>
            <span className={`stat-icon stat-${color}`}><Icon size={19} /></span>
            <div><span>{label}</span><strong>{loading ? "—" : value}</strong></div>
          </article>
        ))}
      </div>
      <div className="section-heading">
        <div>
          <h2>Recent appointments</h2>
          <p>Review and respond to customer bookings</p>
        </div>
        <Link className="text-link" to="/manage-appointments">
          Manage appointments <ArrowRight size={15} />
        </Link>
      </div>
      {loading ? (
        <div className="panel empty-state">Loading appointments...</div>
      ) : appointments.length ? (
        <div className="appointment-list">
          {appointments.map((appointment) => (
            <AppointmentCard appointment={appointment} admin key={appointment._id} />
          ))}
        </div>
      ) : (
        <div className="panel empty-state">
          <span className="empty-icon"><CalendarDays size={22} /></span>
          <h2>No appointments yet</h2>
          <p>Customer bookings will appear here.</p>
        </div>
      )}
    </section>
  );
}

export default AdminDashboardPage;
