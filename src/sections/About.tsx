import { Card } from "@/components/ui/Card";
import { CheckItem } from "@/components/ui/CheckItem";
import { Heading } from "@/components/ui/Heading";
import { Section } from "@/components/ui/Section";
import { FOUNDERS } from "@/content/founders";
import { ABOUT } from "@/content/home";

export function About() {
  return (
    <Section id="about" band>
      <div className="flex flex-wrap items-start gap-14">
        <div className="reveal flex min-w-0 flex-[1_1_300px] flex-col gap-6 md:flex-[1_1_400px]">
          <Heading
            eyebrow={ABOUT.eyebrow}
            title={ABOUT.title}
            accent={ABOUT.accent}
            className="gap-6"
          />
          <p className="max-w-[520px] text-[19px] text-muted leading-[1.6]">
            {ABOUT.sub}
          </p>
          <ul className="flex flex-col gap-3 text-base text-soft">
            {ABOUT.points.map((point) => (
              <CheckItem key={point}>{point}</CheckItem>
            ))}
          </ul>
        </div>
        <div className="grid min-w-0 flex-[1.2_1_300px] grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-5 md:flex-[1.2_1_520px]">
          {FOUNDERS.map(({ name, role, body, photo }) => (
            <Card key={name} className="reveal flex flex-col gap-[18px] p-3.5">
              <div className="grid aspect-4/5 w-full place-items-center rounded-inner bg-surface-2 text-dim text-sm">
                {photo}
              </div>
              <div className="flex flex-col gap-1.5 px-2.5 pb-2.5">
                <h3 className="font-display font-semibold text-[26px] leading-[1.25] tracking-[-0.02em]">
                  {name}
                </h3>
                <p className="font-mono text-emerald-2 text-eyebrow uppercase tracking-[0.08em]">
                  {role}
                </p>
                <p className="mt-1.5 text-muted leading-[1.6]">{body}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </Section>
  );
}
