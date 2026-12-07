import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <section className="card-surface" aria-labelledby="not-found-heading">
      <h1 id="not-found-heading" className="page-title">404 — Page Not Found</h1>
      <p className="page-lead">
        The requested route does not exist in the Architecture RFC Portal.
      </p>
      <Link to="/" className="btn btn-primary">
        Go to Overview
      </Link>
    </section>
  );
}