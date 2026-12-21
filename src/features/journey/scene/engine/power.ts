import { clamp01 } from "./math";

/** The Fantage switch, and how the lights react when it is thrown. */
export function createPower(startsOn: boolean) {
  let on = startsOn;
  let changed = -99;
  let since = 99;

  return {
    on: () => on,
    /** Seconds since the switch was last thrown. */
    since: () => since,
    set(value: boolean, time: number) {
      on = value;
      changed = time;
    },
    tick(time: number) {
      since = time - changed;
    },
    /**
     * How bright a light is, from 0 to 1. Lights flicker on one after another,
     * each with its own delay, and all go out together.
     */
    lit(delay: number) {
      if (!on) {
        if (since >= 0.3) return 0;
        return (1 - since / 0.3) * (Math.sin(since * 80) > -0.2 ? 1 : 0.3);
      }
      const age = since - delay;
      if (age <= 0) return 0;
      if (age >= 0.42) return 1;
      const flicker = Math.sin(age * 57 + delay * 31) > 0.12 ? 1 : 0.1;
      return flicker * (0.35 + 0.65 * clamp01(age / 0.42));
    },
  };
}

export type Power = ReturnType<typeof createPower>;
