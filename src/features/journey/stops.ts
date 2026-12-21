/**
 * One night at a business, from closing time to the next morning. The page
 * and the scene both follow this list: a position of 2.5 is halfway between
 * the third stop and the fourth.
 */
export const STOPS = [
  { name: "dusk", hour: 18.87 },
  { name: "closing", hour: 20.1 },
  { name: "missed", hour: 21.24 },
  { name: "room", hour: 23.5 },
  { name: "machines", hour: 24.8 },
  { name: "machines-2", hour: 26.13 },
  { name: "machines-3", hour: 27.6 },
  { name: "vault", hour: 29.67 },
  { name: "morning", hour: 31 },
  { name: "day", hour: 31.5 },
] as const;

export type Stop = (typeof STOPS)[number]["name"];

export const LAST_STOP = STOPS.length - 1;

export const stopIndex = (name: Stop) =>
  STOPS.findIndex((stop) => stop.name === name);

/** The night shift starts between the missed messages and the machine room. */
export const POWER_AT = stopIndex("room") - 0.3;

/** Hours since midnight of the first day, so 26 is 2 AM. */
export function hourAt(position: number) {
  const index = Math.max(0, Math.min(LAST_STOP - 1, Math.floor(position)));
  const from = STOPS[index] ?? STOPS[0];
  const to = STOPS[index + 1] ?? from;
  return from.hour + (to.hour - from.hour) * Math.min(1, position - index);
}

/** 26.13 becomes "2:08 AM". */
export function clockAt(position: number) {
  const minutes = Math.round(hourAt(position) * 60) % (24 * 60);
  const hours = Math.floor(minutes / 60);
  const rest = String(minutes % 60).padStart(2, "0");
  return `${hours % 12 || 12}:${rest} ${hours < 12 ? "AM" : "PM"}`;
}
