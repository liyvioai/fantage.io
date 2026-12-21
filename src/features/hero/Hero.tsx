"use client";

import { useReducer, useRef } from "react";
import { HERO } from "@/content/hero";
import { Console } from "./Console";
import { Grain } from "./Grain";
import { HeroCopy } from "./HeroCopy";
import { Poster } from "./Poster";
import { StageLabels } from "./StageLabels";
import { heroReducer, INITIAL_STATE } from "./state";
import { useHeroScene } from "./useHeroScene";

export function Hero() {
  const [state, dispatch] = useReducer(heroReducer, INITIAL_STATE);
  const hero = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const { togglePower, pickIndustry } = useHeroScene(
    hero,
    stage,
    state,
    dispatch,
  );

  return (
    <section
      ref={hero}
      id="top"
      className="relative flex flex-col overflow-hidden beside:block beside:h-[clamp(720px,100vh,1080px)]"
    >
      <HeroCopy state={state} onPick={pickIndustry} />
      <div className="relative h-[680px] beside:absolute beside:inset-0 beside:h-auto">
        <p className="sr-only">{HERO.sceneDescription}</p>
        <div
          ref={stage}
          data-hero="stage"
          aria-hidden="true"
          className="absolute inset-0"
        >
          <Poster />
        </div>
        <Grain />
        <StageLabels state={state} />
      </div>
      <Console state={state} onToggle={togglePower} />
    </section>
  );
}
