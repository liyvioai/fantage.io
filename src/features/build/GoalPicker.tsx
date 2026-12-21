"use client";

import { type ReactNode, useState } from "react";
import { track } from "@/lib/analytics/events";
import { cn } from "@/lib/cn";

type Goal = {
  label: string;
  diagnosis: string;
  /** What we build for it. Rendered on the server. */
  answer: ReactNode;
};

type GoalPickerProps = {
  goals: Goal[];
  /** The heading above the list. */
  intro: ReactNode;
  /** For a goal that is not on the list. */
  children: ReactNode;
};

/**
 * The goals, and the answer to the open one: beside the list on a wide
 * screen, and right under its goal on a phone.
 */
export function GoalPicker({ goals, intro, children }: GoalPickerProps) {
  const [open, setOpen] = useState(0);

  return (
    <div className="grid gap-x-14 desk:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] desk:grid-rows-[auto_repeat(5,auto)_1fr]">
      <div className="desk:col-start-1 desk:row-start-1">{intro}</div>
      {goals.map(({ label, diagnosis, answer }, index) => {
        const active = index === open;
        return (
          <div key={label} className="contents">
            <div className="desk:col-start-1">
              <h3>
                <button
                  type="button"
                  aria-expanded={active}
                  aria-controls={`answer-${index}`}
                  onClick={() => {
                    setOpen(index);
                    track("diagnose_pick", { problem: label });
                  }}
                  className={cn(
                    "w-full py-[clamp(5px,0.75vh,12px)] text-left font-display font-medium text-problem transition-colors duration-300",
                    active ? "text-text" : "text-dim hover:text-muted",
                  )}
                >
                  {label}
                </button>
              </h3>
              <div data-open={active} className="unfold">
                <p className="max-w-[400px] text-body text-muted">
                  <span className="block pb-3">{diagnosis}</span>
                </p>
              </div>
            </div>
            <div
              id={`answer-${index}`}
              hidden={!active}
              className="max-desk:mb-6 desk:col-start-2 desk:row-span-full desk:row-start-1"
            >
              {answer}
            </div>
          </div>
        );
      })}
      <div className="mt-4 self-end desk:col-start-1 desk:row-start-7">
        {children}
      </div>
    </div>
  );
}
