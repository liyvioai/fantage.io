/** Go-to-market engineering: repeat work moves from people to a system. */
export const FACTORY = {
  title: "Grow your sales, not your payroll.",
  body: "Most agencies run your marketing by hand. A go-to-market engineer builds the system that runs it. The repeat work moves into that system, so you can grow without a new hire for every new task.",
  hint: "Press a job to hand it over, or to take it back.",
  jobs: "Jobs in your business",
  byHand: "By hand",
  hours: "h a week",
  total: "hours of repeat work a week",
  wages: "a month in wages for that work",
  instead: "What your people do instead",
  better: "Talk to customers, close deals and decide what comes next.",
  cta: "Build my system",
  note: "Example numbers, at $20 an hour",
} as const;

/** Hours a week: done by people, and what is left once the system does it. */
export const FACTORY_JOBS = [
  { name: "Find leads", system: "Research engine", hand: 14, left: 1 },
  { name: "Reach out", system: "Outreach system", hand: 16, left: 2 },
  { name: "Answer and qualify", system: "AI sales agent", hand: 22, left: 3 },
  { name: "Book and remind", system: "Booking system", hand: 9, left: 1 },
  { name: "Quote and invoice", system: "Automatic billing", hand: 13, left: 1 },
  { name: "Update and report", system: "Live dashboard", hand: 11, left: 1 },
] as const;
