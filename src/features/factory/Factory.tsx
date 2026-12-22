"use client";

import { useEffect, useRef, useState } from "react";
import { Sketch } from "@/components/sketch/Sketch";
import { Button } from "@/components/ui/Button";
import { LiveNumber } from "@/components/ui/LiveNumber";
import { FACTORY, FACTORY_JOBS } from "@/content/factory";
import { cn } from "@/lib/cn";
import { peopleFor, workload } from "./workload";

const USD = {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
} as const;

/** Milliseconds of work by hand first, then between two handovers. */
const BY_HAND = 1900;
const PER_JOB = 1050;

const everyJob = (handed: boolean) => FACTORY_JOBS.map(() => handed);

/**
 * Six jobs on one line. Once on screen, they move from people to the system
 * one by one. The visitor can hand over or take back any of them.
 */
export function Factory() {
  const [handed, setHanded] = useState(() => everyJob(true));
  const [playing, setPlaying] = useState(false);
  const board = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!board.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        setHanded(everyJob(false));
        setPlaying(true);
      },
      { threshold: 0.5 },
    );
    observer.observe(board.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const next = handed.indexOf(false);
    if (!playing || next < 0) return;
    const timer = setTimeout(
      () => setHanded(handed.with(next, true)),
      next === 0 ? BY_HAND : PER_JOB,
    );
    return () => clearTimeout(timer);
  }, [playing, handed]);

  const { hours, wages } = workload(handed);
  const number =
    "block font-display font-medium text-[clamp(44px,4.6vw,72px)] leading-[0.95] tracking-[-0.04em] tabular-nums";

  return (
    <div ref={board}>
      <div data-factory="" className="relative">
        <Sketch
          name="factory"
          data-handed={handed.map(Number).join("")}
          className="pointer-events-none absolute inset-0 size-full"
        />
        <ul
          aria-label={FACTORY.jobs}
          className="relative grid md:grid-cols-6 md:gap-x-2"
        >
          {FACTORY_JOBS.map(({ name, system, hand, left }, i) => {
            const on = handed[i] ?? true;
            return (
              <li key={name}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    setPlaying(false);
                    setHanded(handed.with(i, !on));
                  }}
                  className="grid w-full grid-cols-[96px_1fr] items-center gap-x-5 rounded-inner text-left md:block md:h-full md:pb-2 md:text-center"
                >
                  <span
                    data-job={peopleFor(hand)}
                    className="block h-[76px] md:h-[clamp(128px,22vh,210px)] stacked:md:h-[clamp(118px,15.5vw,176px)]"
                  />
                  <span className="block md:mt-2">
                    <span className="block font-medium text-[clamp(15.5px,1.2vw,18px)] text-text">
                      {name}
                    </span>
                    <span
                      className={cn(
                        "block text-[14.5px] transition-colors duration-500",
                        on ? "text-accent" : "text-muted",
                      )}
                    >
                      {on ? system : FACTORY.byHand}
                    </span>
                    <span className="block text-[14px] text-dim tabular-nums">
                      <LiveNumber value={on ? left : hand} /> {FACTORY.hours}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-[clamp(20px,4vh,48px)] grid grid-cols-2 items-end gap-x-6 gap-y-7 md:gap-x-12 beside:grid-cols-[auto_auto_1fr_auto]">
        <p className="desk:min-w-[150px]">
          <strong className={cn(number, "text-text")}>
            <LiveNumber value={hours} />
          </strong>
          <span className="mt-1.5 block text-[15px] text-muted">
            {FACTORY.total}
          </span>
        </p>
        <p className="desk:min-w-[210px]">
          <strong className={cn(number, "text-money")}>
            <LiveNumber value={wages} format={USD} />
          </strong>
          <span className="mt-1.5 block text-[15px] text-muted">
            {FACTORY.wages}
          </span>
        </p>
        <p className="col-span-full max-w-[320px] md:col-span-1">
          <span className="block text-[15px] text-muted">
            {FACTORY.instead}
          </span>
          <span className="mt-1.5 block text-pretty font-medium text-[clamp(16px,1.25vw,19px)] text-text leading-[1.35]">
            {FACTORY.better}
          </span>
        </p>
        <Button
          href="#contact"
          className="justify-self-start max-md:col-span-full"
        >
          {FACTORY.cta}
        </Button>
      </div>
      <p className="mt-[clamp(12px,2vh,22px)] text-[14px] text-dim">
        {FACTORY.hint} {FACTORY.note}.
      </p>
    </div>
  );
}
