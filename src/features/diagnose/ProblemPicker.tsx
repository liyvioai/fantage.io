"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card, LIFT } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { DIAGNOSE } from "@/content/home";
import { track } from "@/lib/analytics/events";
import { cn } from "@/lib/cn";

const LABEL = "font-mono text-[11px] uppercase tracking-[0.12em]";

export function ProblemPicker() {
  const [picked, setPicked] = useState(0);
  const problem = DIAGNOSE.problems[picked] ?? DIAGNOSE.problems[0];

  return (
    <div className="flex flex-wrap items-stretch gap-6">
      <div className="flex min-w-0 flex-[1_1_300px] flex-col gap-2.5 md:flex-[1_1_380px]">
        {DIAGNOSE.problems.map(({ label }, index) => {
          const active = index === picked;
          return (
            <button
              key={label}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setPicked(index);
                track("diagnose_pick", { problem: label });
              }}
              className={cn(
                "flex min-h-16 items-center gap-4 rounded-inner border px-6 py-[18px] text-left text-lg",
                active
                  ? "border-emerald bg-tint-2 font-semibold text-text shadow-picked"
                  : cn("border-line font-medium text-muted", LIFT),
              )}
            >
              <span
                className={cn(
                  "font-mono text-xs",
                  active ? "text-emerald-2" : "text-dim",
                )}
              >
                0{index + 1}
              </span>
              <span className="flex-1">{label}</span>
              {active && (
                <span className="-my-1 grid size-8 place-items-center rounded-full bg-emerald text-ink">
                  <Icon name="arrow-right" size={18} strokeWidth={2.2} />
                </span>
              )}
            </button>
          );
        })}
      </div>

      <Card
        aria-live="polite"
        className="flex-[1.3_1_300px] p-[clamp(28px,3.4vw,44px)] md:flex-[1.3_1_550px]"
      >
        {/* The key restarts the cross-fade for each problem. */}
        <div key={picked} className="flex animate-fade flex-col gap-7">
          <div className="flex flex-col gap-2">
            <h3 className={cn(LABEL, "text-dim")}>Diagnosis</h3>
            <p className="text-lg text-muted leading-[1.6]">
              {problem.diagnosis}
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <h3 className={cn(LABEL, "text-emerald-2")}>What we build</h3>
            <p className="font-display font-medium text-[28px] leading-tight tracking-[-0.02em]">
              {problem.build}
            </p>
          </div>
          <div className="px-1 pt-6 pb-1">
            <div className="relative h-0.5 rounded-pill bg-rule">
              <span className="-top-1 absolute size-2.5 animate-flow rounded-full bg-emerald shadow-flow" />
            </div>
            <ol className="grid grid-cols-4 gap-2 pt-4 font-medium text-sm text-text">
              {problem.flow.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>
          <div className="flex flex-col gap-2 border-line border-t pt-6">
            <h3 className={cn(LABEL, "text-dim")}>What changes</h3>
            <p className="text-lg leading-[1.6]">{problem.change}</p>
          </div>
          <Button href="#contact" className="self-start">
            {DIAGNOSE.cta}
          </Button>
        </div>
      </Card>
    </div>
  );
}
