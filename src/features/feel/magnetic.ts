import { lean } from "./lean";

/** One listener that makes every `[data-magnetic]` element lean to the pointer. */
export function startMagnets(signal: AbortSignal) {
  let current: HTMLElement | null = null;

  const release = () => {
    if (current) current.style.translate = "";
    current = null;
  };
  const follow = ({ target, clientX, clientY }: PointerEvent) => {
    const magnet =
      target instanceof Element
        ? target.closest<HTMLElement>("[data-magnetic]")
        : null;
    if (magnet !== current) release();
    if (!magnet) return;
    current = magnet;
    magnet.style.translate = lean(
      magnet.getBoundingClientRect(),
      clientX,
      clientY,
    );
  };

  document.addEventListener("pointermove", follow, { signal, passive: true });
  document.documentElement.addEventListener("pointerleave", release, {
    signal,
  });
  signal.addEventListener("abort", release);
}
