import { Link, useSearchParams } from "react-router-dom";
import { RFC_DOCUMENTS } from "../data/rfcs.ts";
import type { StatusFilter } from "../types.ts";

const STATUS_OPTIONS: readonly { readonly value: StatusFilter; readonly label: string }[] = [
  { value: "all", label: "All" },
  { value: "accepted", label: "Accepted" },
  { value: "review", label: "In Review" },
  { value: "draft", label: "Draft" }
];

function isStatusFilter(value: string | null): value is StatusFilter {
  return value === "all" || value === "accepted" || value === "review" || value === "draft";
}

export function RfcDirectoryPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const rawStatus = searchParams.get("status");
  const activeStatus: StatusFilter = isStatusFilter(rawStatus) ? rawStatus : "all";
  const queryText = searchParams.get("q") ?? "";

  function handleStatusSelect(nextStatus: StatusFilter): void {
    const nextParams = new URLSearchParams(searchParams);
    if (nextStatus === "all") {
      nextParams.delete("status");
    } else {
      nextParams.set("status", nextStatus);
    }
    setSearchParams(nextParams, { replace: true });
  }

  function handleQueryChange(nextQuery: string): void {
    const nextParams = new URLSearchParams(searchParams);
    if (nextQuery.trim() === "") {
      nextParams.delete("q");
    } else {
      nextParams.set("q", nextQuery);
    }
    setSearchParams(nextParams, { replace: true });
  }

  const normalizedQuery = queryText.trim().toLowerCase();
  const filteredDocs = RFC_DOCUMENTS.filter(doc => {
    const matchesStatus = activeStatus === "all" || doc.status === activeStatus;
    const matchesQuery =
      normalizedQuery === "" ||
      doc.title.toLowerCase().includes(normalizedQuery) ||
      doc.code.toLowerCase().includes(normalizedQuery) ||
      doc.author.toLowerCase().includes(normalizedQuery);
    return matchesStatus && matchesQuery;
  });

  return (
    <section className="card-surface" aria-labelledby="dir-heading">
      <h1 id="dir-heading" className="page-title">RFC Directory</h1>
      <p className="page-lead">
        Filter proposals below—notice how the browser URL updates dynamically for shareable deep links.
      </p>

      <div className="toolbar">
        <div className="filter-pills" role="group" aria-label="Filter RFCs by status">
          {STATUS_OPTIONS.map(option => (
            <button
              key={option.value}
              type="button"
              className={activeStatus === option.value ? "pill-btn active" : "pill-btn"}
              onClick={() => handleStatusSelect(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>

        <input
          type="search"
          className="search-input"
          value={queryText}
          onChange={event => handleQueryChange(event.target.value)}
          placeholder="Search RFC code, title, or author..."
          aria-label="Search RFCs"
        />
      </div>

      {filteredDocs.length === 0 ? (
        <div className="empty-state">
          <p>No RFC proposals match the active URL filter criteria.</p>
        </div>
      ) : (
        <div className="rfc-grid">
          {filteredDocs.map(doc => (
            <article key={doc.slug} className="rfc-card">
              <div>
                <div className="card-top">
                  <span className="rfc-code">{doc.code}</span>
                  <span className={`status-badge status-${doc.status}`}>
                    {doc.status}
                  </span>
                </div>

                <h2 className="rfc-title">{doc.title}</h2>
                <p className="rfc-summary">{doc.summary}</p>
              </div>

              <div className="card-footer">
                <span>By {doc.author}</span>
                <Link to={`/rfcs/${doc.slug}`} className="detail-link">
                  Read Spec →
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}