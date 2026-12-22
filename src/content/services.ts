/** The six machines under the shop, from left to right. */
export const MACHINES = [
  { name: "Go-to-market", job: "finds your buyers." },
  { name: "Marketing", job: "brings them in." },
  { name: "Websites and apps", job: "turn them into customers." },
  { name: "AI agents", job: "sell while you sleep." },
  { name: "Automations", job: "cut the cost." },
  { name: "Custom software", job: "shows the profit." },
] as const;

/** `slug` is the future /services/[slug] page. */
export const SERVICES = [
  {
    slug: "go-to-market",
    title: "Go-to-market strategy",
    body: "Market research, ideal customers, offer, price and a launch plan with a budget and targets.",
  },
  {
    slug: "go-to-market-engineering",
    title: "Go-to-market engineering",
    body: "Systems that find leads, reach out, answer, book, invoice and report, so you grow without a new hire for every new task.",
  },
  {
    slug: "marketing",
    title: "Marketing engine",
    body: "Search, ads, social, email and outbound, run as one campaign and measured down to the sale.",
  },
  {
    slug: "websites",
    title: "Websites that sell",
    body: "Fast, modern sites and stores that turn visitors into orders and send them straight into your system.",
  },
  {
    slug: "ai-sales-agents",
    title: "AI sales agents",
    body: "Answer, qualify, book and follow up across WhatsApp, Instagram and your website, day and night.",
  },
  {
    slug: "mobile-apps",
    title: "Mobile apps",
    body: "For your customers or your team, built to your process.",
  },
  {
    slug: "automations",
    title: "Automations",
    body: "Your tools talk to each other. The busywork runs itself.",
  },
  {
    slug: "erp-dashboards",
    title: "ERP and dashboards",
    body: "Orders, stock, staff, customers and profit in one place.",
  },
] as const;
