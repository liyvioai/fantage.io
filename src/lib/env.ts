import "server-only";
import { z } from "zod";

const text = z.string().min(1).optional();
const url = z.url().optional();

/** Every vendor is optional: a missing variable turns that feature off. */
const schema = z.object({
  NEXT_PUBLIC_SITE_URL: z.url().default("https://fantage.io"),

  // Leads
  RESEND_API_KEY: text,
  LEAD_FROM_EMAIL: z.email().optional(),
  LEAD_NOTIFY_EMAIL: z.email().optional(),
  LEAD_WEBHOOK_URL: url,
  LEAD_WEBHOOK_SECRET: text,
  SLACK_WEBHOOK_URL: url,

  // Booking
  NEXT_PUBLIC_CAL_LINK: text,
  CAL_WEBHOOK_SECRET: text,

  // Analytics
  NEXT_PUBLIC_POSTHOG_KEY: text,
  NEXT_PUBLIC_POSTHOG_HOST: url,
  NEXT_PUBLIC_GTM_ID: text,
});

export type Env = z.infer<typeof schema>;

/** An empty value (`KEY=`) counts as missing. */
export function parseEnv(source: Record<string, string | undefined>): Env {
  const present = Object.entries(source).filter(([, value]) => value !== "");
  const result = schema.safeParse(Object.fromEntries(present));
  if (!result.success) {
    throw new Error(
      `Invalid environment variables:\n${z.prettifyError(result.error)}`,
    );
  }
  return result.data;
}

export const env = parseEnv(process.env);
