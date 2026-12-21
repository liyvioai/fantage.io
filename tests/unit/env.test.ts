import { describe, expect, it } from "vitest";
import { parseEnv } from "@/lib/env";

describe("parseEnv", () => {
  it("accepts an environment with no vendor variables", () => {
    expect(parseEnv({})).toEqual({
      NEXT_PUBLIC_SITE_URL: "https://fantage.io",
    });
  });

  it("treats an empty value as missing", () => {
    const env = parseEnv({ RESEND_API_KEY: "", LEAD_WEBHOOK_URL: "" });
    expect(env.RESEND_API_KEY).toBeUndefined();
    expect(env.LEAD_WEBHOOK_URL).toBeUndefined();
  });

  it("names the variable that is wrong", () => {
    expect(() => parseEnv({ LEAD_WEBHOOK_URL: "not a url" })).toThrow(
      /LEAD_WEBHOOK_URL/,
    );
  });

  it("wants the variables of one feature together", () => {
    expect(() => parseEnv({ SUPABASE_URL: "https://x.supabase.co" })).toThrow(
      /Set SUPABASE_SECRET_KEY too/,
    );
  });
});
