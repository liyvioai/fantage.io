import { z } from "zod";

/** How a visitor arrived. The cookie keeps the first and the latest one. */
const UTM = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
] as const;

const text = z.string().optional();
const touchSchema = z.object({
  at: z.string(),
  landing: z.string(),
  referrer: text,
  utm_source: text,
  utm_medium: text,
  utm_campaign: text,
  utm_term: text,
  utm_content: text,
});
const attributionSchema = z.object({ first: touchSchema, last: touchSchema });

export type Touch = z.infer<typeof touchSchema>;
export type Attribution = z.infer<typeof attributionSchema>;

export const ATTRIBUTION_COOKIE = "fantage_attribution";
const MAX_COOKIE_LENGTH = 2000;

/** Where a visitor came from, without the query: it can hold private data. */
function externalPage(referrer: string | null, host: string) {
  if (!referrer || !URL.canParse(referrer)) return null;
  const url = new URL(referrer);
  return url.host === host ? null : url.origin + url.pathname;
}

export function readTouch(url: URL, referrer: string | null, now: Date): Touch {
  const touch: Touch = { at: now.toISOString(), landing: url.pathname };
  const from = externalPage(referrer, url.host);
  if (from) touch.referrer = from;
  for (const key of UTM) {
    const value = url.searchParams.get(key);
    if (value) touch[key] = value;
  }
  return touch;
}

/** Returns `saved` itself when this visit adds nothing new. */
export function addTouch(saved: Attribution | null, touch: Touch): Attribution {
  if (!saved) return { first: touch, last: touch };
  const isCampaign = UTM.some((key) => touch[key]);
  return isCampaign ? { ...saved, last: touch } : saved;
}

/** Shortens long values until the cookie is small enough. */
export function serializeAttribution(attribution: Attribution): string {
  for (const length of [100, 50, 25]) {
    const json = JSON.stringify(attribution, (_, value: unknown) =>
      typeof value === "string" ? value.slice(0, length) : value,
    );
    const cookie = Buffer.from(json).toString("base64url");
    if (cookie.length <= MAX_COOKIE_LENGTH) return cookie;
  }
  return "";
}

/** Null for a missing or broken cookie. */
export function parseAttribution(cookie = ""): Attribution | null {
  try {
    const json = Buffer.from(cookie, "base64url").toString();
    return attributionSchema.parse(JSON.parse(json));
  } catch {
    return null;
  }
}

/**
 * Cal.com keeps these with a booking and sends them back in its webhook. Its
 * values are short, so every field gets a key of its own: `first_utm_source`.
 */
export function toBookingMetadata({ first, last }: Attribution) {
  const fields = (name: string, touch: Touch) =>
    Object.entries(touch).map(([key, value]) => [`${name}_${key}`, value]);
  return Object.fromEntries([
    ...fields("first", first),
    ...fields("last", last),
  ]) as Record<string, string>;
}

export function fromBookingMetadata(
  metadata: Record<string, unknown>,
): Attribution | null {
  const touch = (name: string) =>
    Object.fromEntries(
      Object.entries(metadata)
        .filter(([key]) => key.startsWith(`${name}_`))
        .map(([key, value]) => [key.slice(name.length + 1), value]),
    );
  const result = attributionSchema.safeParse({
    first: touch("first"),
    last: touch("last"),
  });
  return result.success ? result.data : null;
}
