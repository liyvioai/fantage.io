"use client";

import { useEffect, useRef, useState } from "react";
import { Sketch } from "@/components/sketch/Sketch";
import { Button } from "@/components/ui/Button";
import { LiveNumber } from "@/components/ui/LiveNumber";
import { CALCULATOR } from "@/content/home";
import { track } from "@/lib/analytics/events";
import { cn } from "@/lib/cn";
import { estimate } from "./estimate";

const USD = {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
} as const;

const RANGES = {
  leads: { min: 20, max: 2000, step: 10 },
  percent: { min: 5, max: 80, step: 5 },
  value: { min: 20, max: 5000, step: 10 },
} as const;

type Name = keyof typeof RANGES;
const NAMES = ["leads", "percent", "value"] as const;

/** One sentence with three gaps, a slider for each, and what it adds up to. */
export function LeadCalculator() {
  const [inputs, setInputs] = useState({ leads: 300, percent: 40, value: 300 });
  const touched = useRef(false);

  // Waits until the visitor stops dragging.
  useEffect(() => {
    if (!touched.current) return;
    const { leads, percent: pct, value } = inputs;
    const timer = setTimeout(
      () => track("calculator_change", { leads, pct, value }),
      800,
    );
    return () => clearTimeout(timer);
  }, [inputs]);

  const change = (name: Name, next: number) => {
    touched.current = true;
    setInputs((now) => ({ ...now, [name]: next }));
  };

  const shown: Record<Name, string> = {
    leads: inputs.leads.toLocaleString("en-US"),
    percent: `${inputs.percent}%`,
    value: `$${inputs.value.toLocaleString("en-US")}`,
  };
  const { lost, won, perMonth, perYear } = estimate(inputs);
  const groups = [
    { key: "stay", count: inputs.leads - lost, dot: "bg-white" },
    { key: "lost", count: lost, dot: "bg-white/35" },
    { key: "won", count: won, dot: "bg-lamp" },
  ] as const;

  return (
    <div className="grid items-center gap-x-[6vw] gap-y-10 beside:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)]">
      <div>
        <p className="text-balance font-display text-sentence text-text">
          {NAMES.map((name) => {
            const { before, after } = CALCULATOR[name];
            return (
              <span key={name}>
                {before && `${before} `}
                <span className="text-lamp tabular-nums underline decoration-[0.05em] decoration-lamp/45 underline-offset-[0.14em]">
                  {shown[name]}
                </span>
                {after.length > 1 ? ` ${after} ` : after}
              </span>
            );
          })}
        </p>
        <div className="mt-[clamp(18px,3.6vh,48px)] grid gap-x-9 gap-y-3 md:grid-cols-3">
          {NAMES.map((name) => (
            <label key={name} className="flex flex-col gap-1.5 text-[15.5px]">
              {CALCULATOR.labels[name]}
              <input
                type="range"
                aria-valuetext={shown[name]}
                value={inputs[name]}
                onChange={({ target }) => change(name, target.valueAsNumber)}
                className="slider"
                {...RANGES[name]}
              />
            </label>
          ))}
        </div>
        <output className="mt-[clamp(18px,3.6vh,48px)] block">
          <strong className="block font-display font-medium text-lamp text-sum tabular-nums">
            <LiveNumber value={perMonth} format={USD} />
          </strong>
          <span className="mt-3 block text-body text-text">
            {CALCULATOR.result}. That's{" "}
            <LiveNumber value={perYear} format={USD} /> {CALCULATOR.year}.
          </span>
        </output>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
          <Button href="#contact" size="lg">
            {CALCULATOR.cta}
          </Button>
          <p className="max-w-[300px] text-[14px] text-muted leading-[1.5]">
            {CALCULATOR.note}
          </p>
        </div>
      </div>
      <div className="stacked:order-first">
        <Sketch
          name="crowd"
          data-stay={inputs.leads - lost}
          data-lost={lost}
          data-won={won}
          className="block h-[clamp(220px,58vh,620px)] w-full max-md:h-[230px] stacked:md:h-[clamp(260px,30vh,420px)]"
        />
        <ul className="mt-5 flex flex-wrap gap-x-7 gap-y-1.5 text-[15.5px] tabular-nums">
          {groups.map(({ key, count, dot }) => (
            <li key={key} className="flex items-center gap-2.5">
              <span className={cn("size-2.5 rounded-full", dot)} />
              {count.toLocaleString("en-US")} {CALCULATOR.crowd[key]}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
