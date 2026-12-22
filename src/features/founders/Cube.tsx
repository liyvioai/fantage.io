"use client";

import { type ReactNode, useRef } from "react";
import { useNear } from "@/hooks/use-near";

const load = async () => (await import("./turn")).turn;

/** Turns its faces as the page scrolls. The shape is in founders.css. */
export function Cube({ children }: { children: ReactNode }) {
  const cube = useRef<HTMLDivElement>(null);
  useNear(cube, load);
  return (
    <div ref={cube} className="founders-cube">
      {children}
    </div>
  );
}
