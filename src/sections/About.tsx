import { Sketch } from "@/components/sketch/Sketch";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Section";
import { FOUNDERS } from "@/content/founders";
import { ABOUT } from "@/content/home";
import { PRIMARY_CTA } from "@/content/site";
import { Cube } from "@/features/founders/Cube";
import { cn } from "@/lib/cn";

/** Two founders on one cube. The page turns it from the first to the second. */
export function About() {
  return (
    <section id="about" className="founders">
      <Container className="founders-screen">
        <div className="grid items-end gap-x-14 gap-y-4 desk:grid-cols-[auto_minmax(0,1fr)]">
          <h2 className="text-balance font-display font-medium text-h2 desk:whitespace-nowrap">
            {ABOUT.title}
          </h2>
          <p className="founders-sub max-w-[520px] text-pretty text-body text-muted desk:justify-self-end">
            {ABOUT.sub}
          </p>
        </div>
        <Cube>
          {FOUNDERS.map(({ name, photo, role, body }, i) => {
            const leads = i === 0;
            return (
              <article key={name} data-face={i} className="contents">
                <div
                  className={cn(
                    "founder-face bg-raised",
                    leads ? "founder-one" : "founder-two",
                  )}
                >
                  <Sketch
                    name="portrait"
                    data-photo={photo}
                    className="absolute inset-0 size-full"
                  />
                  {/* biome-ignore lint/performance/noImgElement: one small file for every screen, next/image would only add code */}
                  <img
                    src={photo}
                    alt={name}
                    width={960}
                    height={585}
                    loading="lazy"
                    decoding="async"
                    className="founder-photo"
                  />
                </div>
                <div
                  className={cn(
                    "founder-face flex flex-col justify-end p-[clamp(20px,2.8vw,44px)]",
                    leads
                      ? "founder-two brand bg-viridian"
                      : "founder-one bg-raised",
                  )}
                >
                  <h3
                    className={cn(
                      "text-balance font-display font-medium leading-[1.02] tracking-[-0.035em]",
                      leads
                        ? "text-[clamp(34px,min(4vw,7.6vh),68px)]"
                        : "text-[clamp(28px,min(3vw,5.8vh),50px)]",
                    )}
                  >
                    {name}
                  </h3>
                  <p
                    className={cn(
                      "mt-2 font-medium",
                      leads
                        ? "text-[clamp(18px,1.5vw,22px)] text-white"
                        : "text-[17px] text-accent",
                    )}
                  >
                    {role}
                  </p>
                  <p className="mt-[clamp(10px,2vh,20px)] max-w-[440px] text-pretty text-[clamp(16px,1.2vw,18px)] text-muted leading-[1.5]">
                    {body}
                  </p>
                  {leads && (
                    <Button
                      href="#contact"
                      className="mt-[clamp(14px,2.8vh,28px)] self-start low:hidden"
                    >
                      {PRIMARY_CTA}
                    </Button>
                  )}
                </div>
              </article>
            );
          })}
          <span className="founder-face founder-one founder-blank bg-raised text-field" />
          <span className="founder-face founder-two founder-blank bg-viridian text-white" />
          <span className="founder-end founder-one" />
          <span className="founder-end founder-two" />
        </Cube>
      </Container>
    </section>
  );
}
