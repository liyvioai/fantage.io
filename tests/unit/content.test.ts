import { expect, it } from "vitest";
import { isFinal } from "@/lib/placeholder";
import { securityHeaders } from "@/lib/security-headers";

it("tells real copy from placeholders", () => {
  expect(isFinal("We work remotely with businesses worldwide.")).toBe(true);
  expect(isFinal("Most systems go live in [X] weeks.")).toBe(false);
});

it("only allows the services that are set up", () => {
  const policy = (vendors: Parameters<typeof securityHeaders>[0]) =>
    securityHeaders(vendors).find(({ key }) => key.endsWith("Report-Only"))
      ?.value ?? "";
  expect(policy({})).not.toContain("googletagmanager");
  expect(policy({ tagManager: "GTM-1" })).toContain("googletagmanager");
  expect(policy({ posthogHost: "https://eu.i.posthog.com" })).toContain(
    "connect-src 'self' https://eu.i.posthog.com",
  );
  expect(policy({})).not.toContain("unsafe-eval");
});
