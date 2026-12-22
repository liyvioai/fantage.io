import { createHash, createHmac } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Lead } from "@/lib/leads";

const { env, insert, sendEmail, captureImmediate } = vi.hoisted(() => ({
  env: {} as Record<string, string>,
  insert: vi.fn(),
  sendEmail: vi.fn(),
  captureImmediate: vi.fn(),
}));

vi.mock("@/lib/env", () => ({ env }));
vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({ from: () => ({ insert }) }),
}));
vi.mock("resend", () => ({
  Resend: class {
    emails = { send: sendEmail };
  },
}));
vi.mock("posthog-node", () => ({
  PostHog: class {
    captureImmediate = captureImmediate;
  },
}));

const steps = await import("@/lib/leads/steps");

const lead: Lead = {
  id: "0b1c",
  createdAt: "2026-12-21T10:00:00.000Z",
  source: "form",
  name: "Sara <!channel>",
  email: "Sara@Example.com",
  business: "Clinic",
  problem: "Missed calls",
  attribution: null,
};
const booked: Lead = {
  ...lead,
  source: "booking",
  booking: { id: "cal_1", startsAt: "2026-12-24T09:00:00Z" },
};

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  for (const key of Object.keys(env)) delete env[key];
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockReset().mockResolvedValue(new Response("ok"));
  insert.mockReset().mockResolvedValue({ error: null });
  sendEmail.mockReset().mockResolvedValue({ error: null });
  captureImmediate.mockReset();
});

it("does nothing without settings", async () => {
  for (const step of Object.values(steps)) expect(await step(lead)).toBe(false);
  expect(fetchMock).not.toHaveBeenCalled();
});

describe("saveLead", () => {
  beforeEach(() => {
    env.SUPABASE_URL = "https://x.supabase.co";
    env.SUPABASE_SECRET_KEY = "sb_secret_x";
  });

  it("writes the columns of the leads table", async () => {
    expect(await steps.saveLead(booked)).toBe(true);
    expect(insert).toHaveBeenCalledWith(
      expect.objectContaining({
        id: "0b1c",
        source: "booking",
        booking_id: "cal_1",
        meeting_at: "2026-12-24T09:00:00Z",
      }),
    );
  });

  it("accepts a booking that is already there, and no other error", async () => {
    insert.mockResolvedValue({ error: { code: "23505" } });
    expect(await steps.saveLead(booked)).toBe(true);
    insert.mockResolvedValue({ error: { code: "42501" } });
    await expect(steps.saveLead(booked)).rejects.toEqual({ code: "42501" });
  });
});

describe("emails", () => {
  beforeEach(() => {
    env.RESEND_API_KEY = "re_x";
    env.LEAD_FROM_EMAIL = "site@fantage.io";
    env.LEAD_NOTIFY_EMAIL = "team@fantage.io";
  });

  it("lets the team answer the lead directly", async () => {
    expect(await steps.notifyTeam(lead)).toBe(true);
    expect(sendEmail.mock.calls[0]?.[0]).toMatchObject({
      to: "team@fantage.io",
      replyTo: lead.email,
    });
  });

  it("confirms to the lead without repeating their text", async () => {
    const { render } = await import("react-email");
    await steps.confirmToLead(lead);
    const email = sendEmail.mock.calls[0]?.[0];
    expect(email.to).toBe(lead.email);
    const html = await render(email.react);
    expect(html).toContain("We got your message");
    expect(html).not.toContain(lead.problem);
    expect(html).not.toContain("Sara");
  });

  it("leaves the confirmation of a booking to Cal.com", async () => {
    expect(await steps.confirmToLead(booked)).toBe(false);
  });
});

it("signs the webhook", async () => {
  env.LEAD_WEBHOOK_URL = "https://hook.example";
  env.LEAD_WEBHOOK_SECRET = "secret";
  expect(await steps.sendWebhook(lead)).toBe(true);
  const [url, request] = fetchMock.mock.calls[0] ?? [];
  expect(url).toBe("https://hook.example");
  const body = String(request?.body);
  expect(JSON.parse(body)).toEqual(lead);
  expect(request?.headers).toMatchObject({
    "X-Fantage-Signature": createHmac("sha256", "secret")
      .update(body)
      .digest("hex"),
  });
});

it("reports a webhook that answers with an error", async () => {
  env.LEAD_WEBHOOK_URL = "https://hook.example";
  env.LEAD_WEBHOOK_SECRET = "secret";
  fetchMock.mockResolvedValue(new Response("", { status: 500 }));
  await expect(steps.sendWebhook(lead)).rejects.toThrow("HTTP 500");
});

it("keeps a lead from pinging a Slack channel", async () => {
  env.SLACK_WEBHOOK_URL = "https://slack.example";
  await steps.postToSlack(lead);
  const { text } = JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body));
  expect(text).toContain("Sara &lt;!channel&gt;");
});

it("gives analytics a hash instead of the email address", async () => {
  env.NEXT_PUBLIC_POSTHOG_KEY = "phc_x";
  env.NEXT_PUBLIC_POSTHOG_HOST = "https://ph.example";
  await steps.captureLead(lead);
  const event = captureImmediate.mock.calls[0]?.[0];
  expect(event.distinctId).toBe(
    createHash("sha256").update("sara@example.com").digest("hex"),
  );
  expect(JSON.stringify(event).toLowerCase()).not.toContain("example.com");
});
