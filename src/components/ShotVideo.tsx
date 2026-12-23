"use client";

import { useEffect, useRef } from "react";
import { useMotionPaused } from "@/lib/motion";
import { useReducedMotion } from "@/lib/useActiveSlot";

/** A silent looping clip that loads and plays only while on screen. With motion off it stays on its poster. */
export function ShotVideo({ src, poster, alt }: { src: string; poster: string; alt: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const still = [useMotionPaused(), useReducedMotion()].includes(true);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (still) {
      v.pause();
      return;
    }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {});
      else v.pause();
    }, { threshold: 0.25 });
    io.observe(v);
    return () => io.disconnect();
  }, [still]);
  return <video ref={ref} src={src} poster={poster} aria-label={alt} role="img" muted loop playsInline preload="none" />;
}
