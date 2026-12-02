import type { ReactNode } from "react";

interface SectionCardProps {
  readonly title: string;
  readonly subtitle?: string;
  readonly children: ReactNode;
}

export function SectionCard({ title, subtitle, children }: SectionCardProps) {
  return (
    <section className="section-card">
      <header className="section-header">
        <h2 className="section-title">{title}</h2>
        {subtitle !== undefined && <span className="section-subtitle">{subtitle}</span>}
      </header>
      {children}
    </section>
  );
}