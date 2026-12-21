import {
  InstancedMesh,
  LatheGeometry,
  Object3D,
  type Object3D as Parent,
  Vector2,
} from "three";
import type { Materials } from "./materials";

/** A coin's height, plus the gap to the next one in a stack. */
export const COIN_STEP = 0.036;

export type Coin = {
  readonly gold: boolean;
  /** Where the coin is. Not in the scene: `draw` copies it to the GPU. */
  readonly body: Object3D;
  /** Coins never land exactly on top of each other. */
  readonly offset: readonly [number, number];
};

function coinGeometry() {
  const radius = 0.165;
  const half = 0.017;
  const bevel = 0.008;
  const outline = [
    [0.0005, -half],
    [radius - bevel, -half],
    [radius, -half + bevel],
    [radius, half - bevel],
    [radius - bevel, half],
    [radius - 0.024, half],
    [radius - 0.03, half - 0.004],
    [0.0005, half - 0.004],
  ] as const;
  return new LatheGeometry(
    outline.map(([x, y]) => new Vector2(x, y)),
    40,
  );
}

/** Every coin in the scene, drawn in two calls: one for gold, one for debt. */
export function createCoins(parent: Parent, { gold, debt }: Materials) {
  const shape = coinGeometry();
  const kinds = [
    { gold: true, mesh: new InstancedMesh(shape, gold, 150) },
    { gold: false, mesh: new InstancedMesh(shape, debt, 60) },
  ];
  for (const { mesh } of kinds) {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    mesh.count = 0;
    parent.add(mesh);
  }
  const inUse = new Set<Coin>();
  const spread = () => (Math.random() - 0.5) * 0.022;

  return {
    take(isGold: boolean): Coin {
      const coin = {
        gold: isGold,
        body: new Object3D(),
        offset: [spread(), spread()] as const,
      };
      coin.body.rotation.y = Math.random() * Math.PI * 2;
      inUse.add(coin);
      return coin;
    },
    give(coin: Coin) {
      inUse.delete(coin);
    },
    draw() {
      for (const { gold: isGold, mesh } of kinds) {
        let count = 0;
        for (const coin of inUse) {
          if (coin.gold !== isGold || count === mesh.instanceMatrix.count) {
            continue;
          }
          coin.body.updateMatrix();
          mesh.setMatrixAt(count++, coin.body.matrix);
        }
        mesh.count = count;
        mesh.instanceMatrix.needsUpdate = true;
      }
    },
  };
}

export type Coins = ReturnType<typeof createCoins>;
