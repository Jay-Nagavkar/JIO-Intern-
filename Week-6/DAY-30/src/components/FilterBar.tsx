import type { CategoryFilter, StatusFilter } from "../types.ts";

interface FilterBarProps {
  readonly selectedCategory: CategoryFilter;
  readonly selectedStatus: StatusFilter;
  readonly searchQuery: string;
  readonly onCategoryChange: (next: CategoryFilter) => void;
  readonly onStatusChange: (next: StatusFilter) => void;
  readonly onSearchChange: (next: string) => void;
}

const CATEGORIES: readonly CategoryFilter[] = ["All", "UI", "API", "State", "Testing"];

function isStatusFilter(value: string): value is StatusFilter {
  return value === "all" || value === "pending" || value === "completed";
}

export function FilterBar({
  selectedCategory,
  selectedStatus,
  searchQuery,
  onCategoryChange,
  onStatusChange,
  onSearchChange
}: FilterBarProps) {
  return (
    <div className="toolbar-row">
      <div className="filter-group" role="group" aria-label="Filter by category">
        {CATEGORIES.map(category => (
          <button
            key={category}
            type="button"
            className={selectedCategory === category ? "filter-btn active" : "filter-btn"}
            onClick={() => onCategoryChange(category)}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="filter-controls">
        <input
          type="search"
          className="form-control search-input"
          value={searchQuery}
          onChange={event => onSearchChange(event.target.value)}
          placeholder="Filter by title..."
          aria-label="Filter deliverables by title"
        />

        <select
          className="form-control status-select"
          value={selectedStatus}
          onChange={event => {
            if (isStatusFilter(event.target.value)) {
              onStatusChange(event.target.value);
            }
          }}
          aria-label="Filter by completion status"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending Only</option>
          <option value="completed">Completed Only</option>
        </select>
      </div>
    </div>
  );
}