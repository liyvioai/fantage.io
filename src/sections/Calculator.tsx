import { Container } from "@/components/ui/Section";
import { CALCULATOR } from "@/content/home";
import { LeadCalculator } from "@/features/calculator/LeadCalculator";
import { BESIDE } from "@/features/journey/layout";

/** Down in the vault: what the visitor's own business is missing. */
export function Calculator() {
  return (
    <section
      id="calculator"
      data-tone="night"
      className="night relative overflow-hidden rounded-panel bg-night"
    >
      <picture>
        <source media={BESIDE} srcSet="/hero/vault-wide.avif" />
        <img
          src="/hero/vault-tall.avif"
          alt=""
          loading="lazy"
          decoding="async"
          className="vault-picture absolute inset-x-0 top-0 h-[430px] w-full object-cover object-[50%_18%] beside:h-full beside:object-right"
        />
      </picture>
      <Container className="relative flex flex-col justify-center py-section stacked:pt-[330px] desk:min-h-svh desk:pb-[clamp(44px,7vh,110px)]">
        <h2 className="mb-3 font-medium text-body text-lamp">
          {CALCULATOR.title}
        </h2>
        <LeadCalculator />
      </Container>
    </section>
  );
}
