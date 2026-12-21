import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { Section } from "@/components/ui/Section";
import { LEAK } from "@/content/home";
import { cn } from "@/lib/cn";

type FunnelProps = { title: string; tag: string; sealed: boolean };

function Funnel({ title, tag, sealed }: FunnelProps) {
  return (
    <Card
      highlight={sealed}
      className="reveal flex flex-[1_1_440px] flex-col gap-6 p-6 md:p-9"
    >
      <div className="flex items-center justify-between gap-3">
        <h3
          className={cn(
            "font-display font-semibold text-2xl",
            sealed ? "text-emerald-2" : "text-muted",
          )}
        >
          {title}
        </h3>
        <span
          className={cn(
            "rounded-pill border px-3 py-1.5 font-mono text-[11px] tracking-[0.1em]",
            sealed
              ? "border-emerald bg-emerald text-ink"
              : "border-leak-line text-leak-tag",
          )}
        >
          {tag}
        </span>
      </div>
      {LEAK.stages.map((stage) => {
        const percent = sealed ? stage.with : stage.without;
        return (
          <div key={stage.label} className="flex flex-col gap-[9px]">
            <p
              className={cn(
                "flex justify-between text-[15px]",
                sealed ? "text-text" : "text-muted",
              )}
            >
              {stage.label}
              <span
                className={cn(
                  "font-mono text-xs",
                  sealed ? "text-mint" : "text-dim",
                )}
              >
                {percent}%
              </span>
            </p>
            <div
              className={cn(
                "h-2.5 rounded-pill",
                sealed ? "bg-tint-track" : "bg-line-soft",
              )}
            >
              <div
                className={cn(
                  "grow h-full rounded-pill",
                  sealed ? "bg-emerald" : "bg-leak",
                )}
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
        );
      })}
    </Card>
  );
}

export function Leak() {
  return (
    <Section id="leak" className="gap-14">
      <Heading
        eyebrow={LEAK.eyebrow}
        title={LEAK.title}
        accent={LEAK.accent}
        className="reveal max-w-[880px]"
      >
        <p className="max-w-[700px] text-[19px] text-muted leading-[1.6]">
          {LEAK.sub}
        </p>
      </Heading>
      <div className="flex flex-wrap gap-5">
        <Funnel title="Without a system" tag="LEAKING" sealed={false} />
        <Funnel title="With Fantage" tag="SEALED" sealed />
      </div>
      <p className="font-mono text-dim text-eyebrow tracking-normal">
        {LEAK.caption}
      </p>
    </Section>
  );
}
