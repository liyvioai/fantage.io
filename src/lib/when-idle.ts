import { useEffect, useState } from "react";

/** Resolves when the browser is idle, or as soon as the visitor does a thing. */
export const whenIdle = (signal: AbortSignal) =>
  new Promise<void>((resolve) => {
    const go = () => resolve();
    if ("requestIdleCallback" in window) {
      window.requestIdleCallback(go, { timeout: 1500 });
    } else {
      setTimeout(go, 1500);
    }
    for (const type of ["pointermove", "pointerdown", "keydown", "scroll"]) {
      window.addEventListener(type, go, { once: true, passive: true, signal });
    }
  });

/** False at first, and true once the page is idle. */
export function useIdle() {
  const [idle, setIdle] = useState(false);
  useEffect(() => {
    const abort = new AbortController();
    whenIdle(abort.signal).then(() => {
      if (!abort.signal.aborted) setIdle(true);
    });
    return () => abort.abort();
  }, []);
  return idle;
}
