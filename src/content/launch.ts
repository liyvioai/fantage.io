/** Twelve weeks of a go-to-market plan, as an example. */
export const LAUNCH = {
  title: "Go-to-market, run by engineers.",
  body: "Most marketing starts with a post and a hope. We plan the whole launch, build every part of it, and move the budget each week to what sells.",
  cta: "Plan my launch",
  week: "Week",
  slider: "Week of the launch",
  budget: "Where the budget goes",
  unspent: "Nothing spent on ads yet",
  cost: "to win one customer",
  note: "Example plan with example numbers",
} as const;

/** What happens when: the first and the last week of each job. */
export const JOBS = [
  { name: "Research the market", from: 1, to: 2 },
  { name: "Set offer and price", from: 2, to: 3 },
  { name: "Build pages and tracking", from: 3, to: 5 },
  { name: "Set up CRM and AI sales agent", from: 4, to: 6 },
  { name: "Get found in search and AI answers", from: 4, to: 12 },
  { name: "Run ads on Google and social", from: 5, to: 12 },
  { name: "Email, outbound and content", from: 6, to: 12 },
  { name: "Test, cut and double down", from: 7, to: 12 },
] as const;

export const CHANNELS = ["Search", "Ads", "Email", "Social"] as const;

type Week = {
  news: string;
  /** What one new customer costs, in USD. */
  cost?: number;
  /** Percent of the budget for each channel, in their order. */
  split?: readonly [number, number, number, number];
};

export const WEEKS: readonly Week[] = [
  { news: "We talk to your buyers and check what competitors charge." },
  { news: "One group is ready to pay. The plan starts with them." },
  { news: "Offer and price are set, and so is the target." },
  { news: "The page goes live. Every visit, call and sale is counted." },
  {
    news: "First campaigns, small and on four channels at once.",
    cost: 52,
    split: [25, 25, 25, 25],
  },
  {
    news: "The AI agent answers every reply, day and night.",
    cost: 47,
    split: [28, 26, 24, 22],
  },
  {
    news: "Search brings buyers for half the price of social. The budget moves.",
    cost: 38,
    split: [41, 28, 21, 10],
  },
  {
    news: "Old contacts get an email. Some of them buy this week.",
    cost: 31,
    split: [41, 25, 27, 7],
  },
  {
    news: "Two ads do most of the work. The other six stop.",
    cost: 26,
    split: [42, 33, 19, 6],
  },
  {
    news: "A shorter checkout. More visitors finish it.",
    cost: 22,
    split: [45, 32, 18, 5],
  },
  {
    news: "The same budget now brings almost three times the customers.",
    cost: 18,
    split: [48, 31, 16, 5],
  },
  {
    news: "Now it is worth spending more, and we know where.",
    cost: 17,
    split: [50, 30, 15, 5],
  },
];
