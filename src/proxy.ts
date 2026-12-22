import { type NextRequest, NextResponse } from "next/server";
import {
  ATTRIBUTION_COOKIE,
  addTouch,
  parseAttribution,
  readTouch,
  serializeAttribution,
} from "@/lib/leads/attribution";

const NINETY_DAYS = 60 * 60 * 24 * 90;

/** Remembers how a visitor found the site, for the lead they may send. */
export function proxy({ nextUrl, cookies, headers }: NextRequest) {
  const response = NextResponse.next();
  const saved = parseAttribution(cookies.get(ATTRIBUTION_COOKIE)?.value);
  const touch = readTouch(nextUrl, headers.get("referer"), new Date());
  const attribution = addTouch(saved, touch);
  if (attribution !== saved) {
    response.cookies.set(
      ATTRIBUTION_COOKIE,
      serializeAttribution(attribution),
      {
        httpOnly: true,
        sameSite: "lax",
        secure: nextUrl.protocol === "https:",
        maxAge: NINETY_DAYS,
      },
    );
  }
  return response;
}

/** Pages only: no assets, files or API routes. */
export const config = { matcher: "/((?!_next|_vercel|api|.*\\.).*)" };
