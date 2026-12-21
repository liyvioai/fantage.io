import { PRIMARY_CTA, SITE } from "./site";

/** The words that a PostHog flag can replace: see lib/hero-copy.ts. */
export type HeroCopyText = {
  headline: [string, string];
  promise: string;
  sub: string;
  cta: string;
};

export const HERO_COPY: HeroCopyText = {
  headline: ["You run", "the business."],
  promise: "We build",
  sub: SITE.description,
  cta: PRIMARY_CTA,
};

export const HERO = {
  /** The end of the headline. The letters of "grows" move with the profit. */
  promiseEnd: "what grows it.",
  chipsLabel: "See it run your business",
  otherChip: "Something else",
  secondaryCta: "See how it works",
  proof: ["Priced per project", "1 month free maintenance"],
  offNote:
    "Sales come in, but missed customers and manual work eat the profit.",
} as const;

/** The hero in words, for people who cannot see it. Only the server uses it. */
export const SCENE_DESCRIPTION =
  "Animated 3D diorama of a floating island at night above a city of lights. On the island stands the visitor's business, recognizable by its shape alone: a bistro with a terrace and a delivery scooter, a fashion boutique with mannequins, a clinic with an ambulance, a warehouse with a truck and a forklift, a house for sale, or a gym with runners on treadmills. In the concrete basement below runs the system Fantage builds: an emerald core wired to six machines for AI agents, automations, mobile apps, websites, custom software and ERP dashboards. At the bottom, a vault where gold coin stacks chart net profit month by month. Without Fantage, staff answer one message in three, only the nearest streets know the business, and the months slide into a loss. With Fantage switched on, emerald signals reach out across the city, lights turn emerald street by street as new customers are reached, and the vault stacks higher every month.";
