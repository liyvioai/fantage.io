import { type RefObject, useEffect } from "react";

/** Runs until the signal is aborted. */
export type Start<T extends HTMLElement> = (
  target: T,
  signal: AbortSignal,
) => void;

/** Loads the code of an element, and starts it, when it is nearly on screen. */
export function useNear<T extends HTMLElement>(
  ref: RefObject<T | null>,
  load: () => Promise<Start<T>>,
) {
  useEffect(() => {
    const target = ref.current;
    if (!target) return;
    const abort = new AbortController();
    const observer = new IntersectionObserver(
      async ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        const start = await load();
        if (!abort.signal.aborted) start(target, abort.signal);
      },
      { rootMargin: "800px 0px" },
    );
    observer.observe(target);
    return () => {
      abort.abort();
      observer.disconnect();
    };
  }, [ref, load]);
}
