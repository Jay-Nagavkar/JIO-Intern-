import { useEffect, useRef } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useShelfState } from '../context/ShelfContext';
import { ErrorBoundary } from './ErrorBoundary';

export function Layout() {
  const { orderedIds, announcement } = useShelfState();
  const location = useLocation();
  const mainRef = useRef<HTMLElement | null>(null);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    mainRef.current?.focus();
  }, [location.pathname]);

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header className="app-header">
        <div className="header-inner">
          <div className="brand-block">
            <span className="brand-mark" aria-hidden="true">
              BV
            </span>
            <div>
              <h1 className="brand-name">BookVault</h1>
              <p className="brand-tagline">Technical Reading &amp; Study Queue Tracker</p>
            </div>
          </div>

          <nav aria-label="Primary Navigation" className="main-nav">
            <NavLink
              to="/"
              end
              className={({ isActive }) => (isActive ? 'nav-pill active' : 'nav-pill')}
            >
              Catalog
            </NavLink>
            <NavLink
              to="/shelf"
              className={({ isActive }) => (isActive ? 'nav-pill active' : 'nav-pill')}
            >
              My Shelf
              <span className="shelf-badge" aria-label={`${orderedIds.length} saved books`}>
                {orderedIds.length}
              </span>
            </NavLink>
          </nav>
        </div>
      </header>

      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      <main id="main-content" ref={mainRef} tabIndex={-1} className="app-main">
        <ErrorBoundary>
          <Outlet />
        </ErrorBoundary>
      </main>

      <footer className="app-footer">
        <p>BookVault Capstone &bull; Powered by Open Library REST API</p>
      </footer>
    </div>
  );
}