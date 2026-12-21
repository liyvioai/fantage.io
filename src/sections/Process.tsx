import { Heading } from "@/components/ui/Heading";
import { Section } from "@/components/ui/Section";
import { PROCESS } from "@/content/home";

export function Process() {
  return (
    <Section id="how" className="gap-14">
      <Heading
        eyebrow={PROCESS.eyebrow}
        title={PROCESS.title}
        accent={PROCESS.accent}
        className="reveal"
      />
      <div>
        <div className="h-0.5 rounded-pill bg-rule-soft">
          <div className="grow h-full rounded-pill bg-emerald" />
        </div>
        <ol className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-6">
          {PROCESS.steps.map(({ title, body }, index) => (
            <li key={title} className="reveal flex flex-col gap-3 pt-7">
              <span className="self-start rounded-pill bg-emerald px-3 py-1.5 font-mono text-ink text-xs">
                STEP 0{index + 1}
              </span>
              <h3 className="mt-1 font-display font-semibold text-[26px] tracking-[-0.02em]">
                {title}
              </h3>
              <p className="text-muted leading-[1.6]">{body}</p>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}
