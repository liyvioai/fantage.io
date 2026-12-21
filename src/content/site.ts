export const SITE = {
  name: "Fantage",
  email: "hello@fantage.io",
  tagline: "AI systems & custom software for growing businesses",
  title: "Fantage: AI systems & custom software for growing businesses",
  description:
    "AI agents, automations, apps, websites and custom software that answer every customer, reach thousands more and run the busywork, so revenue keeps climbing.",
} as const;

export const NAV = [
  { label: "What we build", href: "#build" },
  { label: "How it works", href: "#how" },
  { label: "Results", href: "#results" },
  { label: "About", href: "#about" },
] as const;

export const FOOTER_NAV = [...NAV, { label: "FAQ", href: "#faq" }] as const;

export const LEGAL = [
  { label: "Privacy", href: "/privacy", placeholder: "[PRIVACY POLICY]" },
  { label: "Terms", href: "/terms", placeholder: "[TERMS]" },
] as const;

export const PRIMARY_CTA = "Boost my business";
