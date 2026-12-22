"use client";

import { type ComponentType, lazy, Suspense } from "react";

/** Resolves when the section is less than two screens away. */
const nearby = (id: string) =>
  new Promise<void>((resolve) => {
    const section =
      typeof document === "undefined" ? null : document.getElementById(id);
    if (!section) return resolve();
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        resolve();
      },
      { rootMargin: "150% 0px" },
    );
    observer.observe(section);
  });

const later = (id: string, load: () => Promise<ComponentType>) =>
  lazy(async () => {
    await nearby(id);
    return { default: await load() };
  });

const PARTS = {
  gtm: later("gtm", async () => {
    const { LaunchPlan } = await import("@/features/launch/LaunchPlan");
    return LaunchPlan;
  }),
  factory: later("factory", async () => {
    const { Factory } = await import("@/features/factory/Factory");
    return Factory;
  }),
  calculator: later("calculator", async () => {
    const { LeadCalculator } = await import(
      "@/features/calculator/LeadCalculator"
    );
    return LeadCalculator;
  }),
  results: later("results", async () => {
    const { ResultChart } = await import("@/features/results/ResultChart");
    return ResultChart;
  }),
};

/**
 * The interactive part of a section, named after the section's id. Its HTML is
 * in the page from the start. Its code loads when the visitor comes closer.
 */
export function Later({ part }: { part: keyof typeof PARTS }) {
  const Part = PARTS[part];
  return (
    <Suspense>
      <Part />
    </Suspense>
  );
}
