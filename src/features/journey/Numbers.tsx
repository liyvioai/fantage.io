import { LiveNumber } from "@/components/ui/LiveNumber";
import { cn } from "@/lib/cn";
import { economyOf } from "./state";

type NumbersProps = { industry: number; level: number; className?: string };

/** What the example business earns in a month, right now. */
export function Numbers({ industry, level, className }: NumbersProps) {
  const { revenue, cost, net } = economyOf(industry, level);
  return (
    <dl className={cn("flex gap-x-6 text-left md:gap-x-9", className)}>
      {(
        [
          ["Sales a month", revenue, "$"],
          ["Costs a month", cost, "$"],
          ["You keep", Math.abs(net), net >= 0 ? "+$" : "−$"],
        ] as const
      ).map(([label, value, prefix], index) => (
        <div key={label}>
          <dt className="whitespace-nowrap text-[13px] text-muted md:text-[14px]">
            {label}
          </dt>
          <dd
            className={cn(
              "mt-0.5 font-display font-medium text-[clamp(20px,5.4vw,26px)] tabular-nums tracking-[-0.02em]",
              index === 2 && (net >= 0 ? "text-gain" : "text-loss"),
            )}
          >
            <LiveNumber value={value} prefix={prefix} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
