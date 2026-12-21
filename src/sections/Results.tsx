import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { Section } from "@/components/ui/Section";
import { RESULTS } from "@/content/home";

export function Results() {
  return (
    <Section id="results" joined className="gap-10">
      <Heading
        eyebrow={RESULTS.eyebrow}
        title={RESULTS.title}
        accent={RESULTS.accent}
        className="reveal"
      />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(320px,100%),1fr))] gap-5">
        {RESULTS.cases.map(({ id, client, result, body }) => (
          <Card key={id} lift className="reveal flex flex-col gap-4 p-7 md:p-9">
            <span className="font-mono text-dim text-eyebrow tracking-[0.08em]">
              {client}
            </span>
            <strong className="font-display font-semibold text-[56px] text-emerald-2 leading-none tracking-[-0.04em]">
              {result}
            </strong>
            <p className="text-muted leading-[1.6]">{body}</p>
          </Card>
        ))}
      </div>
    </Section>
  );
}
