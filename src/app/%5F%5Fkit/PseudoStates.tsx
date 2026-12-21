"use client";

import { useEffect } from "react";

const STATES = [
  [/:hover\b/g, ".is-hover"],
  [/:active\b/g, ".is-active"],
  [/:focus-visible\b/g, ".is-focus"],
] as const;

/**
 * Lets the kit show hover, press and focus side by side. It copies the page's
 * real CSS rules and swaps each pseudo-class for a class, so the kit cannot
 * drift from the components.
 */
export function PseudoStates() {
  useEffect(() => {
    const forced = [...document.styleSheets]
      .flatMap((sheet) => [...sheet.cssRules])
      .flatMap((rule) => {
        const css = STATES.reduce(
          (text, [pattern, className]) => text.replace(pattern, className),
          rule.cssText,
        );
        return css === rule.cssText ? [] : [css];
      });

    const style = document.createElement("style");
    style.textContent = forced.join("\n");
    document.head.append(style);
    return () => style.remove();
  }, []);

  return null;
}
