"use server";

import { checkBotId } from "botid/server";
import { cookies } from "next/headers";
import type { ContactField } from "@/content/contact";
import { messageSchema, submitLead } from "@/lib/leads";
import {
  ATTRIBUTION_COOKIE,
  parseAttribution,
  toBookingMetadata,
} from "@/lib/leads/attribution";

export type ContactState = {
  status: "idle" | "invalid" | "failed" | "sent";
  invalid?: ContactField[];
  /** What was typed, to fill the form again. */
  values?: Partial<Record<ContactField, string>>;
};

const readAttribution = async () =>
  parseAttribution((await cookies()).get(ATTRIBUTION_COOKIE)?.value);

/** BotID only works on Vercel. */
const isBot = async () =>
  process.env.VERCEL === "1" && (await checkBotId()).isBot;

export async function sendMessage(
  _previous: ContactState,
  form: FormData,
): Promise<ContactState> {
  // People cannot see this field. Bots fill it in, and learn nothing from us.
  if (form.get("website")) return { status: "sent" };

  const text = (name: ContactField) => String(form.get(name) ?? "");
  const values = {
    name: text("name"),
    email: text("email"),
    business: text("business"),
    problem: text("problem"),
  };
  const message = messageSchema.safeParse(values);
  if (!message.success) {
    const invalid = message.error.issues.map(({ path }) => path[0]);
    return { status: "invalid", invalid: invalid as ContactField[], values };
  }
  if (await isBot()) return { status: "failed", values };

  const { ok } = await submitLead({
    ...message.data,
    source: "form",
    attribution: await readAttribution(),
  });
  return ok ? { status: "sent" } : { status: "failed", values };
}

/** The attribution cookie is out of reach for scripts, so the calendar asks. */
export async function getBookingMetadata() {
  const attribution = await readAttribution();
  return attribution ? toBookingMetadata(attribution) : {};
}
