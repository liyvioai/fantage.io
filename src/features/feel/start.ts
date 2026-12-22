import { startFollowers } from "./followers";
import { startMagnets } from "./magnetic";
import { startGlide } from "./scroll";

export function start(signal: AbortSignal) {
  startMagnets(signal);
  startGlide(signal);
  startFollowers(signal);
}
