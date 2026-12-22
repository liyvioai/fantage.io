"use client";

import { useEffect, useRef } from "react";

/**
 * Turns the header into glass as soon as the page leaves its top, and gives it
 * the colours of the part behind it: `data-tone` is "night", "day", or "theme"
 * for the parts that follow the visitor's choice.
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

    // Pages without the film are past it from the start.
    header.toggleAttribute("data-past-film", !document.getElementById("top"));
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
        const tone = part?.dataset.tone;
        header.classList.toggle("day", tone === "day");
        header.classList.toggle("themed", tone === "theme");
        header.toggleAttribute("data-past-film", !part?.closest("#top"));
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
