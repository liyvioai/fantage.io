/** The way from a market to a profit. The dots in the background follow it. */
export const SYSTEM = {
  title: "Everything between your market and your profit.",
  sub: "Every dot is someone who could buy from you. We build the whole way from there to your bank account, as one system.",
  steps: "The five parts of the system",
  builds: "What we build",
} as const;

type Label = {
  text: string;
  /** Where it is among the dots: right, up and to the front. */
  at: readonly [number, number, number];
};

type Stage = {
  id: string;
  name: string;
  title: string;
  body: string;
  builds: readonly string[];
  labels: readonly Label[];
};

/** In order. `labels` lie over the shape that the dots take. */
export const STAGES = [
  {
    id: "strategy",
    name: "Strategy",
    title: "Find the people who will pay.",
    body: "We start with your market. Who buys, what they pay today, why they would switch to you, and where you reach them.",
    builds: [
      "Market and competitor research",
      "Ideal customer profile",
      "Offer and pricing",
      "Positioning and message",
      "Go-to-market plan",
      "Launch budget and targets",
    ],
    labels: [
      { text: "Ready to buy", at: [0.5, 1.95, -0.1] },
      { text: "Interested", at: [3.4, 0.2, 2.4] },
      { text: "Not yet", at: [-3.7, -0.1, -2.6] },
    ],
  },
  {
    id: "marketing",
    name: "Marketing",
    title: "Be where they already look.",
    body: "One campaign across every channel, measured as one. The budget follows the channel that brings buyers, not clicks.",
    builds: [
      "Search and AI search",
      "Ads on Google and social",
      "Content and social media",
      "Email and outbound",
      "Landing pages",
      "Tracking and attribution",
    ],
    labels: [
      { text: "Search", at: [-1.9, 1.98, 0] },
      { text: "Ads", at: [-2.1, 1.12, 0.9] },
      { text: "Social", at: [-2.2, 0.16, -1.2] },
      { text: "Email", at: [-2.1, -0.82, 0.7] },
      { text: "Partners", at: [-2.2, -1.72, 0.2] },
      { text: "Customers", at: [3.4, 0.62, 0] },
    ],
  },
  {
    id: "sales",
    name: "Sales",
    title: "Make it easy to buy.",
    body: "A site that loads at once, an agent that answers at once, and an offer that goes out while they still want it.",
    builds: [
      "Websites and online stores",
      "AI sales agents",
      "Booking and checkout",
      "CRM and lead scoring",
      "Offers and follow-up",
      "Sales automation",
    ],
    labels: [{ text: "Orders", at: [3.7, 1.9, 0.6] }],
  },
  {
    id: "loyalty",
    name: "Loyalty",
    title: "Give them a reason to return.",
    body: "The second sale costs you far less than the first. An app, a reward and a reminder at the right moment bring it in.",
    builds: [
      "Mobile apps",
      "Rewards and memberships",
      "Reminders and win-back",
      "Reviews and referrals",
    ],
    labels: [
      { text: "First order", at: [-2.35, 0.45, 0.4] },
      { text: "Orders again", at: [2.1, 0.5, 1.4] },
      { text: "Brings a friend", at: [2.9, 1.5, -0.6] },
    ],
  },
  {
    id: "operations",
    name: "Operations",
    title: "Keep more of every sale.",
    body: "Orders, stock, invoices and reports run themselves. You see what every sale costs, and what it leaves you.",
    builds: [
      "Automations",
      "Custom software",
      "ERP and inventory",
      "Dashboards",
      "Integrations",
      "Reporting",
    ],
    labels: [
      { text: "Costs", at: [-4.1, 1.15, 0.75] },
      { text: "Profit", at: [3.96, 1.95, 0] },
    ],
  },
] as const satisfies readonly Stage[];
