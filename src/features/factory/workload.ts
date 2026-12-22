import { FACTORY_JOBS } from "@/content/factory";

const HOURLY = 20;
const WEEKS_A_MONTH = 52 / 12;

/** The repeat work that is left, when these jobs are handed to the system. */
export function workload(handed: readonly boolean[]) {
  const hours = FACTORY_JOBS.reduce(
    (sum, { hand, left }, i) => sum + (handed[i] ? left : hand),
    0,
  );
  const wages = Math.round((hours * HOURLY * WEEKS_A_MONTH) / 10) * 10;
  return { hours, wages };
}

/** How many people stand at a job that is done by hand. */
export const peopleFor = (hours: number) => Math.max(1, Math.round(hours / 7));
