import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { env } from "@/lib/env";
import { submitLead } from "@/lib/leads";
import { fromBookingMetadata } from "@/lib/leads/attribution";

/** The parts of Cal.com's BOOKING_CREATED message that make a lead. */
const answer = z.object({ value: z.unknown() });
const bookingSchema = z.object({
  uid: z.string().min(1),
  startTime: z.string(),
  attendees: z.array(z.object({ name: z.string(), email: z.email() })).min(1),
  responses: z.record(z.string(), answer.nullish()).nullish(),
  metadata: z.record(z.string(), z.unknown()).nullish(),
});
const eventSchema = z.object({
  triggerEvent: z.string(),
  payload: z.unknown(),
});

function isFromCal(body: string, signature: string | null, secret: string) {
  if (!signature) return false;
  const expected = createHmac("sha256", secret).update(body).digest("hex");
  return (
    signature.length === expected.length &&
    timingSafeEqual(Buffer.from(signature), Buffer.from(expected))
  );
}

export async function POST(request: Request) {
  const { CAL_WEBHOOK_SECRET: secret } = env;
  if (!secret) return new Response("Not set up", { status: 404 });

  const body = await request.text();
  if (!isFromCal(body, request.headers.get("x-cal-signature-256"), secret)) {
    return new Response("Wrong signature", { status: 401 });
  }

  const event = eventSchema.safeParse(JSON.parse(body));
  if (event.data?.triggerEvent !== "BOOKING_CREATED") {
    return new Response("Ignored");
  }
  const booking = bookingSchema.safeParse(event.data.payload);
  if (!booking.success) {
    console.error("Cal.com sent a booking we cannot read.", booking.error);
    return new Response("Unknown booking format", { status: 422 });
  }

  const { uid, startTime, attendees, responses, metadata } = booking.data;
  const [guest] = attendees;
  if (!guest) return new Response("No guest", { status: 422 });
  const said = (field: string, max: number) => {
    const value = responses?.[field]?.value;
    return typeof value === "string" ? value.slice(0, max) : "";
  };
  const { ok } = await submitLead({
    source: "booking",
    name: guest.name.slice(0, 100),
    email: guest.email,
    business: said("business", 200),
    problem: said("notes", 2000),
    booking: { id: uid, startsAt: startTime },
    attribution: fromBookingMetadata(metadata ?? {}),
  });
  // Cal.com tries again after an error, so nothing gets lost.
  return new Response(ok ? "Saved" : "Not saved", { status: ok ? 200 : 503 });
}
