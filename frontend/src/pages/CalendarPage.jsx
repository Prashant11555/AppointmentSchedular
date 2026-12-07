import { useEffect, useMemo, useState } from "react";
import { ArrowRight, CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import AppointmentCard from "../components/AppointmentCard.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import api from "../services/api";
import { formatDate, todayString } from "../services/formatters";

const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function dateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function CalendarPage() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [selectedDate, setSelectedDate] = useState(todayString());
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const endpoint =
      user.role === "admin" ? "/appointments" : "/appointments/mine";

    api
      .get(endpoint)
      .then((response) => setAppointments(response.data.appointments))
      .catch((requestError) => {
        setError(requestError.response?.data?.message || "Could not load the calendar.");
      })
      .finally(() => setLoading(false));
  }, [user.role]);

  const days = useMemo(() => {
    const firstWeekday = visibleMonth.getDay();
    const numberOfDays = new Date(
      visibleMonth.getFullYear(),
      visibleMonth.getMonth() + 1,
      0
    ).getDate();
    const cellCount = Math.ceil((firstWeekday + numberOfDays) / 7) * 7;

    return Array.from({ length: cellCount }, (_, index) => {
      const dayNumber = index - firstWeekday + 1;
      if (dayNumber < 1 || dayNumber > numberOfDays) {
        return null;
      }

      return dateKey(
        new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), dayNumber)
      );
    });
  }, [visibleMonth]);

  const selectedAppointments = appointments
    .filter((appointment) => appointment.date === selectedDate)
    .sort((left, right) => left.time.localeCompare(right.time));
  const monthLabel = visibleMonth.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  function moveMonth(amount) {
    const nextMonth = new Date(
      visibleMonth.getFullYear(),
      visibleMonth.getMonth() + amount,
      1
    );
    setVisibleMonth(nextMonth);
    setSelectedDate(dateKey(nextMonth));
  }

  return (
    <section>
      <div className="page-heading page-heading-row">
        <div>
          <p className="eyebrow">YOUR SCHEDULE</p>
          <h1>Calendar</h1>
          <p>Browse appointment dates and check the status of each booking.</p>
        </div>
        <Link className="button button-outline" to={user.role === "admin" ? "/manage-appointments" : "/book"}>
          {user.role === "admin" ? "Manage appointments" : "Book appointment"}
          <ArrowRight size={16} />
        </Link>
      </div>
      {error && <div className="form-alert">{error}</div>}
      <div className="calendar-page-grid">
        <div className="calendar-panel panel">
          <div className="calendar-month-header">
            <div>
              <span className="calendar-panel-icon"><CalendarDays size={18} /></span>
              <h2>{monthLabel}</h2>
            </div>
            <div className="calendar-month-controls">
              <button
                aria-label="Previous month"
                className="icon-button calendar-nav-button"
                onClick={() => moveMonth(-1)}
                type="button"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                aria-label="Next month"
                className="icon-button calendar-nav-button"
                onClick={() => moveMonth(1)}
                type="button"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
          <div className="calendar-grid" role="grid" aria-label={monthLabel}>
            {weekDays.map((day) => (
              <div className="calendar-weekday" key={day} role="columnheader">
                {day}
              </div>
            ))}
            {days.map((day, index) => {
              if (!day) {
                return <div className="calendar-empty-day" key={`empty-${index}`} />;
              }

              const dayAppointments = appointments.filter(
                (appointment) => appointment.date === day
              );
              const statuses = [...new Set(dayAppointments.map((item) => item.status))];
              const isSelected = selectedDate === day;
              const isToday = todayString() === day;

              return (
                <button
                  aria-label={`${day}, ${dayAppointments.length} appointment${dayAppointments.length === 1 ? "" : "s"}`}
                  aria-pressed={isSelected}
                  className={`calendar-day${isSelected ? " calendar-day-selected" : ""}${isToday ? " calendar-day-today" : ""}`}
                  key={day}
                  onClick={() => setSelectedDate(day)}
                  role="gridcell"
                  type="button"
                >
                  <span>{Number(day.slice(-2))}</span>
                  {statuses.length > 0 && (
                    <span className="calendar-status-dots" aria-hidden="true">
                      {statuses.slice(0, 3).map((status) => (
                        <i
                          className={`calendar-dot dot-${status.toLowerCase()}`}
                          key={status}
                        />
                      ))}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <div className="calendar-legend">
            <span><i className="calendar-dot dot-pending" /> Pending</span>
            <span><i className="calendar-dot dot-approved" /> Approved</span>
            <span><i className="calendar-dot dot-cancelled" /> Other</span>
          </div>
        </div>

        <aside className="selected-day-panel panel">
          <div className="selected-day-heading">
            <p className="eyebrow">SELECTED DAY</p>
            <h2>{formatDate(selectedDate)}</h2>
            <p>
              {selectedAppointments.length} appointment
              {selectedAppointments.length === 1 ? "" : "s"}
            </p>
          </div>
          {loading ? (
            <div className="calendar-empty-state">Loading appointments...</div>
          ) : selectedAppointments.length ? (
            <div className="selected-day-list">
              {selectedAppointments.map((appointment) => (
                <AppointmentCard
                  admin={user.role === "admin"}
                  appointment={appointment}
                  key={appointment._id}
                />
              ))}
            </div>
          ) : (
            <div className="calendar-empty-state">
              <CalendarDays size={21} />
              <span>No bookings on this date.</span>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}

export default CalendarPage;
