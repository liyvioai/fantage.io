import type { ReactNode } from "react";
import { MACHINES } from "@/content/services";
import { cn } from "@/lib/cn";
import { economyOf, type HeroState } from "./state";

const PILL =
  "flex items-center whitespace-nowrap rounded-pill border font-mono text-[9.5px] tracking-[0.05em]";

/** Compact money or people: 19.1K, or 910 below a thousand. */
const short = (value: number) =>
  value >= 1000 ? `${(value / 1000).toFixed(1)}K` : String(Math.round(value));

type AnchorProps = { name: string; phones?: boolean; children: ReactNode };

/** The scene moves these by name on every frame. They start off screen. */
function Anchor({ name, phones = false, children }: AnchorProps) {
  return (
    <div
      data-hero={name}
      className={cn(
        "absolute top-0 left-0 will-change-transform [transform:translate(-9999px)]",
        !phones && "stacked:hidden",
      )}
    >
      {children}
    </div>
  );
}

function LeaderLine({ name, className }: { name: string; className: string }) {
  return (
    <g data-hero={name} className={className}>
      <path fill="none" stroke="currentColor" />
      <circle r="3.5" cx="-99" cy="-99" fill="currentColor" />
    </g>
  );
}

/** Labels that point at things in the 3D scene. */
export function StageLabels({ state }: { state: HeroState }) {
  const { power, service, reach } = state;
  const { net } = economyOf(state);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <svg
        aria-hidden="true"
        className="absolute inset-0 size-full overflow-visible stacked:hidden"
      >
        <LeaderLine name="line-shop" className="text-text/40" />
        <LeaderLine name="line-machines" className="text-emerald" />
        <LeaderLine
          name="line-console"
          className={cn(
            "[&_path]:[stroke-dasharray:3_5]",
            power ? "text-emerald-2" : "text-amber",
          )}
        />
      </svg>

      {MACHINES.map(({ tag }, index) => (
        <Anchor key={tag} name="machine">
          <div
            className={cn(
              PILL,
              "-translate-x-1/2 -translate-y-full px-[9px] py-[5px]",
              power && index === service
                ? "border-emerald bg-emerald text-ink shadow-tag"
                : "border-tag-line bg-tag-fill text-tag",
            )}
          >
            0{index + 1} {tag}
          </div>
        </Anchor>
      ))}

      <Anchor name="lever">
        <div
          className={cn(
            PILL,
            "-translate-x-1/2 translate-y-2.5 gap-[7px] bg-tag-fill px-[9px] py-[5px]",
            power
              ? "border-emerald/50 text-mint-soft"
              : "border-amber/55 text-amber-soft",
          )}
        >
          <span
            className={cn(
              "size-1.5 rounded-full",
              power ? "bg-emerald" : "animate-pulse bg-amber",
            )}
          />
          FANTAGE SWITCH · {power ? "ON" : "OFF"}
        </div>
      </Anchor>

      <Anchor name="vault">
        <div className="-translate-y-1/2 flex items-center gap-2 whitespace-nowrap font-mono text-gold-soft text-label">
          <span className="h-px w-4 bg-gold" />
          THE VAULT · NET PROFIT BY MONTH
        </div>
      </Anchor>

      <Anchor name="city">
        <div
          className={cn(
            PILL,
            "-translate-x-1/2 -translate-y-1/2 gap-2 bg-tag-fill px-[11px] py-1.5",
            power
              ? "border-emerald-2/45 text-mint-soft"
              : "border-tag-line text-tag",
          )}
        >
          <span
            className={cn(
              "size-1.5 rounded-full",
              power ? "bg-emerald-2" : "bg-tag-dot",
            )}
          />
          YOUR MARKET · {!power && "ONLY "}
          {short(reach)} REACHED
        </div>
      </Anchor>

      <Anchor name="now" phones>
        <div
          className={cn(
            PILL,
            "-translate-x-1/2 -translate-y-full px-[9px] py-1",
            net >= 0
              ? "border-emerald bg-emerald text-ink"
              : "border-amber/60 bg-tag-fill text-amber-soft",
          )}
        >
          NOW {net >= 0 ? "+$" : "−$"}
          {short(Math.abs(net))}
        </div>
      </Anchor>
    </div>
  );
}
