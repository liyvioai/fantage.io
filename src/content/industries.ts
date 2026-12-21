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
      "Who eats out near you, and the offer that fills a Tuesday",
      "Search, maps, social and ads, all pointing at your tables",
      "A menu people order from directly, and an app with zero commission",
      "Takes the order, suggests dessert and confirms the table",
      "Every order reaches the kitchen, the bill and the books by itself",
      "Stock that counts down with every plate, and margin by dish",
    ],
  },
  {
    chip: "Retail",
    icon: "retail",
    revenue: 26000,
    noun: "shop",
    path: ["Want what you sell", "Find your shop", "Fill a cart", "Pay"],
    descriptions: [
      "Which shoppers and which products are worth pushing first",
      "Search, social and ads for what you have in stock",
      "An online store that never closes, and an app with rewards",
      "Finds the right size, offers a match and takes the payment",
      "Order, invoice and courier, without typing",
      "One inventory across every channel, and margin per product",
    ],
  },
  {
    chip: "Clinic",
    icon: "clinic",
    revenue: 30000,
    noun: "clinic",
    path: ["Need a doctor", "Find your clinic", "Ask for a time", "Show up"],
    descriptions: [
      "What people near you need, and what they compare",
      "First in search and on the map when someone needs a doctor",
      "A search becomes a booking, on any phone",
      "Answers, books and fills the gaps in your calendar",
      "Reminders and invoices go out by themselves",
      "Records, billing and rosters in one place, and revenue per room",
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
      "The companies that ship your routes every week",
      "Your offer in front of their buyers, by search, email and ads",
      "A client portal that wins the next load, and an app for drivers",
      "Quotes in seconds, day and night",
      "From order to invoice with zero typing",
      "A dispatch board for every truck, and profit per route",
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
      "The streets, the buyers and the sellers worth your time",
      "A campaign for each listing, on search, social and email",
      "Listing pages that capture buyers and book viewings",
      "Qualifies every lead before you call",
      "Follow-ups that never fall through",
      "A CRM built around your listings, and the value of every deal",
    ],
  },
  {
    chip: "Gym",
    icon: "gym",
    revenue: 15000,
    noun: "gym",
    path: ["Want to get fit", "Look at your plans", "Try a class", "Join"],
    descriptions: [
      "Who lives nearby, and what gets them to start",
      "Local ads, social and search that fill the trial class",
      "A plans page that sells memberships, and an app for classes",
      "Answers questions, offers a trial and signs people up",
      "Renewals and payments chase themselves",
      "Members, plans and payments in one place, and churn at a glance",
    ],
  },
] as const satisfies readonly Industry[];
