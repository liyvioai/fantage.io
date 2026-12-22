import { useEffect, useRef, useState } from "react";
import { LiveNumber } from "@/components/ui/LiveNumber";
import { cn } from "@/lib/cn";
import { economyOf } from "./state";

type NumbersProps = { industry: number; level: number; className?: string };

/** What the example business earns in a month, right now. */
export function Numbers({ industry, level, className }: NumbersProps) {
  const list = useRef<HTMLDListElement>(null);
  const [visible, setVisible] = useState(false);
  // Out of sight the numbers wait, and catch up when they come on screen.
  const [shown, setShown] = useState({ industry, level });
  if (visible && (shown.industry !== industry || shown.level !== level)) {
    setShown({ industry, level });
  }

  useEffect(() => {
    if (!list.current) return;
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry?.isIntersecting ?? false),
    );
    observer.observe(list.current);
    return () => observer.disconnect();
  }, []);

  const { revenue, cost, net } = economyOf(shown.industry, shown.level);
  return (
    <dl
      ref={list}
      className={cn(
        "flex gap-x-6 text-left md:gap-x-9 beside:max-[1199px]:gap-x-5",
        className,
      )}
    >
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
              "mt-0.5 font-display font-medium text-[clamp(20px,5.4vw,26px)] beside:max-[1199px]:text-[21px] tabular-nums tracking-[-0.02em]",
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
