import { cn } from "@/lib/cn";
import { Icon } from "./Icon";

type SwitchProps = {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  offLabel: string;
  onLabel: string;
  className?: string;
};

const LABEL = "relative z-3 flex flex-1 items-center justify-center gap-2";

export function Switch({
  checked,
  onCheckedChange,
  offLabel,
  onLabel,
  className,
}: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={onLabel}
      data-magnetic=""
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "jelly relative flex h-[54px] w-[clamp(232px,20.5vw,286px)] flex-none items-center whitespace-nowrap rounded-pill border bg-track p-1 text-sm",
        checked
          ? "border-emerald/35 shadow-switch"
          : "animate-invite border-track-line",
        className,
      )}
    >
      {/* The key restarts the slide animation on every change. */}
      <span
        key={String(checked)}
        className={cn(
          "absolute inset-y-1 w-[calc(50%-4px)] rounded-pill",
          checked
            ? "gloss left-1/2 animate-thumb-on bg-emerald shadow-thumb"
            : "left-1 animate-thumb-off border border-amber/55 bg-amber/14",
        )}
      />
      <span
        className={cn(
          LABEL,
          checked ? "font-medium text-dim" : "font-semibold text-amber-soft",
        )}
      >
        {!checked && (
          <span className="size-[7px] animate-pulse rounded-full bg-amber" />
        )}
        {offLabel}
      </span>
      <span
        className={cn(LABEL, "font-bold", checked ? "text-ink" : "text-mint")}
      >
        {checked && <Icon name="check" size={15} strokeWidth={2.4} />}
        {onLabel}
      </span>
    </button>
  );
}
