import { Link, useNavigate, useParams } from "react-router-dom";
import { RFC_DOCUMENTS } from "../data/rfcs.ts";

export function RfcDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const document = RFC_DOCUMENTS.find(item => item.slug === slug);

  if (document === undefined) {
    return (
      <section className="card-surface" role="alert">
        <h1 className="page-title">RFC Not Found</h1>
        <p className="page-lead">
          No architecture proposal matches the route identifier "{slug ?? "unknown"}".
        </p>
        <Link to="/rfcs" className="btn btn-primary">
          Return to RFC Directory
        </Link>
      </section>
    );
  }

  return (
    <article className="card-surface">
      <div className="card-top">
        <span className="rfc-code">{document.code}</span>
        <span className={`status-badge status-${document.status}`}>
          {document.status}
        </span>
      </div>

      <h1 className="page-title">{document.title}</h1>

      <div className="detail-meta">
        <span>Author: {document.author}</span>
        <span>Last Updated: {document.updatedAt}</span>
        <span>Route Param: /rfcs/{document.slug}</span>
      </div>

      <div className="detail-body">
        <div>
          <h2>Problem Context</h2>
          <p>{document.context}</p>
        </div>

        <div>
          <h2>Architectural Decision</h2>
          <p>{document.decision}</p>
        </div>
      </div>

      <div className="filter-pills">
        <button
          type="button"
          className="btn"
          onClick={() => navigate("/rfcs")}
        >
          ← Back to Directory
        </button>
        <Link to="/" className="btn">
          Dashboard Overview
        </Link>
      </div>
    </article>
  );
}