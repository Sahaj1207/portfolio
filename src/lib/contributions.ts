import snapshot from "@/content/contributions.json";
import { site } from "@/content/site";

/**
 * GitHub's public contribution calendar, as shown on the profile page (no token needed).
 * GitHub has no public API for it without signing in, so this reads the page's own cells.
 */
export type Day = { date: string; count: number; level: number };

const user = site.links.github.split("/").pop()!;
const WEEKS = 27;

/** The last 27 calendar columns, Sunday first: about six months. */
const recent = (days: Day[]) => {
  const today = new Date(`${days[days.length - 1].date}T00:00:00Z`).getUTCDay();
  return days.slice(-((WEEKS - 1) * 7 + today + 1));
};

/** The calendar committed with the site, for builds where GitHub can't be reached. */
export function savedContributions(): Day[] {
  const start = Date.parse(`${snapshot.start}T00:00:00Z`);
  return recent(
    snapshot.counts.map((count, i) => ({
      date: new Date(start + i * 86_400_000).toISOString().slice(0, 10),
      count,
      level: Number(snapshot.levels[i]),
    })),
  );
}

export function parseContributions(html: string): Day[] {
  const counts = new Map<string, number>();
  for (const [, id, text] of html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([^<]*)/g)) {
    counts.set(id, Number(text.trim().match(/^[\d,]+/)?.[0].replace(/,/g, "") ?? 0));
  }
  const attr = (tag: string, name: string) => tag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1];
  const days = [...html.matchAll(/<td\b[^>]*data-date=[^>]*>/g)].map(([tag]) => ({
    date: attr(tag, "data-date") ?? "",
    count: counts.get(attr(tag, "id") ?? "") ?? 0,
    level: Number(attr(tag, "data-level") ?? 0),
  }));
  days.sort((a, b) => a.date.localeCompare(b.date));
  // If GitHub changes its markup, fail loudly here rather than draw an empty year.
  if (days.length < 300 || !days.some((d) => d.count > 0)) throw new Error("contributions: unexpected page");
  return recent(days);
}

export async function fetchContributions(init: RequestInit): Promise<Day[]> {
  const res = await fetch(`https://github.com/users/${user}/contributions`, {
    ...init,
    headers: { "User-Agent": "sahaj-portfolio", "Accept-Language": "en" },
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`contributions: GitHub ${res.status}`);
  return parseContributions(await res.text());
}
