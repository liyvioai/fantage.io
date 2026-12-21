"use client";

import { useEffect, useRef } from "react";

/** The top edge of the footer: a small city that grows from left to right. */
export function Skyline({ className }: { className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const target = canvas.current;
    if (!target) return;
    const abort = new AbortController();
    const observer = new IntersectionObserver(
      async ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        const { drawSkyline } = await import("./draw-skyline");
        if (!abort.signal.aborted) drawSkyline(target, abort.signal);
      },
      { rootMargin: "600px 0px" },
    );
    observer.observe(target);
    return () => {
      abort.abort();
      observer.disconnect();
    };
  }, []);

  return (
    <div aria-hidden="true">
      <canvas ref={canvas} className={className} />
    </div>
  );
}
