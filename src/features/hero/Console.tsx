import type { Format } from "@number-flow/react";
import type { ReactNode } from "react";
import { LiveNumber } from "@/components/ui/LiveNumber";
import { Switch } from "@/components/ui/Switch";
import { HERO } from "@/content/hero";
import { INDUSTRIES } from "@/content/industries";
import { MACHINES } from "@/content/services";
import { cn } from "@/lib/cn";
import { economyOf, type HeroState } from "./state";

const LABEL = "whitespace-nowrap font-mono text-label uppercase";

const IN_THOUSANDS: Format = {
  notation: "compact",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
};

type StatProps = { label: string; className?: string; children: ReactNode };

function Stat({ label, className, children }: StatProps) {
  return (
    <div className={className}>
      <dt className={cn(LABEL, "text-dim")}>{label} / mo</dt>
      <dd className="mt-1.5 font-mono text-sm">{children}</dd>
    </div>
  );
}

type ConsoleProps = { state: HeroState; onToggle: () => void };

export function Console({ state, onToggle }: ConsoleProps) {
  const { power, reach, service } = state;
  const { revenue, cost, net, growth } = economyOf(state);
  const machine = MACHINES[service] ?? MACHINES[0];
  const industry = INDUSTRIES[state.industry] ?? INDUSTRIES[0];

  return (
    <div className="pointer-events-none absolute inset-x-2.5 bottom-2.5 z-4 flex justify-center beside:right-7 beside:bottom-6 beside:left-[calc(max(56px,calc((100vw-1328px)/2))+min(560px,40%)+20px)]">
      <div
        data-hero="console"
        className="glass pointer-events-auto w-full max-w-[820px] rounded-[24px] py-3 pr-[18px] pl-3 text-value shadow-console"
      >
        <div className="flex flex-wrap items-center gap-x-[22px] gap-y-3">
          <Switch
            checked={power}
            onCheckedChange={onToggle}
            offLabel="Without"
            onLabel="With Fantage"
          />
          <dl className="flex min-w-0 flex-[1_1_330px] items-end justify-between gap-4 stacked:flex-[1_1_280px]">
            <Stat label="Reached" className={cn(power && "text-mint")}>
              <LiveNumber
                value={reach}
                format={reach >= 1000 ? IN_THOUSANDS : {}}
              />
            </Stat>
            <Stat label="Revenue">
              <LiveNumber value={revenue} prefix="$" />
            </Stat>
            <Stat label="Costs" className="max-[1360px]:hidden">
              <LiveNumber value={cost} prefix="$" />
            </Stat>
            <div className="text-right">
              <dt className={cn(LABEL, "text-dim")}>Net profit / mo</dt>
              <dd
                className={cn(
                  "mt-0.5 font-display font-semibold text-[25px] leading-[1.1] tracking-[-0.02em]",
                  net >= 0 ? "text-emerald" : "text-amber",
                )}
              >
                <LiveNumber
                  value={Math.abs(net)}
                  prefix={net >= 0 ? "+$" : "−$"}
                />
              </dd>
              <dd
                className={cn(
                  LABEL,
                  "mt-[3px] tracking-[0.06em]",
                  growth >= 0 ? "text-emerald-2" : "text-amber",
                )}
              >
                Revenue {growth >= 0 ? "+" : "−"}
                {Math.abs(growth)}%
              </dd>
            </div>
          </dl>
        </div>

        <div className="mt-[11px] hidden flex-wrap items-baseline gap-x-2.5 gap-y-1 border-white/8 border-t pt-2.5 text-[13px] leading-[1.45] [view-transition-name:hero-console] beside:flex">
          <span className={cn(LABEL, power ? "text-emerald-2" : "text-amber")}>
            {power
              ? `Now running · 0${service + 1} ${machine.name}`
              : `${state.missed} missed · ${state.handled} answered`}
          </span>
          <span>{power ? industry.descriptions[service] : HERO.offNote}</span>
          <span className={cn(LABEL, "ml-auto text-[9px] text-dim")}>
            Simulated
          </span>
        </div>
      </div>
    </div>
  );
}
