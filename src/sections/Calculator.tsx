import { Later } from "@/components/layout/Later";
import { Container } from "@/components/ui/Section";
import { CALCULATOR } from "@/content/home";

/** What the visitor's own business is missing, one dot for each person. */
export function Calculator() {
  return (
    <section
      id="calculator"
      data-tone="night"
      className="brand rounded-panel bg-viridian"
    >
      <Container className="flex flex-col justify-center py-section desk:min-h-svh desk:pb-[clamp(44px,7vh,110px)]">
        <h2 className="mb-3 font-medium text-body text-text">
          {CALCULATOR.title}
        </h2>
        <Later part="calculator" />
      </Container>
    </section>
  );
}
