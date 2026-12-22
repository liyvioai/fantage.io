import { Later } from "@/components/layout/Later";
import { Section } from "@/components/ui/Section";
import { FACTORY } from "@/content/factory";

/** Why a go-to-market engineer costs less than a bigger team. */
export function Factory() {
  return (
    <Section id="factory">
      <div className="mb-[clamp(20px,4.6vh,56px)] grid items-end gap-x-14 gap-y-4 desk:grid-cols-[1.15fr_1fr]">
        <h2 className="text-balance font-display font-medium text-h2">
          {FACTORY.title}
        </h2>
        <p className="max-w-[560px] text-pretty text-body text-muted">
          {FACTORY.body}
        </p>
      </div>
      <Later part="factory" />
    </Section>
  );
}
