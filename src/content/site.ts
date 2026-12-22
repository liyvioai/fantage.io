export const SITE = {
  name: "Fantage",
  email: "hello@fantage.io",
  tagline: "Growth systems for ambitious businesses",
  title: "Fantage: go-to-market, AI and software that grow your profit",
  description:
    "Go-to-market strategy, marketing, websites, AI agents, apps and custom software, built as one system that brings customers in and leaves more profit.",
} as const;

export const NAV = [
  { label: "What we build", href: "#system" },
  { label: "Go-to-market", href: "#gtm" },
  { label: "Results", href: "#results" },
  { label: "How it works", href: "#how" },
  { label: "About", href: "#about" },
] as const;

export const FOOTER_NAV = [...NAV, { label: "FAQ", href: "#faq" }] as const;

export const FOOTER = {
  statement: ["The business is yours.", "We build the machine underneath."],
  sub: "Strategy, marketing, sales and software, all working on one thing: your income.",
  place: "Working remotely with businesses worldwide",
} as const;

export const LEGAL = [
  { label: "Privacy", href: "/privacy", placeholder: "[PRIVACY POLICY]" },
  { label: "Terms", href: "/terms", placeholder: "[TERMS]" },
] as const;

export const PRIMARY_CTA = "Boost my business";
