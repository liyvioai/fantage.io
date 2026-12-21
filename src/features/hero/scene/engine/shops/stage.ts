import { clamp01, inCubic, outBack, pick, visibleScale } from "../math";
import type { Smoke } from "../smoke";
import { type PlacedShop, SHOP } from ".";

/** Seconds: the old shop folds, the new one springs up a little earlier. */
const FOLD = 0.26;
const RISE_FROM = 0.22;
const RISE = 0.62;

const reset = ({ group }: PlacedShop, visible: boolean) => {
  group.visible = visible;
  group.scale.setScalar(1);
};

/** Shows one shop at a time and plays the swap between two of them. */
export function createShopStage(
  shops: readonly PlacedShop[],
  smoke: Smoke,
  first: number,
) {
  let current = pick(shops, first);
  let leaving: PlacedShop | null = null;
  let start = 0;
  let nextPuffs: number[] = [];
  current.group.visible = true;

  const swap = (time: number) => {
    if (!leaving) return;
    const elapsed = time - start;
    const folded = clamp01(elapsed / FOLD);
    if (folded < 1) {
      const width = 1 + 0.14 * Math.sin(folded * Math.PI);
      const height = visibleScale(1 - inCubic(folded));
      leaving.group.scale.set(width, height, width);
    } else {
      reset(leaving, false);
    }
    if (elapsed < RISE_FROM) return;

    if (!current.group.visible) {
      current.group.visible = true;
      smoke.dust(SHOP.x, SHOP.z, time);
    }
    const risen = clamp01((elapsed - RISE_FROM) / RISE);
    const height = visibleScale(outBack(risen));
    const width = 1 + (1 - height) * 0.28;
    current.group.scale.set(width, height, width);
    if (risen < 1) return;
    reset(leaving, false);
    reset(current, true);
    leaving = null;
  };

  return {
    current: () => current,

    show(index: number, time: number, still: boolean) {
      if (leaving) reset(leaving, false);
      reset(current, true);
      for (const shop of shops) shop.reset();
      leaving = still ? null : current;
      if (still) reset(current, false);
      current = pick(shops, index);
      reset(current, still);
      start = time;
      nextPuffs = [];
    },

    update(time: number, still: boolean) {
      swap(time);
      if (!current.group.visible) return;
      current.animate(time, still);
      if (still) return;
      for (const [i, { position, every }] of current.chimneys.entries()) {
        if (time < (nextPuffs[i] ?? 0)) continue;
        const [x, y, z] = position;
        smoke.puff(SHOP.x + x, SHOP.y + y, SHOP.z + z, time, {
          size: 0.24,
          driftX: 0.18,
        });
        nextPuffs[i] = time + every * (0.7 + Math.random() * 0.6);
      }
    },
  };
}
