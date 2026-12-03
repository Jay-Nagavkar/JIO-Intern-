interface HeaderProps {
  readonly totalCount: number;
  readonly completedCount: number;
  readonly remainingHours: number;
}

export function Header({ totalCount, completedCount, remainingHours }: HeaderProps) {
  return (
    <header className="site-header">
      <div>
        <h1>Sprint Deliverable Manager</h1>
        <p className="subtitle">Week 6 Mini-Build: Add, Edit, Delete &amp; Multi-Filter React UI</p>
      </div>

      <div className="header-metrics">
        <span className="metric-pill done">
          {completedCount} / {totalCount} Completed
        </span>
        <span className="metric-pill">
          {remainingHours} hrs remaining
        </span>
      </div>
    </header>
  );
}