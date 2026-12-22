import { Section } from "@/components/ui/Section";
import { PROCESS } from "@/content/home";

/** Four steps in order, each with the habit it replaces. They light up. */
export function Process() {
  return (
    <Section id="how">
      <h2 className="max-w-[1100px] text-balance font-display font-medium text-h2">
        {PROCESS.title}
      </h2>
      <ol className="mt-[clamp(22px,4vh,64px)]">
        {PROCESS.steps.map(({ title, body, them }, index) => (
          <li
            key={title}
            className="lights-up group grid grid-cols-[2rem_minmax(0,1fr)] items-baseline gap-x-2 gap-y-2 md:grid-cols-[3rem_minmax(0,1fr)_minmax(0,1.1fr)] md:gap-x-10 border-line border-t py-[clamp(14px,2.35vh,34px)] desk:grid-cols-[3.4rem_minmax(0,1.3fr)_minmax(0,1.1fr)_minmax(0,0.7fr)]"
          >
            <span
              aria-hidden="true"
              className="font-display font-medium text-[clamp(27px,2.7vw,46px)] text-accent leading-none tracking-[-0.04em]"
            >
              {index + 1}
            </span>
            <h3 className="font-display font-medium text-[clamp(27px,2.7vw,46px)] leading-[1.02] tracking-[-0.035em]">
              {title}
            </h3>
            <p className="max-w-[420px] max-md:col-start-2 text-[clamp(16px,1.2vw,18px)] text-text-body leading-[1.5]">
              {body}
            </p>
            <p className="text-[clamp(15px,1.1vw,17px)] text-dim leading-[1.5] max-md:col-start-2 md:max-desk:col-start-3">
              <span className="sr-only">{PROCESS.others}: </span>
              <span className="struck">{them}</span>
            </p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
