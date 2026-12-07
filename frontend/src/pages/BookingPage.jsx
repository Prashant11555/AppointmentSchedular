import { useEffect, useState } from "react";
import { CalendarDays, CheckCircle2, Clock3 } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import api from "../services/api";
import {
  formatCurrency,
  formatDate,
  formatTime,
  todayString,
} from "../services/formatters";
import { useToast } from "../context/ToastContext.jsx";

function BookingPage() {
  const [searchParams] = useSearchParams();
  const notify = useToast();
  const [services, setServices] = useState([]);
  const [serviceId, setServiceId] = useState(searchParams.get("service") || "");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [note, setNote] = useState("");
  const [slots, setSlots] = useState([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [loadingTimes, setLoadingTimes] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const selectedService = services.find((service) => service._id === serviceId);

  useEffect(() => {
    api
      .get("/services")
      .then((response) => setServices(response.data.services))
      .catch((requestError) => {
        setError(requestError.response?.data?.message || "Could not load services.");
      })
      .finally(() => setLoadingServices(false));
  }, []);

  useEffect(() => {
    setTime("");
    setSlots([]);

    if (!serviceId || !date) {
      return undefined;
    }

    let active = true;
    setLoadingTimes(true);
    api
      .get("/appointments/availability", { params: { serviceId, date } })
      .then((response) => {
        if (active) {
          setSlots(response.data.slots || response.data.times.map((slotTime) => ({
            time: slotTime,
            available: true,
          })));
          setError("");
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.response?.data?.message || "Could not load available times.");
        }
      })
      .finally(() => {
        if (active) {
          setLoadingTimes(false);
        }
      });

    return () => {
      active = false;
    };
  }, [serviceId, date]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSaving(true);

    try {
      const response = await api.post("/appointments", {
        serviceId,
        date,
        time,
        note,
      });
      notify(response.data.message);
      setTime("");
      setNote("");
      const availability = await api.get("/appointments/availability", {
        params: { serviceId, date },
      });
      setSlots(
        availability.data.slots ||
          availability.data.times.map((slotTime) => ({
            time: slotTime,
            available: true,
          }))
      );
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not create this booking.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section>
      <div className="page-heading">
        <p className="eyebrow">BOOK ONLINE</p>
        <h1>Schedule an appointment</h1>
        <p>Choose your service, date, and an available time.</p>
      </div>
      {error && <div className="form-alert">{error}</div>}
      <form className="booking-layout" onSubmit={handleSubmit}>
        <div className="panel booking-form-panel">
          <div className="panel-heading">
            <div>
              <h2>Appointment details</h2>
              <p>All times are shown in your local time zone.</p>
            </div>
            <span className="booking-step">01 / 03</span>
          </div>
          <div className="form-stack">
            <label>
              Select a service
              <select
                onChange={(event) => setServiceId(event.target.value)}
                required
                value={serviceId}
              >
                <option value="">
                  {loadingServices ? "Loading services..." : "Choose a service"}
                </option>
                {services.map((service) => (
                  <option key={service._id} value={service._id}>
                    {service.name} · {formatCurrency(service.price)} ({service.duration} min)
                  </option>
                ))}
              </select>
            </label>
            <label>
              Choose a date
              <input
                min={todayString()}
                onChange={(event) => setDate(event.target.value)}
                required
                type="date"
                value={date}
              />
            </label>
            <fieldset className="time-fieldset">
              <legend>Available times</legend>
              {!serviceId || !date ? (
                <p className="field-hint">Choose a service and date to see open times.</p>
              ) : loadingTimes ? (
                <p className="field-hint">Checking availability...</p>
              ) : slots.length ? (
                <div className="time-options">
                  {slots.map((slot) => (
                    <button
                      aria-pressed={time === slot.time}
                      className={`time-option${time === slot.time ? " time-option-selected" : ""}`}
                      disabled={!slot.available}
                      key={slot.time}
                      onClick={() => setTime(slot.time)}
                      type="button"
                    >
                      {formatTime(slot.time)}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="field-hint">No times are available. Try another date.</p>
              )}
            </fieldset>
            <label>
              Note <span className="optional-label">Optional</span>
              <textarea
                maxLength={500}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Anything you'd like us to know?"
                rows="3"
                value={note}
              />
            </label>
            <button
              className="button button-primary button-full"
              disabled={!time || saving}
              type="submit"
            >
              {saving ? "Confirming..." : "Confirm booking"}
            </button>
          </div>
        </div>
        <aside className="booking-summary panel">
          <div className="summary-top-icon">
            <CalendarDays size={21} />
          </div>
          <p className="eyebrow">BOOKING SUMMARY</p>
          {selectedService ? (
            <>
              <h2>{selectedService.name}</h2>
              <p>{selectedService.description || "Your selected appointment service."}</p>
              <div className="summary-divider" />
              <div className="summary-line">
                <span>Duration</span>
                <strong>
                  <Clock3 size={15} /> {selectedService.duration} minutes
                </strong>
              </div>
              <div className="summary-line">
                <span>Price</span>
                <strong>{formatCurrency(selectedService.price)}</strong>
              </div>
              {date && (
                <div className="summary-line">
                  <span>Date & time</span>
                  <strong>
                    {formatDate(date)}{time ? ` · ${formatTime(time)}` : ""}
                  </strong>
                </div>
              )}
              <div className="summary-footnote">
                <CheckCircle2 size={16} />
                Your booking will be pending until confirmed.
              </div>
            </>
          ) : (
            <p className="summary-placeholder">Your booking details will appear here.</p>
          )}
        </aside>
      </form>
    </section>
  );
}

export default BookingPage;
