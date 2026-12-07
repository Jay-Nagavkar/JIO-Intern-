import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <section className="page-section" aria-labelledby="not-found-title">
      <div className="state-banner">
        <span className="work-id-pill">404 Error</span>
        <h2 id="not-found-title">Page Not Found in BookVault</h2>
        <p>The route you requested does not exist or the work link is malformed.</p>
        <div className="banner-actions">
          <Link to="/" className="btn-primary">
            Explore Catalog
          </Link>
          <Link to="/shelf" className="btn-secondary">
            Open My Shelf
          </Link>
        </div>
      </div>
    </section>
  );
}