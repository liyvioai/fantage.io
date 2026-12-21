import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "./Icon";

type SharedProps = {
  variant?: "primary" | "glass" | "ghost";
  size?: "sm" | "md" | "lg";
  icon?: IconName;
};

type LinkProps = SharedProps &
  ComponentProps<"a"> & { href: string; loading?: never };

type ActionProps = SharedProps &
  ComponentProps<"button"> & { href?: never; loading?: boolean };

const VARIANTS = {
  primary:
    "gloss bg-emerald font-bold text-ink hover:shadow-button-hover hover:text-ink",
  glass:
    "glass font-medium text-text hover:border-glass-line-hover hover:bg-glass-hover",
  ghost: "font-medium text-nav hover:bg-glass-hover hover:text-text",
};

const PRIMARY_SIZES = {
  sm: "h-11 px-5 text-[14.5px] shadow-button-sm",
  md: "h-[52px] gap-3 pr-1.5 pl-6 text-base shadow-button",
  lg: "h-[58px] gap-3 pr-[7px] pl-[22px] text-base shadow-button short:h-[52px] short:text-[15px]",
};

const PLAIN_SIZES = {
  sm: "h-11 px-5 text-[14.5px]",
  md: "h-[52px] px-6 text-base",
  lg: "h-[58px] px-6 text-base short:h-[52px] short:text-[15px]",
};

export function Button({
  variant = "primary",
  size = "md",
  icon,
  loading = false,
  className,
  children,
  ...rest
}: LinkProps | ActionProps) {
  const primary = variant === "primary";
  const classes = cn(
    "jelly relative inline-flex flex-none items-center justify-center whitespace-nowrap rounded-pill",
    VARIANTS[variant],
    primary ? PRIMARY_SIZES[size] : PLAIN_SIZES[size],
    icon && "pl-5",
    loading && "pointer-events-none",
    className,
  );

  const content = (
    <>
      <span className={cn("flex items-center gap-2.5", loading && "opacity-0")}>
        {icon && <Icon name={icon} strokeWidth={2.2} className="text-mint" />}
        {children}
      </span>
      {loading && (
        <span className="absolute inset-0 grid place-items-center">
          <span className="size-5 animate-spinner rounded-full border-2 border-current border-t-transparent" />
        </span>
      )}
      {primary && size !== "sm" && (
        <span
          className={cn(
            "relative z-3 grid place-items-center rounded-full bg-ink text-text",
            size === "lg" ? "size-11 short:size-10" : "size-10",
          )}
        >
          <Icon name="arrow-right" size={18} strokeWidth={2.2} />
        </span>
      )}
    </>
  );

  if (rest.href !== undefined) {
    return (
      <a data-magnetic="" className={classes} {...rest}>
        {content}
      </a>
    );
  }

  // While loading, the button stops submitting but keeps keyboard focus.
  const { type = "button", ...buttonProps } = rest;
  return (
    <button
      data-magnetic=""
      className={classes}
      aria-busy={loading}
      type={loading ? "button" : type}
      {...buttonProps}
    >
      {content}
    </button>
  );
}
