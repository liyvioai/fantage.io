import type { CSSProperties } from "react";
import { Section } from "@/components/ui/Section";
import { CASES, RESULTS } from "@/content/home";
import { cn } from "@/lib/cn";

const { chart, measures } = RESULTS;

type StackProps = { coins: number; index: number; bright?: boolean };

/** One month's profit. It grows coin by coin as the chart scrolls in. */
function Stack({ coins, index, bright = false }: StackProps) {
  return (
    <span
      style={{ "--coins": coins, "--month": index } as CSSProperties}
      className={cn("coins flex-1", !bright && "opacity-45")}
    />
  );
}

function Chart() {
  const { monthsBefore, monthsAfter } = chart;
  return (
    <figure className="night flex flex-col rounded-panel bg-night-2 p-6 md:p-9">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <span className="font-display font-medium text-step text-text">
          {chart.title}
        </span>
        <span className="text-[14px] text-muted">{chart.note}</span>
      </figcaption>
      <div
        aria-hidden="true"
        className="mt-8 flex flex-1 items-end gap-[clamp(10px,1.6vw,26px)]"
      >
        <div className="flex flex-[4] flex-col gap-3">
          <div className="flex items-end gap-[clamp(4px,0.7vw,12px)]">
            {monthsBefore.map((coins, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: months in order
              <Stack key={i} coins={coins} index={i} />
            ))}
          </div>
          <span className="border-line border-t pt-3 text-[14.5px] text-muted">
            {chart.before}
          </span>
        </div>
        <div className="flex flex-[8] flex-col gap-3">
          <div className="flex items-end gap-[clamp(4px,0.7vw,12px)]">
            {monthsAfter.map((coins, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: months in order
              <Stack key={i} coins={coins} index={i + 4} bright />
            ))}
          </div>
          <span className="border-lamp border-t pt-3 text-[14.5px] text-lamp">
            {chart.after}
          </span>
        </div>
      </div>
    </figure>
  );
}

/** What we measure, and what it looks like when it works. */
export function Results() {
  return (
    <Section id="results" className="gap-10">
      <div className="grid gap-x-14 gap-y-10 desk:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="flex flex-col justify-between gap-9">
          <div>
            <h2 className="text-balance font-display font-medium text-h2">
              {RESULTS.title}
            </h2>
            <p className="mt-5 max-w-[440px] text-body text-muted">
              {RESULTS.body}
            </p>
          </div>
          <dl>
            {measures.map(({ name, body }) => (
              <div
                key={name}
                className="grid grid-cols-[7.5rem_1fr] items-baseline gap-4 border-line border-t py-4"
              >
                <dt className="font-display font-medium text-[23px] text-text tracking-[-0.02em]">
                  {name}
                </dt>
                <dd className="text-[16.5px] text-muted">{body}</dd>
              </div>
            ))}
          </dl>
        </div>
        <Chart />
      </div>
      {CASES.length > 0 && (
        <div className="grid gap-3 md:grid-cols-2">
          {CASES.map(({ client, place, result, body }) => (
            <article key={client} className="rounded-card bg-paper p-7 md:p-9">
              <h3 className="font-semibold text-[17px]">{client}</h3>
              <p className="text-[15.5px] text-muted">{place}</p>
              <p className="mt-8 font-display font-medium text-chapter text-text">
                {result}
              </p>
              <p className="mt-3 text-body text-muted">{body}</p>
            </article>
          ))}
        </div>
      )}
    </Section>
  );
}
