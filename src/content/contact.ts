export const CONTACT = {
  eyebrow: "Ready when you are",
  title: "Stop losing leads.",
  accent: "Start growing.",
  sub: "Book a free 20-minute call. We'll show you exactly where customers slip away, and what we'd build to fix it.",
} as const;

export const BOOKING = {
  title: "Pick a time",
  body: "20 minutes, free. The calendar comes from Cal.com and may set its own cookies.",
  open: "Open the calendar",
} as const;

/** `error` shows under a field that is empty or wrong. */
export const CONTACT_FORM = {
  title: "Book your free call",
  body: "Tell us what slows you down. We'll reply by email to set a time.",
  fields: {
    name: { label: "Your name", error: "Please add your name." },
    email: {
      label: "Email",
      error: "Please add an email like you@company.com.",
    },
    business: { label: "Business", error: "Please add your business." },
    problem: {
      label: "What's the problem?",
      error: "Please describe the problem in a sentence or two.",
    },
  },
  submit: "Send message",
  sending: "Sending your message",
  success: {
    title: "We got your message",
    body: "Thanks for writing to Fantage. We'll reply by email to set a time.",
  },
  failure: "That didn't go through. Please try again, or email us at",
} as const;

export type ContactField = keyof typeof CONTACT_FORM.fields;
