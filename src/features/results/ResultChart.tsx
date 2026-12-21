"use client";

import { type PointerEvent, useState } from "react";
import { LiveNumber } from "@/components/ui/LiveNumber";
import { RESULTS } from "@/content/home";
import { cn } from "@/lib/cn";
import { areaOf, curveOf, HEIGHT, lineOf, WIDTH } from "./curve";

const MONTHS = 12;
/** The share of the picture before the system goes live. */
const LIVE = 4 / MONTHS;

const format = (money: boolean) =>
  money
    ? ({
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0,
      } as const)
    : {};

/** One year of an example business. The visitor picks what to look at. */
export function ResultChart() {
  const [shown, setShown] = useState(0);
  const [month, setMonth] = useState(MONTHS - 1);
  const measure = RESULTS.measures[shown] ?? RESULTS.measures[0];
  const curve = curveOf(measure.months);
  const value = measure.months[month] ?? 0;
  const x = (month + 0.5) / MONTHS;
  const place = { left: `${x * 100}%`, top: `${(curve(x) / HEIGHT) * 100}%` };
  const parts = [
    { from: 0, to: LIVE, color: "text-field" },
    { from: LIVE, to: 1, color: measure.money ? "text-money" : "text-accent" },
  ];

  const point = ({ clientX, currentTarget }: PointerEvent) => {
    const { left, width } = currentTarget.getBoundingClientRect();
    const share = (clientX - left) / width;
    setMonth(Math.max(0, Math.min(MONTHS - 1, Math.floor(share * MONTHS))));
  };

  return (
    <div className="flex flex-1 flex-col">
      <div className="mx-auto flex w-full max-w-page flex-wrap items-end justify-between gap-x-10 gap-y-6 px-gutter">
        <div className="flex gap-1 rounded-pill bg-wash p-1">
          {RESULTS.measures.map(({ name }, i) => (
            <button
              key={name}
              type="button"
              aria-pressed={i === shown}
              onClick={() => setShown(i)}
              className={cn(
                "min-h-11 rounded-pill px-6 font-medium text-[16px] transition-colors duration-300",
                i === shown
                  ? "bg-text text-page"
                  : "text-muted hover:text-text",
              )}
            >
              {name}
            </button>
          ))}
        </div>
        <p className="flex flex-wrap items-baseline gap-x-4 md:justify-end">
          <strong className="font-display font-medium text-[clamp(48px,5.6vw,92px)] text-text leading-[0.9] tracking-[-0.045em] tabular-nums">
            <LiveNumber value={value} format={format(measure.money)} />
          </strong>
          <span className="text-[16px] text-muted">
            {measure.unit},<br className="max-md:hidden" />{" "}
            {RESULTS.month.toLowerCase()} {month + 1}
          </span>
        </p>
      </div>
      <div
        aria-hidden="true"
        onPointerMove={point}
        onPointerDown={point}
        onPointerLeave={() => setMonth(MONTHS - 1)}
        className="relative mt-4 min-h-[clamp(230px,40vh,440px)] flex-1 cursor-crosshair touch-pan-y"
      >
        {parts.map(({ from, to, color }) => (
          <div
            key={from}
            style={{ clipPath: areaOf(curve, from, to) }}
            className={cn("dotted absolute inset-0", color)}
          />
        ))}
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          preserveAspectRatio="none"
          className="result-line absolute inset-0 size-full"
        >
          {parts.map(({ from, to, color }) => (
            <path key={from} d={lineOf(curve, from, to)} className={color} />
          ))}
        </svg>
        <span
          style={{ left: `${LIVE * 100}%` }}
          className="absolute top-0 bottom-0 border-accent border-l border-dashed pl-3 font-medium text-[15px] text-accent"
        >
          {RESULTS.live}
        </span>
        <span
          style={place}
          className="-translate-1/2 absolute size-4.5 rounded-full border-[3px] border-page bg-text transition-[left,top] duration-300 ease-out-soft"
        />
      </div>
    </div>
  );
}
