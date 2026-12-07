import { useState } from "react";
import { ArrowLeft, CalendarDays } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);

    try {
      const user = await login(form);
      navigate(user.role === "admin" ? "/admin/dashboard" : "/customer/dashboard");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to log in. Please try again.");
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
          <p className="eyebrow">WELCOME BACK</p>
          <h1>Log in to your account</h1>
          <p>Manage your schedule and upcoming appointments.</p>
        </div>
        {error && <div className="form-alert">{error}</div>}
        <form className="form-stack" onSubmit={handleSubmit}>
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
              autoComplete="current-password"
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              placeholder="Enter your password"
              required
              type="password"
              value={form.password}
            />
          </label>
          <button className="button button-primary button-full" disabled={busy} type="submit">
            {busy ? "Logging in..." : "Log in"}
          </button>
        </form>
        <p className="auth-switch">
          New to Scheduly? <Link to="/register">Create an account</Link>
        </p>
      </section>
      <p className="auth-footer">A simpler way to manage your time.</p>
    </main>
  );
}

export default LoginPage;
