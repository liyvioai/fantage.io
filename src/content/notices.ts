export const NOT_FOUND = {
  eyebrow: "404",
  title: "This page doesn't exist.",
  body: "The link may be old, or the address has a typo.",
  action: "Back to the homepage",
} as const;

export const CRASHED = {
  title: "Something went wrong.",
  body: "The page could not be shown. Trying again often helps.",
  action: "Try again",
} as const;

/** `body` is a placeholder until the real text is written. */
export const LEGAL_PAGES = {
  privacy: { eyebrow: "Legal", title: "Privacy", body: "[PRIVACY POLICY]" },
  terms: { eyebrow: "Legal", title: "Terms", body: "[TERMS]" },
} as const;
