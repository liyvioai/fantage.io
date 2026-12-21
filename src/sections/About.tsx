import { Container } from "@/components/ui/Section";
import { FOUNDERS } from "@/content/founders";
import { ABOUT } from "@/content/home";

/** Room for text on both sides of the island: as `panorama` in globals.css. */
const PANORAMA = "(min-width: 1100px) and (min-aspect-ratio: 3/2)";

/**
 * The island as the company: one founder looks after the business on top, the
 * other after the machine underneath. Each name points to its floor.
 */
export function About() {
  return (
    <section id="about" className="relative overflow-hidden panorama:min-h-svh">
      <picture>
        <source media={PANORAMA} srcSet="/hero/island-day-wide.avif" />
        <img
          src="/hero/island-day.avif"
          alt=""
          loading="lazy"
          decoding="async"
          className="island-picture inset-0 w-full object-cover aspect-square max-h-[72svh] panorama:aspect-auto panorama:max-h-none panorama:absolute panorama:h-full"
        />
      </picture>
      <Container className="relative grid panorama:max-w-[1680px] gap-y-10 pb-section panorama:pb-0 panorama:min-h-svh panorama:grid-cols-[minmax(0,1fr)_68svh_minmax(0,1fr)] panorama:gap-x-[2.5vw]">
        <div className="self-center">
          <h2 className="text-balance font-display font-medium text-h2">
            {ABOUT.title}
          </h2>
          <p className="mt-6 max-w-[400px] text-body">{ABOUT.sub}</p>
        </div>
        <div className="flex flex-col gap-9 panorama:col-start-3 panorama:gap-0">
          {FOUNDERS.map(({ name, role, body }, index) => (
            <article
              key={name}
              className={
                index === 0
                  ? "founder panorama:mt-[25svh]"
                  : "founder panorama:mt-[12svh]"
              }
            >
              <h3 className="font-display font-medium text-[clamp(26px,2.2vw,36px)] leading-[1.08] tracking-[-0.03em]">
                {name}
              </h3>
              <p className="mt-1.5 font-medium text-[16.5px] text-viridian">
                {role}
              </p>
              <p className="mt-2.5 max-w-[340px] text-[16.5px] leading-[1.55]">
                {body}
              </p>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
