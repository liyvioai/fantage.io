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
  crowd: { stay: "stay", lost: "leave", won: "you could win back" },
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

/** Twelve months of an example business. The system goes live in month five. */
export const RESULTS = {
  title: "Results, not promises.",
  body: "Before we build, we write down where you stand. Once your system is live, we measure the same three things again.",
  live: "Your system goes live",
  month: "Month",
  from: "from",
  note: "Simulated numbers, for an example business",
  measures: [
    {
      name: "Sales",
      unit: "orders a month",
      money: false,
      months: [210, 198, 205, 190, 240, 310, 365, 420, 470, 505, 540, 580],
    },
    {
      name: "Time",
      unit: "hours of manual work a week",
      money: false,
      months: [46, 48, 47, 49, 38, 27, 20, 15, 12, 10, 9, 8],
    },
    {
      name: "Profit",
      unit: "left over every month",
      money: true,
      months: [
        6200, 5800, 5100, 4900, 7500, 11200, 14800, 18100, 21500, 24600, 27200,
        30100,
      ],
    },
  ],
} as const;

export const ABOUT = {
  title: "Two founders. No handoffs.",
  sub: "The people who scope your system are the people who build it, and they stay with it after launch. We work remotely with businesses worldwide.",
} as const;
