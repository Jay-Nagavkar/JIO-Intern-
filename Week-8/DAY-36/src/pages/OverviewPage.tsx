import { Link } from "react-router-dom";
import { RFC_DOCUMENTS } from "../data/rfcs.ts";

export function OverviewPage() {
  const acceptedCount = RFC_DOCUMENTS.filter(doc => doc.status === "accepted").length;
  const reviewCount = RFC_DOCUMENTS.filter(doc => doc.status === "review").length;
  const draftCount = RFC_DOCUMENTS.filter(doc => doc.status === "draft").length;

  return (
    <section className="card-surface" aria-labelledby="overview-heading">
      <h1 id="overview-heading" className="page-title">
        Engineering Architecture Decisions
      </h1>
      <p className="page-lead">
        Explore technical proposals, inspect individual RFC specifications via dynamic route parameters, and share filtered views via URL query strings.
      </p>

      <div className="metrics-grid">
        <div className="metric-card">
          <p className="metric-number">{RFC_DOCUMENTS.length}</p>
          <p className="metric-caption">Total Proposals</p>
        </div>
        <div className="metric-card">
          <p className="metric-number">{acceptedCount}</p>
          <p className="metric-caption">Accepted Standards</p>
        </div>
        <div className="metric-card">
          <p className="metric-number">{reviewCount}</p>
          <p className="metric-caption">In Active Review</p>
        </div>
        <div className="metric-card">
          <p className="metric-number">{draftCount}</p>
          <p className="metric-caption">Working Drafts</p>
        </div>
      </div>

      <div className="filter-pills">
        <Link to="/rfcs" className="btn btn-primary">
          Browse All RFCs
        </Link>
        <Link to="/rfcs?status=review" className="btn">
          Jump to Pending Reviews
        </Link>
      </div>
    </section>
  );
}