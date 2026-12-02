export function TechStackSection() {
  return (
    <section className="card-surface" aria-labelledby="stack-heading">
      <h2 id="stack-heading" className="section-heading">Core Front-End Stack</h2>
      <p className="subtitle">Foundational technologies mastered across Weeks 1 through 5:</p>
      <ul className="pill-list">
        <li className="tech-pill">Semantic HTML5</li>
        <li className="tech-pill">Modern Native CSS</li>
        <li className="tech-pill">ES2022+ JavaScript</li>
        <li className="tech-pill">Strict TypeScript</li>
        <li className="tech-pill">Vite Bundler</li>
        <li className="tech-pill">React 19 + JSX</li>
      </ul>
    </section>
  );
}