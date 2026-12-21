"use client";

import { useReducer } from "react";
import { HERO } from "@/content/hero";
import { Console } from "./Console";
import { Grain } from "./Grain";
import { HeroCopy } from "./HeroCopy";
import { StageLabels } from "./StageLabels";
import { heroReducer, INITIAL_STATE } from "./state";

const seconds = () => performance.now() / 1000;

export function Hero() {
  const [state, dispatch] = useReducer(heroReducer, INITIAL_STATE);

  return (
    <section
      id="top"
      className="relative flex flex-col overflow-hidden desk:block desk:h-[clamp(720px,100vh,1080px)]"
    >
      <HeroCopy
        state={state}
        onPick={(index) => dispatch({ type: "industry", index, at: seconds() })}
      />
      <div className="relative h-[680px] desk:absolute desk:inset-0 desk:h-auto">
        <p className="sr-only">{HERO.sceneDescription}</p>
        <Grain />
        <StageLabels state={state} />
      </div>
      <Console
        state={state}
        onToggle={() =>
          dispatch({ type: "power", on: !state.power, at: seconds() })
        }
      />
    </section>
  );
}
