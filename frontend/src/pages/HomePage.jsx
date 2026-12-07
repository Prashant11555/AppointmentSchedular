import { ArrowRight, CalendarCheck2, Clock3, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function HomePage() {
  const { user } = useAuth();

  return (
    <div className="landing-page">
      <header className="landing-nav">
        <Link className="brand" to="/">
          <span className="brand-mark">
            <CalendarCheck2 size={20} />
          </span>
          <span>Scheduly</span>
        </Link>
        <nav aria-label="Account navigation" className="landing-actions">
          {user ? (
            <Link className="button button-primary" to="/dashboard">
              Open dashboard <ArrowRight size={16} />
            </Link>
          ) : (
            <>
              <Link className="button button-quiet" to="/login">
                Log in
              </Link>
              <Link className="button button-primary" to="/register">
                Get started <ArrowRight size={16} />
              </Link>
            </>
          )}
        </nav>
      </header>
      <main>
        <section className="hero-section">
          <div className="hero-copy">
            <div className="hero-pill">
              <span className="online-dot" />
              Simple scheduling for better days
            </div>
            <h1>Make time for what matters.</h1>
            <p>
              Book the services you need without the back-and-forth. Choose a
              time that works, and keep every appointment in one place.
            </p>
            <div className="hero-actions">
              <Link className="button button-primary button-large" to={user ? "/services" : "/register"}>
                Book an appointment <ArrowRight size={17} />
              </Link>
              <Link className="text-link" to="/services">
                Explore services
              </Link>
            </div>
            <div className="hero-note">
              <ShieldCheck size={17} />
              Your bookings, organized and easy to manage
            </div>
          </div>
          <div className="hero-visual" aria-label="Appointment preview">
            <div className="preview-window">
              <div className="preview-top">
                <div>
                  <span className="preview-overline">YOUR NEXT VISIT</span>
                  <h2>Appointment details</h2>
                </div>
                <span className="status-badge status-approved">Approved</span>
              </div>
              <div className="preview-service">
                <span className="preview-icon">
                  <Clock3 size={21} />
                </span>
                <div>
                  <strong>Personal consultation</strong>
                  <span>60 minutes · ₹1,500</span>
                </div>
              </div>
              <div className="preview-date">
                <span className="preview-calendar">
                  <strong>Pick</strong>
                  <small>A DATE</small>
                </span>
                <div>
                  <strong>Choose a day that works</strong>
                  <span>See available times instantly</span>
                </div>
              </div>
              <div className="preview-footer">
                <span className="preview-avatar">JD</span>
                <span>Managed with care</span>
                <span className="preview-check">✓</span>
              </div>
            </div>
            <div className="floating-note">
              <span className="floating-note-icon">
                <CalendarCheck2 size={18} />
              </span>
              <span>
                <strong>You're all set</strong>
                <small>Booking confirmed</small>
              </span>
            </div>
          </div>
        </section>
        <section className="landing-benefits" aria-label="Benefits">
          <article>
            <span className="benefit-icon benefit-indigo">
              <Clock3 size={19} />
            </span>
            <div>
              <h3>Pick your time</h3>
              <p>See available slots and book in a few clicks.</p>
            </div>
          </article>
          <article>
            <span className="benefit-icon benefit-green">
              <CalendarCheck2 size={19} />
            </span>
            <div>
              <h3>Stay in control</h3>
              <p>Review and manage your appointments in one place.</p>
            </div>
          </article>
          <article>
            <span className="benefit-icon benefit-blue">
              <ShieldCheck size={19} />
            </span>
            <div>
              <h3>Simple and secure</h3>
              <p>Your account keeps your booking history private.</p>
            </div>
          </article>
        </section>
      </main>
      <footer className="landing-footer">
        <span>© 2026 Scheduly</span>
        <span>Simple scheduling, thoughtfully made.</span>
      </footer>
    </div>
  );
}

export default HomePage;
