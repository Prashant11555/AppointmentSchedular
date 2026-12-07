import { CalendarDays, Clock3, UserRound } from "lucide-react";
import StatusBadge from "./StatusBadge.jsx";
import { formatCurrency, formatDate, formatTime } from "../services/formatters";

function AppointmentCard({ appointment, admin = false, onStatusChange, onCancel }) {
  const service = appointment.service;
  const customer = appointment.customer;

  return (
    <article className="appointment-card">
      <div className="appointment-main">
        <div className="appointment-date-tile">
          <CalendarDays size={17} />
          <span>{formatDate(appointment.date)}</span>
        </div>
        <div className="appointment-details">
          <div className="appointment-title-row">
            <h3>{service?.name || "Service no longer available"}</h3>
            <StatusBadge status={appointment.status} />
          </div>
          <div className="appointment-meta">
            <span>
              <Clock3 size={15} /> {formatTime(appointment.time)}
              {service?.duration ? ` · ${service.duration} min` : ""}
            </span>
            {service?.price !== undefined && <span>{formatCurrency(service.price)}</span>}
            {admin && customer && (
              <span>
                <UserRound size={15} /> {customer.name} · {customer.email}
              </span>
            )}
          </div>
          {appointment.note && <p className="appointment-note">“{appointment.note}”</p>}
        </div>
      </div>
      {(onCancel || onStatusChange) && (
        <div className="appointment-actions">
          {onCancel && appointment.status === "Pending" && (
            <button
              className="button button-outline button-small"
              onClick={() => onCancel(appointment)}
              type="button"
            >
              Cancel booking
            </button>
          )}
          {onStatusChange && appointment.status === "Pending" && (
            <>
              <button
                className="button button-outline button-small"
                onClick={() => onStatusChange(appointment, "Rejected")}
                type="button"
              >
                Reject
              </button>
              <button
                className="button button-outline button-small"
                onClick={() => onStatusChange(appointment, "Cancelled")}
                type="button"
              >
                Cancel
              </button>
              <button
                className="button button-primary button-small"
                onClick={() => onStatusChange(appointment, "Approved")}
                type="button"
              >
                Approve
              </button>
            </>
          )}
          {onStatusChange && appointment.status === "Approved" && (
            <>
              <button
                className="button button-outline button-small"
                onClick={() => onStatusChange(appointment, "Cancelled")}
                type="button"
              >
                Cancel
              </button>
              <button
                className="button button-primary button-small"
                onClick={() => onStatusChange(appointment, "Completed")}
                type="button"
              >
                Mark complete
              </button>
            </>
          )}
        </div>
      )}
    </article>
  );
}

export default AppointmentCard;
