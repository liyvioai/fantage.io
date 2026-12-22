import { PRIMARY_CTA } from "./site";

/** The words that a PostHog flag can replace: see lib/hero-copy.ts. */
export type HeroCopyText = {
  headline: [string, string];
  sub: string;
  cta: string;
};

export const HERO_COPY: HeroCopyText = {
  headline: ["You run the business.", "We build what grows it."],
  sub: "Go-to-market, marketing, websites, AI and software, built as one system. More customers in, lower costs, more profit left over.",
  cta: PRIMARY_CTA,
};

export const HERO = { secondaryCta: "See the system" } as const;

/** What happens between closing time and the next morning. */
export const NIGHT = {
  closing: {
    title: "Demand doesn't keep office hours.",
    body: "People look, compare and decide while you serve someone else, drive home or sleep.",
  },
  missed: {
    title: "Most of it leaks away.",
    body: "A slow page here, a late answer there, one step too many. Out of 1,000 people who want what you sell, only a few ever pay.",
    note: "Example numbers",
  },
  room: {
    title: "So we build the machine underneath.",
    body: "One system, from the first ad to the last invoice. Strategy, marketing, sales and software share the same data and work on the same number: your profit.",
  },
  machines: { title: "Six parts, one system" },
  vault: {
    title: "It all ends in one place.",
    body: "More people buy. More of them come back. Every order costs less to handle. What's left over is yours.",
  },
  morning: {
    title: "You slept. The business grew.",
    body: "Pick a business, then switch its system off and on.",
    question: "Which business?",
    other: "Something else",
    note: "Simulated numbers, for an example business",
  },
} as const;

/** The film in words, for people who cannot see it. Only the server uses it. */
export const SCENE_DESCRIPTION =
  "An animated 3D film of one night. It opens at dusk on a small island above the clouds, where the visitor's business stands: a restaurant, a shop, a clinic, a warehouse, a house for sale or a gym. Night falls. Customers, orders and payments rise out of the clouds, but the shop is closed, and most of them fall past it. The camera sinks below the street into a machine room, where a lever is thrown and six machines light up: go-to-market, marketing, websites and apps, AI agents, automations and custom software. Now the business writes first: green letters fly from its roof into the clouds, and customers come back from where they land. Every customer is served, and each sale drops a gold coin into the vault below, where the profit stacks up month by month. Then the sun rises over a sea of clouds, and the whole island stands in the morning light.";
