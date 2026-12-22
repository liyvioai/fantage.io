/** A dot at rest: right and down from the middle, as shares of the radius. */
export type Spot = readonly [x: number, y: number];

const TEETH = 9;

/** A gear, ring by ring. */
export function gear(): Spot[] {
  const spots: Spot[] = [];
  for (let ring = 0; ring < 8; ring++) {
    const radius = 0.34 + ring * 0.094;
    const count = Math.round((radius * 6.2832) / 0.105 / TEETH) * TEETH;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * 6.2832;
      if (ring > 5 && Math.cos(angle * TEETH) < -0.05) continue;
      spots.push([Math.cos(angle) * radius, Math.sin(angle) * radius]);
    }
  }
  return spots;
}

/** Someone at work, two units tall, from the front. */
const isBody = (x: number, y: number) =>
  Math.hypot(x, y + 0.6) < 0.33 ||
  (y > -0.16 && Math.hypot(x / 0.56, Math.min(0, y - 0.42) / 0.58) < 1);

/** One to three people side by side, on the ground. */
export function people(count: number): Spot[] {
  const spots: Spot[] = [];
  const size = count > 2 ? 0.62 : count > 1 ? 0.78 : 0.92;
  const step = 0.092;
  const [across, up] = [Math.ceil(size / step), Math.floor((2 * size) / step)];
  for (let person = 0; person < count; person++) {
    const middle = (person - (count - 1) / 2) * size * 1.36;
    for (let row = 0; row <= up; row++) {
      for (let column = -across; column <= across; column++) {
        const [x, y] = [column * step, 1 - row * step];
        if (isBody(x / size, (y - 1) / size + 1)) spots.push([middle + x, y]);
      }
    }
  }
  return spots;
}
