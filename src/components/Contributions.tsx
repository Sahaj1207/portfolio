"use client";

import { useEffect, useState } from "react";
import type { Day } from "@/lib/contributions";

const when = (iso: string, options: Intl.DateTimeFormatOptions) => new Date(`${iso}T00:00:00Z`).toLocaleDateString(options.day ? "en-GB" : "en-US", { ...options, timeZone: "UTC" });
const plural = (n: number) => `${n} contribution${n === 1 ? "" : "s"}`;

/** Six months of GitHub. Renders with the build's numbers, then swaps in fresher ones if there are any. */
export function Contributions({ initial, profile }: { initial: Day[]; profile: string }) {
  const [days, setDays] = useState(initial);
  useEffect(() => {
    const ctl = new AbortController();
    fetch("/api/contributions", { signal: ctl.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((fresh: Day[] | null) => {
        if (fresh?.length && fresh[fresh.length - 1].date >= initial[initial.length - 1].date) setDays(fresh);
      })
      .catch(() => {});
    return () => ctl.abort();
  }, [initial]);

  const total = days.reduce((n, d) => n + d.count, 0);
  const active = days.filter((d) => d.count > 0).length;
  const best = days.reduce((a, b) => (b.count > a.count ? b : a));
  const weeks = Array.from({ length: Math.ceil(days.length / 7) }, (_, i) => days.slice(i * 7, i * 7 + 7));
  // A month is named over the first column that starts in it, once there's room before the edge.
  const months = weeks.map((w, i) => {
    const m = w[0].date.slice(0, 7);
    return i < weeks.length - 1 && (i === 0 ? weeks[2]?.[0].date.startsWith(m) : weeks[i - 1][0].date.slice(0, 7) !== m) ? when(w[0].date, { month: "short" }) : "";
  });

  return (
    <div className="contrib">
      <dl className="contrib-facts">
        <div><dt>contributions in six months</dt><dd>{total}</dd></div>
        <div><dt>days with a contribution</dt><dd>{active}</dd></div>
        <div><dt>on the busiest day, {when(best.date, { day: "numeric", month: "long" })}</dt><dd>{best.count}</dd></div>
      </dl>
      <div className="contrib-card">
        <div className="contrib-grid" role="img" aria-label={`GitHub contributions since ${when(days[0].date, { day: "numeric", month: "long", year: "numeric" })}: ${total} on ${active} days.`}>
          {weeks.map((w, i) => (
            <div className="contrib-week" key={w[0].date}>
              <span className="contrib-month">{months[i]}</span>
              {w.map((d) => <i key={d.date} data-level={d.level} title={`${plural(d.count)} on ${when(d.date, { day: "numeric", month: "long" })}`} />)}
            </div>
          ))}
        </div>
        <div className="contrib-foot">
          <a href={profile}>See my GitHub profile</a>
          <span className="contrib-key" aria-hidden="true">Less <i data-level={0} /><i data-level={1} /><i data-level={2} /><i data-level={3} /><i data-level={4} /> More</span>
        </div>
      </div>
    </div>
  );
}
