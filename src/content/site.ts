export const SITE = {
  name: "Fantage",
  email: "hello@fantage.io",
  tagline: "Growth systems for ambitious businesses",
  title: "Fantage: AI, apps and software that grow your profit",
  description:
    "Websites, AI agents, apps, automations and custom software, built as one system that brings customers in, lowers your costs and leaves more profit.",
} as const;

export const NAV = [
  { label: "What we build", href: "#build" },
  { label: "How it works", href: "#how" },
  { label: "Results", href: "#results" },
  { label: "About", href: "#about" },
] as const;

export const FOOTER_NAV = [...NAV, { label: "FAQ", href: "#faq" }] as const;

export const FOOTER = {
  statement: "The business is yours. We build the machine underneath.",
  place: "Working remotely with businesses worldwide",
} as const;

export const LEGAL = [
  { label: "Privacy", href: "/privacy", placeholder: "[PRIVACY POLICY]" },
  { label: "Terms", href: "/terms", placeholder: "[TERMS]" },
] as const;

export const PRIMARY_CTA = "Boost my business";
