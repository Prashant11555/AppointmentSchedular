import { useEffect, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  Clock3,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { formatCurrency, formatTime } from "../services/formatters";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";

const weekdays = [
  { value: 1, label: "Mon" },
  { value: 2, label: "Tue" },
  { value: 3, label: "Wed" },
  { value: 4, label: "Thu" },
  { value: 5, label: "Fri" },
  { value: 6, label: "Sat" },
  { value: 0, label: "Sun" },
];

const emptyForm = {
  name: "",
  description: "",
  price: "",
  duration: "30",
  availableDays: [1, 2, 3, 4, 5],
  startTime: "09:00",
  endTime: "17:00",
};

function ServicesPage() {
  const { user } = useAuth();
  const notify = useToast();
  const isAdmin = user?.role === "admin";
  const publicView = !user;
  const [services, setServices] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const normalizedSearch = searchQuery.trim().toLowerCase();
  const filteredServices = services.filter((service) =>
    `${service.name} ${service.description}`.toLowerCase().includes(normalizedSearch)
  );

  async function loadServices() {
    setError("");
    try {
      const response = await api.get("/services");
      setServices(response.data.services);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not load services.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadServices();
  }, []);

  function startNewService() {
    setEditingId("");
    setForm(emptyForm);
    setShowForm(true);
  }

  function startEdit(service) {
    setEditingId(service._id);
    setForm({
      name: service.name,
      description: service.description,
      price: String(service.price),
      duration: String(service.duration),
      availableDays: service.availableDays,
      startTime: service.startTime,
      endTime: service.endTime,
    });
    setShowForm(true);
  }

  function toggleDay(day) {
    setForm((current) => ({
      ...current,
      availableDays: current.availableDays.includes(day)
        ? current.availableDays.filter((item) => item !== day)
        : [...current.availableDays, day],
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (form.availableDays.length === 0) {
      setError("Choose at least one available day.");
      return;
    }

    if (form.endTime <= form.startTime) {
      setError("Closing time must be later than opening time.");
      return;
    }

    setSaving(true);
    const serviceData = {
      ...form,
      price: Number(form.price),
      duration: Number(form.duration),
    };

    try {
      if (editingId) {
        await api.put(`/services/${editingId}`, serviceData);
        notify("Service updated.");
      } else {
        await api.post("/services", serviceData);
        notify("Service added.");
      }
      setShowForm(false);
      setEditingId("");
      setForm(emptyForm);
      await loadServices();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not save this service.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(service) {
    if (!window.confirm(`Remove "${service.name}" from the service list?`)) {
      return;
    }

    try {
      await api.delete(`/services/${service._id}`);
      notify("Service removed.");
      await loadServices();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not remove this service.");
    }
  }

  return (
    <div className={publicView ? "public-services-page" : ""}>
      {publicView && (
        <header className="public-service-header">
          <Link className="brand" to="/">
            <span className="brand-mark"><CalendarDays size={20} /></span>
            <span>Scheduly</span>
          </Link>
          <div>
            <Link className="button button-quiet" to="/login">Log in</Link>
            <Link className="button button-primary" to="/register">Create account</Link>
          </div>
        </header>
      )}
      <section>
      <div className="page-heading page-heading-row">
        <div>
          <p className="eyebrow">{isAdmin ? "BUSINESS" : "OUR OFFERINGS"}</p>
          <h1>{isAdmin ? "Manage services" : "Explore services"}</h1>
          <p>
            {isAdmin
              ? "Keep your services, pricing, and available hours up to date."
              : "Find the right service and choose a time that works for you."}
          </p>
        </div>
        {isAdmin && (
          <button className="button button-primary" onClick={startNewService} type="button">
            <Plus size={17} /> Add service
          </button>
        )}
      </div>

      {error && <div className="form-alert">{error}</div>}

      {isAdmin && showForm && (
        <form className="panel service-form" onSubmit={handleSubmit}>
          <div className="panel-heading">
            <div>
              <h2>{editingId ? "Edit service" : "New service"}</h2>
              <p>Set the service details and the times customers can book.</p>
            </div>
            <button
              className="button button-quiet button-small"
              onClick={() => setShowForm(false)}
              type="button"
            >
              Close
            </button>
          </div>
          <div className="form-grid">
            <label>
              Service name
              <input
                maxLength={100}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                required
                value={form.name}
              />
            </label>
            <label>
              Price (INR)
              <input
                min="0"
                onChange={(event) => setForm({ ...form, price: event.target.value })}
                required
                step="0.01"
                type="number"
                value={form.price}
              />
            </label>
            <label>
              Duration (minutes)
              <input
                min="5"
                onChange={(event) => setForm({ ...form, duration: event.target.value })}
                required
                step="5"
                type="number"
                value={form.duration}
              />
            </label>
            <label>
              Opens at
              <input
                onChange={(event) => setForm({ ...form, startTime: event.target.value })}
                required
                type="time"
                value={form.startTime}
              />
            </label>
            <label>
              Closes at
              <input
                onChange={(event) => setForm({ ...form, endTime: event.target.value })}
                required
                type="time"
                value={form.endTime}
              />
            </label>
            <fieldset className="days-field">
              <legend>Available days</legend>
              <div className="day-options">
                {weekdays.map((day) => (
                  <label className="day-option" key={day.value}>
                    <input
                      checked={form.availableDays.includes(day.value)}
                      onChange={() => toggleDay(day.value)}
                      type="checkbox"
                    />
                    <span>{day.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="form-span-full">
              Description
              <textarea
                maxLength={500}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
                rows="3"
                value={form.description}
              />
            </label>
          </div>
          <div className="form-actions">
            <button className="button button-primary" disabled={saving} type="submit">
              {saving ? "Saving..." : editingId ? "Save changes" : "Add service"}
            </button>
            <button
              className="button button-quiet"
              onClick={() => setShowForm(false)}
              type="button"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="panel empty-state">Loading services...</div>
      ) : services.length === 0 ? (
        <div className="panel empty-state">
          <span className="empty-icon">
            <Clock3 size={22} />
          </span>
          <h2>No services yet</h2>
          <p>{isAdmin ? "Add a service to start accepting bookings." : "Check back soon for available services."}</p>
        </div>
      ) : (
        <>
          <div className="service-list-toolbar">
            <label className="service-search">
              <Search aria-hidden="true" size={17} />
              <input
                aria-label="Search services by name or description"
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search services..."
                type="search"
                value={searchQuery}
              />
            </label>
            <span className="service-result-count">
              {normalizedSearch
                ? `${filteredServices.length} of ${services.length} services`
                : `${services.length} services`}
            </span>
          </div>
          {filteredServices.length ? (
            <div className="service-grid">
              {filteredServices.map((service) => (
                <article className="service-card" key={service._id}>
                  <div className="service-card-top">
                    <span className="service-card-icon">
                      <Clock3 size={20} />
                    </span>
                    <span className="service-price">{formatCurrency(service.price)}</span>
                  </div>
                  <h2>{service.name}</h2>
                  <p className="service-description">
                    {service.description || "A professional service tailored to your needs."}
                  </p>
                  <div className="service-meta">
                    <span>
                      <Clock3 size={15} /> {service.duration} min
                    </span>
                  </div>
                  <p className="service-days">
                    {weekdays
                      .filter((day) => service.availableDays.includes(day.value))
                      .map((day) => day.label)
                      .join(" · ")}
                    <span> · {formatTime(service.startTime)}–{formatTime(service.endTime)}</span>
                  </p>
                  <div className="service-card-bottom">
                    {isAdmin ? (
                      <div className="service-admin-actions">
                        <button className="button button-outline button-small" onClick={() => startEdit(service)} type="button">
                          <Pencil size={14} /> Edit
                        </button>
                        <button className="icon-button danger-icon" onClick={() => handleDelete(service)} title="Remove service" type="button">
                          <Trash2 size={17} />
                        </button>
                      </div>
                    ) : (
                      <Link
                        className="text-link"
                        to={user ? `/book?service=${service._id}` : "/register"}
                      >
                        {user ? "Book this service" : "Create account to book"}
                        <ArrowRight size={15} />
                      </Link>
                    )}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="panel empty-state">
              <span className="empty-icon"><Search size={22} /></span>
              <h2>No matching services</h2>
              <p>Try a different service name or description.</p>
              <button
                className="button button-outline"
                onClick={() => setSearchQuery("")}
                type="button"
              >
                Clear search
              </button>
            </div>
          )}
        </>
      )}
      </section>
    </div>
  );
}

export default ServicesPage;
