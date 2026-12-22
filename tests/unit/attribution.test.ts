import { describe, expect, it } from "vitest";
import {
  addTouch,
  fromBookingMetadata,
  parseAttribution,
  readTouch,
  serializeAttribution,
  toBookingMetadata,
} from "@/lib/leads/attribution";

const NOW = new Date("2026-12-21T10:00:00Z");
const LATER = new Date("2026-12-24T10:00:00Z");
const visit = (path: string, referrer: string | null = null, at = NOW) =>
  readTouch(new URL(path, "https://fantage.io"), referrer, at);

describe("readTouch", () => {
  it("keeps utm values and where the visitor came from, and nothing else", () => {
    const touch = visit(
      "/?utm_source=google&utm_campaign=dental&email=a@b.co",
      "https://blog.example/post?token=secret",
    );
    expect(touch).toEqual({
      at: NOW.toISOString(),
      landing: "/",
      referrer: "https://blog.example/post",
      utm_source: "google",
      utm_campaign: "dental",
    });
  });

  it("ignores our own pages as a referrer", () => {
    expect(visit("/", "https://fantage.io/terms").referrer).toBeUndefined();
  });
});

describe("addTouch", () => {
  const first = addTouch(null, visit("/?utm_source=google"));

  it("counts the first visit as first and last touch", () => {
    expect(first.first).toBe(first.last);
  });

  it("changes nothing on a visit without a campaign", () => {
    expect(addTouch(first, visit("/", null, LATER))).toBe(first);
  });

  it("moves only the last touch on a new campaign", () => {
    const next = addTouch(first, visit("/?utm_source=meta", null, LATER));
    expect(next.first.utm_source).toBe("google");
    expect(next.last.utm_source).toBe("meta");
  });
});

describe("the cookie", () => {
  it("survives a round trip", () => {
    const attribution = addTouch(null, visit("/?utm_source=google"));
    expect(parseAttribution(serializeAttribution(attribution))).toEqual(
      attribution,
    );
  });

  it("stays under 2 KB, whatever is in the link", () => {
    const long = encodeURIComponent("ä€😀".repeat(400));
    const keys = ["source", "medium", "campaign", "term", "content"];
    const query = keys.map((key) => `utm_${key}=${long}`).join("&");
    const cookie = serializeAttribution(
      addTouch(null, visit(`/?${query}`, `https://a.example/${long}`)),
    );
    expect(cookie.length).toBeLessThan(2048);
    expect(parseAttribution(cookie)).not.toBeNull();
  });

  it("is ignored when it is missing or broken", () => {
    expect(parseAttribution(undefined)).toBeNull();
    expect(parseAttribution("%%%")).toBeNull();
    expect(parseAttribution(btoa('{"first":1}'))).toBeNull();
  });
});

it("travels through a Cal.com booking and back", () => {
  const attribution = addTouch(null, visit("/?utm_source=google"));
  const metadata = toBookingMetadata(attribution);
  expect(metadata.first_utm_source).toBe("google");
  expect(fromBookingMetadata({ ...metadata, other: "1" })).toEqual(attribution);
  expect(fromBookingMetadata({})).toBeNull();
});
