import { Later } from "@/components/layout/Later";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { LAUNCH } from "@/content/launch";

/** What a go-to-market engineer does, week by week. */
export function Launch() {
  return (
    <Section id="gtm">
      <h2 className="text-balance font-display font-medium text-h2">
        {LAUNCH.title}
      </h2>
      <div className="mt-[clamp(12px,2vh,26px)] mb-[clamp(12px,2vh,40px)] flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <p className="max-w-[780px] text-pretty text-body text-muted">
          {LAUNCH.body}
        </p>
        <Button href="#contact">{LAUNCH.cta}</Button>
      </div>
      <Later part="gtm" />
    </Section>
  );
}
