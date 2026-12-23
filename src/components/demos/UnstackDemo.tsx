"use client";

import { useEffect, useRef, useState } from "react";
import { haptic } from "@/lib/haptics";
import { useReducedMotion } from "@/lib/useActiveSlot";

/**
 * Unstack's sample site, pulled apart by hand. The frames are recorded from the real tool;
 * dragging across the picture (or the slider) scrubs through them.
 */
export function UnstackDemo() {
  const video = useRef<HTMLVideoElement>(null);
  const [apart, setApart] = useState(0);
  const apartRef = useRef(0);
  const raf = useRef(0);
  const drag = useRef<{ x: number; from: number } | null>(null);
  const reduced = useReducedMotion();

  const show = (v: number) => {
    const next = Math.min(1, Math.max(0, v));
    apartRef.current = next;
    setApart(next);
    const el = video.current;
    if (el?.duration) el.currentTime = next * (el.duration - 0.05);
  };
  const glide = (to: number) => {
    cancelAnimationFrame(raf.current);
    haptic("light");
    if (reduced) return show(to);
    const from = apartRef.current;
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / 1400);
      show(from + (to - from) * (1 - (1 - t) ** 3));
      if (t < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  return (
    <div className="demo unstack-demo">
      <div
        className="un-stage"
        onPointerDown={(e) => {
          cancelAnimationFrame(raf.current);
          drag.current = { x: e.clientX, from: apartRef.current };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => drag.current && show(drag.current.from + (e.clientX - drag.current.x) / (e.currentTarget.clientWidth * 0.7))}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
      >
        <video ref={video} src="/shots/unstack-scrub.mp4" muted playsInline preload="auto" aria-label="A kite shop website, coming apart into 3D layers" role="img" onLoadedData={() => glide(1)} />
      </div>
      <div className="demo-side">
        <p className="demo-label">Try it</p>
        <p className="demo-hint">Drag across the picture to pull the website apart.</p>
        <input
          type="range"
          className="un-range"
          min={0}
          max={100}
          value={Math.round(apart * 100)}
          aria-label="How far apart"
          onChange={(e) => {
            cancelAnimationFrame(raf.current);
            show(Number(e.target.value) / 100);
          }}
        />
        <div className="demo-buttons">
          <button type="button" onClick={() => glide(apartRef.current > 0.5 ? 0 : 1)}>{apart > 0.5 ? "Put it back" : "Burst it apart"}</button>
        </div>
        <a className="pill-link primary un-live" href="https://unstack-bay.vercel.app" target="_blank" rel="noreferrer">Take your own site apart ↗</a>
        <p className="demo-fine">
          Recorded from Unstack&rsquo;s sample site. The real one opens any public link, and gives you each part&rsquo;s
          fonts, colours, spacing and code.
        </p>
      </div>
    </div>
  );
}
