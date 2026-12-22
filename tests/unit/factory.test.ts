import { describe, expect, it } from "vitest";
import { FACTORY_JOBS } from "@/content/factory";
import { createLine } from "@/features/factory/line";
import { workload } from "@/features/factory/workload";

const every = (handed: boolean) => FACTORY_JOBS.map(() => handed);

describe("the workload", () => {
  it("falls with every job that is handed over", () => {
    const handed = every(false);
    let before = workload(handed);
    for (const i of handed.keys()) {
      handed[i] = true;
      const now = workload(handed);
      expect(now.hours).toBeLessThan(before.hours);
      expect(now.wages).toBeLessThan(before.wages);
      before = now;
    }
  });

  it("pays 20 dollars for each hour", () => {
    expect(workload(every(false))).toEqual({ hours: 85, wages: 7370 });
    expect(workload(every(true))).toEqual({ hours: 9, wages: 780 });
  });
});

describe("the line", () => {
  const STOPS = [100, 300, 500];
  const run = (handed: readonly boolean[]) => {
    let lost = 0;
    let customers = 0;
    const line = createLine(() => {
      lost += 1;
    });
    const seen = new Set<object>();
    for (let i = 0; i < 1500; i++) {
      line.step(0.02, STOPS, 600, handed);
      for (const lead of line.leads) {
        if (lead.done < STOPS.length || seen.has(lead)) continue;
        seen.add(lead);
        customers += 1;
      }
    }
    return { lost, customers };
  };

  it("loses nobody when the system does every job", () => {
    expect(run([true, true, true]).lost).toBe(0);
  });

  it("is only as fast as its slowest job", () => {
    const byHand = run([false, false, false]);
    const oneLeft = run([true, true, false]);
    const system = run([true, true, true]);
    expect(byHand.lost).toBeGreaterThan(0);
    expect(oneLeft.customers).toBeLessThan(byHand.customers * 1.2);
    expect(system.customers).toBeGreaterThan(byHand.customers * 3);
  });
});
