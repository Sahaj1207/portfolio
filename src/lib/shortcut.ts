"use client";

import { useSyncExternalStore } from "react";

const isMac = () => /mac|iphone|ipad/i.test(navigator.platform);
const never = () => () => {};

/** The palette shortcut as this visitor's keyboard has it: ⌘K on Apple devices, Ctrl K elsewhere. */
export function useShortcut() {
  return useSyncExternalStore(never, () => (isMac() ? "⌘K" : "Ctrl K"), () => "Ctrl K");
}
