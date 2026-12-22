"use client";

import { useEffect, useRef, useState } from "react";
import { LiveNumber } from "@/components/ui/LiveNumber";
import { CHANNELS, JOBS, LAUNCH, WEEKS } from "@/content/launch";
import { cn } from "@/lib/cn";

const USD = {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
} as const;

const PER_WEEK = 850;
/** The strongest channel stands out most. */
const TINTS = ["opacity-100", "opacity-70", "opacity-45", "opacity-25"];

type JobProps = (typeof JOBS)[number] & { week: number };

/** One job as a bar. It fills up to the line of the current week. */
function Job({ name, from, to, week }: JobProps) {
  const length = to - from + 1;
  const done = Math.max(0, Math.min(1, (week - from + 0.5) / length));
  return (
    <li
      style={{
        marginLeft: `${((from - 1) / WEEKS.length) * 100}%`,
        width: `${(length / WEEKS.length) * 100}%`,
      }}
      className="relative"
    >
      <span
        className={cn(
          "relative block w-fit whitespace-nowrap bg-page pr-1.5 pb-1 text-[13.5px] md:text-[15px] text-text transition-opacity duration-500 roomy:hidden",
          from > 6 && "ml-auto pr-0 pl-1.5",
          done === 0 && "opacity-60",
        )}
      >
        {name}
      </span>
      <span className="relative flex h-2.5 items-center overflow-hidden rounded-[10px] bg-wash text-[15px] text-muted md:h-3.5 roomy:h-[clamp(26px,3.8vh,42px)]">
        <span
          aria-hidden="true"
          className="whitespace-nowrap px-4 max-roomy:hidden"
        >
          {name}
        </span>
        <span
          aria-hidden="true"
          style={{ clipPath: `inset(0 ${(1 - done) * 100}% 0 0)` }}
          className="absolute inset-0 flex items-center bg-accent text-page transition-[clip-path] duration-700 ease-slide"
        >
          <span className="whitespace-nowrap px-4 font-medium max-roomy:hidden">
            {name}
          </span>
        </span>
      </span>
    </li>
  );
}

/**
 * A launch, week by week. It plays once when it comes on screen, and the
 * visitor can drag the line to any week.
 */
export function LaunchPlan() {
  const [week, setWeek] = useState(7);
  const [playing, setPlaying] = useState(false);
  const board = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!board.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        setWeek(1);
        setPlaying(true);
      },
      // On a low screen the board is never seen whole.
      {
        threshold: Math.min(
          0.6,
          (0.6 * window.innerHeight) / board.current.offsetHeight,
        ),
      },
    );
    observer.observe(board.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || week === WEEKS.length) return;
    const timer = setTimeout(() => setWeek(week + 1), PER_WEEK);
    return () => clearTimeout(timer);
  }, [playing, week]);

  const { news, cost, split } = WEEKS[week - 1] ?? { news: "" };
  const line = { left: `${((week - 0.5) / WEEKS.length) * 100}%` };

  return (
    <div ref={board}>
      <div className="relative">
        <div
          aria-hidden="true"
          style={line}
          className="absolute inset-y-0 w-px bg-money transition-[left] duration-700 ease-slide"
        />
        <label className="relative block h-11">
          <span className="sr-only">{LAUNCH.slider}</span>
          <input
            type="range"
            min={1}
            max={WEEKS.length}
            value={week}
            aria-valuetext={`${LAUNCH.week} ${week}: ${news}`}
            onChange={({ target }) => {
              setPlaying(false);
              setWeek(target.valueAsNumber);
            }}
            className="peer absolute inset-0 z-2 h-full cursor-(--cursor-drag) opacity-0"
          />
          <span
            aria-hidden="true"
            className="absolute inset-0 grid grid-cols-12 items-center text-center text-[14px] text-dim tabular-nums"
          >
            {WEEKS.map(({ news: key }, i) => (
              <span key={key}>{i + 1}</span>
            ))}
          </span>
          <span
            aria-hidden="true"
            style={line}
            className="-translate-x-1/2 absolute top-1.5 rounded-pill bg-money px-3.5 py-1.5 font-semibold text-[14px] text-page tabular-nums outline-offset-3 transition-[left] duration-700 ease-slide peer-focus-visible:outline-2 peer-focus-visible:outline-accent"
          >
            {LAUNCH.week}&nbsp;{week}
          </span>
        </label>
        <ul className="relative flex flex-col gap-2.5 py-1 roomy:gap-[5px]">
          {JOBS.map((job) => (
            <Job key={job.name} {...job} week={week} />
          ))}
        </ul>
      </div>

      <div className="mt-[clamp(18px,3.2vh,40px)] grid items-start gap-x-12 gap-y-7 md:grid-cols-[1.35fr_1.2fr] beside:grid-cols-[1.35fr_1.2fr_auto]">
        <div>
          <p
            key={news}
            className="min-h-[2.4em] max-w-[480px] animate-tick text-balance font-display font-medium text-[clamp(21px,1.75vw,27px)] text-text leading-[1.2] tracking-[-0.02em]"
          >
            {news}
          </p>
          <p className="mt-2 text-[14px] text-dim">{LAUNCH.note}</p>
        </div>
        <div>
          <p className="text-[15px] text-muted">
            {split ? LAUNCH.budget : LAUNCH.unspent}
          </p>
          <div className="mt-2.5 flex h-3 gap-1">
            {CHANNELS.map((channel, i) => (
              <span
                key={channel}
                style={{ flexGrow: split?.[i] ?? 25 }}
                className={cn(
                  "basis-0 rounded-pill transition-[flex-grow,background-color] duration-700 ease-slide",
                  split ? cn("bg-accent", TINTS[i]) : "bg-wash",
                )}
              />
            ))}
          </div>
          <p
            aria-hidden={!split}
            className={cn(
              "mt-2 flex flex-wrap gap-x-4 text-[14px] text-text tabular-nums transition-opacity duration-500",
              !split && "opacity-0",
            )}
          >
            {CHANNELS.map((channel, i) => (
              <span key={channel}>
                {channel} {split?.[i] ?? 0}%
              </span>
            ))}
          </p>
        </div>
        <p
          aria-hidden={!cost}
          className={cn(
            "min-w-[170px] transition-opacity duration-500",
            !cost && "opacity-0",
          )}
        >
          <strong className="block font-display font-medium text-[clamp(44px,4.6vw,72px)] text-money leading-[0.95] tracking-[-0.04em] tabular-nums">
            <LiveNumber value={cost ?? WEEKS[4]?.cost ?? 0} format={USD} />
          </strong>
          <span className="mt-1.5 block text-[15px] text-muted">
            {LAUNCH.cost}
          </span>
        </p>
      </div>
    </div>
  );
}
