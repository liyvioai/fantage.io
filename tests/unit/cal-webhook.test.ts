import { createHmac } from "node:crypto";
import { beforeEach, expect, it, vi } from "vitest";
import { POST } from "@/app/api/webhooks/cal/route";
import { submitLead } from "@/lib/leads";

vi.mock("@/lib/env", () => ({ env: { CAL_WEBHOOK_SECRET: "secret" } }));
vi.mock("@/lib/leads", () => ({ submitLead: vi.fn() }));

const booking = {
  triggerEvent: "BOOKING_CREATED",
  payload: {
    uid: "cal_1",
    startTime: "2026-12-24T09:00:00Z",
    attendees: [{ name: "Sara", email: "sara@example.com" }],
    responses: { notes: { label: "Notes", value: "Missed calls" } },
    metadata: {
      first_at: "2026-12-20T10:00:00Z",
      first_landing: "/",
      first_utm_source: "google",
      last_at: "2026-12-21T10:00:00Z",
      last_landing: "/",
    },
  },
};

const send = (event: unknown, secret = "secret") => {
  const body = JSON.stringify(event);
  const signature = createHmac("sha256", secret).update(body).digest("hex");
  return POST(
    new Request("https://fantage.io/api/webhooks/cal", {
      method: "POST",
      headers: { "X-Cal-Signature-256": signature },
      body,
    }),
  );
};

beforeEach(() => {
  vi.mocked(submitLead).mockReset().mockResolvedValue({ ok: true });
});

it("turns a booking into a lead with its attribution", async () => {
  expect((await send(booking)).status).toBe(200);
  expect(submitLead).toHaveBeenCalledWith({
    source: "booking",
    name: "Sara",
    email: "sara@example.com",
    business: "",
    problem: "Missed calls",
    booking: { id: "cal_1", startsAt: "2026-12-24T09:00:00Z" },
    attribution: expect.objectContaining({
      first: expect.objectContaining({ utm_source: "google" }),
    }),
  });
});

it("refuses a message that Cal.com did not sign", async () => {
  expect((await send(booking, "guess")).status).toBe(401);
  expect(submitLead).not.toHaveBeenCalled();
});

it("ignores other events", async () => {
  expect((await send({ triggerEvent: "PING" })).status).toBe(200);
  expect(submitLead).not.toHaveBeenCalled();
});

it("asks Cal.com to try again when the lead was not kept", async () => {
  vi.mocked(submitLead).mockResolvedValue({ ok: false });
  expect((await send(booking)).status).toBe(503);
});
