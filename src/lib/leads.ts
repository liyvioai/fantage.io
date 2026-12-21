import "server-only";
import { z } from "zod";
import type { Attribution } from "./attribution";
import {
  captureLead,
  confirmToLead,
  notifyTeam,
  postToSlack,
  saveLead,
  sendWebhook,
} from "./lead-steps";

const line = (max: number) => z.string().trim().min(1).max(max);

/** What a visitor types. The same limits are on the form and in the database. */
export const messageSchema = z.object({
  name: line(100),
  email: z.string().trim().pipe(z.email().max(254)),
  business: line(200),
  problem: line(2000),
});

export type Lead = z.infer<typeof messageSchema> & {
  id: string;
  createdAt: string;
  source: "form" | "booking";
  /** Only for a booked call. */
  booking?: { id: string; startsAt: string };
  attribution: Attribution | null;
};

/** Does one thing with a lead. False when that feature is not set up. */
export type LeadStep = (lead: Lead) => Promise<boolean>;

/** Any one of these is enough: somebody will see the lead. */
const KEEP = { saveLead, notifyTeam, sendWebhook, postToSlack };
const EXTRA = { confirmToLead, captureLead };

const STEP_TIMEOUT = 8000;

const timeout = () =>
  new Promise<never>((_, reject) => {
    setTimeout(() => reject(new Error("Timed out")), STEP_TIMEOUT).unref();
  });

/** Runs the steps side by side. One that fails is logged and holds up nothing. */
async function runAll(steps: Record<string, LeadStep>, lead: Lead) {
  const results = Object.entries(steps).map(async ([name, step]) => {
    try {
      return await Promise.race([step(lead), timeout()]);
    } catch (error) {
      console.error(`Lead ${lead.id}: ${name} failed.`, error);
      return false;
    }
  });
  return (await Promise.all(results)).some(Boolean);
}

/** The one way in for leads, from the form and from Cal.com. */
export async function submitLead(
  input: Omit<Lead, "id" | "createdAt">,
): Promise<{ ok: boolean }> {
  const lead: Lead = {
    ...input,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  const [ok] = await Promise.all([runAll(KEEP, lead), runAll(EXTRA, lead)]);
  if (!ok) console.error(`Lead ${lead.id} was not kept anywhere.`);
  return { ok };
}
