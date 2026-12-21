import type { IconName } from "@/components/ui/Icon";

export type Industry = {
  chip: string;
  icon: IconName;
  /** Starting revenue per month in the simulation, in USD. */
  revenue: number;
  /** Ticker line when Fantage is on, and when it is off. */
  eventOn: string;
  eventOff: string;
  /** What each of the six services does for this business, in service order. */
  descriptions: readonly [string, string, string, string, string, string];
};

export const INDUSTRIES = [
  {
    chip: "Restaurant",
    icon: "restaurant",
    revenue: 18000,
    eventOn: "Order taken on WhatsApp, sent to the kitchen",
    eventOff: "Order message missed, kitchen too busy",
    descriptions: [
      "Takes orders on WhatsApp while the kitchen is busy",
      "Sends every order straight to the kitchen screen",
      "Your own ordering app, with zero commission",
      "A menu site that takes direct orders",
      "Stock that updates with every plate sold",
      "Sales by dish, branch and hour",
    ],
  },
  {
    chip: "Retail",
    icon: "retail",
    revenue: 26000,
    eventOn: "DM answered, sale closed in 2 minutes",
    eventOff: "Customer DM left on read",
    descriptions: [
      "Answers DMs and closes the sale",
      "Links order, invoice and courier",
      "A loyalty app customers actually open",
      "An online store that sells around the clock",
      "One inventory across every channel",
      "Margin per product, live",
    ],
  },
  {
    chip: "Clinic",
    icon: "clinic",
    revenue: 30000,
    eventOn: "Patient booked for 10:30 tomorrow",
    eventOff: "Booking call missed after hours",
    descriptions: [
      "Books patients on WhatsApp, even at 2 AM",
      "Sends reminders that cut no-shows",
      "Patients book and pay from their phone",
      "A site that turns visits into bookings",
      "Records, billing and rosters in one place",
      "Revenue per doctor, every morning",
    ],
  },
  {
    chip: "Logistics",
    icon: "logistics",
    revenue: 64000,
    eventOn: "Quote sent in 40 seconds, load booked",
    eventOff: "Quote request missed overnight",
    descriptions: [
      "Quotes and tracking on WhatsApp",
      "From order to invoice with zero typing",
      "A driver app with proof of delivery",
      "A client portal for bookings",
      "A dispatch board for every truck",
      "Cost per route, per day",
    ],
  },
  {
    chip: "Real estate",
    icon: "real-estate",
    revenue: 42000,
    eventOn: "Lead qualified, viewing booked",
    eventOff: "Lead waited 3 hours and went cold",
    descriptions: [
      "Qualifies every lead before you call",
      "Follow-ups that never fall through",
      "Clients browse listings and book viewings",
      "Listing pages that capture buyers",
      "A CRM built around your listings",
      "Pipeline value, agent by agent",
    ],
  },
  {
    chip: "Gym",
    icon: "gym",
    revenue: 15000,
    eventOn: "New member signed up and paid online",
    eventOff: "Pricing question went unanswered",
    descriptions: [
      "Answers pricing questions and signs up members",
      "Chases renewals automatically",
      "Class booking and QR check-in",
      "A plans page that sells memberships",
      "Members, plans and payments in one place",
      "Churn and revenue at a glance",
    ],
  },
] as const satisfies readonly Industry[];
