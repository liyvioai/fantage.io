import type { CSSProperties, ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import type { DemoName } from "@/content/home";
import { cn } from "@/lib/cn";

/** Seconds after the demo opens. */
const at = (seconds: number) => ({ "--at": `${seconds}s` }) as CSSProperties;

const WINDOW = "rounded-inner bg-paper shadow-window";
const SMALL = "text-[13.5px] text-dim";

const DEALS = [
  { from: "Sara", wants: "A birthday dinner for 20", value: "$640" },
  { from: "Daniel", wants: "Two suits by Friday", value: "$420" },
  { from: "Mei", wants: "Lunch for the office, every week", value: "$1,150" },
];

/** Interest becomes an offer, and the offer a sale, while nobody waits. */
function Deals() {
  return (
    <div className="flex w-full max-w-[520px] flex-col gap-2.5">
      {DEALS.map(({ from, wants, value }, i) => (
        <div
          key={from}
          style={at(0.1 + i * 0.3)}
          className={cn(
            WINDOW,
            "step grid grid-cols-[1fr_auto] gap-x-4 px-5 py-3.5",
          )}
        >
          <p className="text-[15.5px] text-text">{wants}</p>
          <p className="font-display font-medium text-[19px] text-text tabular-nums">
            {value}
          </p>
          <p className={SMALL}>{from}</p>
          <p
            style={at(1.3 + i * 0.5)}
            className="step inline-flex items-center gap-1.5 text-[13.5px] text-viridian"
          >
            <Icon name="check" size={14} strokeWidth={2.6} />
            Offer accepted
          </p>
        </div>
      ))}
      <p
        style={at(2.8)}
        className="step flex items-baseline justify-between self-end rounded-inner bg-viridian px-5 py-3 text-[15.5px] text-white"
      >
        Won since closing time
        <span className="ml-6 font-display font-medium text-[22px] tabular-nums">
          $2,210
        </span>
      </p>
    </div>
  );
}

/** A small shop's app: a reward, the usual order and a reminder in time. */
function Loyalty() {
  return (
    <div className="relative -mb-7 flex w-full max-w-[470px] justify-center self-end md:justify-start">
      <div className="w-[236px] rounded-t-[34px] bg-ink-deep p-2 pb-0">
        <div className="flex h-[286px] flex-col gap-3 rounded-t-[27px] bg-paper px-4 pt-6">
          <p className="font-display font-medium text-[20px] text-text tracking-[-0.025em]">
            Welcome back, Lena
          </p>
          <div className="rounded-[16px] bg-viridian p-3.5 text-white">
            <p className="text-[13px]">Two more, then it's on us</p>
            <p aria-hidden="true" className="mt-2.5 grid grid-cols-5 gap-1.5">
              {Array.from({ length: 10 }, (_, i) => (
                <span
                  // biome-ignore lint/suspicious/noArrayIndexKey: ten equal dots
                  key={i}
                  style={at(0.4 + i * 0.07)}
                  className={cn(
                    "h-5 rounded-pill",
                    i < 8 ? "step bg-lamp" : "bg-white/20",
                  )}
                />
              ))}
            </p>
          </div>
          <p className="flex justify-between text-[14.5px] text-text">
            Your usual <span className="tabular-nums">$11.40</span>
          </p>
          <span className="rounded-pill bg-ink-deep py-2.5 text-center font-medium text-[14px] text-white">
            Order again
          </span>
        </div>
      </div>
      <p
        style={at(1.4)}
        className={cn(
          WINDOW,
          "step absolute right-0 bottom-8 max-w-[218px] px-4 py-3 text-[14.5px] text-text",
        )}
      >
        Friday again! Shall we have your usual ready at 8:30?
      </p>
    </div>
  );
}

const CHAIN = [
  { task: "Invoice written and sent", tool: "Accounting" },
  { task: "Stock counted down by two", tool: "Inventory" },
  { task: "Courier booked for tomorrow", tool: "Shipping" },
  { task: "Profit report updated", tool: "Reports" },
];

/** One order, and everything it used to take by hand. */
function Chain() {
  return (
    <div className="w-full max-w-[460px]">
      <p
        style={at(0.1)}
        className="step inline-block rounded-inner bg-viridian px-5 py-3 font-medium text-[16px] text-white"
      >
        Order 1042 comes in
      </p>
      <ol className="chain relative ml-6 flex flex-col gap-2.5 pt-2.5 pl-7">
        {CHAIN.map(({ task, tool }, i) => (
          <li
            key={task}
            style={at(0.6 + i * 0.4)}
            className={cn(
              WINDOW,
              "step relative flex items-center justify-between gap-4 px-5 py-3",
            )}
          >
            <span className="flex items-center gap-3 text-[15.5px] text-text">
              <Icon name="check" strokeWidth={2.6} className="text-viridian" />
              {task}
            </span>
            <span className={cn(SMALL, "max-md:hidden")}>{tool}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

const BRANCHES = [
  { name: "Breakfast", sales: 6400, stays: 2300 },
  { name: "Lunch", sales: 9800, stays: 4100 },
  { name: "Catering", sales: 5200, stays: 2900 },
];
const usd = (value: number) => `$${value.toLocaleString("en-US")}`;

/** What each part of a business sells, and what is left of it. */
function Dashboard() {
  return (
    <div className={cn(WINDOW, "w-full max-w-[560px] p-5 md:p-7")}>
      <div className="flex items-end justify-between">
        <p className="font-semibold text-[15.5px] text-text">
          What stays this month
        </p>
        <p className="font-display font-medium text-[30px] text-viridian leading-none tracking-[-0.03em] tabular-nums">
          $9,300
        </p>
      </div>
      <ul className="mt-5 flex flex-col gap-4">
        {BRANCHES.map(({ name, sales, stays }, i) => (
          <li key={name} className="text-[15px]">
            <span className="flex justify-between text-text">
              {name}
              <span className="tabular-nums">
                {usd(stays)} <span className="text-dim">of {usd(sales)}</span>
              </span>
            </span>
            <span
              style={{ width: `${sales / 98}%` }}
              className="mt-1.5 block h-2.5 overflow-hidden rounded-pill bg-mist-2"
            >
              <span
                style={{
                  ...at(0.2 + i * 0.15),
                  width: `${(stays / sales) * 100}%`,
                }}
                className="fill block h-full rounded-pill bg-viridian"
              />
            </span>
          </li>
        ))}
      </ul>
      <p
        style={at(1.1)}
        className="step mt-5 border-line border-t pt-4 text-[14.5px] text-text leading-[1.45]"
      >
        Catering keeps the most of every dollar. Show it first on the website?
      </p>
    </div>
  );
}

/** A small shop's new website, and the inquiry it brings in. */
function Website() {
  return (
    <div className="relative w-full max-w-[560px] pb-8">
      <div className={cn(WINDOW, "overflow-hidden")}>
        <p className="border-line border-b px-5 py-2.5 text-center text-[13px] text-dim">
          northbakery.example
        </p>
        <div className="grid grid-cols-[1.1fr_1fr] items-end gap-5 bg-oven p-6 pb-0 md:p-8 md:pb-0">
          <div className="pb-8">
            <p className="font-display font-medium text-[clamp(22px,2.6vw,34px)] text-crust leading-[1.05] tracking-[-0.03em]">
              Warm bread, every morning at six.
            </p>
            <span className="mt-5 inline-block rounded-pill bg-crust px-4 py-2.5 font-medium text-[14px] text-white">
              Order for tomorrow
            </span>
          </div>
          <Loaf />
        </div>
      </div>
      <p
        style={at(0.9)}
        className={cn(
          WINDOW,
          "step absolute right-0 bottom-0 px-5 py-3.5 text-[15px] text-text desk:-right-6",
        )}
      >
        New order: 12 loaves for Saturday, $54
      </p>
    </div>
  );
}

function Loaf() {
  return (
    <svg aria-hidden="true" viewBox="0 0 200 150" className="w-full">
      <path
        className="fill-loaf"
        d="M14 150V92C14 48 52 22 100 22s86 26 86 70v58z"
      />
      <path
        className="fill-none stroke-crumb"
        strokeWidth="9"
        strokeLinecap="round"
        d="M58 76c6-13 16-21 30-25M92 96c6-14 17-23 32-27M128 114c5-11 13-18 24-22"
      />
    </svg>
  );
}

export const DEMOS: Record<DemoName, () => ReactNode> = {
  website: Website,
  deals: Deals,
  loyalty: Loyalty,
  chain: Chain,
  dashboard: Dashboard,
};
