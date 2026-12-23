import type { Metadata } from "next";
import Link from "next/link";
import { type Project, alsoBuilt, hackathonBuilds, internshipWork, mainWork, projects } from "@/content/projects";

export const metadata: Metadata = {
  title: "All work",
  description: "Every project by Sahaj Alatage: products, internship work, hackathon builds and smaller builds.",
  alternates: { canonical: "/work" },
};

function Rows({ list }: { list: Project[] }) {
  return (
    <ul className="work-rows">
      {list.map((p) => (
        <li key={p.slug}>
          <Link href={`/work/${p.slug}`}>
            <strong>{p.name}</strong>
            <span className="row-what">{p.tagline}</span>
            <span className="row-meta">{p.group === "hackathon" ? (p.event?.name ?? p.context) : p.stack.slice(0, 3).join(" · ")}</span>
            <i aria-hidden="true">→</i>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function AllWork() {
  return (
    <div className="wrap all-work" data-island-slot="work">
      <header className="chapter-head">
        <Link href="/" className="case-back">← Home</Link>
        <h1 className="headline">All <em>work</em>.</h1>
        <p className="lede">{projects.length} projects with case studies, and {alsoBuilt.length} smaller builds.</p>
      </header>

      <section aria-labelledby="aw-main">
        <h2 id="aw-main" className="headline group-title">Products</h2>
        <Rows list={mainWork} />
      </section>
      <section aria-labelledby="aw-intern">
        <h2 id="aw-intern" className="headline group-title">Internship at Antmark</h2>
        <Rows list={internshipWork} />
      </section>
      <section aria-labelledby="aw-hack">
        <h2 id="aw-hack" className="headline group-title">Hackathon builds</h2>
        <Rows list={hackathonBuilds} />
      </section>
      <section aria-labelledby="aw-also">
        <h2 id="aw-also" className="headline group-title">Smaller builds</h2>
        <ul className="also">
          {alsoBuilt.map((a) => (
            <li key={a.name}>
              <strong>{a.name}</strong>
              <p>{a.what}</p>
              <div className="row">
                {a.live && <a href={a.live}>Live</a>}
                <a href={a.href}>Code</a>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
