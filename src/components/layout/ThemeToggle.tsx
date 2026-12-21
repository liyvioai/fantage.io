"use client";

import { type MouseEvent, useSyncExternalStore } from "react";
import { Icon } from "@/components/ui/Icon";
import { isDark, onTheme, setDark } from "@/lib/theme";

/** Day or night for the page. The new theme spreads out from the button. */
export function ThemeToggle() {
  const dark = useSyncExternalStore(onTheme, isDark, () => false);

  const toggle = ({ currentTarget }: MouseEvent) => {
    const { left, top, width, height } = currentTarget.getBoundingClientRect();
    document.documentElement.style.setProperty(
      "--from",
      `${left + width / 2}px ${top + height / 2}px`,
    );
    if (!document.startViewTransition) return setDark(!dark);
    const spread = document.startViewTransition(() => setDark(!dark));
    // Without the animation the theme still changes.
    spread.ready.catch(() => {});
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Dark theme"
      onClick={toggle}
      className="theme-toggle grid size-11 flex-none place-items-center rounded-full text-text hover:bg-text/8"
    >
      <Icon name="sun" size={20} />
      <Icon name="moon" size={20} />
    </button>
  );
}
