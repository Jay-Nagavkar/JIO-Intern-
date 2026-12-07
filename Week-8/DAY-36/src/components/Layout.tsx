import { NavLink, Outlet } from "react-router-dom";

export function Layout() {
  return (
    <div className="app-shell">
      <header className="top-nav">
        <div className="brand-group">
          <span className="brand-title">Architecture RFC Portal</span>
          <span className="brand-sub">Week 8 Day 36 • React Router Multi-View App</span>
        </div>

        <nav className="nav-links" aria-label="Primary navigation">
          <NavLink to="/" end className="nav-link">
            Overview
          </NavLink>
          <NavLink to="/rfcs" className="nav-link">
            RFC Directory
          </NavLink>
          <NavLink to="/rfcs?status=accepted" className="nav-link">
            Accepted Only
          </NavLink>
        </nav>
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="page-footer">
        Client-side routing powered by React Router • Deep-linkable URLs &amp; nested layouts
      </footer>
    </div>
  );
}