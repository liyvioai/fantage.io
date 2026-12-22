import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { type Stop, stopIndex } from "./stops";

const LAYOUTS = {
  beside:
    "justify-start pt-24 beside:justify-center beside:pt-0 low:pt-10 low:pb-6",
  above: "items-center pt-24 text-center beside:pt-[14svh] low:pt-16",
  below: "justify-end pb-24 low:pb-14",
  "beside-or-below":
    "justify-end pb-24 beside:justify-center beside:pb-0 low:pt-10",
  /** The title above the subject, everything else below it. */
  around:
    "pt-20 pb-6 beside:justify-center beside:pt-[72px] beside:pb-4 low:pt-16 low:pb-2",
};

type ChapterProps = {
  /** Where the camera is while this text stands still. */
  stops: readonly Stop[];
  /** Its height decides how long that takes. */
  className: string;
  /**
   * Beside the subject, in the middle above it, or under it like a subtitle.
   * On upright screens "beside" is above it.
   */
  layout?: keyof typeof LAYOUTS;
  /** For the header above it. The film is a night, so only for the morning. */
  tone?: "day";
  children: ReactNode;
};

/** One scene of the film: the text rests over the stage, then makes way. */
export function Chapter({
  stops,
  className,
  layout = "beside",
  tone,
  children,
}: ChapterProps) {
  return (
    <div
      data-stops={stops.map(stopIndex).join(" ")}
      data-tone={tone}
      className={cn("chapter relative", className)}
    >
      <div
        className={cn(
          "chapter-text sticky top-0 mx-auto flex h-svh w-full max-w-page flex-col px-gutter",
          LAYOUTS[layout],
        )}
      >
        {children}
      </div>
    </div>
  );
}

type WordsProps = {
  title: string;
  body?: string;
  className?: string;
  children?: ReactNode;
};

export function Words({ title, body, className, children }: WordsProps) {
  return (
    <div
      className={cn(
        "flex max-w-[520px] flex-col gap-5 max-md:gap-3.5 low:gap-2.5 stacked:md:max-w-[660px] beside:max-w-[min(500px,40vw)]",
        className,
      )}
    >
      <h2 className="text-balance font-display font-medium text-chapter">
        {title}
      </h2>
      {body && (
        <p className="max-w-[440px] text-pretty text-body text-muted stacked:md:max-w-[600px]">
          {body}
        </p>
      )}
      {children}
    </div>
  );
}
