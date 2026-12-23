"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import gitlog from "@/content/gitlog.json";
import { ProjectShot } from "@/components/ProjectShot";
import { type Project, alsoBuilt, projects, timeline } from "@/content/projects";
import { site } from "@/content/site";
import { haptic, setHapticsOn, useHapticsOn, useHapticsSupported } from "@/lib/haptics";
import { setMotionPaused, useMotionPaused } from "@/lib/motion";
import { setViewMode, useViewMode } from "@/lib/viewMode";
import { WALLPAPERS, setWallpaper, useWallpaper } from "@/lib/wallpaper";
import { type ThemePref, setThemePref, useThemePref } from "@/lib/theme";
import { type AppId, DESKTOP_DEMOS, openApp } from "@/lib/desktop";

/** A project's picture as an icon; its initial where there isn't one yet. */
function ProjectIcon({ p }: { p: Project }) {
  const shot = p.shots?.[0];
  const src = shot?.kind === "image" ? shot.src : shot?.kind === "video" ? shot.poster : null;
  if (src) return <img className="fi fi-shot" src={src} alt="" loading="lazy" draggable={false} style={shot?.kind === "image" && shot.focus ? { objectPosition: shot.focus } : undefined} />;
  return <i className={p.slug === "vayucast" ? "fi fi-shot dock-icon di-vayucast" : "fi fi-project"} aria-hidden="true">{p.slug === "vayucast" ? "" : p.name.slice(0, 1)}</i>;
}

const liveLink = (p: Project) => p.links.find((l) => /\blive\b/i.test(l.label))?.href;

/** The apps on the sahaj.os desktop. Everything they show comes from the same content as the page. */

export function Finder() {
  const router = useRouter();
  const [place, setPlace] = useState<"work" | "web">("work");
  const [picked, setPicked] = useState(projects[0].slug);
  const project = projects.find((p) => p.slug === picked) ?? projects[0];
  const open = (slug: string) => router.push(`/work/${slug}`);

  return (
    <div className="finder">
      <nav className="finder-side" aria-label="Places">
        <p>Favourites</p>
        <button type="button" aria-pressed={place === "work"} onClick={() => setPlace("work")}>
          <i className="fi fi-folder" aria-hidden="true" /> work
        </button>
        <button type="button" aria-pressed={place === "web"} onClick={() => setPlace("web")}>
          <i className="fi fi-folder" aria-hidden="true" /> on the web
        </button>
        <p>Locations</p>
        <a href={site.links.github} target="_blank" rel="noreferrer">
          <i className="fi fi-disk" aria-hidden="true" /> GitHub
        </a>
      </nav>

      {place === "work" ? (
        <>
          <ul className="finder-grid" aria-label="Projects">
            {projects.map((p) => (
              <li key={p.slug}>
                <button
                  type="button"
                  aria-pressed={p.slug === picked}
                  onClick={() => {
                    setPicked(p.slug);
                    haptic("tick");
                  }}
                  onDoubleClick={() => open(p.slug)}
                >
                  <ProjectIcon p={p} />
                  <span>{p.name}</span>
                </button>
              </li>
            ))}
          </ul>
          <aside className="finder-preview" aria-live="polite">
            {project.shots ? <div className="finder-shot" key={project.slug}><ProjectShot shot={project.shots[0]} /></div> : <i className="fi fi-project big" aria-hidden="true">{project.name.slice(0, 1)}</i>}
            <h3>{project.name}</h3>
            {project.fullName && <p className="full-name">{project.fullName}</p>}
            <p className="tagline">{project.tagline}</p>
            <dl>
              {project.highlights.slice(0, 2).map((h) => (
                <div key={h.label}>
                  <dt>{h.value}</dt>
                  <dd>{h.label}</dd>
                </div>
              ))}
            </dl>
            <ul className="chips" aria-label="Stack">
              {project.stack.slice(0, 5).map((s) => <li key={s}>{s}</li>)}
            </ul>
            <div className="finder-actions">
              {DESKTOP_DEMOS[project.slug] ? (
                <button type="button" className="pill-link primary" onClick={() => openApp(DESKTOP_DEMOS[project.slug]!)}>
                  Try it
                </button>
              ) : (
                liveLink(project) && <a className="pill-link primary" href={liveLink(project)} target="_blank" rel="noreferrer">Open live ↗</a>
              )}
              <button type="button" className={`pill-link${DESKTOP_DEMOS[project.slug] || liveLink(project) ? "" : " primary"}`} onClick={() => open(project.slug)}>
                Case study
              </button>
            </div>
          </aside>
        </>
      ) : (
        <ul className="finder-list" aria-label="On the web">
          {alsoBuilt.map((a) => (
            <li key={a.name}>
              <strong>{a.name}</strong>
              <span>{a.what}</span>
              <span className="row">
                {a.live && <a href={a.live} target="_blank" rel="noreferrer">Live</a>}
                <a href={a.href} target="_blank" rel="noreferrer">Code</a>
              </span>
            </li>
          ))}
        </ul>
      )}
      <p className="finder-path" aria-hidden="true">
        sahaj HD › Users › sahaj › {place === "work" ? `work › ${project.slug}` : "web"}
      </p>
    </div>
  );
}

const PICTURES = [
  { src: "/portrait.webp", alt: "Sahaj Alatage in a dark suit, hand on chin", title: "Portrait", caption: "On the page, this is drawn from thousands of tokens of this site's own code.", slug: null as string | null },
  ...projects.flatMap((p) =>
    (p.shots ?? []).flatMap((s) =>
      s.kind === "forecast" ? [] : [{ src: s.kind === "video" ? s.poster : s.src, alt: s.alt, title: p.name, caption: s.caption ?? "", slug: p.slug as string | null }],
    ),
  ),
];

/** The portrait and every project picture. Arrow keys or a click on the strip move between them. */
export function Photos() {
  const router = useRouter();
  const [at, setAt] = useState(0);
  const strip = useRef<HTMLUListElement>(null);
  const pic = PICTURES[at];
  const go = (i: number) => {
    const next = (i + PICTURES.length) % PICTURES.length;
    setAt(next);
    haptic("tick");
    strip.current?.children[next]?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  };
  return (
    <div
      className="photos"
      onKeyDown={(e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        go(at + (e.key === "ArrowRight" ? 1 : -1));
      }}
    >
      <div className="photos-stage">
        <img key={pic.src} src={pic.src} alt={pic.alt} draggable={false} />
        <button type="button" className="photos-go prev" onClick={() => go(at - 1)} aria-label="Previous picture">‹</button>
        <button type="button" className="photos-go next" onClick={() => go(at + 1)} aria-label="Next picture">›</button>
      </div>
      <div className="photos-info" aria-live="polite">
        <strong>{pic.title}</strong>
        <span>{pic.caption}</span>
        {pic.slug && <button type="button" onClick={() => router.push(`/work/${pic.slug}`)}>Case study</button>}
      </div>
      <ul className="photos-strip" ref={strip} aria-label="All pictures">
        {PICTURES.map((p, i) => (
          <li key={p.src}>
            <button type="button" aria-pressed={i === at} aria-label={`${p.title}, picture ${i + 1} of ${PICTURES.length}`} onClick={() => go(i)}>
              <img src={p.src} alt="" loading="lazy" draggable={false} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Notes() {
  return (
    <article className="notes">
      <p className="notes-date">Last edited {gitlog[0]?.date ? new Date(gitlog[0].date).toLocaleDateString([], { day: "numeric", month: "long", year: "numeric" }) : "recently"}</p>
      <h2>Professional by default. <em>Developer at heart.</em></h2>
      <p>
        I&rsquo;m a software engineer who builds across the stack: desktop apps in Rust and Tauri, mobile apps in React
        Native and C++, AI systems in Python, and the web. I care about software that feels fast, native and effortless to
        use.
      </p>
      <ul className="chips" aria-label="Stack">
        {site.stack.map((s) => <li key={s}>{s}</li>)}
      </ul>
      <h3>The story so far</h3>
      <ol>
        {timeline.map((t) => (
          <li key={t.title}>
            <time>{t.date}</time> <strong>{t.title}</strong> — {t.detail}
          </li>
        ))}
      </ol>
    </article>
  );
}

export function Contact({ hasResume }: { hasResume: boolean }) {
  const { github, linkedin, x, email } = site.links;
  const rows: [string, string, string][] = [
    ...(hasResume ? [["Resume", "PDF", "/resume.pdf"] as [string, string, string]] : []),
    ["GitHub", "Sahaj1207", github],
    ["LinkedIn", "Sahaj Alatage", linkedin],
    ["X", "@sahaj0712", x],
    ...(email ? [["Email", email, `mailto:${email}`] as [string, string, string]] : []),
  ];
  return (
    <div className="contact-app">
      <div className="contact-card">
        <img src="/portrait.webp" alt="" width={72} height={90} />
        <div>
          <h3>{site.name}</h3>
          <p>{site.role} · open to work</p>
        </div>
      </div>
      <ul>
        {rows.map(([label, value, href]) => (
          <li key={label}>
            <span>{label}</span>
            <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">{value}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Toggle({ label, hint, on, set }: { label: string; hint: string; on: boolean; set: (v: boolean) => void }) {
  return (
    <li>
      <span>
        <strong>{label}</strong>
        <small>{hint}</small>
      </span>
      <button type="button" role="switch" aria-checked={on} aria-label={label} className="switch" onClick={() => set(!on)} />
    </li>
  );
}

export function Settings() {
  const view = useViewMode();
  const paused = useMotionPaused();
  const hapticsOn = useHapticsOn();
  const hapticsSupported = useHapticsSupported();
  const wallpaper = useWallpaper();
  const themePref = useThemePref();
  return (
    <div className="settings">
      <h3>Appearance</h3>
      <div className="segmented" role="radiogroup" aria-label="Appearance">
        {(["auto", "light", "dark"] as ThemePref[]).map((t) => (
          <button key={t} type="button" role="radio" aria-checked={themePref === t} onClick={() => setThemePref(t)}>
            {t === "auto" ? "Auto" : t === "light" ? "Light" : "Dark"}
          </button>
        ))}
      </div>
      <h3>Wallpaper</h3>
      <ul className="wallpapers">
        {WALLPAPERS.map((w) => (
          <li key={w.id}>
            <button type="button" aria-pressed={wallpaper === w.id} onClick={() => setWallpaper(w.id)} className={`wp wp-${w.id}`}>
              <span>{w.name}</span>
            </button>
          </li>
        ))}
      </ul>
      <h3>System</h3>
      <ul className="toggles">
        <Toggle label="Live view" hint="The WebGL island and the code portrait" on={view === "live"} set={(v) => setViewMode(v ? "live" : "plain")} />
        <Toggle label="Motion" hint="Animations across sahaj.os" on={!paused} set={(v) => setMotionPaused(!v)} />
        {hapticsSupported && <Toggle label="Haptics" hint="Taps you can feel" on={hapticsOn} set={setHapticsOn} />}
      </ul>
    </div>
  );
}

function useUptime() {
  const [t, setT] = useState(0);
  useEffect(() => {
    const start = performance.timeOrigin;
    const tick = () => setT(Math.floor((Date.now() - start) / 1000));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  const m = Math.floor(t / 60);
  return m ? `${m} min ${t % 60} s` : `${t} s`;
}

export function About() {
  const uptime = useUptime();
  const build = gitlog[0]?.hash ?? "dev";
  return (
    <div className="about-os">
      <span className="about-logo" aria-hidden="true" />
      <h2>
        sahaj<em>.os</em>
      </h2>
      <p className="about-ver">Build {build} · {gitlog.length} commits</p>
      <dl>
        <div><dt>Made by</dt><dd>{site.name}</dd></div>
        <div><dt>Engine</dt><dd>Next.js · raw WebGL2 · Web Audio</dd></div>
        <div><dt>Processor</dt><dd>One human, coffee-cooled</dd></div>
        <div><dt>Memory</dt><dd>16 side projects and counting</dd></div>
        <div><dt>Uptime</dt><dd>{uptime}</dd></div>
      </dl>
      <a className="pill-link" href="https://github.com/Sahaj1207/portfolio" target="_blank" rel="noreferrer">
        View source
      </a>
    </div>
  );
}

const TRY: { app: AppId; name: string; line: string }[] = [
  { app: "unstack", name: "Unstack", line: "Pull a website apart in 3D" },
  { app: "float", name: "FLOAT", line: "The Dynamic Island for Windows" },
  { app: "harika", name: "HARIKA", line: "An AI that lives on your desktop" },
  { app: "vayucast", name: "VayuCast", line: "Tomorrow's air, from real forecasts" },
  { app: "pie", name: "PIE", line: "Edit the words inside a photo" },
];

/** The first window on the desktop: who this is, and the demos to try. */
export function Welcome() {
  return (
    <div className="welcome-app">
      <p className="eyebrow">welcome to sahaj.os</p>
      <h2>
        Hi, I&rsquo;m <em>Sahaj</em>.
      </h2>
      <p className="wa-lede">
        A software engineer building AI, desktop and mobile software. This desktop is my portfolio: every project
        below runs right here.
      </p>
      <p className="demo-label">Try a project</p>
      <ul className="wa-try">
        {TRY.map((t) => (
          <li key={t.app}>
            <button type="button" onClick={() => openApp(t.app)}>
              <i className={`dock-icon di-${t.app}`} aria-hidden="true" />
              <span>
                <strong>{t.name}</strong>
                <small>{t.line}</small>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p className="demo-label">Or look around</p>
      <div className="wa-more">
        <button type="button" onClick={() => openApp("finder")}>All work</button>
        <button type="button" onClick={() => openApp("notes")}>About me</button>
        <button type="button" onClick={() => openApp("terminal")}>Terminal</button>
        <button type="button" onClick={() => openApp("contact")}>Contact</button>
      </div>
      <p className="wa-tip">Drag windows by their title bar, snap them to an edge, and press <kbd>F3</kbd> to see them all.</p>
    </div>
  );
}
