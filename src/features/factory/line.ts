/** Pixels between two leads that wait, and how fast they travel. */
export const SPACING = 10;
const SPEED = 150;
/** Seconds between two new leads, and what one lead takes at a job. */
const ARRIVE = 0.17;
const BY_SYSTEM = 0.1;
const BY_HAND = 0.75;

export type Lead = {
  /** Pixels from the start of the line. */
  at: number;
  /** How many jobs are done. After the last one the lead is a customer. */
  done: number;
};

/**
 * The production line. Each job lets one lead through at a time, so the
 * slowest job sets the pace, and leads that find no room are lost.
 */
export function createLine(onLost: () => void) {
  const leads: Lead[] = [];
  let ready: number[] = [];
  let clock = 0;
  let next = 0;

  return {
    leads,
    step(
      delta: number,
      stops: readonly number[],
      end: number,
      handed: readonly boolean[],
    ) {
      clock += delta;
      if (ready.length !== stops.length) ready = stops.map(() => 0);
      let limit = Number.POSITIVE_INFINITY;
      for (const lead of leads) {
        const stop = stops[lead.done] ?? Number.POSITIVE_INFINITY;
        lead.at = Math.min(lead.at + SPEED * delta, Math.max(lead.at, limit));
        if (lead.at >= stop) {
          if (clock >= (ready[lead.done] ?? 0)) {
            ready[lead.done] =
              clock + (handed[lead.done] ? BY_SYSTEM : BY_HAND);
            lead.done += 1;
          } else {
            lead.at = stop;
          }
        }
        limit = lead.at - SPACING;
      }
      while (leads[0] && leads[0].at > end) leads.shift();
      if (clock < next) return;
      next = clock + ARRIVE;
      if (limit < 0) onLost();
      else leads.push({ at: 0, done: 0 });
    },
  };
}
