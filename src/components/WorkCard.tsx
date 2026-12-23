import { ProjectCard } from "@/components/ProjectCard";
import { ProjectShot } from "@/components/ProjectShot";
import { TryDemo } from "@/components/TryDemo";
import type { Project } from "@/content/projects";

export type CardSize = "wide" | "large" | "half" | "third";

/** Wide and large cards put the picture beside the text; half cards put it on top. */
export function WorkCard({ p, size = "half" }: { p: Project; size?: CardSize }) {
  const shot = size === "third" ? undefined : p.shots?.[0];
  const beside = size === "wide" || size === "large";
  const meta = p.event ? `${p.event.name} · ${p.event.detail}` : p.group === "internship" ? p.stack.slice(0, 3).join(" · ") : (p.context ?? p.stack.slice(0, 3).join(" · "));
  return (
    <ProjectCard slug={p.slug} name={p.name} className={`work-card ${size}${shot ? (beside ? " shot-beside" : " shot-top") : ""}`}>
      {shot && <div className="card-shot"><ProjectShot shot={shot} /></div>}
      <p className="card-meta">
        {p.status === "building" && <span className="live-dot" aria-hidden="true" />}
        {meta}
      </p>
      <div className="card-head">
        <h3>{p.name}</h3>
        {p.fullName && <p className="full-name">{p.fullName}</p>}
        <p className="tagline">{p.tagline}</p>
      </div>
      <div className="stat-row">
        {p.highlights.slice(0, size === "wide" ? 3 : 2).map((h) => (
          <div className="stat" key={h.label}>
            <strong>{h.value}</strong>
            <span>{h.label}</span>
          </div>
        ))}
      </div>
      <div className="card-actions">
        <span className="more">Read the case study <i aria-hidden="true">→</i></span>
        <TryDemo slug={p.slug} small href={p.links.find((l) => /\blive\b/i.test(l.label))?.href} />
      </div>
    </ProjectCard>
  );
}
