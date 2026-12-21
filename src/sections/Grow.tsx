import { Section } from "@/components/ui/Section";
import { GROW } from "@/content/home";

export function Grow() {
  return (
    <Section band className="gap-16">
      <h2 className="reveal font-display font-semibold text-statement">
        {GROW.title} <span className="text-emerald">{GROW.accent}</span>
        <br />
        <span className="text-statement-quiet">{GROW.quiet}</span>
      </h2>
      <dl className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] border-rule border-t">
        {GROW.stats.map(({ value, body }) => (
          <div key={value} className="reveal flex flex-col gap-3 pt-8 pr-7">
            <dt className="font-display font-semibold text-[clamp(48px,5vw,72px)] text-emerald-2 leading-none tracking-[-0.04em]">
              {value}
            </dt>
            <dd className="max-w-[250px] text-base text-muted leading-normal">
              {body}
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
