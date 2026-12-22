"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Switch } from "@/components/ui/Switch";
import { INDUSTRIES } from "@/content/industries";
import { HERO, type HeroCopyText, NIGHT } from "@/content/journey";
import { MACHINES } from "@/content/services";
import { cn } from "@/lib/cn";
import { Chapter, Words } from "./Chapter";
import { Leak } from "./Leak";
import { Numbers } from "./Numbers";
import { Stage } from "./Stage";
import { clockAt, stopIndex } from "./stops";
import { useJourney } from "./useJourney";

type JourneyProps = {
  copy: HeroCopyText;
  /** The film in words, for people who cannot see it. */
  description: string;
};

/** The hero, and the night that follows it. */
export function Journey({ copy, description }: JourneyProps) {
  const journey = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const clock = useRef<HTMLDivElement>(null);
  const {
    industry: index,
    power,
    machine,
    level,
    picture,
    togglePower,
    pickIndustry,
  } = useJourney({ journey, stage, clock });
  const industry = INDUSTRIES[index] ?? INDUSTRIES[0];

  // On a phone the chips are a row that scrolls sideways.
  const chips = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const chip = chips.current?.children[index];
    if (chip instanceof HTMLElement) {
      chips.current?.scrollTo({ left: chip.offsetLeft - 16 });
    }
  }, [index]);

  return (
    <section
      id="top"
      ref={journey}
      data-tone="night"
      className="night relative bg-night"
    >
      <div className="sticky top-0 h-lvh overflow-hidden">
        <p className="sr-only">{description}</p>
        <Stage ref={stage} picture={picture} />
        <div
          ref={clock}
          data-shown="false"
          aria-hidden="true"
          className="night-clock"
        >
          <time>{clockAt(0)}</time>
        </div>
      </div>

      <div className="-mt-[100lvh] pointer-events-none relative *:*:*:pointer-events-auto">
        <Chapter stops={["dusk"]} layout="above" className="h-[125svh]">
          <h1 className="font-display font-medium text-hero">
            {copy.headline.map((line) => (
              <span key={line} className="block text-balance">
                {line}
              </span>
            ))}
          </h1>
          <p className="mt-6 max-w-[620px] text-balance text-body text-text/85 stacked:mt-4 low:mt-3">
            {copy.sub}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3 stacked:mt-5 stacked:gap-2 low:mt-4">
            <Button href="#contact" size="lg">
              {copy.cta}
            </Button>
            <Button href="#night" variant="glass" size="lg">
              {HERO.secondaryCta}
            </Button>
          </div>
        </Chapter>

        <div id="night" />
        <Chapter stops={["closing"]} className="h-[125svh]">
          <Words {...NIGHT.closing} />
        </Chapter>

        <Chapter stops={["missed"]} className="h-[140svh]">
          <Words title={NIGHT.missed.title} body={NIGHT.missed.body}>
            <Leak path={industry.path} note={NIGHT.missed.note} />
          </Words>
        </Chapter>

        <Chapter stops={["room"]} className="h-[135svh]">
          <Words {...NIGHT.room} />
        </Chapter>

        <Chapter
          stops={["machines", "machines-2", "machines-3"]}
          layout="below"
          className="h-[260svh]"
        >
          <h2 className="sr-only">{NIGHT.machines.title}</h2>
          <ol className="grid">
            {MACHINES.map(({ name, job }, i) => (
              <li key={name} data-active={i === machine} className="machine">
                <h3 className="font-display font-medium text-chapter">
                  {name} {job}
                </h3>
                <p className="mt-3 text-body text-muted">
                  {industry.descriptions[i]}
                </p>
              </li>
            ))}
          </ol>
          <ol aria-hidden="true" className="mt-9 flex gap-1.5">
            {MACHINES.map(({ name }, i) => (
              <li
                key={name}
                className={cn(
                  "h-[3px] rounded-pill transition-all duration-500",
                  i === machine ? "w-10 bg-lamp" : "w-4 bg-text/25",
                )}
              />
            ))}
          </ol>
        </Chapter>

        <Chapter
          stops={["vault"]}
          layout="beside-or-below"
          className="h-[140svh]"
        >
          <Words title={NIGHT.vault.title} body={NIGHT.vault.body}>
            <Numbers industry={index} level={level} />
            <p className="text-[14px] text-muted">{NIGHT.morning.note}</p>
          </Words>
        </Chapter>

        <Chapter
          stops={["morning", "morning"]}
          layout="around"
          className="day h-[190svh]"
          tone="day"
        >
          <Words
            title={NIGHT.morning.title}
            body={NIGHT.morning.body}
            className="stacked:h-full stacked:max-w-none stacked:md:max-w-none stacked:[&>p]:hidden low:[&>p]:hidden"
          >
            <div className="night mt-auto flex flex-col gap-5 rounded-card bg-night/80 p-4 backdrop-blur-xl max-md:gap-4 md:p-6 low:gap-3 low:p-3.5 stacked:md:grid stacked:md:grid-cols-[minmax(260px,1fr)_auto] stacked:md:items-center stacked:md:gap-x-10">
              {/* biome-ignore lint/a11y/useSemanticElements: a fieldset cannot be a flex container with this label */}
              <div
                role="group"
                ref={chips}
                aria-label={NIGHT.morning.question}
                className="relative col-span-full flex flex-wrap gap-2 low:-mx-3.5 low:flex-nowrap low:overflow-x-auto low:px-3.5 low:[scrollbar-width:none] max-md:-mx-4 max-md:flex-nowrap max-md:overflow-x-auto max-md:px-4 max-md:[scrollbar-width:none]"
              >
                {INDUSTRIES.map(({ chip, icon }, i) => (
                  <Chip
                    key={chip}
                    icon={icon}
                    active={i === index}
                    onClick={() => pickIndustry(i)}
                  >
                    {chip}
                  </Chip>
                ))}
                <Chip icon="plus" href="#contact">
                  {NIGHT.morning.other}
                </Chip>
              </div>
              <Switch
                checked={power}
                onCheckedChange={togglePower}
                offLabel="Without"
                onLabel="With Fantage"
                className="w-full"
              />
              <Numbers industry={index} level={level} />
              <p className="col-span-full text-[13px] text-muted">
                {NIGHT.morning.note}
              </p>
            </div>
          </Words>
        </Chapter>
        {/* The camera sinks into the mist, and the page goes on in daylight. */}
        <div
          data-stops={stopIndex("day")}
          data-tone="day"
          className="horizon themed h-svh"
        />
      </div>
    </section>
  );
}
