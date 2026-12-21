import { flushSync } from "react-dom";

/**
 * Runs a state change and cross-fades every element with its own
 * `view-transition-name`. Browsers without the API just apply the change.
 */
export function crossFade(change: () => void) {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still || !document.startViewTransition) {
    change();
    return;
  }
  document.startViewTransition(() => flushSync(change));
}
