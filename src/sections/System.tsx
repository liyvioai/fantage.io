import { Sketch } from "@/components/sketch/Sketch";
import { STAGES, SYSTEM } from "@/content/system";

function Labels() {
  return STAGES.flatMap(({ id, labels }, index) =>
    labels.map(({ text, at }) => (
      <span
        key={id + text}
        aria-hidden="true"
        data-stage={index + 1}
        data-at={at.join(" ")}
        className="absolute top-0 left-0 opacity-0"
      >
        <span className="dot-label">{text}</span>
      </span>
    )),
  );
}

/**
 * From the market to the profit. One crowd of dots stays on screen, and takes
 * a new shape for each part of the system.
 */
export function System() {
  return (
    <section id="system" data-system="" className="system group relative">
      <div className="sticky top-0 h-lvh overflow-hidden">
        <Sketch name="system" className="absolute inset-0 size-full" />
        <Labels />
      </div>
      <div className="-mt-[100lvh] pointer-events-none relative">
        <div data-stops="0 0" className="chapter h-svh">
          <div className="chapter-text mx-auto flex max-w-[1400px] flex-col items-center px-gutter pt-[15svh] text-center">
            <h2 className="pointer-events-auto text-balance font-display font-medium text-hero">
              {SYSTEM.title}
            </h2>
            <p className="pointer-events-auto mt-7 max-w-[560px] text-balance text-body text-muted">
              {SYSTEM.sub}
            </p>
          </div>
        </div>
        {STAGES.map(({ id, title, body, builds }, index) => (
          <div
            key={id}
            id={id}
            data-last={index === STAGES.length - 1 ? "" : undefined}
            data-stops={`${index + 1} ${index + 1}`}
            className="chapter h-[118svh]"
          >
            <div className="chapter-text sticky top-0 mx-auto flex h-svh w-full max-w-page flex-col justify-end px-gutter pb-16 md:pb-24 beside:justify-center beside:pt-10 beside:pb-14 low:pt-16 low:pb-3">
              <div className="stage-words pointer-events-auto beside:max-w-[min(680px,42vw)]">
                <h3 className="text-balance font-display font-medium text-h2">
                  {title}
                </h3>
                <p className="mt-[clamp(14px,2.6vh,28px)] low:mt-2 max-w-[460px] text-pretty text-body stacked:md:max-w-[640px] text-muted">
                  {body}
                </p>
                <ul
                  aria-label={SYSTEM.builds}
                  className="mt-[clamp(16px,3.4vh,36px)] low:mt-2.5 grid max-w-[540px] grid-cols-2 gap-x-6 stacked:md:max-w-none stacked:md:grid-cols-3 text-[clamp(15px,1.15vw,17px)] low:text-[13.5px] low:leading-[1.25] text-text"
                >
                  {builds.map((item) => (
                    <li
                      key={item}
                      className="border-line border-t py-[clamp(7px,1.25vh,12px)] low:py-[5px]"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ))}
        <nav
          aria-label={SYSTEM.steps}
          className="system-steps pointer-events-auto sticky bottom-0 low:hidden stacked:-mt-16 stacked:h-16"
        >
          <ol className="mx-auto flex max-w-page justify-between gap-2 px-gutter pt-3 pb-5 md:justify-start md:gap-9">
            {STAGES.map(({ id, name }) => (
              <li key={id}>
                <a
                  data-link=""
                  href={`#${id}`}
                  className="inline-flex min-h-8 items-center text-[clamp(13px,3.4vw,16px)] text-dim transition-colors duration-300 hover:text-text aria-[current]:text-text"
                >
                  {name}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </section>
  );
}
