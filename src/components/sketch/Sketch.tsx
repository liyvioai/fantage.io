"use client";

import { type ComponentProps, useRef } from "react";
import { type Start, useNear } from "@/hooks/use-near";

/** Draws on the canvas until the signal is aborted. */
export type Draw = Start<HTMLCanvasElement>;

const SKETCHES = {
  footer: async () => (await import("@/features/footer/draw")).draw,
  system: async () => (await import("@/features/system/draw")).draw,
  factory: async () => (await import("@/features/factory/draw")).draw,
  crowd: async () => (await import("@/features/calculator/draw-crowd")).draw,
  portrait: async () => (await import("@/features/founders/draw")).draw,
} satisfies Record<string, () => Promise<Draw>>;

type SketchProps = ComponentProps<"canvas"> & { name: keyof typeof SKETCHES };

/** A drawing that moves. Its code loads when it is nearly on screen. */
export function Sketch({ name, ...props }: SketchProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useNear(canvas, SKETCHES[name]);

  return (
    <div aria-hidden="true" className="contents">
      <canvas ref={canvas} {...props} />
    </div>
  );
}
