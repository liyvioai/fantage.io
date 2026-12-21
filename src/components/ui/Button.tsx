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
  md: "h-[52px] pr-[58px] pl-6 text-base shadow-button",
  lg: "h-[58px] pr-[63px] pl-[22px] text-base shadow-button short:h-[52px] short:pr-[59px] short:text-[15px]",
};

const SLIDE = "transition-[translate] duration-500 ease-slide";

/** Starts as a ring around the arrow, fades in, then follows it. Fades out last. */
const FILL =
  "absolute inset-0 -z-1 rounded-pill bg-mint opacity-0 [transition:translate_.5s_var(--ease-slide),opacity_.12s_.38s] motion-safe:group-hover:translate-x-0 motion-safe:group-hover:opacity-100 motion-safe:group-hover:[transition-delay:0s]";

/** On hover the arrow crosses to the left and the label moves into its place. */
const ARROW_SIZES = {
  md: {
    fill: "translate-x-[calc(100%-52px)]",
    label: "motion-safe:group-hover:translate-x-[34px]",
    track: "inset-x-1.5 motion-safe:group-hover:translate-x-[calc(40px-100%)]",
    disc: "size-10",
  },
  lg: {
    fill: "translate-x-[calc(100%-58px)] short:translate-x-[calc(100%-54px)]",
    label:
      "motion-safe:group-hover:translate-x-[41px] short:motion-safe:group-hover:translate-x-[37px]",
    track:
      "inset-x-[7px] motion-safe:group-hover:translate-x-[calc(44px-100%)] short:motion-safe:group-hover:translate-x-[calc(40px-100%)]",
    disc: "size-11 short:size-10",
  },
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
  const arrow = primary && size !== "sm" ? ARROW_SIZES[size] : undefined;
  const classes = cn(
    "jelly group relative inline-flex flex-none items-center justify-center whitespace-nowrap rounded-pill",
    VARIANTS[variant],
    primary ? PRIMARY_SIZES[size] : PLAIN_SIZES[size],
    icon && "pl-5",
    loading && "pointer-events-none",
    className,
  );

  const content = (
    <>
      {arrow && <span className={cn(FILL, arrow.fill)} />}
      <span
        className={cn(
          "flex items-center gap-2.5",
          arrow && cn(SLIDE, arrow.label),
          loading && "opacity-0",
        )}
      >
        {icon && <Icon name={icon} strokeWidth={2.2} className="text-mint" />}
        {children}
      </span>
      {loading && (
        <span className="absolute inset-0 grid place-items-center">
          <span className="size-5 animate-spinner rounded-full border-2 border-current border-t-transparent" />
        </span>
      )}
      {arrow && (
        <span
          className={cn(
            SLIDE,
            "absolute inset-y-0 z-3 flex items-center justify-end",
            arrow.track,
          )}
        >
          <span
            className={cn(
              "grid place-items-center rounded-full bg-ink text-text",
              arrow.disc,
            )}
          >
            <Icon name="arrow-right" size={18} strokeWidth={2.2} />
          </span>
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
