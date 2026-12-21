import "server-only";
import { cacheLife } from "next/cache";
import { z } from "zod";
import { HERO_COPY, type HeroCopyText } from "@/content/hero";
import { posthog } from "./posthog";

const line = z.string().trim().min(1).max(200);
const payloadSchema = z
  .object({
    headline: z.tuple([line, line]),
    promise: line,
    sub: line.max(300),
    cta: line.max(40),
  })
  .partial();

/**
 * The hero's words. The PostHog flag `hero-copy` can replace any of them with
 * its JSON payload, within minutes and without a deploy. It is one answer for
 * all visitors, so the page stays static and nothing flickers.
 */
export async function getHeroCopy(): Promise<HeroCopyText> {
  "use cache";
  const client = posthog();
  if (!client) {
    cacheLife("max");
    return HERO_COPY;
  }
  cacheLife("minutes");
  try {
    const flags = await client.evaluateFlags("website");
    const { data } = payloadSchema.safeParse(flags.getFlagPayload("hero-copy"));
    return { ...HERO_COPY, ...(data as Partial<HeroCopyText>) };
  } catch (error) {
    console.error("PostHog did not answer. Using the default copy.", error);
    return HERO_COPY;
  }
}
