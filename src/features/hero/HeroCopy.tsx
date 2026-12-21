import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Icon } from "@/components/ui/Icon";
import { HERO } from "@/content/hero";
import { INDUSTRIES } from "@/content/industries";
import { PRIMARY_CTA } from "@/content/site";
import type { HeroState } from "./state";
import { Ticker } from "./Ticker";

const [LINE_1, LINE_2] = HERO.headline;

type HeroCopyProps = {
  state: HeroState;
  onPick: (index: number) => void;
};

export function HeroCopy({ state, onPick }: HeroCopyProps) {
  return (
    <div className="relative z-3 px-5 pt-26 pb-2 beside:absolute beside:inset-y-0 beside:left-[max(56px,calc((100vw-1328px)/2))] beside:w-[min(560px,40%)] beside:px-0 beside:pt-[clamp(140px,15.5vh,160px)] beside:pb-0 short:pt-[max(104px,13.5vh)]">
      <Ticker industry={state.industry} event={state.event} />

      <h1
        aria-label={`${LINE_1} ${LINE_2} ${HERO.promise} what grows it.`}
        className="mt-[30px] animate-rise font-display font-semibold text-hero text-text [animation-delay:.06s] [text-shadow:0_2px_30px_rgb(7_8_9/.6)] short:mt-5"
      >
        <span data-hero="headline" className="inline-block">
          {LINE_1}
          <br />
          {LINE_2}
        </span>
        <br />
        <span data-hero="promise" className="mt-[0.16em] inline-block">
          {HERO.promise}
          <br />
          <span className="text-emerald">
            what{" "}
            <span className="whitespace-nowrap">
              {/* The scene lifts these letters with the live net profit. */}
              {["g", "r", "o", "w", "s"].map((letter) => (
                <span
                  key={letter}
                  data-hero="letter"
                  className="inline-block will-change-transform"
                >
                  {letter}
                </span>
              ))}
            </span>{" "}
            it.
          </span>
        </span>
      </h1>

      <p className="mt-[22px] max-w-[470px] animate-rise text-[17.5px] text-lead leading-[1.55] [animation-delay:.14s] short:mt-[15px] short:text-base">
        {HERO.sub}
      </p>

      <div className="mt-[30px] animate-rise [animation-delay:.22s] short:mt-[22px]">
        <p
          id="industries"
          className="mb-3 flex items-center gap-2.5 font-mono text-[10px] text-dim uppercase tracking-[0.12em]"
        >
          <span className="h-px w-[18px] bg-leak" />
          {HERO.chipsLabel}
        </p>
        {/* biome-ignore lint/a11y/useSemanticElements: a fieldset cannot be a flex container with this label */}
        <div
          role="group"
          aria-labelledby="industries"
          className="flex flex-wrap gap-2"
        >
          {INDUSTRIES.map(({ chip, icon }, index) => (
            <Chip
              key={chip}
              icon={icon}
              active={index === state.industry}
              onClick={() => onPick(index)}
            >
              {chip}
            </Chip>
          ))}
          <Chip icon="plus" href="#contact">
            {HERO.otherChip}
          </Chip>
        </div>
      </div>

      <div className="mt-[30px] flex animate-rise flex-wrap items-center gap-3 [animation-delay:.3s] short:mt-[22px]">
        <Button href="#contact" size="lg">
          {PRIMARY_CTA}
        </Button>
        <Button href="#how" variant="glass" size="lg" icon="arrow-down">
          {HERO.secondaryCta}
        </Button>
      </div>

      <ul className="mt-[22px] flex animate-rise flex-wrap gap-x-[18px] gap-y-2 text-[13.5px] text-tag-dot [animation-delay:.38s] short:mt-[15px]">
        {HERO.proof.map((point) => (
          <li key={point} className="flex items-center gap-[7px]">
            <span className="grid size-[18px] place-items-center rounded-full bg-emerald/14 text-emerald-2">
              <Icon name="check" size={11} strokeWidth={3} />
            </span>
            {point}
          </li>
        ))}
      </ul>
    </div>
  );
}
