export function ProfileCard() {
  return (
    <section className="card-surface" aria-labelledby="profile-heading">
      <h2 id="profile-heading" className="section-heading">Engineer Profile &amp; Track</h2>
      <div className="profile-grid">
        <div className="meta-block">
          <span className="meta-label">Developer</span>
          <span className="meta-value">Jay Nagavkar</span>
        </div>
        <div className="meta-block">
          <span className="meta-label">Current Sprint</span>
          <span className="meta-value">Week 6 — React Fundamentals</span>
        </div>
        <div className="meta-block">
          <span className="meta-label">Completed Milestone</span>
          <span className="meta-value">Month 1 (v1.0) &amp; Week 5 TypeScript</span>
        </div>
      </div>
    </section>
  );
}