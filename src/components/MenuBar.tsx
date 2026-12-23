"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { openSystemMenu, toggleNotices } from "@/components/System";
import { ThemeToggle } from "@/components/ViewToggle";
import { APPS, enterDesktop, exitDesktop, useDesktop } from "@/lib/desktop";
import { useActiveSlot } from "@/lib/useActiveSlot";

/**
 * The OS menu bar, either side of the island: the sahaj.os menu and the focused app on the
 * left (or, on the page, its sections); the desktop switch, light/dark and the clock (notification centre) on the right.
 */


function useClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 15_000);
    return () => clearInterval(id);
  }, []);
  return now;
}

export function MenuBar() {
  const now = useClock();
  const time = now?.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) ?? "";
  const day = now?.toLocaleDateString([], { weekday: "short" }) ?? "";

  const { on: desktop, focused } = useDesktop();
  // Over the portrait chapter (dark in both themes) the bar switches to light ink.
  const { slot } = useActiveSlot(usePathname());
  const dark = slot === "portrait" && !desktop;

  return (
    <div className="menubar" role="navigation" aria-label="System" data-stage={dark ? "dark" : undefined}>
      <div className="menubar-left">
        <button
          type="button"
          className="menubar-os"
          aria-haspopup="menu"
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            openSystemMenu(r.left, r.bottom + 6);
          }}
        >
          <span className="menubar-logo" aria-hidden="true" />
          sahaj<em>.os</em>
        </button>
        {desktop ? (
          <strong className="menubar-app">{focused ? APPS[focused].name : "Finder"}</strong>
        ) : (
          <nav className="menubar-nav" aria-label="Sections">
            <Link href="/#work">Work</Link>
            <Link href="/#about">About</Link>
            <Link href="/#contact">Contact</Link>
          </nav>
        )}
      </div>
      <div className="menubar-tray">
        <button
          type="button"
          className="menubar-desk"
          aria-pressed={desktop}
          onClick={() => (desktop ? exitDesktop() : enterDesktop("welcome"))}
          title={desktop ? "Back to the page" : "Open the sahaj.os desktop"}
        >
          {desktop ? "← Exit desktop" : "desktop"}
        </button>
        <ThemeToggle className="menubar-theme" />
        <button type="button" className="menubar-clock" data-notices-toggle onClick={toggleNotices} aria-label="Notification centre">
          <time suppressHydrationWarning>
            {day} {time}
          </time>
        </button>
      </div>
    </div>
  );
}
