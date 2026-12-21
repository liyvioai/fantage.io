import type { IconName } from "@/components/ui/Icon";

export type Industry = {
  chip: string;
  icon: IconName;
  /** Starting revenue per month in the simulation, in USD. */
  revenue: number;
  /** The business as a noun, for sentences. */
  noun: string;
  /** From wanting it to paying for it: where customers get lost. */
  path: readonly [string, string, string, string];
  /** What each of the six machines does for this business, in their order. */
  descriptions: readonly [string, string, string, string, string, string];
};

export const INDUSTRIES = [
  {
    chip: "Restaurant",
    icon: "restaurant",
    revenue: 18000,
    noun: "restaurant",
    path: [
      "Look for a place to eat",
      "Open your menu",
      "Try to book or order",
      "Sit down and pay",
    ],
    descriptions: [
      "A menu people find first and order from directly",
      "Takes the order, suggests dessert and confirms the table",
      "Your own ordering app, with zero commission",
      "Every order reaches the kitchen, the bill and the books by itself",
      "Stock that counts down with every plate sold",
      "Margin by dish, branch and hour",
    ],
  },
  {
    chip: "Retail",
    icon: "retail",
    revenue: 26000,
    noun: "shop",
    path: ["Want what you sell", "Find your shop", "Fill a cart", "Pay"],
    descriptions: [
      "An online store that sells around the clock",
      "Finds the right size, offers a match and takes the payment",
      "A loyalty app that gives them a reason to return",
      "Order, invoice and courier, without typing",
      "One inventory across every channel",
      "Margin per product, live",
    ],
  },
  {
    chip: "Clinic",
    icon: "clinic",
    revenue: 30000,
    noun: "clinic",
    path: ["Need a doctor", "Find your clinic", "Ask for a time", "Show up"],
    descriptions: [
      "A site that turns a search into a booking",
      "Answers, books and fills the gaps in your calendar",
      "Patients book and pay from their phone",
      "Reminders and invoices go out by themselves",
      "Records, billing and rosters in one place",
      "Revenue per doctor and room, every morning",
    ],
  },
  {
    chip: "Logistics",
    icon: "logistics",
    revenue: 64000,
    noun: "warehouse",
    path: [
      "Need something moved",
      "Ask for a quote",
      "Hear back in time",
      "Book the load",
    ],
    descriptions: [
      "A client portal that wins the next load",
      "Quotes in seconds, day and night",
      "A driver app with proof of delivery",
      "From order to invoice with zero typing",
      "A dispatch board for every truck",
      "Cost and profit per route, per day",
    ],
  },
  {
    chip: "Real estate",
    icon: "real-estate",
    revenue: 42000,
    noun: "agency",
    path: [
      "Look for a home",
      "See your listing",
      "Ask for a viewing",
      "Make an offer",
    ],
    descriptions: [
      "Listing pages that capture buyers",
      "Qualify every lead before you call",
      "Clients browse listings and book viewings",
      "Follow-ups that never fall through",
      "A CRM built around your listings",
      "Pipeline value, agent by agent",
    ],
  },
  {
    chip: "Gym",
    icon: "gym",
    revenue: 15000,
    noun: "gym",
    path: ["Want to get fit", "Look at your plans", "Try a class", "Join"],
    descriptions: [
      "A plans page that sells memberships",
      "Answer questions, offer a trial and sign people up",
      "Class booking and QR check-in",
      "Renewals and payments chase themselves",
      "Members, plans and payments in one place",
      "Churn and revenue at a glance",
    ],
  },
] as const satisfies readonly Industry[];
