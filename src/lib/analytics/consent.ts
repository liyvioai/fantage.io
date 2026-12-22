import { useSyncExternalStore } from "react";

/** What a visitor allows. Nothing is allowed until they choose. */
export type Consent = { analytics: boolean; marketing: boolean };

const COOKIE = "fantage_consent";
const ONE_YEAR = 60 * 60 * 24 * 365;
const CHANGED = "fantage:consent";

/** The cookie holds the allowed purposes, or `none`. Empty means no choice yet. */
const readCookie = () =>
  document.cookie
    .split("; ")
    .find((part) => part.startsWith(`${COOKIE}=`))
    ?.slice(COOKIE.length + 1) ?? "";

const subscribe = (onChange: () => void) => {
  window.addEventListener(CHANGED, onChange);
  return () => window.removeEventListener(CHANGED, onChange);
};

export function saveConsent({ analytics, marketing }: Consent) {
  const allowed = [analytics && "analytics", marketing && "marketing"];
  const value = allowed.filter(Boolean).join(".") || "none";
  const secure = window.location.protocol === "https:" ? "; secure" : "";
  // biome-ignore lint/suspicious/noDocumentCookie: Safari and Firefox have no Cookie Store yet
  document.cookie = `${COOKIE}=${value}; path=/; max-age=${ONE_YEAR}; samesite=lax${secure}`;
  window.dispatchEvent(new Event(CHANGED));
}

/** Null until the visitor has chosen. */
export function useConsent(): Consent | null {
  const value = useSyncExternalStore(subscribe, readCookie, () => "");
  if (!value) return null;
  return {
    analytics: value.includes("analytics"),
    marketing: value.includes("marketing"),
  };
}
