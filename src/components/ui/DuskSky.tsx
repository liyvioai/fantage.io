/** The evening sky of the film, fading into the night below it. */
export function DuskSky() {
  return (
    // biome-ignore lint/performance/noImgElement: already small, and any size fits
    <img
      src="/hero/dusk-sky.avif"
      alt=""
      loading="lazy"
      className="sky absolute inset-x-0 top-0 h-full max-h-[1100px] w-full object-cover"
    />
  );
}
