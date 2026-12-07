import { useEffect, useState } from "react";
import { ArrowRight, CalendarCheck2, Clock3, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import AppointmentCard from "../components/AppointmentCard.jsx";
import api from "../services/api";
import { todayString } from "../services/formatters";

function CustomerDashboardPage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/appointments/mine")
      .then((response) => setAppointments(response.data.appointments))
      .catch((requestError) => {
        setError(requestError.response?.data?.message || "Could not load your appointments.");
      })
      .finally(() => setLoading(false));
  }, []);

  const upcoming = appointments
    .filter(
      (appointment) =>
        appointment.date >= todayString() &&
        ["Pending", "Approved"].includes(appointment.status)
    )
    .sort((left, right) =>
      `${left.date} ${left.time}`.localeCompare(`${right.date} ${right.time}`)
    );

  return (
    <section>
      <div className="page-heading page-heading-row">
        <div>
          <p className="eyebrow">YOUR OVERVIEW</p>
          <h1>Your schedule, at a glance</h1>
          <p>Keep track of what’s coming up and book when you’re ready.</p>
        </div>
        <Link className="button button-primary" to="/book">
          <Plus size={17} /> Book a time
        </Link>
      </div>
      {error && <div className="form-alert">{error}</div>}
      <div className="stats-grid customer-stats">
        <article className="stat-card">
          <span className="stat-icon stat-indigo"><CalendarCheck2 size={19} /></span>
          <div><span>Total bookings</span><strong>{appointments.length}</strong></div>
        </article>
        <article className="stat-card">
          <span className="stat-icon stat-green"><Clock3 size={19} /></span>
          <div><span>Upcoming</span><strong>{upcoming.length}</strong></div>
        </article>
      </div>
      <div className="section-heading">
        <div>
          <h2>Upcoming appointments</h2>
          <p>Your next scheduled visits</p>
        </div>
        <Link className="text-link" to="/appointments">
          View all <ArrowRight size={15} />
        </Link>
      </div>
      {loading ? (
        <div className="panel empty-state">Loading your schedule...</div>
      ) : upcoming.length ? (
        <div className="appointment-list">
          {upcoming.slice(0, 3).map((appointment) => (
            <AppointmentCard appointment={appointment} key={appointment._id} />
          ))}
        </div>
      ) : (
        <div className="panel empty-state">
          <span className="empty-icon"><CalendarCheck2 size={22} /></span>
          <h2>No upcoming appointments</h2>
          <p>Find a service and book a time that works for you.</p>
          <Link className="button button-outline" to="/services">Browse services</Link>
        </div>
      )}
    </section>
  );
}

export default CustomerDashboardPage;
