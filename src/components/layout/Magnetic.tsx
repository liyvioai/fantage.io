"use client";

import { useEffect } from "react";
import { lean } from "@/lib/motion";

/** One listener that makes every `[data-magnetic]` element lean toward the pointer. */
export function Magnetic() {
  useEffect(() => {
    const still = window.matchMedia(
      "(hover: none), (prefers-reduced-motion: reduce)",
    );
    if (still.matches) return;

    let current: HTMLElement | null = null;

    const release = () => {
      if (current) current.style.translate = "";
      current = null;
    };

    const follow = (event: PointerEvent) => {
      const target =
        event.target instanceof Element
          ? event.target.closest<HTMLElement>("[data-magnetic]")
          : null;
      if (target !== current) release();
      if (!target) return;
      current = target;
      target.style.translate = lean(
        target.getBoundingClientRect(),
        event.clientX,
        event.clientY,
      );
    };

    document.addEventListener("pointermove", follow, { passive: true });
    document.documentElement.addEventListener("pointerleave", release);
    return () => {
      release();
      document.removeEventListener("pointermove", follow);
      document.documentElement.removeEventListener("pointerleave", release);
    };
  }, []);

  return null;
}
