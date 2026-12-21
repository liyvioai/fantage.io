import { Sketch } from "@/components/sketch/Sketch";
import { Section } from "@/components/ui/Section";
import { FOUNDERS } from "@/content/founders";
import { ABOUT } from "@/content/home";

/** The two founders, drawn with the same dots as their customers. */
export function About() {
  return (
    <Section id="about">
      <div className="grid items-end gap-x-14 gap-y-5 desk:grid-cols-[1.25fr_1fr]">
        <h2 className="text-balance font-display font-medium text-h2">
          {ABOUT.title}
        </h2>
        <p className="max-w-[500px] text-pretty text-body text-muted">
          {ABOUT.sub}
        </p>
      </div>
      <div className="mt-[clamp(20px,4vh,56px)] grid gap-3 md:grid-cols-2">
        {FOUNDERS.map(({ name, initials, role, body }) => (
          <article
            key={name}
            className="flex flex-col overflow-hidden rounded-panel bg-raised"
          >
            <Sketch
              name="initials"
              data-text={initials}
              className="block h-[clamp(200px,35vh,420px)] w-full"
            />
            <div className="grid gap-x-8 gap-y-2.5 p-[clamp(20px,2.2vw,34px)] pt-0 desk:grid-cols-[auto_minmax(0,1fr)] desk:items-start">
              <div>
                <h3 className="font-display font-medium text-[clamp(26px,2.3vw,36px)] leading-[1.08] tracking-[-0.03em]">
                  {name}
                </h3>
                <p className="mt-1 font-medium text-[16px] text-accent">
                  {role}
                </p>
              </div>
              <p className="text-[16px] text-muted leading-[1.5] desk:justify-self-end desk:max-w-[300px]">
                {body}
              </p>
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}
