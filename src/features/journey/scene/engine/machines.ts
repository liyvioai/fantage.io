import {
  CircleGeometry,
  CubicBezierCurve3,
  Group,
  Mesh,
  type MeshStandardMaterial,
  type Object3D,
  PlaneGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
} from "three";
import { bake } from "./bake";
import type { Kit } from "./kit";
import { statusLight } from "./materials";
import {
  clamp01,
  lerp,
  smooth,
  type Vec2,
  type Vec3,
  visibleScale,
} from "./math";
import { type Picture, screenTexture } from "./screens";

/** The Fantage core stands in the middle of the machine room floor. */
export const CORE = new Vector3(0, -2.72, 0.75);
export const HEART = new Vector3(CORE.x, CORE.y + 0.84, CORE.z);

type Animate = (
  time: number,
  delta: number,
  /** 0 when idle, 1 while the machine handles a customer. */
  work: number,
  power: number,
) => void;

type Design = {
  /** The height of the machine: its label floats above. */
  top: number;
  moving: readonly Object3D[];
  animate: Animate;
};

type Body = {
  group: Group;
  /** Puts a lit picture on the front of the machine: a screen, or a dial. */
  show: (
    parent: Object3D,
    picture: Picture,
    size: Vec2 | number,
    position: Vec3,
  ) => void;
  /** The parts that move over a picture. */
  display: MeshStandardMaterial;
  gold: MeshStandardMaterial;
};

type Builder = (kit: Kit, body: Body) => Design;

const wave = (value: number) => 0.5 + 0.5 * Math.sin(value);

/** A small robot that moves deals from "new" to "won". */
const agents: Builder = (
  { rounded, cylinder, sphere, mats },
  { group, show, gold },
) => {
  rounded(group, mats.porcelain, [0.7, 0.86, 0.4], [0, 0.51, -0.02], 0.15);
  rounded(group, mats.dark, [0.6, 0.52, 0.03], [0, 0.56, 0.18], 0.05);
  show(group, "pipeline", [0.55, 0.46], [0, 0.56, 0.197]);
  const deal = rounded(
    group,
    gold,
    [0.13, 0.066, 0.02],
    [-0.17, 0.44, 0.21],
    0.012,
  );
  cylinder(
    group,
    mats.graphiteLight,
    [0.012, 0.012, 0.2],
    [0.2, 1.02, -0.02],
    8,
  );
  const tip = statusLight();
  sphere(group, tip, 0.035, [0.2, 1.14, -0.02], 12, 8);
  return {
    top: 1.2,
    moving: [deal],
    animate(time, _delta, work, power) {
      const step = (time * 0.55) % 3;
      const column = Math.min(2, Math.floor(step) + smooth((step % 1) * 2.2));
      deal.position.x = -0.175 + Math.min(2, column) * 0.175;
      deal.position.y = 0.43 + Math.sin(smooth((step % 1) * 2.2) * 3.14) * 0.05;
      deal.scale.setScalar(
        visibleScale(power * clamp01(step * 6) * clamp01((3 - step) * 6)),
      );
      tip.emissiveIntensity = power * (0.4 + 1.8 * work * wave(time * 14));
    },
  };
};

/** Two gears over a conveyor belt that never stops. */
const automations: Builder = ({ rounded, cylinder, mats }, { group }) => {
  rounded(group, mats.graphiteLight, [0.74, 0.62, 0.1], [0, 0.47, -0.2], 0.04);
  const gear = (radius: number, teeth: number, x: number, y: number) => {
    const mount = new Group();
    mount.position.set(x, y, -0.09);
    mount.rotation.x = Math.PI / 2;
    group.add(mount);
    const wheel = new Group();
    mount.add(wheel);
    cylinder(wheel, mats.metal, [radius, radius, 0.06], [0, 0, 0], 32);
    for (let k = 0; k < teeth; k++) {
      const angle = (k / teeth) * Math.PI * 2;
      const reach = radius + 0.025;
      const tooth = rounded(
        wheel,
        mats.metal,
        [0.06, 0.06, 0.07],
        [Math.cos(angle) * reach, 0, Math.sin(angle) * reach],
        0.015,
      );
      tooth.rotation.y = Math.PI / 2 - angle;
    }
    const hub = radius * 0.35;
    cylinder(wheel, mats.graphite, [hub, hub, 0.08], [0, 0, 0], 16);
    bake(wheel);
    return wheel;
  };
  const large = gear(0.19, 10, -0.12, 0.55);
  const small = gear(0.13, 7, 0.18, 0.37);
  rounded(group, mats.dark, [0.8, 0.05, 0.22], [0, 0.13, 0.15], 0.02);
  const parcels = [0, 1, 2].map(() =>
    rounded(group, mats.kraft, [0.075, 0.075, 0.075], [0, 0.195, 0.15], 0.015),
  );
  let turn = 0;
  return {
    top: 0.86,
    moving: [large, small, ...parcels],
    animate(_time, delta, work, power) {
      turn += power * (0.6 + 3.2 * work) * delta;
      large.rotation.y = turn;
      small.rotation.y = -turn * 1.4 + 0.2;
      for (const [k, parcel] of parcels.entries()) {
        const along = (turn * 0.12 + k / 3) % 1;
        parcel.position.x = -0.34 + along * 0.68;
        parcel.scale.setScalar(
          visibleScale(Math.min(1, along * 8, (1 - along) * 8)),
        );
      }
    },
  };
};

/** A laptop with a shop's page on it, and the shop's app beside it. */
const websites: Builder = ({ rounded, mats }, { group, show, display }) => {
  const laptop = new Group();
  laptop.position.set(-0.06, 0.02, -0.05);
  laptop.scale.setScalar(0.95);
  group.add(laptop);
  rounded(laptop, mats.porcelain, [0.78, 0.035, 0.44], [0, 0.08, 0.06], 0.018);
  const lid = new Group();
  lid.position.set(0, 0.095, -0.15);
  lid.rotation.x = -0.26;
  laptop.add(lid);
  rounded(lid, mats.dark, [0.78, 0.53, 0.024], [0, 0.265, 0], 0.02);
  show(lid, "website", [0.72, 0.456], [0, 0.27, 0.0135]);
  const cards = [-0.227, 0, 0.227].map((x) =>
    rounded(lid, display, [0.2, 0.13, 0.008], [x, 0.125, 0.02], 0.01),
  );

  const phone = new Group();
  phone.position.set(0.31, 0.08, 0.2);
  phone.rotation.set(-0.16, -0.16, 0);
  phone.scale.setScalar(0.62);
  group.add(phone);
  rounded(phone, mats.dark, [0.4, 0.78, 0.045], [0, 0.39, 0], 0.06);
  show(phone, "app", [0.355, 0.722], [0, 0.39, 0.0245]);
  const products = [0, 1, 2, 3].map((k) => {
    const x = -0.078 + (k % 2) * 0.156;
    const y = 0.405 - Math.floor(k / 2) * 0.145;
    return rounded(phone, display, [0.14, 0.125, 0.012], [x, y, 0.03], 0.02);
  });
  return {
    top: 0.7,
    moving: [...cards, ...products],
    animate(time, _delta, work) {
      for (const [k, card] of cards.entries()) {
        const lift = Math.max(0, Math.sin(time * 4.5 - k * 0.9)) * work;
        card.position.y = 0.125 + lift * 0.025;
      }
      for (const [k, tile] of products.entries()) {
        const size = 1 + Math.max(0, Math.sin(time * 5 - k * 0.9)) * work * 0.2;
        tile.scale.set(size, size, 1);
      }
    },
  };
};

/** Where the best buyers are on the dial: angle, distance and size. */
const BUYERS = [
  [0.75, 0.2, 1],
  [1.02, 0.26, 0.8],
  [0.5, 0.27, 0.7],
  [2.7, 0.24, 0.6],
  [4.3, 0.17, 0.6],
] as const;

/** A radar over the market: the arm goes round and finds the best buyers. */
const market: Builder = (
  { rounded, cylinder, mats },
  { group, show, gold },
) => {
  cylinder(group, mats.graphiteLight, [0.05, 0.09, 0.3], [0, 0.2, -0.08], 20);
  const dial = new Group();
  dial.position.set(0, 0.64, 0);
  dial.rotation.x = -0.2;
  group.add(dial);
  const rim = cylinder(dial, mats.porcelain, [0.43, 0.4, 0.09], [0, 0, 0], 56);
  rim.rotation.x = Math.PI / 2;
  const glass = cylinder(
    dial,
    mats.dark,
    [0.385, 0.385, 0.02],
    [0, 0, 0.04],
    56,
  );
  glass.rotation.x = Math.PI / 2;
  show(dial, "market", 0.37, [0, 0, 0.052]);
  const arm = rounded(dial, gold, [0.35, 0.012, 0.008], [0, 0, 0.06], 0.004);
  arm.geometry = arm.geometry.clone().translate(0.175, 0, 0);
  const finds = BUYERS.map(([angle, distance]) => {
    const pin = cylinder(
      dial,
      gold,
      [0.024, 0.024, 0.016],
      [Math.cos(angle) * distance, Math.sin(angle) * distance, 0.062],
      20,
    );
    pin.rotation.x = Math.PI / 2;
    return pin;
  });
  let turn = 0;
  return {
    top: 1.1,
    moving: [arm, ...finds],
    animate(_time, delta, work, power) {
      turn += power * (1 + 1.4 * work) * delta;
      arm.rotation.z = -turn;
      arm.scale.x = visibleScale(power);
      for (const [k, pin] of finds.entries()) {
        const [angle, , size] = BUYERS[k] ?? BUYERS[0];
        // How far the arm has gone since it passed this buyer.
        const behind = (((-turn - angle) % 6.283) + 6.283) % 6.283;
        const seen = 1 - behind / 6.283;
        pin.scale.setScalar(
          visibleScale(power * size * (0.75 + 0.7 * seen ** 6)),
        );
      }
    },
  };
};

/** A lit billboard with a megaphone: the budget moves between the channels. */
const marketing: Builder = (
  { rounded, cylinder, mats },
  { group, show, display },
) => {
  for (const x of [-0.27, 0.27]) {
    cylinder(group, mats.graphiteLight, [0.022, 0.022, 0.4], [x, 0.26, 0], 10);
  }
  rounded(group, mats.porcelain, [0.92, 0.56, 0.05], [0, 0.72, 0], 0.03);
  show(group, "campaign", [0.86, 0.5], [0, 0.72, 0.0265]);
  const channels = [0, 1, 2, 3].map((k) => {
    const bar = rounded(
      group,
      display,
      [0.36, 0.045, 0.01],
      [0.02, 0.845 - k * 0.0855, 0.032],
      0.012,
    );
    bar.geometry = bar.geometry.clone().translate(0.18, 0, 0);
    return bar;
  });

  const horn = new Group();
  horn.position.set(-0.3, 1.1, 0.02);
  horn.rotation.z = -1.15;
  group.add(horn);
  cylinder(horn, mats.porcelain, [0.13, 0.04, 0.22], [0, 0.1, 0], 28);
  cylinder(horn, mats.dark, [0.112, 0.112, 0.012], [0, 0.206, 0], 28);
  cylinder(horn, mats.graphite, [0.045, 0.045, 0.1], [0, -0.05, 0], 20);
  rounded(horn, mats.graphite, [0.035, 0.09, 0.035], [0.055, 0.01, 0], 0.012);
  return {
    top: 1.25,
    moving: [horn, ...channels],
    animate(time, _delta, work, power) {
      horn.rotation.z = -1.15 + Math.sin(time * 22) * 0.05 * work * power;
      for (const [k, bar] of channels.entries()) {
        // Search and ads win, the others give their budget away.
        const share = [0.96, 0.72, 0.4, 0.28][k] ?? 0.5;
        const move = Math.sin(time * 0.9 + k * 2.1) * 0.08;
        bar.scale.x = visibleScale(lerp(0.12, share + move, power));
      }
    },
  };
};

/** A wide monitor: profit, month by month. */
const erp: Builder = (
  { rounded, cylinder, mats },
  { group, show, display },
) => {
  rounded(group, mats.metal, [0.36, 0.03, 0.24], [0, 0.095, 0], 0.012);
  cylinder(group, mats.metal, [0.028, 0.028, 0.44], [0, 0.31, -0.04], 12);
  rounded(group, mats.dark, [1.04, 0.66, 0.04], [0, 0.82, 0], 0.035);
  show(group, "profit", [0.98, 0.597], [0, 0.82, 0.0215]);
  const bars = [0, 1, 2, 3, 4, 5].map((k) => {
    const x = -0.407 + k * 0.141;
    const bar = rounded(
      group,
      display,
      [0.08, 1, 0.008],
      [x, 0.54, 0.02],
      0.01,
    );
    bar.geometry = bar.geometry.clone().translate(0, 0.5, 0);
    return bar;
  });
  return {
    top: 1.2,
    moving: bars,
    animate(time, _delta, work, power) {
      for (const [k, bar] of bars.entries()) {
        const month = 0.05 + 0.011 * (k + 1) ** 1.7;
        bar.scale.y =
          lerp(0.04, month, power) + work * 0.02 * wave(time * 3 + k * 0.8);
      }
    },
  };
};

/** Each machine with its place on the floor: x and z. */
const LAYOUT = [
  [market, -2.95, 1.55],
  [marketing, -1.98, 1.95],
  [websites, -0.9, 2.2],
  [agents, 0.9, 2.2],
  [automations, 1.88, 1.95],
  [erp, 2.92, 1.55],
] as const;

/** Rises fast, holds, then fades: how busy a machine looks after a customer. */
const workAt = (elapsed: number) => {
  if (elapsed < 0 || elapsed > 1.75) return 0;
  if (elapsed < 0.18) return elapsed / 0.18;
  return elapsed < 1 ? 1 : 1 - (elapsed - 1) / 0.75;
};

export function createMachines(kit: Kit, island: Object3D) {
  const { rounded, mats } = kit;
  const machines = LAYOUT.map(([build, x, z], index) => {
    const group = new Group();
    group.position.set(x, CORE.y, z);
    group.rotation.y = 0.22 - x * 0.05;
    island.add(group);
    const pictures: MeshStandardMaterial[] = [];
    const show: Body["show"] = (parent, picture, size, position) => {
      const material = mats.machinePicture(screenTexture(picture));
      const shape =
        typeof size === "number"
          ? new CircleGeometry(size, 48)
          : new PlaneGeometry(...size);
      const mesh = new Mesh(shape, material);
      mesh.position.set(...position);
      pictures.push(material);
      parent.add(mesh);
    };
    const display = mats.machineDisplay();
    const gold = mats.machineGold();
    const edge = mats.machineEdge();
    rounded(group, mats.graphite, [0.86, 0.08, 0.62], [0, 0.04, 0], 0.03);
    rounded(group, edge, [0.8, 0.012, 0.012], [0, 0.066, 0.31], 0.005);
    const { top, moving, animate } = build(kit, {
      group,
      show,
      display,
      gold,
    });
    bake(group, moving);

    const away = new Vector3(x - CORE.x, 0, z - CORE.z).normalize();
    const start = new Vector3(CORE.x, -2.69, CORE.z).addScaledVector(
      away,
      0.52,
    );
    const path = new CubicBezierCurve3(
      start,
      start.clone().addScaledVector(away, 0.3),
      new Vector3(x, -2.69, z - 0.88),
      new Vector3(x, -2.69, z - 0.33),
    );
    const conduit = new Mesh(
      new TubeGeometry(path, 48, 0.026, 8, false),
      mats.conduit,
    );
    conduit.receiveShadow = true;
    island.add(conduit);

    let started = -99;
    return {
      group,
      position: group.position,
      top,
      /** The way a customer's order travels from the core to this machine. */
      path,
      start(time: number) {
        started = time;
      },
      update(time: number, delta: number, lit: (delay: number) => number) {
        const power = lit(0.62 + index * 0.1);
        const work = workAt(time - started);
        for (const picture of pictures) {
          picture.emissiveIntensity = power * (0.62 + 0.3 * work);
        }
        display.emissiveIntensity = power * (0.6 + 0.7 * work);
        gold.emissiveIntensity = power * (0.7 + 0.8 * work);
        edge.emissiveIntensity = power * (0.25 + 2 * work);
        animate(time, delta, work, power);
      },
    };
  });
  return machines;
}

export type Machine = ReturnType<typeof createMachines>[number];

/** The core: a glowing heart inside two slow rings. */
export function createCore(
  { cylinder, sphere, glow, mats }: Kit,
  island: Object3D,
) {
  const { graphite, graphiteLight, metal, conduit, heart } = mats;
  const core = new Group();
  core.position.copy(CORE);
  island.add(core);
  const ring = (
    parent: Object3D,
    material: MeshStandardMaterial,
    radius: number,
    thickness: number,
    tilt = 0,
  ) => {
    const mesh = new Mesh(
      new TorusGeometry(radius, thickness, 10, 80),
      material,
    );
    mesh.rotation.x = Math.PI / 2 + tilt;
    parent.add(mesh);
    return mesh;
  };
  cylinder(core, graphite, [0.42, 0.52, 0.48], [0, 0.24, 0], 48);
  ring(core, conduit, 0.425, 0.014).position.y = 0.48;
  sphere(core, heart, 0.27, [0, 0.84, 0], 48, 32).castShadow = false;
  cylinder(core, graphiteLight, [0.055, 0.055, 0.95], [0, 1.585, 0], 16);
  cylinder(core, metal, [0.085, 0.085, 0.06], [0, 1.16, 0], 20);
  const halo = glow("#10B981", 1.7, 0);
  halo.position.y = 0.84;
  const orbit = new Group();
  orbit.position.y = 0.84;
  core.add(halo, orbit);
  ring(orbit, metal, 0.44, 0.02);
  ring(orbit, metal, 0.36, 0.012, 0.5);
  bake(orbit);

  return {
    orbit,
    /** `beat` jumps to 1 when a customer arrives and fades. */
    update(time: number, delta: number, power: number, beat: number) {
      heart.emissiveIntensity = 0.05 + (1.3 + 2.4 * beat) * power;
      halo.material.opacity = (0.22 + 0.45 * beat) * power;
      orbit.rotation.y += (0.24 + 1.2 * power) * delta;
      orbit.rotation.z = Math.sin(time * 0.6) * 0.15;
    },
  };
}
