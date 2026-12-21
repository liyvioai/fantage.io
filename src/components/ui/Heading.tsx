import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Eyebrow } from "./Eyebrow";

type HeadingProps = {
  eyebrow: string;
  title: string;
  /** The emerald end of the title. */
  accent?: string;
  className?: string;
  children?: ReactNode;
};

/** Eyebrow and h2 of a section, with an optional paragraph as children. */
export function Heading({
  eyebrow,
  title,
  accent,
  className,
  children,
}: HeadingProps) {
  return (
    <div className={cn("flex flex-col gap-5", className)}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="font-display font-semibold text-h2">
        {title}
        {accent && <span className="text-emerald"> {accent}</span>}
      </h2>
      {children}
    </div>
  );
}
