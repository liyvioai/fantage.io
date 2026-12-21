import "server-only";
import { z } from "zod";

const text = z.string().min(1).optional();
const url = z.url().optional();

/** Every vendor is optional: a missing variable turns that feature off. */
const variables = z.object({
  NEXT_PUBLIC_SITE_URL: z.url().default("https://fantage.io"),

  // Leads
  SUPABASE_URL: url,
  SUPABASE_SECRET_KEY: text,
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

/** Each of these features needs all of its variables. */
const TOGETHER = [
  ["SUPABASE_URL", "SUPABASE_SECRET_KEY"],
  ["RESEND_API_KEY", "LEAD_FROM_EMAIL", "LEAD_NOTIFY_EMAIL"],
  ["LEAD_WEBHOOK_URL", "LEAD_WEBHOOK_SECRET"],
  ["NEXT_PUBLIC_POSTHOG_KEY", "NEXT_PUBLIC_POSTHOG_HOST"],
] as const;

const schema = variables.superRefine((values, context) => {
  for (const names of TOGETHER) {
    const missing = names.filter((name) => !values[name]);
    if (missing.length === 0 || missing.length === names.length) continue;
    context.addIssue({
      code: "custom",
      message: `Set ${missing.join(" and ")} too, or none of ${names.join(", ")}`,
    });
  }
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
