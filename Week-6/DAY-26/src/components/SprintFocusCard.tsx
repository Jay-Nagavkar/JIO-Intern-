export function SprintFocusCard() {
  return (
    <section className="card-surface" aria-labelledby="sprint-heading">
      <h2 id="sprint-heading" className="section-heading">Week 6 Component Rules</h2>
      <ul className="checklist">
        <li>
          <span className="status-dot done" aria-hidden="true"></span>
          <span>Day 26: Pure JSX component decomposition</span>
        </li>
        <li>
          <span className="status-dot" aria-hidden="true"></span>
          <span>Day 27: Typed props, conditional UI &amp; keyed lists</span>
        </li>
        <li>
          <span className="status-dot" aria-hidden="true"></span>
          <span>Day 28: Interactive state with useState</span>
        </li>
        <li>
          <span className="status-dot" aria-hidden="true"></span>
          <span>Day 29: Controlled forms &amp; lifting shared state</span>
        </li>
      </ul>
      <div className="note-box">
        Pure components stay predictable: same inputs always produce the same JSX output.
      </div>
    </section>
  );
}