"use client";

import { useEffect, useState } from "react";
import { NAV } from "@/content/site";
import { cn } from "@/lib/cn";

/** The desktop links. The one whose section is on screen is marked as current. */
export function NavLinks() {
  const [current, setCurrent] = useState("");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          const href = `#${target.id}`;
          setCurrent((now) => {
            if (isIntersecting) return href;
            return now === href ? "" : now;
          });
        }
      },
      // A thin line across the middle of the screen.
      { rootMargin: "-50% 0px -50% 0px" },
    );
    for (const { href } of NAV) {
      const section = document.querySelector(href);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, []);

  return (
    <nav aria-label="Main" className="hidden gap-0.5 desk:flex">
      {NAV.map(({ label, href }) => (
        <a
          key={href}
          href={`/${href}`}
          aria-current={current === href ? "true" : undefined}
          className={cn(
            "jelly whitespace-nowrap rounded-pill px-[13px] py-[9px] text-[14.5px] hover:bg-text/8 hover:text-text",
            current === href ? "bg-text/10 text-text" : "text-text/85",
          )}
        >
          {label}
        </a>
      ))}
    </nav>
  );
}
