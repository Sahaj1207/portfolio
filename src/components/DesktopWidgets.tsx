"use client";

import vayucast from "@/content/vayucast.json";
import { DayGrid, useContributions } from "@/components/Contributions";
import { site } from "@/content/site";
import { aqiBand } from "@/lib/aqi";
import { savedContributions } from "@/lib/contributions";
import { openApp } from "@/lib/desktop";

const saved = savedContributions();

/** What the empty desktop shows: recent GitHub days (played through the island) and tomorrow's air. */
export function DesktopWidgets() {
  const all = useContributions(saved);
  const today = new Date(`${all[all.length - 1].date}T00:00:00Z`).getUTCDay();
  const days = all.slice(-(13 * 7 + today + 1));
  const total = days.reduce((n, d) => n + d.count, 0);
  const next = (vayucast.cities as unknown as Record<string, { days: { aqi: number; date: string }[] }>).kolhapur?.days[0];
  const band = next && aqiBand(next.aqi);
  return (
    <div className="dw" aria-label="Widgets">
      <section className="dw-card" aria-label="GitHub">
        <p className="dw-head"><a href={site.links.github} target="_blank" rel="noreferrer">GitHub</a><span>3 months</span></p>
        <DayGrid days={days} />
        <p className="dw-foot"><strong>{total}</strong> contributions</p>
      </section>
      {next && band && (
        <button type="button" className="dw-card dw-air" onClick={() => openApp("vayucast")}>
          <span className="dw-head"><span>Kolhapur</span><span>{new Date(`${next.date}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })}</span></span>
          <strong>{next.aqi}</strong>
          <span className="dw-foot"><i style={{ background: band.bg }} aria-hidden="true" />{band.name} · AQI from VayuCast</span>
        </button>
      )}
    </div>
  );
}
