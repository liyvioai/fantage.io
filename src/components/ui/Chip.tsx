import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "./Icon";

type ToggleProps = ComponentProps<"button"> & {
  icon: IconName;
  active: boolean;
  href?: never;
};

type LinkProps = ComponentProps<"a"> & {
  icon: IconName;
  href: string;
  active?: never;
};

const BASE =
  "jelly relative inline-flex min-h-[42px] flex-none items-center whitespace-nowrap rounded-pill text-sm pointer-coarse:min-h-11";

/** An on/off chip, or a dashed link when it has an `href`. */
export function Chip({
  icon,
  active,
  className,
  children,
  ...rest
}: ToggleProps | LinkProps) {
  if (rest.href !== undefined) {
    return (
      <a
        data-magnetic=""
        className={cn(
          BASE,
          "gap-[7px] border border-dashed-line border-dashed pr-4 pl-[13px] text-chip-dashed hover:border-glass-line-hover hover:bg-glass-hover",
          className,
        )}
        {...rest}
      >
        <Icon name={icon} size={15} />
        {children}
      </a>
    );
  }

  return (
    <button
      type="button"
      data-magnetic=""
      aria-pressed={active}
      className={cn(
        BASE,
        "gap-2 pr-[17px] pl-3.5",
        active
          ? "gloss animate-pop border border-text bg-text font-semibold text-chip-ink shadow-chip"
          : "glass font-medium text-chip hover:border-glass-line-hover hover:bg-glass-hover",
        className,
      )}
      {...rest}
    >
      <Icon name={icon} className={cn(!active && "text-chip-icon")} />
      {children}
    </button>
  );
}
