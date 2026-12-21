import type { ContactState } from "@/features/contact/actions";

/** Every event the site can send, with its properties. */
export type Events = {
  cta_click: { location: string; label: string };
  nav_click: { target: string };
  power_toggle: { on: boolean; auto: boolean };
  industry_select: { industry: string; source: "chip" | "island" | "auto" };
  diagnose_pick: { problem: string };
  calculator_change: { leads: number; pct: number; value: number };
  faq_open: { question: string };
  section_view: { id: string };
  booking_open: Record<string, never>;
  booking_complete: Record<string, never>;
  contact_submit: { status: ContactState["status"] };
  scene_ready: { ms: number; quality: string };
  scene_fallback: { reason: string };
  web_vital: { name: string; value: number };
};

type Send = <Name extends keyof Events>(
  name: Name,
  properties: Events[Name],
) => void;

let send: Send | null = null;

/** Called with the vendors after consent, and with null when it is withdrawn. */
export const setSender = (next: Send | null) => {
  send = next;
};

/** Does nothing until the visitor has agreed to analytics. */
export const track: Send = (name, properties) => send?.(name, properties);
