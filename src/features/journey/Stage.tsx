import type { RefObject } from "react";
import { cn } from "@/lib/cn";
import { BESIDE } from "./layout";

/** The stops that have a picture, for visitors without the 3D scene. */
export const PICTURES = [0, 2, 3, 7, 8] as const;

const nearest = (stop: number) =>
  PICTURES.reduce((best, picture) =>
    Math.abs(picture - stop) < Math.abs(best - stop) ? picture : best,
  );

type PictureProps = { stop: number; shown: boolean };

function Picture({ stop, shown }: PictureProps) {
  return (
    <picture>
      <source media={BESIDE} srcSet={`/hero/night-${stop}-wide.avif`} />
      <img
        src={`/hero/night-${stop}-tall.avif`}
        alt=""
        fetchPriority={stop === 0 ? "high" : "auto"}
        className={cn(
          "absolute inset-0 size-full object-cover transition-opacity duration-700",
          !shown && "opacity-0",
        )}
      />
    </picture>
  );
}

type StageProps = {
  ref: RefObject<HTMLDivElement | null>;
  /** The stop to show as a picture, or null when the scene runs. */
  picture: number | null;
};

/** The screen the film plays on. It stays in place while the page scrolls. */
export function Stage({ ref, picture }: StageProps) {
  const stop = nearest(picture ?? 0);
  return (
    <div
      ref={ref}
      data-stage=""
      aria-hidden="true"
      // Under the picture of the morning, in case it does not load.
      className={cn("absolute inset-0", stop === 8 && "bg-mist")}
    >
      <Picture stop={0} shown={stop === 0} />
      {picture !== null &&
        PICTURES.slice(1).map((other) => (
          <Picture key={other} stop={other} shown={stop === other} />
        ))}
    </div>
  );
}
