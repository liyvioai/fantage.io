/** Each goal, and the system we would build for it. */
export const BUILD = {
  title: "What should grow first?",
  sub: "Pick a goal. This is what we'd build for it.",
  cta: "Build this for me",
  example: "Example of a finished system",
  next: {
    title: "Go-to-market",
    when: "Coming next",
    body: "Soon we'll plan and run your launch too.",
  },
  other: {
    cta: "Tell us your plans",
  },
  goals: [
    {
      demo: "website",
      label: "More customers",
      diagnosis: "People look for what you sell and end up somewhere else.",
      build:
        "A fast website or app that gets found and turns visitors into orders.",
      change: "Every order lands straight in your system.",
    },
    {
      demo: "deals",
      label: "More sales",
      diagnosis:
        "Interest comes in from everywhere, and much of it cools down before anyone follows up.",
      build:
        "An AI sales engine that answers, qualifies, sends the offer and follows up.",
      change: "Nobody who wants to buy has to wait for you.",
    },
    {
      demo: "loyalty",
      label: "Customers who return",
      diagnosis: "You win a customer once, then never hear from them again.",
      build:
        "Your own app: order again in two taps, collect rewards, get reminded in time.",
      change: "The next sale no longer starts from zero.",
    },
    {
      demo: "chain",
      label: "Lower costs",
      diagnosis:
        "Hours go into data entry, invoices and copying between tools.",
      build: "Automations that connect your tools and run the busywork.",
      change: "Your team gets its hours back for work that earns.",
    },
    {
      demo: "dashboard",
      label: "Control over profit",
      diagnosis:
        "Orders, stock and costs live in notebooks, chats and spreadsheets.",
      build: "A custom ERP built around how you actually work.",
      change: "One place to see what you earn, what it costs and what stays.",
    },
  ],
} as const;

export type DemoName = (typeof BUILD.goals)[number]["demo"];

/** The sentence has a gap for each number the visitor can move. */
export const CALCULATOR = {
  title: "What is slipping through worth?",
  leads: { before: "Say", after: "people show interest every month." },
  percent: { before: "", after: "never hear back or give up," },
  value: { before: "and one customer brings in", after: "." },
  labels: {
    leads: "People interested",
    percent: "Lost on the way",
    value: "Value of a customer",
  },
  result: "a month you could win back",
  year: "a year",
  note: "An estimate. It assumes 1 in 5 of the people you win back becomes a customer.",
  cta: "Win it back",
} as const;

/** The four steps, each next to what we do not do. */
export const PROCESS = {
  title: "We're not a software house. We're your growth team.",
  others: "What you may be used to",
  steps: [
    {
      title: "A 20-minute call",
      body: "We find exactly where you lose customers and time, before you have to explain it.",
      them: "Waits for you to send a brief",
    },
    {
      title: "A plan and a price",
      body: "A clear plan of what we will build, with a fixed price agreed up front.",
      them: "Charges for hours",
    },
    {
      title: "Your system goes live",
      body: "In weeks, built around how you work. We measure leads, time and revenue.",
      them: "Talks about features",
    },
    {
      title: "We stay and grow it",
      body: "1 month of free maintenance, then 2 months managed with you.",
      them: "Hands over and disappears",
    },
  ],
} as const;

export type ClientCase = {
  client: string;
  place: string;
  result: string;
  body: string;
};

/** Add finished projects here, with the client's OK. They show at once. */
export const CASES: readonly ClientCase[] = [];

export const RESULTS = {
  title: "Results, not promises.",
  body: "Before we build, we write down where you stand. Once your system is live, we measure the same three things again.",
  measures: [
    { name: "Leads", body: "How many ask, and how many buy" },
    { name: "Time", body: "Hours your team spends by hand" },
    { name: "Revenue", body: "What comes in, and what stays" },
  ],
  chart: {
    title: "Profit, month by month",
    before: "Before",
    after: "Your system is live",
    note: "Simulated numbers, for an example business",
    /** Coins in each month's stack. */
    monthsBefore: [4, 3, 3, 2],
    monthsAfter: [4, 7, 10, 13, 16, 18, 19, 20],
  },
} as const;

export const ABOUT = {
  title: "Two founders. No handoffs.",
  sub: "The people who scope your system are the people who build it, and they stay with it after launch. We work remotely with businesses worldwide.",
} as const;
