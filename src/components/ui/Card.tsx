import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type CardProps = ComponentProps<"div"> & {
  /** Rises on hover. */
  lift?: boolean;
  /** Emerald border, tint and glow. */
  highlight?: boolean;
};

export const LIFT =
  "transition-[translate,border-color] duration-450 ease-out-soft hover:-translate-y-1.5 hover:border-emerald/60";

export function Card({
  lift = false,
  highlight = false,
  className,
  ...rest
}: CardProps) {
  return (
    <div
      className={cn(
        "min-w-0 rounded-card border",
        highlight
          ? "border-emerald/45 bg-tint shadow-sealed"
          : "border-line bg-surface",
        lift && LIFT,
        className,
      )}
      {...rest}
    />
  );
}
