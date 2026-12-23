"use client";

import { type KeyboardEvent, type PointerEvent, type Ref, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import type { Day } from "@/lib/contributions";
import { haptic } from "@/lib/haptics";
import { clearActivity, showActivity } from "@/lib/islandBus";

const OWNER = "contributions";
const when = (iso: string, options: Intl.DateTimeFormatOptions) => new Date(`${iso}T00:00:00Z`).toLocaleDateString(options.day ? "en-GB" : "en-US", { ...options, timeZone: "UTC" });
const plural = (n: number) => (n === 0 ? "No contributions" : `${n} contribution${n === 1 ? "" : "s"}`);
const longDay = (iso: string) => when(iso, { weekday: "long", day: "numeric", month: "long" });

/** The build's numbers, then fresher ones if there are any. */
export function useContributions(initial: Day[]) {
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
  return days;
}

export type DayGridHandle = { pick: (i: number, hold?: number) => void };

/**
 * The squares, played through the island: point at a day (or slide a finger, or use the arrow
 * keys) and the island shows it, while the squares around it lift.
 */
export function DayGrid({ days, ref }: { days: Day[]; ref?: Ref<DayGridHandle> }) {
  const [picked, setPicked] = useState<number | null>(null);
  const pickedRef = useRef<number | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const { weeks, months } = useMemo(() => {
    const weeks = Array.from({ length: Math.ceil(days.length / 7) }, (_, i) => days.slice(i * 7, i * 7 + 7));
    return {
      weeks,
      // A month is named over the first column that starts in it, once there's room before the edge.
      months: weeks.map((w, i) => {
        const m = w[0].date.slice(0, 7);
        return i < weeks.length - 1 && (i === 0 ? weeks[2]?.[0].date.startsWith(m) : weeks[i - 1][0].date.slice(0, 7) !== m) ? when(w[0].date, { month: "short" }) : "";
      }),
    };
  }, [days]);

  const clear = useCallback(() => {
    clearTimeout(timer.current);
    pickedRef.current = null;
    setPicked(null);
    clearActivity(OWNER);
  }, []);
  useEffect(() => clear, [clear]);

  /** Shows a day in the island; `hold` lets it go again after a moment, for taps and the busiest-day button. */
  const pick = (i: number, hold?: number) => {
    clearTimeout(timer.current);
    if (hold) timer.current = setTimeout(clear, hold);
    if (pickedRef.current === i) return;
    pickedRef.current = i;
    setPicked(i);
    haptic("tick");
    const d = days[i];
    const week = weeks[Math.floor(i / 7)];
    const top = Math.max(1, ...week.map((x) => x.count));
    showActivity(
      { kind: "day", title: plural(d.count), body: longDay(d.date), level: d.level, week: Array.from({ length: 7 }, (_, k) => (week[k]?.count ?? 0) / top), day: i % 7 },
      OWNER,
    );
  };

  useImperativeHandle(ref, () => ({ pick }));

  /** The day under the pointer, from the grid's own geometry, so gaps between squares count too. */
  const at = (e: PointerEvent) => {
    const el = grid.current;
    const first = el?.querySelector("i");
    if (!el || !first) return null;
    const box = el.getBoundingClientRect();
    const top = first.getBoundingClientRect().top;
    const col = Math.floor(((e.clientX - box.left) / box.width) * weeks.length);
    const row = Math.floor(((e.clientY - top) / (box.bottom - top)) * 7);
    if (e.pointerType === "mouse" && (row < 0 || col < 0 || row > 6 || col >= weeks.length)) return null;
    const i = Math.min(Math.max(col, 0), weeks.length - 1) * 7 + Math.min(Math.max(row, 0), 6);
    return i < days.length ? i : null;
  };
  const move = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" && !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const i = at(e);
    if (i !== null) pick(i);
    else if (e.pointerType === "mouse") clear();
  };
  const down = (e: PointerEvent) => {
    if (e.pointerType === "mouse") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const i = at(e);
    if (i !== null) pick(i);
  };
  /** A finger leaves the day up for a moment, so it can be read. */
  const up = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" && pickedRef.current !== null) timer.current = setTimeout(clear, 2200);
  };
  const key = (e: KeyboardEvent) => {
    const step = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 }[e.key];
    const last = days.length - 1;
    if (e.key === "Escape") return clear();
    if (step === undefined && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    const from = pickedRef.current ?? last;
    pick(e.key === "Home" ? 0 : e.key === "End" ? last : Math.min(Math.max(from + step!, 0), last));
  };

  const col = picked === null ? 0 : Math.floor(picked / 7);
  const row = picked === null ? 0 : picked % 7;
  const now = days[picked ?? days.length - 1];

  return (
    <div
      ref={grid}
      className="contrib-grid"
      data-active={picked !== null || undefined}
      role="slider"
      tabIndex={0}
      aria-label="GitHub contributions by day. Use the arrow keys to move between days."
      aria-valuemin={0}
      aria-valuemax={days.length - 1}
      aria-valuenow={picked ?? days.length - 1}
      aria-valuetext={`${longDay(now.date)}: ${plural(now.count)}`}
      onPointerMove={move}
      onPointerDown={down}
      onPointerUp={up}
      onPointerCancel={clear}
      onPointerLeave={(e) => e.pointerType === "mouse" && clear()}
      onKeyDown={key}
      onBlur={clear}
    >
      {weeks.map((w, c) => (
        <div className="contrib-week" key={w[0].date}>
          <span className="contrib-month">{months[c]}</span>
          {w.map((d, r) => {
            // Squares near the chosen day lift, falling off over two squares.
            const near = picked === null ? 0 : Math.max(0, 1 - Math.hypot(c - col, r - row) / 2.4);
            return <i key={d.date} data-level={d.level} data-picked={picked === c * 7 + r || undefined} style={near ? { transform: `scale(${(1 + 0.42 * near * near).toFixed(3)})` } : undefined} />;
          })}
        </div>
      ))}
    </div>
  );
}

/** The GitHub chapter: three numbers beside six months of squares. */
export function Contributions({ initial, profile }: { initial: Day[]; profile: string }) {
  const days = useContributions(initial);
  const grid = useRef<DayGridHandle>(null);
  const best = days.reduce((a, d, i) => (d.count > days[a].count ? i : a), 0);
  return (
    <div className="contrib">
      <dl className="contrib-facts">
        <div><dt>contributions in six months</dt><dd>{days.reduce((n, d) => n + d.count, 0)}</dd></div>
        <div><dt>days with a contribution</dt><dd>{days.filter((d) => d.count > 0).length}</dd></div>
        <div>
          <dt><button type="button" className="contrib-best" onClick={() => grid.current?.pick(best, 4000)}>on the busiest day, {when(days[best].date, { day: "numeric", month: "long" })}</button></dt>
          <dd>{days[best].count}</dd>
        </div>
      </dl>
      <div className="contrib-card">
        <DayGrid days={days} ref={grid} />
        <div className="contrib-foot">
          <a href={profile}>See my GitHub profile</a>
          <span className="contrib-key" aria-hidden="true">Less <i data-level={0} /><i data-level={1} /><i data-level={2} /><i data-level={3} /><i data-level={4} /> More</span>
        </div>
      </div>
    </div>
  );
}
