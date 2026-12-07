import { useState } from "react";
import {
  BriefcaseBusiness,
  CalendarDays,
  Clock3,
  Home,
  LogOut,
  Menu,
  UserRound,
  X,
} from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function AppLayout({ children }) {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const isAdmin = user.role === "admin";
  const links = isAdmin
    ? [
        { to: "/admin/dashboard", label: "Dashboard", icon: Home },
        { to: "/services", label: "Services", icon: BriefcaseBusiness },
        { to: "/manage-appointments", label: "Manage appointments", icon: CalendarDays },
        { to: "/calendar", label: "Calendar", icon: CalendarDays },
        { to: "/profile", label: "Profile", icon: UserRound },
      ]
    : [
        { to: "/customer/dashboard", label: "Dashboard", icon: Home },
        { to: "/services", label: "Services", icon: BriefcaseBusiness },
        { to: "/book", label: "Book appointment", icon: Clock3 },
        { to: "/appointments", label: "My appointments", icon: CalendarDays },
        { to: "/calendar", label: "Calendar", icon: CalendarDays },
        { to: "/profile", label: "Profile", icon: UserRound },
      ];

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <div className="app-shell">
      <button
        aria-label={menuOpen ? "Close navigation" : "Open navigation"}
        className="mobile-menu-button"
        onClick={() => setMenuOpen(!menuOpen)}
        type="button"
      >
        {menuOpen ? <X size={21} /> : <Menu size={21} />}
      </button>
      {menuOpen && (
        <button
          aria-label="Close navigation overlay"
          className="sidebar-overlay"
          onClick={() => setMenuOpen(false)}
          type="button"
        />
      )}
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <NavLink className="brand" onClick={() => setMenuOpen(false)} to="/">
          <span className="brand-mark">
            <CalendarDays size={20} />
          </span>
          <span>Scheduly</span>
        </NavLink>
        <div className="sidebar-label">WORKSPACE</div>
        <nav className="sidebar-nav" aria-label="Main navigation">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              className={({ isActive }) =>
                `sidebar-link${isActive ? " sidebar-link-active" : ""}`
              }
              key={to}
              onClick={() => setMenuOpen(false)}
              to={to}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <span className="avatar">{user.name.charAt(0).toUpperCase()}</span>
            <span className="sidebar-user-copy">
              <strong>{user.name}</strong>
              <small>{isAdmin ? "Administrator" : "Customer"}</small>
            </span>
          </div>
          <button className="sidebar-link logout-link" onClick={handleLogout}>
            <LogOut size={18} />
            <span>Log out</span>
          </button>
        </div>
      </aside>
      <main className="main-content">
        <header className="topbar">
          <div>
            <span className="topbar-welcome">Welcome back,</span>
            <strong>{user.name}</strong>
          </div>
          <span className="topbar-role">{isAdmin ? "Admin workspace" : "Customer account"}</span>
        </header>
        <div className="page-content">
          {children || <Outlet />}
        </div>
      </main>
    </div>
  );
}

export default AppLayout;
