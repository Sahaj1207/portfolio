"use client";

import { useRouter } from "next/navigation";
import { DEMOS, enterDesktop } from "@/lib/desktop";

/**
 * Opens a project's live demo on the desktop (if it has one): on case studies and work cards.
 * Without one, `href` links to the project's own live site instead.
 */
export function TryDemo({ slug, small = false, href }: { slug: string; small?: boolean; href?: string }) {
  const router = useRouter();
  const app = DEMOS[slug];
  const className = `pill-link primary try-demo${small ? " small" : ""}`;
  const label = <>Try it live <span aria-hidden="true">→</span></>;
  if (!app) return href ? <a className={className} href={href} target="_blank" rel="noreferrer">{label}</a> : null;
  const open = () => {
    // Inside a case-study window, close the window first so the desktop isn't behind it.
    if (document.querySelector(".window-backdrop")) {
      router.back();
      setTimeout(() => enterDesktop(app), 320);
    } else enterDesktop(app);
  };
  return (
    <button type="button" className={className} onClick={open}>
      {label}
    </button>
  );
}
