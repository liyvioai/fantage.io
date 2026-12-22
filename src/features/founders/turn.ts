import type { Start } from "@/hooks/use-near";

/** The part of the scroll in which the cube turns. The first founder has more. */
const FROM = 0.44;
const TO = 0.8;

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));
const ease = (value: number) => value * value * (3 - 2 * value);

/**
 * Which founder faces the visitor: 0 is the first, 1 the second, and -1 the
 * blank side that shows until the section has arrived.
 */
export function turnAt(top: number, height: number, screen: number) {
  const coming = clamp01(top / (screen * 0.8));
  const along = clamp01(-top / Math.max(1, height - screen));
  return ease(clamp01((along - FROM) / (TO - FROM))) - ease(coming);
}

/** Moves the cube with the scrollbar. */
export const turn: Start<HTMLElement> = (cube, signal) => {
  const section = cube.closest("section");
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!section || still) return;

  let last = Number.NaN;
  const update = () => {
    const { top, height } = section.getBoundingClientRect();
    const now = turnAt(top, height, window.innerHeight);
    if (now === last) return;
    last = now;
    cube.style.setProperty("--turn", now.toFixed(4));
    // Between two faces an edge points at the visitor: it needs more room.
    const edge = Math.sin(Math.abs(now % 1) * Math.PI);
    cube.style.setProperty("--edge", edge.toFixed(4));
  };
  update();
  const options = { signal, passive: true } as const;
  window.addEventListener("scroll", update, options);
  window.addEventListener("resize", update, options);

  // The keyboard can reach a link on a face that is turned away.
  cube.addEventListener(
    "focusin",
    ({ target }) => {
      const link = target as HTMLElement;
      if (!link.matches(":focus-visible")) return;
      const face = Number(
        link.closest<HTMLElement>("[data-face]")?.dataset.face,
      );
      const { top, height } = section.getBoundingClientRect();
      const rest = height - window.innerHeight;
      window.scrollTo({ top: window.scrollY + top + face * rest });
    },
    { signal },
  );
};
