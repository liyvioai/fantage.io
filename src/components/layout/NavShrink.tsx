"use client";

import { useEffect, useRef } from "react";

/**
 * Turns the header into glass as soon as the page leaves its top, and gives it
 * dark text over the bright parts: those marked with `data-tone="day"`.
 */
export function NavShrink() {
  const top = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const header = top.current?.parentElement?.querySelector("header");
    if (!header) return;
    const update = () => {
      header.toggleAttribute("data-scrolled", window.scrollY > 24);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });

    const parts = [...document.querySelectorAll<HTMLElement>("[data-tone]")];
    const behind = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) behind.add(target);
          else behind.delete(target);
        }
        // Parts can lie inside each other: the innermost one counts.
        const part = parts.findLast((other) => behind.has(other));
        header.classList.toggle("day", part?.dataset.tone === "day");
      },
      // The strip of the window that the header covers.
      { rootMargin: "-4% 0px -95% 0px" },
    );
    for (const part of parts) observer.observe(part);
    return () => {
      window.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, []);

  return <span ref={top} hidden />;
}
