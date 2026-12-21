/** The six machines in the hero's basement, in station order. */
export const MACHINES = [
  { name: "AI Agents", tag: "AGENTS" },
  { name: "Automations", tag: "AUTOMATION" },
  { name: "Mobile Apps", tag: "APPS" },
  { name: "Websites", tag: "WEBSITES" },
  { name: "Custom Software", tag: "SOFTWARE" },
  { name: "ERP & Dashboards", tag: "ERP" },
] as const;

export const MARQUEE = [
  "Lead follow-up",
  "AI receptionists",
  "Custom software",
  "Mobile apps",
  "ERP systems",
  "Websites",
  "Automations",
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
