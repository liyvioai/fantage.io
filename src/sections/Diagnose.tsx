import { Heading } from "@/components/ui/Heading";
import { Section } from "@/components/ui/Section";
import { DIAGNOSE } from "@/content/home";
import { ProblemPicker } from "@/features/diagnose/ProblemPicker";

export function Diagnose() {
  return (
    <Section id="diagnose" className="gap-14">
      <Heading
        eyebrow={DIAGNOSE.eyebrow}
        title={DIAGNOSE.title}
        className="reveal max-w-[820px]"
      >
        <p className="text-[19px] text-muted leading-[1.6]">{DIAGNOSE.sub}</p>
      </Heading>
      <ProblemPicker />
    </Section>
  );
}
