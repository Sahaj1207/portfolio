import Link from "next/link";
import { ContactLinks, hasResume } from "@/components/ContactLinks";
import { PortraitParticles } from "@/components/PortraitParticles";
import { Activity } from "@/components/Activity";
import { SkillIsland } from "@/components/SkillIsland";
import { FloatDemo } from "@/components/demos/FloatDemo";
import { Terminal } from "@/components/Terminal";
import { Contributions } from "@/components/Contributions";
import { type CardSize, WorkCard } from "@/components/WorkCard";
import { education, experience, openSource, recognition } from "@/content/journey";
import { alsoBuilt, internshipWork, projects } from "@/content/projects";
import { site } from "@/content/site";
import { fetchContributions, savedContributions } from "@/lib/contributions";

const pick = (...slugs: string[]) => slugs.map((s) => projects.find((p) => p.slug === s)!);
const flagships = pick("unstack", "float", "harika", "vayucast");
/** The hackathon builds shown here; the rest are on /work. */
const featuredHackathons = pick("arzi", "crumb", "mothertongue-books");
/** Card sizes on this page; anything not listed is a half. */
const SIZE: Partial<Record<string, CardSize>> = { unstack: "wide", float: "wide", pie: "large", photoproof: "third", arzi: "wide" };

function JourneyEntry({ e }: { e: (typeof recognition)[number] }) {
  const body = (
    <>
      <p className="entry-kicker">{e.kicker}</p>
      <p className="entry-title">{e.title}</p>
      <p className="entry-place">{e.place}</p>
      {e.detail && <p className="entry-detail">{e.detail}</p>}
    </>
  );
  return <li className="entry">{e.href ? <a href={e.href}>{body}</a> : body}</li>;
}

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  jobTitle: site.role,
  url: site.url,
  sameAs: [site.links.github, site.links.linkedin, site.links.x],
  knowsAbout: site.stack,
};

export default async function Home() {
  // Read once at build; the browser then asks /api/contributions for anything newer.
  const contributions = await fetchContributions({ cache: "force-cache" }).catch(savedContributions);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />

      {/* 1 · Hero — everything a reviewer needs, before any animation */}
      <section className="hero" data-island-slot="hero" aria-labelledby="hero-title">
        {/* Phones have no menu bar, and the island is still around the name: page links until it docks. */}
        <nav className="hero-nav" aria-label="Sections">
          <a href="#work">Work</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </nav>
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">a software engineer</p>
            <h1 id="hero-title" className="display" data-island-hero>
              Sahaj <em>Alatage</em>
            </h1>
            <p className="lede">{site.positioning}</p>
            <ContactLinks />
            <Activity />
          </div>
          <div className="hero-side">
            <p className="eyebrow">the ones I&rsquo;m proudest of</p>
            <ul className="flagships">
              {flagships.map((p) => (
                <li key={p.slug}>
                  <Link href={`/work/${p.slug}`}>
                    <strong>{p.name}</strong>
                    <span>{p.tagline}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 2 · Work */}
      <section id="work" className="chapter" data-island-slot="work" aria-labelledby="work-title">
        <div className="wrap">
          <div className="chapter-head">
            <p className="eyebrow">the work</p>
            <h2 id="work-title" className="headline">
              Things I&rsquo;ve <em>made</em>.
            </h2>
          </div>
          <div className="work-grid">
            {flagships.map((p) => <WorkCard key={p.slug} p={p} size={SIZE[p.slug]} />)}
          </div>
          <div className="chapter-head group-head">
            <p className="eyebrow">internship</p>
            <h3 className="headline group-title">
              Intern at <em>Antmark</em>.
            </h3>
          </div>
          <div className="work-grid">
            {internshipWork.map((p) => <WorkCard key={p.slug} p={p} size={SIZE[p.slug]} />)}
          </div>
          <div className="chapter-head group-head">
            <p className="eyebrow">made against the clock</p>
            <h3 className="headline group-title">
              Hackathon <em>builds</em>.
            </h3>
          </div>
          <div className="work-grid">
            {featuredHackathons.map((p) => <WorkCard key={p.slug} p={p} size={SIZE[p.slug]} />)}
          </div>
          <p className="all-work-link">
            <Link className="pill-link" href="/work">See all {projects.length + alsoBuilt.length} projects <span aria-hidden="true">→</span></Link>
          </p>
        </div>
      </section>

      {/* 3 · FLOAT — the island's own origin story */}
      <section id="float" className="chapter" data-island-slot="float" aria-labelledby="float-title">
        <div className="wrap">
          <div className="chapter-head">
            <p className="eyebrow">where the island began</p>
            <h2 id="float-title" className="headline">
              The island at the top of this page <em>started on Windows</em>.
            </h2>
            <p className="lede">
              FLOAT is a Dynamic Island for Windows. This is its state machine, running here: play music, send a
              notification, or leave it alone.
            </p>
          </div>
          <div className="inline-demo">
            <FloatDemo />
          </div>
          <p className="chapter-more">
            <Link className="more" href="/work/float">How FLOAT works →</Link>
          </p>
        </div>
      </section>

      {/* 4 · Portrait — in live view the island dissolves into this site's own code and becomes the portrait */}
      <section id="portrait" className="chapter portrait-scroll" data-island-slot="portrait" aria-labelledby="portrait-title">
        <div className="portrait-sticky">
          <div className="wrap portrait-grid">
            <div className="portrait-frame" data-portrait-target>
              <img src="/portrait.webp" alt="Sahaj Alatage in a dark suit, hand on chin" width={800} height={1000} loading="lazy" decoding="async" />
            </div>
            <div className="chapter-head" style={{ marginBottom: 0 }}>
              <p className="eyebrow">who made all this</p>
              <h2 id="portrait-title" className="headline">
                The person <em>behind it</em>.
              </h2>
              <p className="lede">
                Rust and Tauri on the desktop, C++ under React Native on mobile, multi-agent pipelines in Python, and
                the web on top. Most of it solo, some with a team, and with AI tools like Claude along the way.
              </p>
              <p className="portrait-note">
                This portrait is drawn from tens of thousands of tokens of the code that renders this page — keep scrolling and the code turns into the photo.{" "}
                <a href="#github">Skip animation</a>
              </p>
            </div>
          </div>
        </div>
        <PortraitParticles />
      </section>

      {/* 4b · GitHub */}
      <section id="github" className="chapter" data-island-slot="github" aria-labelledby="github-title">
        <div className="wrap">
          <div className="chapter-head">
            <h2 id="github-title" className="headline group-title">Lately on GitHub</h2>
            <p className="contrib-hint"><span className="for-mouse">Point at a day</span><span className="for-touch">Slide across the days</span> and watch the island.</p>
          </div>
          <Contributions initial={contributions} profile={site.links.github} />
        </div>
      </section>

      {/* 5 · Where I've been: experience, education, recognition */}
      <section id="timeline" className="chapter" data-island-slot="timeline" aria-labelledby="journey-title">
        <div className="wrap">
          <div className="chapter-head">
            <p className="eyebrow">the story so far</p>
            <h2 id="journey-title" className="headline">Where I&rsquo;ve <em>been</em>.</h2>
          </div>
          <div className="journey">
            <div className="journey-col">
              <h3 className="journey-label">Experience</h3>
              <ul className="entries">
                {experience.map((e) => <JourneyEntry key={e.title + e.place} e={e} />)}
              </ul>
              <h3 className="journey-label">Open source</h3>
              <ul className="entries">
                {openSource.map((e) => <JourneyEntry key={e.title} e={e} />)}
              </ul>
              <h3 className="journey-label">Education</h3>
              <ul className="entries">
                {education.map((e) => <JourneyEntry key={e.title} e={e} />)}
              </ul>
            </div>
            <div className="journey-col">
              <h3 className="journey-label">Recognition</h3>
              <ul className="entries">
                {recognition.map((e) => <JourneyEntry key={e.title} e={e} />)}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 6 · About — the terminal */}
      <section id="about" className="chapter" data-island-slot="terminal" aria-labelledby="about-title">
        <div className="wrap about-grid">
          <div className="about-copy">
            <p className="eyebrow">a little about me</p>
            <h2 id="about-title" className="headline" style={{ color: "var(--ink)" }}>
              Professional by default. <em>Developer at heart.</em>
            </h2>
            <p>
              I&rsquo;m a software engineer who builds across the stack: desktop apps in Rust and Tauri, mobile apps in
              React Native and C++, AI systems in Python, and the web. I care about software that feels fast, native and
              effortless to use.
            </p>
          </div>
          <SkillIsland />
          <Terminal hasResume={hasResume} />
        </div>
      </section>

      {/* 7 · Contact — the island closes back into a capsule */}
      <section id="contact" className="chapter" data-island-slot="contact" aria-labelledby="contact-title">
        <div className="wrap contact">
          <p className="eyebrow">say hello</p>
          <h2 id="contact-title" className="headline">
            Have something to build? <em>Let&rsquo;s talk.</em>
          </h2>
          <ContactLinks />
        </div>
      </section>
    </>
  );
}
