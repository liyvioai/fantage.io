import { Icon } from "@/components/ui/Icon";
import { INDUSTRIES } from "@/content/industries";
import { cn } from "@/lib/cn";
import type { HeroState } from "./state";
import { useLocalTime } from "./useLocalTime";

type TickerProps = Pick<HeroState, "industry" | "event">;

/** The latest thing that happened to a customer. The wrapper reserves its height. */
export function Ticker({ industry, event }: TickerProps) {
  const localTime = useLocalTime();
  const { eventOn, eventOff } = INDUSTRIES[industry] ?? INDUSTRIES[0];

  return (
    <div className="h-10 [view-transition-name:hero-ticker]">
      {localTime && (
        <p
          key={event.id}
          className={cn(
            "glass inline-flex h-10 max-w-full items-center gap-2.5 rounded-pill pr-4 pl-[5px] text-[13.5px]",
            event.id === 0 ? "animate-rise" : "animate-tick",
          )}
        >
          <span
            className={cn(
              "grid size-7 flex-none place-items-center rounded-full",
              event.ok
                ? "bg-emerald text-ink"
                : "border border-amber/55 bg-amber/14 text-amber",
            )}
          >
            <Icon
              name={event.ok ? "check" : "alert"}
              size={15}
              strokeWidth={2.4}
            />
          </span>
          <span className="flex-none font-mono text-[10px] text-dim uppercase tracking-[0.05em]">
            {localTime}
          </span>
          <span className="min-w-0 truncate text-text">
            {event.ok ? eventOn : eventOff}
          </span>
        </p>
      )}
    </div>
  );
}
