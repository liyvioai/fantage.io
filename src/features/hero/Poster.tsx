import { BESIDE } from "./layout";

/** The scene as a picture: first to show, and all there is without WebGL. */
export function Poster() {
  return (
    <picture>
      <source media={BESIDE} srcSet="/hero/poster-1440.avif" />
      <source media="(min-width: 500px)" srcSet="/hero/poster-768.avif" />
      <img
        src="/hero/poster-390.avif"
        alt=""
        fetchPriority="high"
        className="absolute inset-0 size-full object-cover beside:object-[70%_50%]"
      />
    </picture>
  );
}
