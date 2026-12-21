import { POWER_AT, stopIndex } from "../../stops";

/** Seconds that each shop stays while the visitor watches the first scene. */
const SHOW_FOR = 5.5;
const MORNING = stopIndex("morning") - 0.5;

type Moment = {
  time: number;
  /** When the industry last changed. */
  changed: number;
  position: number;
  /** The visitor has picked a business: the scene stays with it. */
  picked: boolean;
};

/** At dusk the shops take turns, until the visitor picks one or moves on. */
export const showNextShop = ({ time, changed, position, picked }: Moment) =>
  !picked && position < 0.35 && time - changed > SHOW_FOR;

/** In the morning the visitor can throw the switch. */
export const leverWorks = (position: number) => position > MORNING;

/**
 * Whether Fantage runs at this position. The story decides, until the lever
 * works: then the visitor's choice counts.
 */
export const isPowered = (position: number, chosen: boolean | null) =>
  leverWorks(position) && chosen !== null ? chosen : position > POWER_AT;
