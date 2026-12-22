import { beforeEach, describe, expect, it, vi } from "vitest";
import { messageSchema, submitLead } from "@/lib/leads";
import * as steps from "@/lib/leads/steps";

vi.mock("@/lib/leads/steps", () => ({
  saveLead: vi.fn(),
  notifyTeam: vi.fn(),
  sendWebhook: vi.fn(),
  postToSlack: vi.fn(),
  confirmToLead: vi.fn(),
  captureLead: vi.fn(),
}));

const lead = {
  source: "form",
  name: "Sara",
  email: "sara@example.com",
  business: "Clinic",
  problem: "Missed calls",
  attribution: null,
} as const;

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  for (const step of Object.values(steps)) {
    vi.mocked(step).mockReset().mockResolvedValue(true);
  }
});

describe("submitLead", () => {
  it("runs every step with the same lead", async () => {
    expect(await submitLead(lead)).toEqual({ ok: true });
    const [saved] = vi.mocked(steps.saveLead).mock.calls[0] ?? [];
    expect(saved).toMatchObject(lead);
    expect(saved?.id).toMatch(/^[0-9a-f-]{36}$/);
    for (const step of Object.values(steps)) {
      expect(step).toHaveBeenCalledExactlyOnceWith(saved);
    }
  });

  it.each(Object.entries(steps))(
    "still succeeds when %s fails",
    async (_, step) => {
      vi.mocked(step).mockRejectedValue(new Error("down"));
      expect(await submitLead(lead)).toEqual({ ok: true });
    },
  );

  it("fails when nobody would ever see the lead", async () => {
    vi.mocked(steps.saveLead).mockRejectedValue(new Error("down"));
    vi.mocked(steps.notifyTeam).mockResolvedValue(false);
    vi.mocked(steps.sendWebhook).mockResolvedValue(false);
    vi.mocked(steps.postToSlack).mockResolvedValue(false);
    expect(await submitLead(lead)).toEqual({ ok: false });
  });

  it("does not wait for a step that hangs", async () => {
    vi.useFakeTimers();
    vi.mocked(steps.notifyTeam).mockReturnValue(new Promise(() => {}));
    const result = submitLead(lead);
    await vi.advanceTimersByTimeAsync(8000);
    expect(await result).toEqual({ ok: true });
    vi.useRealTimers();
  });
});

describe("messageSchema", () => {
  const { name, email, business, problem } = lead;
  const message = { name, email, business, problem };

  it("trims what people type", () => {
    const parsed = messageSchema.parse({ ...message, email: " a@b.co " });
    expect(parsed.email).toBe("a@b.co");
  });

  it.each([
    { name: "  " },
    { email: "sara@example" },
    { business: "" },
    { problem: "x".repeat(2001) },
  ])("refuses %o", (change) => {
    expect(messageSchema.safeParse({ ...message, ...change }).success).toBe(
      false,
    );
  });
});
