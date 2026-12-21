import { Group, type Object3D, type Sprite, Vector3 } from "three";
import { bake } from "./bake";
import { COIN_STEP, type Coin, createCoins } from "./coins";
import { MONTH, nextLevel, profitCoins } from "./economy";
import type { Kit } from "./kit";
import { clamp01, lerp, smooth, visibleScale } from "./math";
import { buildVaultRoom, CHUTE } from "./vault-room";

/** One stack per month. The last one is the month that is running now. */
const STACKS = [-1.75, -0.95, -0.15, 0.65, 1.45, 2.25] as const;
const STACK_Z = 2.3;
const FLOOR = -4.282;

/** Seconds: a coin's fall, a coin burning up, and the move to a new month. */
const DROP = 0.085;
const BURN = 0.08;
const SHIFT = 0.45;
const MINT = 0.62;
const POUR = 1.15;

const TOP = new Vector3(CHUTE[0], -2.64, CHUTE[1]);
const EXIT = new Vector3(CHUTE[0], -3.4, CHUTE[1]);
/** Where the coins from the shop land, in front of this month's stack. */
const LANDING = new Vector3(1.6, -4.2, 2.95);

type Stack = { x: number; coins: Coin[]; value: number };

/**
 * The four ways profit can change by one coin: a coin falls in, a bill burns a
 * coin, a bill leaves a debt coin, a debt coin is paid off.
 */
type Move = {
  kind: "earn" | "spend" | "borrow" | "repay";
  start: number;
  coin: Coin | null;
};

export function createVault(kit: Kit, island: Object3D) {
  const { rounded, glow, mats } = kit;
  const { chuteGlow, exitGlow } = buildVaultRoom(kit, island);
  const coins = createCoins(island, mats);

  const bill = new Group();
  rounded(bill, mats.bill, [0.24, 0.012, 0.15], [0, 0, 0], 0.004);
  rounded(
    bill,
    mats.charcoal,
    [0.16, 0.014, 0.018],
    [-0.02, 0.002, -0.03],
    0.004,
  );
  rounded(
    bill,
    mats.charcoal,
    [0.12, 0.014, 0.018],
    [-0.04, 0.002, 0.02],
    0.004,
  );
  bake(bill);
  bill.visible = false;
  const burnGlow = glow("#F5A524", 0.6, 0);
  island.add(bill, burnGlow);

  let level = 0;
  let monthStart = 0;
  let shiftStart: number | null = null;
  let move: Move | null = null;
  const lit = { chute: -99, exit: -99, burn: -99 };
  const flights: {
    coin: Coin;
    start: number;
    seconds: number;
    from: Vector3;
    peak: Vector3;
    to: Vector3;
  }[] = [];

  const place = (stack: Stack, index: number, coin: Coin) => {
    const [dx, dz] = coin.offset;
    coin.body.position.set(
      stack.x + dx,
      FLOOR + index * COIN_STEP,
      STACK_Z + dz,
    );
  };

  const fill = (stack: Stack, value: number) => {
    for (const coin of stack.coins) coins.give(coin);
    stack.value = value;
    stack.coins = Array.from({ length: Math.abs(value) }, (_, index) => {
      const coin = coins.take(value > 0);
      place(stack, index, coin);
      return coin;
    });
  };

  const stacks: Stack[] = STACKS.map((x) => ({ x, coins: [], value: 0 }));
  const fillAll = (values: readonly number[]) => {
    for (const [i, stack] of stacks.entries()) fill(stack, values[i] ?? 0);
  };
  fillAll([4, 3, 2, 0, -2, 0]);

  const now = () => {
    const stack = stacks[stacks.length - 1];
    if (!stack) throw new Error("The vault always has six stacks");
    return stack;
  };

  /** Moves a coin or bill from the chute to a height on the current stack. */
  const fall = (body: Object3D, k: number, height: number) => {
    body.position.set(
      lerp(EXIT.x, now().x, k),
      lerp(EXIT.y, height, k * k),
      lerp(EXIT.z, STACK_Z, k),
    );
  };

  const flash = (time: number, height: number) => {
    lit.burn = time;
    burnGlow.position.set(now().x, height, STACK_Z);
  };

  const dropTopCoin = (stack: Stack) => {
    const coin = stack.coins.pop();
    if (coin) coins.give(coin);
  };

  const begin = (kind: Move["kind"], time: number) => {
    move = { kind, start: time, coin: null };
    if (kind === "repay") return;
    lit.exit = time;
    if (kind === "earn") {
      move.coin = coins.take(true);
      move.coin.body.position.copy(EXIT);
      return;
    }
    bill.visible = true;
    bill.scale.setScalar(1);
    bill.position.copy(EXIT);
    bill.rotation.set(0, 0, 0);
  };

  /** Advances the current move. Returns true when it is done. */
  const advance = ({ kind, start, coin }: Move, time: number) => {
    const stack = now();
    const elapsed = time - start;
    const k = clamp01(elapsed / DROP);
    const flutter = Math.sin(elapsed * 22) * 0.25;
    const top = stack.coins[stack.coins.length - 1];

    if (kind === "earn" && coin) {
      fall(coin.body, k, FLOOR + stack.value * COIN_STEP);
      coin.body.rotation.x = (1 - k) * 2.4;
      if (k < 1) return false;
      place(stack, stack.value, coin);
      stack.coins.push(coin);
      stack.value += 1;
      return true;
    }

    if (kind === "spend") {
      const height = FLOOR + (stack.value - 1) * COIN_STEP + 0.025;
      fall(bill, k, height);
      bill.rotation.z = flutter;
      if (k < 1) return false;
      if (lit.burn < start) flash(time, height);
      const burnt = clamp01((elapsed - DROP) / BURN);
      bill.scale.setScalar(visibleScale(1 - burnt));
      top?.body.scale.setScalar(visibleScale(1 - burnt));
      if (burnt < 1) return false;
      bill.visible = false;
      dropTopCoin(stack);
      stack.value -= 1;
      return true;
    }

    if (kind === "borrow") {
      const height = FLOOR - stack.value * COIN_STEP;
      fall(bill, k, height);
      bill.rotation.z = flutter;
      if (k < 1) return false;
      bill.visible = false;
      flash(time, height);
      const debt = coins.take(false);
      place(stack, -stack.value, debt);
      stack.coins.push(debt);
      stack.value -= 1;
      return true;
    }

    const paid = clamp01(elapsed / BURN);
    top?.body.scale.setScalar(visibleScale(1 - paid));
    if (paid < 1) return false;
    dropTopCoin(stack);
    stack.value += 1;
    return true;
  };

  /** Follows the profit of the running month, one coin at a time. */
  const followProfit = (time: number, on: boolean) => {
    if (move) {
      if (advance(move, time)) move = null;
      return;
    }
    const month = smooth((time - monthStart) / (MONTH * 0.82));
    const target = Math.round(profitCoins(nextLevel(level, on)) * month);
    const { value } = now();
    if (value < target) begin(value < 0 ? "repay" : "earn", time);
    else if (value > target) begin(value > 0 ? "spend" : "borrow", time);
  };

  const closeMonth = (time: number, on: boolean) => {
    const end = nextLevel(level, on);
    const profit = profitCoins(end);
    if (now().value !== profit) fill(now(), profit);
    level = end;
    monthStart = time;
    shiftStart = time;
  };

  /** Slides every stack one place to the left; the oldest month fades out. */
  const shiftStacks = (time: number, start: number) => {
    const k = clamp01((time - start) / SHIFT);
    const eased = smooth(k);
    for (const [i, stack] of stacks.entries()) {
      const left = STACKS[i - 1] ?? STACKS[0] - 0.8;
      const x = lerp(stack.x, left, eased);
      for (const coin of stack.coins) {
        coin.body.position.x = x + coin.offset[0];
        if (i === 0) coin.body.scale.setScalar(visibleScale(1 - eased));
      }
    }
    if (k < 1) return;
    const oldest = stacks.shift();
    if (!oldest) return;
    fill(oldest, 0);
    stacks.push(oldest);
    for (const [i, stack] of stacks.entries()) {
      stack.x = STACKS[i] ?? stack.x;
      for (const [index, coin] of stack.coins.entries()) {
        place(stack, index, coin);
      }
    }
    shiftStart = null;
  };

  const fly = (time: number) => {
    for (const flight of [...flights]) {
      const { coin, start, seconds, from, peak, to } = flight;
      const k = (time - start) / seconds;
      if (k >= 1) {
        coins.give(coin);
        flights.splice(flights.indexOf(flight), 1);
        if (to === TOP) lit.chute = time;
        continue;
      }
      const eased = smooth(k);
      const rest = 1 - eased;
      coin.body.position
        .copy(from)
        .multiplyScalar(rest * rest)
        .addScaledVector(peak, 2 * rest * eased)
        .addScaledVector(to, eased * eased);
      coin.body.rotation.set(k * 8 * seconds, 0, k * 3);
      const size = clamp01(k * 6) * (k > 0.85 ? (1 - k) / 0.15 : 1);
      coin.body.scale.setScalar(visibleScale(size));
    }
  };

  const fade = (
    sprite: Sprite,
    peak: number,
    elapsed: number,
    speed: number,
  ) => {
    sprite.material.opacity = peak * Math.exp(-Math.max(0, elapsed) * speed);
  };

  return {
    /** Sends a new coin from a machine to the chute. */
    mint(from: Vector3, time: number) {
      const peak = from.clone().add(TOP).multiplyScalar(0.5);
      peak.y += 0.75;
      const coin = coins.take(true);
      flights.push({ coin, start: time, seconds: MINT, from, peak, to: TOP });
    },

    /** A sale: a coin leaves the shop and falls past the street, down here. */
    pour(door: Vector3, time: number) {
      const from = door.clone();
      from.y += 0.5;
      const across = (Math.random() - 0.5) * 1.4;
      const to = LANDING.clone();
      to.x += across;
      const peak = new Vector3((from.x + to.x) / 2, 2.6, 7.2);
      const coin = coins.take(true);
      flights.push({ coin, start: time, seconds: POUR, from, peak, to });
    },

    /** The bill is animated. Everything else in the vault stands still. */
    moving: [bill],

    /** A finished chart, for the still frame. */
    freeze: fillAll,

    update(time: number, on: boolean, still: boolean) {
      if (!still) {
        fly(time);
        if (shiftStart !== null) shiftStacks(time, shiftStart);
        else if (!move && time - monthStart >= MONTH) closeMonth(time, on);
        else followProfit(time, on);
      }
      coins.draw();
      fade(chuteGlow, 0.9, time - lit.chute, 7);
      fade(exitGlow, 0.8, time - lit.exit, 9);
      fade(burnGlow, 0.9, time - lit.burn, 7);
    },

    /** How well the business does right now, part of the way into the month. */
    levelAt(time: number, on: boolean) {
      const progress = smooth((time - monthStart) / MONTH);
      return lerp(level, nextLevel(level, on), progress);
    },

    gold: () => stacks.reduce((sum, { value }) => sum + Math.max(0, value), 0),
  };
}

export type Vault = ReturnType<typeof createVault>;
