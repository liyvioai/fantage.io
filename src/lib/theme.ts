const KEY = "theme";

/** Runs before the first paint, so a dark page never flashes white. */
export const RESTORE_THEME = `try{if(localStorage.${KEY}==="dark")document.documentElement.dataset.theme="dark"}catch{}`;

export const isDark = () => document.documentElement.dataset.theme === "dark";

export function setDark(dark: boolean) {
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  try {
    localStorage[KEY] = dark ? "dark" : "light";
  } catch {
    // Without storage the choice lasts until the next page.
  }
}

/** Calls back after every change of the theme. */
export function onTheme(changed: () => void) {
  const observer = new MutationObserver(changed);
  observer.observe(document.documentElement, {
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}
