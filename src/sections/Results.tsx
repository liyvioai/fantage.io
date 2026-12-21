import { Later } from "@/components/layout/Later";
import { Container } from "@/components/ui/Section";
import { CASES, RESULTS } from "@/content/home";

/** What we measure, and what it looks like when it works. */
export function Results() {
  return (
    <section
      id="results"
      className="flex flex-col pt-section desk:min-h-svh desk:pt-[clamp(96px,13.5vh,160px)]"
    >
      <Container className="mb-[clamp(18px,3.4vh,44px)] grid items-end gap-x-14 gap-y-5 desk:grid-cols-[1.25fr_1fr]">
        <h2 className="text-balance font-display font-medium text-h2">
          {RESULTS.title}
        </h2>
        <p className="max-w-[500px] text-pretty text-body text-muted">
          {RESULTS.body}
        </p>
      </Container>
      <Later part="results" />
      <Container className="pt-3 pb-5">
        <p className="text-[14px] text-dim">{RESULTS.note}</p>
      </Container>
      {CASES.length > 0 && (
        <Container className="grid gap-x-14 gap-y-10 py-section md:grid-cols-2">
          {CASES.map(({ client, place, result, body }) => (
            <article key={client}>
              <p className="font-display font-medium text-chapter text-text">
                {result}
              </p>
              <p className="mt-3 text-body text-muted">{body}</p>
              <h3 className="mt-6 font-semibold text-[17px]">{client}</h3>
              <p className="text-[15.5px] text-muted">{place}</p>
            </article>
          ))}
        </Container>
      )}
    </section>
  );
}
