"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { EASINGS } from "./tokens";

const ENTRANCES = [
  { name: "rise", use: "Hero intro", className: "animate-rise" },
  { name: "tick", use: "New ticker event", className: "animate-tick" },
  { name: "pop", use: "Chip selected", className: "animate-pop" },
] as const;

export function MotionDemo() {
  const [run, setRun] = useState(0);

  return (
    <div className="flex flex-col items-start gap-8">
      <Button variant="glass" size="sm" onClick={() => setRun(run + 1)}>
        Replay
      </Button>

      <div className="grid w-full gap-x-12 gap-y-5 md:grid-cols-2">
        {EASINGS.map(({ name, use, className }) => (
          <div key={name} className="flex flex-col gap-3">
            <p className="flex justify-between font-mono text-eyebrow">
              {name}
              <span className="text-dim tracking-normal">{use}</span>
            </p>
            <div className="relative mr-5 h-0.5 bg-line">
              <span
                className={cn(
                  "-top-[9px] absolute size-5 rounded-full bg-emerald transition-[left] duration-1000",
                  className,
                  run % 2 ? "left-full" : "left-0",
                )}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-4">
        {ENTRANCES.map(({ name, use, className }) => (
          <div
            key={`${name}-${run}`}
            className={cn(
              "w-52 rounded-inner border border-line bg-surface p-5",
              className,
            )}
          >
            <p className="font-mono text-eyebrow">{name}</p>
            <p className="mt-2 text-muted text-sm">{use}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
