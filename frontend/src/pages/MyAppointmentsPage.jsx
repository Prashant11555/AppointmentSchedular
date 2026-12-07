import { useEffect, useState } from "react";
import { CalendarDays } from "lucide-react";
import AppointmentCard from "../components/AppointmentCard.jsx";
import api from "../services/api";
import { useToast } from "../context/ToastContext.jsx";

function MyAppointmentsPage() {
  const notify = useToast();
  const [appointments, setAppointments] = useState([]);
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadAppointments() {
    try {
      const response = await api.get("/appointments/mine");
      setAppointments(response.data.appointments);
      setUpdates(
        response.data.appointments.filter(
          (appointment) =>
            ["Approved", "Rejected"].includes(appointment.status) &&
            Date.now() - new Date(appointment.updatedAt).getTime() < 24 * 60 * 60 * 1000
        )
      );
      setError("");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not load your appointments.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAppointments();
  }, []);

  async function cancelAppointment(appointment) {
    try {
      const response = await api.patch(`/appointments/${appointment._id}/cancel`);
      notify(response.data.message);
      await loadAppointments();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not cancel this appointment.");
    }
  }

  return (
    <section>
      <div className="page-heading">
        <p className="eyebrow">BOOKING HISTORY</p>
        <h1>My appointments</h1>
        <p>Review your bookings and manage pending requests.</p>
      </div>
      {error && <div className="form-alert">{error}</div>}
      {updates.map((appointment) => (
        <div
          className={`appointment-notice notice-${appointment.status.toLowerCase()}`}
          key={appointment._id}
          role="status"
        >
          <strong>
            {appointment.status === "Approved"
              ? "Your appointment was approved."
              : "Your appointment was rejected."}
          </strong>
          <span>
            {appointment.service?.name} · {appointment.date} at {appointment.time}
          </span>
        </div>
      ))}
      {loading ? (
        <div className="panel empty-state">Loading appointments...</div>
      ) : appointments.length ? (
        <div className="appointment-list">
          {appointments.map((appointment) => (
            <AppointmentCard
              appointment={appointment}
              key={appointment._id}
              onCancel={cancelAppointment}
            />
          ))}
        </div>
      ) : (
        <div className="panel empty-state">
          <span className="empty-icon"><CalendarDays size={22} /></span>
          <h2>No appointments to show</h2>
          <p>Once you book a service, it will appear here.</p>
        </div>
      )}
    </section>
  );
}

export default MyAppointmentsPage;
