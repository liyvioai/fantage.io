import { Section } from "@/components/ui/Section";
import { PROCESS } from "@/content/home";
import { cn } from "@/lib/cn";

/** Each step stands higher than the one before it. */
const STAIRS = [
  "desk:mt-[calc(var(--rise)*3)] bg-paper",
  "desk:mt-[calc(var(--rise)*2)] bg-stair-2",
  "desk:mt-[var(--rise)] bg-stair-3",
  "night bg-viridian",
];

/** Four steps in order, each with the habit it replaces. */
export function Process() {
  return (
    <Section id="how">
      <h2 className="max-w-[1000px] text-balance font-display font-medium text-h2">
        {PROCESS.title}
      </h2>
      <ol className="mt-10 grid gap-3 [--rise:clamp(26px,5.4vh,60px)] desk:mt-[calc(var(--rise)*-0.6)] desk:grid-cols-4">
        {PROCESS.steps.map(({ title, body, them }, index) => (
          <li
            key={title}
            className={cn(
              "flex flex-col rounded-card p-6 desk:min-h-[clamp(270px,40vh,400px)] desk:p-7",
              STAIRS[index],
            )}
          >
            <span
              aria-hidden="true"
              className="font-display font-medium text-[clamp(34px,3.4vw,52px)] text-text leading-none tracking-[-0.04em]"
            >
              {index + 1}
            </span>
            <h3 className="mt-5 font-display font-medium text-step">{title}</h3>
            <p className="mt-2.5 text-[16px] text-text-body leading-[1.5]">
              {body}
            </p>
            <p className="mt-auto pt-6 text-[14.5px] text-text-body leading-[1.45] line-through decoration-loss">
              <span className="sr-only">{PROCESS.others}: </span>
              {them}
            </p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
