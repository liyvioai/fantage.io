"use client";

import { useEffect } from "react";
import { whenIdle } from "@/lib/when-idle";

/**
 * How the site feels under a mouse: the page glides, dots follow the cursor and
 * buttons lean toward it. Touch screens and visitors who want less motion keep
 * what their device does.
 */
export function Feel() {
  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (still.matches || CSS.supports("animation-timeline: view()")) return;
    const abort = new AbortController();
    import("./chapters").then(({ startChapters }) => {
      if (!abort.signal.aborted) startChapters(abort.signal);
    });
    return () => abort.abort();
  }, []);

  useEffect(() => {
    const plain = window.matchMedia(
      "(hover: none), (pointer: coarse), (prefers-reduced-motion: reduce)",
    );
    if (plain.matches) return;
    const abort = new AbortController();
    whenIdle(abort.signal).then(async () => {
      const { start } = await import("./start");
      if (!abort.signal.aborted) start(abort.signal);
    });
    return () => abort.abort();
  }, []);

  return null;
}
