import { env } from "@/lib/env";

/** The outside services that need a yes, and are set up. */
export type Vendors = {
  posthog: { key: string; host: string } | null;
  gtm: string | null;
  /** Vercel Analytics and Speed Insights only work on Vercel. */
  vercel: boolean;
};

/** Null when there is nothing to ask for. */
export function findVendors(): Vendors | null {
  const {
    NEXT_PUBLIC_POSTHOG_KEY: key,
    NEXT_PUBLIC_POSTHOG_HOST: host,
    NEXT_PUBLIC_GTM_ID: gtm = null,
  } = env;
  const posthog = key && host ? { key, host } : null;
  const vercel = process.env.VERCEL === "1";
  return posthog || gtm || vercel ? { posthog, gtm, vercel } : null;
}
