import { useEffect, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import AppointmentCard from "../components/AppointmentCard.jsx";
import api from "../services/api";
import { todayString } from "../services/formatters";
import { useToast } from "../context/ToastContext.jsx";

function shiftDate(date, amount) {
  const selected = new Date(`${date}T00:00:00`);
  selected.setDate(selected.getDate() + amount);
  const year = selected.getFullYear();
  const month = String(selected.getMonth() + 1).padStart(2, "0");
  const day = String(selected.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function ManageAppointmentsPage() {
  const notify = useToast();
  const [date, setDate] = useState(todayString());
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadAppointments(selectedDate = date) {
    setLoading(true);
    try {
      const response = await api.get("/appointments", {
        params: { date: selectedDate },
      });
      setAppointments(response.data.appointments);
      setError("");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not load appointments.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAppointments(date);
  }, [date]);

  async function updateStatus(appointment, status) {
    try {
      const response = await api.patch(`/appointments/${appointment._id}/status`, {
        status,
      });
      notify(response.data.message);
      await loadAppointments();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not update this appointment.");
    }
  }

  return (
    <section>
      <div className="page-heading page-heading-row">
        <div>
          <p className="eyebrow">SCHEDULE</p>
          <h1>Manage appointments</h1>
          <p>Review the day, then approve or update bookings.</p>
        </div>
      </div>
      <div className="calendar-toolbar panel">
        <div className="calendar-day-title">
          <span className="calendar-toolbar-icon"><CalendarDays size={19} /></span>
          <div>
            <strong>{new Date(`${date}T00:00:00`).toLocaleDateString(undefined, {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            })}</strong>
            <span>{appointments.length} appointment{appointments.length === 1 ? "" : "s"}</span>
          </div>
        </div>
        <div className="calendar-controls">
          <button
            aria-label="Previous day"
            className="icon-button calendar-nav-button"
            onClick={() => setDate(shiftDate(date, -1))}
            type="button"
          >
            <ChevronLeft size={18} />
          </button>
          <input
            aria-label="Choose appointment date"
            onChange={(event) => setDate(event.target.value)}
            type="date"
            value={date}
          />
          <button
            aria-label="Next day"
            className="icon-button calendar-nav-button"
            onClick={() => setDate(shiftDate(date, 1))}
            type="button"
          >
            <ChevronRight size={18} />
          </button>
          <button className="button button-outline button-small" onClick={() => setDate(todayString())} type="button">
            Today
          </button>
        </div>
      </div>
      {error && <div className="form-alert">{error}</div>}
      {loading ? (
        <div className="panel empty-state">Loading the selected day...</div>
      ) : appointments.length ? (
        <div className="appointment-list">
          {appointments.map((appointment) => (
            <AppointmentCard
              admin
              appointment={appointment}
              key={appointment._id}
              onStatusChange={updateStatus}
            />
          ))}
        </div>
      ) : (
        <div className="panel empty-state">
          <span className="empty-icon"><CalendarDays size={22} /></span>
          <h2>No appointments for this date</h2>
          <p>Choose another day to review its bookings.</p>
        </div>
      )}
    </section>
  );
}

export default ManageAppointmentsPage;
