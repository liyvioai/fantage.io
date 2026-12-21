"use client";

import { useEffect, useRef } from "react";

/** CSS draws the bar. The effect only runs where scroll timelines are missing. */
export function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (CSS.supports("animation-timeline: scroll()")) return;
    const update = () => {
      const page = document.documentElement;
      const total = page.scrollHeight - window.innerHeight;
      const done = total > 0 ? window.scrollY / total : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${done})`;
    };
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <div
      ref={bar}
      aria-hidden="true"
      className="scroll-progress absolute inset-x-0 top-0 z-1 h-0.5 bg-emerald"
    />
  );
}
