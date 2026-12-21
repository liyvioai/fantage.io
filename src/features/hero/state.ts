import { INDUSTRIES } from "@/content/industries";
import { costFactor, revenueFactor } from "./scene/engine/economy";

export type HeroState = {
  industry: number;
  power: boolean;
  /** The machine that is working right now, as an index into MACHINES. */
  service: number;
  handled: number;
  missed: number;
  /** How well the business does, from -0.3 to 1. */
  level: number;
  /** People reached per month. */
  reach: number;
  /** The line in the ticker. `at` is in seconds, `id` restarts its animation. */
  event: { id: number; at: number; ok: boolean };
};

export type HeroAction =
  | { type: "industry"; index: number; at: number }
  | { type: "power"; on: boolean; at: number }
  | { type: "message"; answered: boolean; at: number }
  | { type: "service"; index: number }
  | { type: "economy"; level: number }
  | { type: "reach"; people: number };

/** A new customer message changes the ticker at most this often, in seconds. */
const EVENT_GAP = 2.4;

const roundTo = (step: number, value: number) =>
  Math.round(value / step) * step;

export const INITIAL_STATE: HeroState = {
  industry: 0,
  power: false,
  service: 0,
  handled: 0,
  missed: 0,
  level: 0,
  reach: 0,
  event: { id: 0, at: 0, ok: false },
};

/** The console's numbers in USD per month, and growth in whole percent. */
export function economyOf({ industry, level }: HeroState) {
  const { revenue: base } = INDUSTRIES[industry] ?? INDUSTRIES[0];
  const revenue = roundTo(100, base * revenueFactor(level));
  const cost = roundTo(100, base * costFactor(level));
  const growth = Math.round((revenueFactor(level) - 1) * 100);
  return { revenue, cost, net: revenue - cost, growth };
}

const nextEvent = ({ event }: HeroState, at: number, ok: boolean) => ({
  id: event.id + 1,
  at,
  ok,
});

export function heroReducer(state: HeroState, action: HeroAction): HeroState {
  switch (action.type) {
    case "industry":
      if (action.index === state.industry) return state;
      return {
        ...state,
        industry: action.index,
        handled: 0,
        missed: 0,
        event: nextEvent(state, action.at, state.power),
      };

    case "power":
      if (action.on === state.power) return state;
      return {
        ...state,
        power: action.on,
        event: nextEvent(state, action.at, action.on),
      };

    case "message": {
      const { answered, at } = action;
      const counted = answered
        ? { ...state, handled: state.handled + 1 }
        : { ...state, missed: state.missed + 1 };
      const shown =
        at - state.event.at >= EVENT_GAP && (!answered || state.power);
      return shown
        ? { ...counted, event: nextEvent(state, at, answered) }
        : counted;
    }

    case "service":
      return action.index === state.service
        ? state
        : { ...state, service: action.index };

    case "economy": {
      const level = roundTo(0.01, action.level);
      return level === state.level ? state : { ...state, level };
    }

    case "reach": {
      const reach = roundTo(action.people >= 10000 ? 100 : 10, action.people);
      return reach === state.reach ? state : { ...state, reach };
    }
  }
}
