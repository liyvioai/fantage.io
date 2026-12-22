import Lenis from "lenis";

/** Slow, fast, slow: for the ride to a part of the page. */
const ride = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);

/**
 * The page glides to where the wheel sends it. The browser still owns the
 * scroll position, so the scrollbar, the keyboard and links work as always.
 */
export function startGlide(signal: AbortSignal) {
  const lenis = new Lenis({
    autoRaf: true,
    lerp: 0.085,
    wheelMultiplier: 1.05,
    anchors: { duration: 1.5, easing: ride },
    stopInertiaOnNavigate: true,
    // These scroll on their own, and an open menu holds the page still.
    prevent: (node) =>
      node.matches("textarea, dialog") ||
      document.querySelector("dialog[open]") !== null,
  });
  signal.addEventListener("abort", () => lenis.destroy());
}
