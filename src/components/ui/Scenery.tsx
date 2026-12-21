import { cn } from "@/lib/cn";

type SceneryProps = {
  /** A picture of the film's world in public/hero, without its ending. */
  name: string;
  className?: string;
};

/** A still of the island behind a section. Decorative. */
export function Scenery({ name, className }: SceneryProps) {
  return (
    // biome-ignore lint/performance/noImgElement: already small, and any size fits
    <img
      src={`/hero/${name}.avif`}
      alt=""
      loading="lazy"
      decoding="async"
      className={cn("absolute object-cover", className)}
    />
  );
}
