import { useState } from "react";
import { ArrowLeft, CalendarDays } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);

    try {
      await register(form);
      navigate("/customer/dashboard");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to create your account.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <Link className="auth-back" to="/">
        <ArrowLeft size={16} /> Back to home
      </Link>
      <section className="auth-card">
        <Link className="auth-brand" to="/">
          <span className="brand-mark">
            <CalendarDays size={20} />
          </span>
          <span>Scheduly</span>
        </Link>
        <div className="auth-heading">
          <p className="eyebrow">GET STARTED</p>
          <h1>Create your account</h1>
          <p>Join us and make your next booking in minutes.</p>
        </div>
        {error && <div className="form-alert">{error}</div>}
        <form className="form-stack" onSubmit={handleSubmit}>
          <label>
            Full name
            <input
              autoComplete="name"
              maxLength={80}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              placeholder="Your name"
              required
              value={form.name}
            />
          </label>
          <label>
            Email address
            <input
              autoComplete="email"
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              placeholder="you@example.com"
              required
              type="email"
              value={form.email}
            />
          </label>
          <label>
            Password
            <input
              autoComplete="new-password"
              minLength={6}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              placeholder="At least 6 characters"
              required
              type="password"
              value={form.password}
            />
          </label>
          <button className="button button-primary button-full" disabled={busy} type="submit">
            {busy ? "Creating account..." : "Create account"}
          </button>
        </form>
        <p className="auth-switch">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </section>
      <p className="auth-footer">A simpler way to manage your time.</p>
    </main>
  );
}

export default RegisterPage;
