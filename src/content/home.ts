export const LEAK = {
  eyebrow: "The real problem",
  title: "Your leads aren't the problem.",
  accent: "The leaks are.",
  sub: "Most businesses lose customers between the first message and the follow-up. We close every gap with systems that never forget, never sleep and never let a lead go cold.",
  caption: "Illustration of a typical lead funnel, before and after.",
  stages: [
    { label: "Lead comes in", without: 100, with: 100 },
    { label: "Gets a fast reply", without: 52, with: 100 },
    { label: "Gets followed up", without: 24, with: 100 },
    { label: "Becomes a customer", without: 9, with: 18 },
  ],
} as const;

export const GROW = {
  title: "Grow",
  accent: "2x.",
  quiet: "Without hiring 2x.",
  stats: [
    { value: "24/7", body: "Always answering, nights and weekends included" },
    { value: "Seconds", body: "To the first reply, on every channel" },
    { value: "0", body: "Leads forgotten or left without a follow-up" },
    {
      value: "2x",
      body: "The growth target every system we build is aimed at",
    },
  ],
} as const;

export const DIAGNOSE = {
  eyebrow: "Find your fix",
  title: "What's slowing your business down?",
  sub: "Pick a problem. See exactly what we'd build for it.",
  cta: "Fix this for my business",
  problems: [
    {
      label: "Leads slip away",
      diagnosis:
        "Inquiries come in from WhatsApp, Instagram and your website, and many never hear back.",
      build:
        "An AI lead engine that replies instantly, qualifies and follows up across every channel.",
      change:
        "Every lead gets answered in seconds and followed up until they reply.",
      flow: ["New lead", "AI replies", "Follow-up", "Meeting booked"],
    },
    {
      label: "Customers wait for replies",
      diagnosis:
        "Your team cannot reply at night, on weekends or when it is busy.",
      build:
        "An AI receptionist on WhatsApp and your website that answers, books and reminds.",
      change: "Customers get answers 24/7 and your calendar fills itself.",
      flow: ["Message", "AI answers", "Slot picked", "Booked"],
    },
    {
      label: "Too much manual work",
      diagnosis:
        "Hours lost to data entry, reports, invoices and copy-pasting between tools.",
      build:
        "Custom automations that connect your tools and run the busywork for you.",
      change:
        "Your team gets hours back every week for work that grows the business.",
      flow: ["Order in", "Auto entry", "Invoice sent", "Report ready"],
    },
    {
      label: "No system to run the business",
      diagnosis:
        "Orders, stock, staff and customers live in notebooks, chats and spreadsheets.",
      build:
        "A custom ERP or management system built around how you actually work.",
      change: "One place to see and run everything, from any device.",
      flow: ["Orders", "Stock", "Staff", "Dashboard"],
    },
    {
      label: "Weak online presence",
      diagnosis:
        "Your website or app does not bring in customers, or you do not have one yet.",
      build:
        "A fast website or mobile app designed to turn visitors into inquiries.",
      change:
        "Visitors become leads, and leads flow straight into your system.",
      flow: ["Visitor", "Website", "Inquiry", "Customer"],
    },
  ],
} as const;

export const BUILD = {
  eyebrow: "What we build",
  title: "Any software.",
  accent: "Built around you.",
  sub: "If it's a digital problem, we build the fix. Here's what that usually looks like.",
  other: {
    title: "Something else? If it's digital, we build it.",
    cta: "Tell us the problem",
  },
  chat: [
    "Hi, what are your prices?",
    "Hi! Here's our price list. Want me to book you a free consultation?",
  ],
} as const;

export const WHY = {
  eyebrow: "Why Fantage",
  title: "We're not a software house.",
  accent: "We're your growth team.",
  columns: ["A typical software house", "Fantage"],
  rows: [
    {
      them: "Waits for you to send a brief",
      us: "Finds your problem before you ask",
    },
    { them: "Charges for hours", us: "Builds systems that pay for themselves" },
    {
      them: "Hands over and disappears",
      us: "1 month free maintenance, 2 months managed",
    },
    { them: "Talks about features", us: "Measures leads, time and revenue" },
  ],
} as const;

export const PROCESS = {
  eyebrow: "How it works",
  title: "From first call to",
  accent: "more customers.",
  steps: [
    {
      title: "A 20-minute call",
      body: "We find exactly where you lose customers and time.",
    },
    {
      title: "A plan and a price",
      body: "A clear plan of what we will build, with a fixed price agreed up front.",
    },
    {
      title: "Build",
      body: "Your system goes live in weeks, built around how you work.",
    },
    {
      title: "Grow",
      body: "We maintain, measure and improve it with you after launch.",
    },
  ],
} as const;

export const CALCULATOR = {
  eyebrow: "Lost leads calculator",
  title: "How much are lost leads costing you?",
  note: "Estimate assumes 1 in 5 recovered leads becomes a customer.",
  cta: "Stop the leak",
} as const;

export const RESULTS = {
  eyebrow: "Results",
  title: "Results,",
  accent: "not promises.",
  cases: [
    {
      id: "case-1",
      client: "[CLIENT NAME] · [INDUSTRY] · [COUNTRY]",
      result: "[RESULT]",
      body: "[What we built, and what changed in numbers.]",
    },
    {
      id: "case-2",
      client: "[CLIENT NAME] · [INDUSTRY] · [COUNTRY]",
      result: "[RESULT]",
      body: "[What we built, and what changed in numbers.]",
    },
  ],
} as const;

export const ABOUT = {
  eyebrow: "About",
  title: "Two founders.",
  accent: "No handoffs.",
  sub: "Fantage is run by its two co-founders. The people who scope your system are the people who build it, and they stay with it after launch.",
  points: [
    "Priced per project, agreed before we build",
    "1 month free maintenance, 2 months managed",
    "We work remotely with businesses worldwide",
  ],
} as const;

export const CONTACT = {
  eyebrow: "Ready when you are",
  title: "Stop losing leads.",
  accent: "Start growing.",
  sub: "Book a free 20-minute call. We'll show you exactly where customers slip away, and what we'd build to fix it.",
} as const;
