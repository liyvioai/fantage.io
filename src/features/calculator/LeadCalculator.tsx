"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { LiveNumber } from "@/components/ui/LiveNumber";
import { CALCULATOR } from "@/content/home";
import { track } from "@/lib/analytics/events";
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
  const { perMonth, perYear } = estimate(inputs);

  return (
    <>
      <p className="max-w-[clamp(560px,46vw,820px)] text-balance font-display text-sentence text-text">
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
      <div className="mt-[clamp(20px,4vh,56px)] grid max-w-[640px] gap-x-9 gap-y-4 md:grid-cols-3">
        {NAMES.map((name) => (
          <label key={name} className="flex flex-col gap-2 text-[15.5px]">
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
      <div className="mt-[clamp(20px,4vh,56px)] flex max-w-[640px] flex-col gap-7">
        <output className="block">
          <strong className="block font-display font-medium text-lamp text-sum tabular-nums">
            <LiveNumber value={perMonth} format={USD} />
          </strong>
          <span className="mt-3 block text-body text-text">
            {CALCULATOR.result}. That's{" "}
            <LiveNumber value={perYear} format={USD} /> {CALCULATOR.year}.
          </span>
        </output>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
          <Button href="#contact" size="lg">
            {CALCULATOR.cta}
          </Button>
          <p className="max-w-[300px] text-[14px] text-muted leading-[1.5]">
            {CALCULATOR.note}
          </p>
        </div>
      </div>
    </>
  );
}
