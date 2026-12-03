import type { SeverityFilter } from "../types.ts";

interface FilterToolbarProps {
  readonly selectedSeverity: SeverityFilter;
  readonly searchQuery: string;
  readonly onSeverityChange: (next: SeverityFilter) => void;
  readonly onSearchChange: (nextQuery: string) => void;
}

const SEVERITY_OPTIONS: readonly { readonly value: SeverityFilter; readonly label: string }[] = [
  { value: "all", label: "All Severities" },
  { value: "critical", label: "Critical" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" }
];

export function FilterToolbar({
  selectedSeverity,
  searchQuery,
  onSeverityChange,
  onSearchChange
}: FilterToolbarProps) {
  return (
    <div className="toolbar-row">
      <div className="filter-buttons" role="group" aria-label="Filter issues by severity">
        {SEVERITY_OPTIONS.map(option => (
          <button
            key={option.value}
            type="button"
            className={selectedSeverity === option.value ? "filter-btn active" : "filter-btn"}
            onClick={() => onSeverityChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>

      <input
        type="search"
        className="form-control search-input"
        value={searchQuery}
        onChange={event => onSearchChange(event.target.value)}
        placeholder="Search by issue title or assignee..."
        aria-label="Search issues"
      />
    </div>
  );
}