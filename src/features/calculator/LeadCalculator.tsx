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

type SliderProps = {
  label: string;
  value: number;
  display: string;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
};

function Slider({ label, display, onChange, ...range }: SliderProps) {
  return (
    <label className="flex flex-col gap-2 text-[15px] text-muted">
      <span className="flex justify-between">
        {label}
        <strong className="font-mono text-text">{display}</strong>
      </span>
      <input
        type="range"
        aria-valuetext={display}
        className="h-7 pointer-coarse:h-11"
        onChange={(event) => onChange(event.target.valueAsNumber)}
        {...range}
      />
    </label>
  );
}

export function LeadCalculator() {
  const [leads, setLeads] = useState(300);
  const [percent, setPercent] = useState(40);
  const [value, setValue] = useState(300);
  const touched = useRef(false);

  // Waits until the visitor stops dragging.
  useEffect(() => {
    if (!touched.current) return;
    const timer = setTimeout(
      () => track("calculator_change", { leads, pct: percent, value }),
      800,
    );
    return () => clearTimeout(timer);
  }, [leads, percent, value]);

  const change = (set: (value: number) => void) => (next: number) => {
    touched.current = true;
    set(next);
  };

  const { lost, perMonth, perYear } = estimate({ leads, percent, value });

  return (
    <>
      <div className="flex flex-col gap-7">
        <Slider
          label="Leads per month"
          value={leads}
          display={String(leads)}
          min={20}
          max={2000}
          step={10}
          onChange={change(setLeads)}
        />
        <Slider
          label="Leads that never get a proper follow-up"
          value={percent}
          display={`${percent}%`}
          min={5}
          max={80}
          step={5}
          onChange={change(setPercent)}
        />
        <Slider
          label="Average value of one customer (USD)"
          value={value}
          display={`$${value}`}
          min={20}
          max={5000}
          step={10}
          onChange={change(setValue)}
        />
        <p className="font-mono text-dim text-eyebrow tracking-normal">
          {CALCULATOR.note}
        </p>
      </div>
      <output className="col-start-1 flex min-w-0 flex-col justify-center gap-3.5 rounded-card border border-tint-bar bg-bg p-7 md:p-10 lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <span className="text-base text-muted">
          Leads slipping away every month
        </span>
        <strong className="font-display font-semibold text-5xl leading-none tracking-[-0.03em]">
          <LiveNumber value={lost} />
        </strong>
        <span className="pt-3 text-base text-muted">
          Revenue you could win back
        </span>
        <strong className="whitespace-nowrap font-display font-semibold text-[clamp(40px,5vw,68px)] text-emerald-2 leading-none tracking-[-0.04em]">
          <LiveNumber value={perMonth} format={USD} />
          <span className="text-[0.4em] text-muted tracking-normal">
            {" "}
            / month
          </span>
        </strong>
        <span className="text-[15px] text-muted">
          That's <LiveNumber value={perYear} format={USD} /> a year.
        </span>
        <Button href="#contact" className="mt-3 self-start">
          {CALCULATOR.cta}
        </Button>
      </output>
    </>
  );
}
