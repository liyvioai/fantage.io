/** The six machines under the shop, from left to right. */
export const MACHINES = [
  { name: "Websites", job: "bring customers in." },
  { name: "AI agents", job: "close the sale." },
  { name: "Mobile apps", job: "bring them back." },
  { name: "Automations", job: "cut the cost." },
  { name: "Custom software", job: "runs the work." },
  { name: "Dashboards", job: "show the profit." },
] as const;

/** `slug` is the future /services/[slug] page. */
export const SERVICES = [
  {
    slug: "ai-lead-engine",
    title: "AI Lead Engine",
    body: "Replies, qualifies and follows up on every lead across WhatsApp, Instagram and your website.",
  },
  {
    slug: "ai-receptionist",
    title: "AI Receptionist",
    body: "Answers, books and reminds, day and night.",
  },
  {
    slug: "automations",
    title: "Automations",
    body: "Your tools talk to each other. The busywork runs itself.",
  },
  {
    slug: "erp-dashboards",
    title: "ERP & Dashboards",
    body: "Orders, stock, staff and customers in one place.",
  },
  {
    slug: "mobile-apps",
    title: "Mobile Apps",
    body: "For your customers or your team, built to your process.",
  },
  {
    slug: "websites",
    title: "Websites that sell",
    body: "Fast, modern sites that turn visitors into inquiries and send them straight into your system.",
  },
] as const;
