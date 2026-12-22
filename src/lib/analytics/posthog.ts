import "server-only";
import { PostHog } from "posthog-node";
import { env } from "@/lib/env";

let client: PostHog | undefined;

/** The server's PostHog client, or null when it is not set up. */
export function posthog() {
  const { NEXT_PUBLIC_POSTHOG_KEY: key, NEXT_PUBLIC_POSTHOG_HOST: host } = env;
  if (!key || !host) return null;
  client ??= new PostHog(key, { host });
  return client;
}
