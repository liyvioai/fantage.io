"use client";

import { type ComponentProps, useEffect, useRef } from "react";

/** Draws on the canvas until the signal is aborted. */
export type Draw = (canvas: HTMLCanvasElement, signal: AbortSignal) => void;

const SKETCHES = {
  skyline: () => import("./skyline"),
  system: () => import("@/features/system/draw"),
  crowd: () => import("@/features/calculator/draw-crowd"),
  initials: () => import("./initials"),
} satisfies Record<string, () => Promise<{ draw: Draw }>>;

type SketchProps = ComponentProps<"canvas"> & { name: keyof typeof SKETCHES };

/** A drawing that moves. Its code loads when it is nearly on screen. */
export function Sketch({ name, ...props }: SketchProps) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const target = canvas.current;
    if (!target) return;
    const abort = new AbortController();
    const observer = new IntersectionObserver(
      async ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        const { draw } = await SKETCHES[name]();
        if (!abort.signal.aborted) draw(target, abort.signal);
      },
      { rootMargin: "800px 0px" },
    );
    observer.observe(target);
    return () => {
      abort.abort();
      observer.disconnect();
    };
  }, [name]);

  return (
    <div aria-hidden="true" className="contents">
      <canvas ref={canvas} {...props} />
    </div>
  );
}
