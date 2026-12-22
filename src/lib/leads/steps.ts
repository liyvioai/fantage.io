import "server-only";
import { createHash, createHmac } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";
import { SITE } from "@/content/site";
import { LeadConfirmation } from "@/emails/LeadConfirmation";
import { LeadNotification } from "@/emails/LeadNotification";
import { posthog } from "@/lib/analytics/posthog";
import { env } from "@/lib/env";
import type { Lead, LeadStep } from "./index";

const UNIQUE_VIOLATION = "23505";

/** Adds a row to the `leads` table in Supabase. */
export const saveLead: LeadStep = async (lead) => {
  const { SUPABASE_URL: url, SUPABASE_SECRET_KEY: key } = env;
  if (!url || !key) return false;
  const supabase = createClient(url, key, { auth: { persistSession: false } });
  const { error } = await supabase.from("leads").insert({
    id: lead.id,
    created_at: lead.createdAt,
    source: lead.source,
    name: lead.name,
    email: lead.email,
    business: lead.business,
    problem: lead.problem,
    booking_id: lead.booking?.id ?? null,
    meeting_at: lead.booking?.startsAt ?? null,
    attribution: lead.attribution,
  });
  // Cal.com sends a webhook again when it is unsure. The booking is there.
  if (error && error.code !== UNIQUE_VIOLATION) throw error;
  return true;
};

const sendEmail = async (
  email: Parameters<Resend["emails"]["send"]>[0],
  key: string,
) => {
  const { error } = await new Resend(key).emails.send(email);
  if (error) throw error;
  return true;
};

export const notifyTeam: LeadStep = async (lead) => {
  const { RESEND_API_KEY: key, LEAD_FROM_EMAIL, LEAD_NOTIFY_EMAIL } = env;
  if (!key || !LEAD_FROM_EMAIL || !LEAD_NOTIFY_EMAIL) return false;
  const what = lead.booking ? "Call booked" : "New lead";
  return sendEmail(
    {
      from: `${SITE.name} <${LEAD_FROM_EMAIL}>`,
      to: LEAD_NOTIFY_EMAIL,
      replyTo: lead.email,
      subject: `${what}: ${lead.business || lead.name}`,
      react: LeadNotification({ lead }),
    },
    key,
  );
};

/** Cal.com confirms bookings itself, so this is for the form only. */
export const confirmToLead: LeadStep = async (lead) => {
  const { RESEND_API_KEY: key, LEAD_FROM_EMAIL } = env;
  if (!key || !LEAD_FROM_EMAIL || lead.booking) return false;
  return sendEmail(
    {
      from: `${SITE.name} <${LEAD_FROM_EMAIL}>`,
      to: lead.email,
      replyTo: SITE.email,
      subject: "We got your message",
      react: LeadConfirmation(),
    },
    key,
  );
};

const postJson = async (
  url: string,
  body: string,
  headers: Record<string, string> = {},
) => {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body,
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return true;
};

/** The receiver checks X-Fantage-Signature: an HMAC-SHA256 of the body, in hex. */
export const sendWebhook: LeadStep = async (lead) => {
  const { LEAD_WEBHOOK_URL: url, LEAD_WEBHOOK_SECRET: secret } = env;
  if (!url || !secret) return false;
  const body = JSON.stringify(lead);
  const signature = createHmac("sha256", secret).update(body).digest("hex");
  return postJson(url, body, { "X-Fantage-Signature": signature });
};

/** Slack reads < > & as links and mentions. */
const escapeSlack = (text: string) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const slackText = ({ name, email, business, problem, booking }: Lead) => {
  const title = booking ? `Call booked for ${booking.startsAt}` : "New lead";
  const who = [name, business, email].filter(Boolean).join(" · ");
  return [title, who, problem].filter(Boolean).join("\n");
};

export const postToSlack: LeadStep = async (lead) => {
  const { SLACK_WEBHOOK_URL: url } = env;
  if (!url) return false;
  return postJson(url, JSON.stringify({ text: escapeSlack(slackText(lead)) }));
};

/** Analytics never gets the address itself, only a hash of it. */
export const captureLead: LeadStep = async (lead) => {
  const client = posthog();
  if (!client) return false;
  const distinctId = createHash("sha256")
    .update(lead.email.toLowerCase())
    .digest("hex");
  const { first, last } = lead.attribution ?? {};
  await client.captureImmediate({
    distinctId,
    event: "lead_submitted",
    properties: {
      source: lead.source,
      first_touch: first,
      last_touch: last,
      $set_once: { first_touch: first },
    },
  });
  return true;
};
