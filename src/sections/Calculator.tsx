import { Eyebrow } from "@/components/ui/Eyebrow";
import { Section } from "@/components/ui/Section";
import { CALCULATOR } from "@/content/home";
import { LeadCalculator } from "@/features/calculator/LeadCalculator";

export function Calculator() {
  return (
    <Section id="roi" joined>
      <div className="reveal grid gap-x-12 gap-y-7 rounded-panel border border-line bg-surface p-[clamp(24px,4vw,56px)] lg:grid-rows-[auto_1fr] lg:grid-cols-[minmax(0,1.07fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-7">
          <Eyebrow>{CALCULATOR.eyebrow}</Eyebrow>
          <h2 className="font-display font-semibold text-[clamp(32px,4vw,52px)] leading-[1.05] tracking-[-0.03em]">
            {CALCULATOR.title}
          </h2>
        </div>
        <LeadCalculator />
      </div>
    </Section>
  );
}
