import { useState } from "react";
import { IssueForm } from "./components/IssueForm.tsx";
import { FilterToolbar } from "./components/FilterToolbar.tsx";
import { IssueList } from "./components/IssueList.tsx";
import type { IssueSeverity, SeverityFilter, TriageIssue } from "./types.ts";

const INITIAL_ISSUES: readonly TriageIssue[] = [
  {
    id: "ISS-101",
    title: "Handle 403 rate-limit response gracefully in search banner",
    assignee: "Jay",
    severity: "critical",
    resolved: false
  },
  {
    id: "ISS-102",
    title: "Add focus-visible outline to keyboard filter buttons",
    assignee: "Vedant",
    severity: "medium",
    resolved: true
  },
  {
    id: "ISS-103",
    title: "Normalize card spacing on 375px mobile viewports",
    assignee: "Ketaki",
    severity: "low",
    resolved: false
  }
];

export function App() {
  const [issues, setIssues] = useState<readonly TriageIssue[]>(INITIAL_ISSUES);
  const [selectedSeverity, setSelectedSeverity] = useState<SeverityFilter>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  function handleCreateIssue(
    title: string,
    assignee: string,
    severity: IssueSeverity
  ): void {
    const nextIssue: TriageIssue = {
      id: `ISS-${Date.now()}`,
      title,
      assignee,
      severity,
      resolved: false
    };

    setIssues(prev => [nextIssue, ...prev]);
    setSelectedSeverity("all");
    setSearchQuery("");
  }

  function handleToggleResolved(id: string): void {
    setIssues(prev =>
      prev.map(item =>
        item.id === id ? { ...item, resolved: !item.resolved } : item
      )
    );
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleIssues = issues.filter(issue => {
    const matchesSeverity =
      selectedSeverity === "all" || issue.severity === selectedSeverity;
    const matchesSearch =
      normalizedQuery === "" ||
      issue.title.toLowerCase().includes(normalizedQuery) ||
      issue.assignee.toLowerCase().includes(normalizedQuery);
    return matchesSeverity && matchesSearch;
  });

  const openCount = issues.filter(issue => !issue.resolved).length;
  const criticalOpenCount = issues.filter(
    issue => !issue.resolved && issue.severity === "critical"
  ).length;

  return (
    <main className="app-container">
      <header className="page-header">
        <div>
          <h1>Team Bug &amp; Issue Triage</h1>
          <p className="subtitle">Week 6 Day 29: Controlled Inputs, Lifted State &amp; Derived Metrics</p>
        </div>
        <span className="summary-pill">
          {openCount} Open ({criticalOpenCount} Critical)
        </span>
      </header>

      <IssueForm onCreateIssue={handleCreateIssue} />

      <section className="card-surface" aria-labelledby="queue-heading">
        <h2 id="queue-heading" className="section-title">Active Triage Queue</h2>

        <FilterToolbar
          selectedSeverity={selectedSeverity}
          searchQuery={searchQuery}
          onSeverityChange={setSelectedSeverity}
          onSearchChange={setSearchQuery}
        />

        <div className="derived-bar">
          <span>
            Showing {visibleIssues.length} of {issues.length} total issues
          </span>
          <span>
            {issues.length - openCount} resolved
          </span>
        </div>

        <IssueList
          issues={visibleIssues}
          onToggleResolved={handleToggleResolved}
        />
      </section>
    </main>
  );
}

export default App;