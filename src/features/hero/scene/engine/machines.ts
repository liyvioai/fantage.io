import {
  CubicBezierCurve3,
  Group,
  Mesh,
  type MeshStandardMaterial,
  type Object3D,
  TorusGeometry,
  TubeGeometry,
  Vector3,
} from "three";
import { bake } from "./bake";
import type { Kit } from "./kit";
import { statusLight } from "./materials";
import { clamp01, visibleScale } from "./math";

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
  screen: MeshStandardMaterial;
  display: MeshStandardMaterial;
};

type Builder = (kit: Kit, body: Body) => Design;

const wave = (value: number) => 0.5 + 0.5 * Math.sin(value);

/** 01 Agents: a small robot that talks. */
const agents: Builder = (
  { rounded, cylinder, sphere, mats },
  { group, screen, display },
) => {
  rounded(group, mats.porcelain, [0.6, 0.78, 0.4], [0, 0.47, -0.02], 0.15);
  rounded(group, screen, [0.48, 0.4, 0.03], [0, 0.56, 0.185], 0.05);
  const speech = rounded(
    group,
    display,
    [0.22, 0.075, 0.02],
    [-0.08, 0.67, 0.205],
    0.032,
  );
  rounded(group, display, [0.17, 0.075, 0.02], [0.09, 0.56, 0.205], 0.032);
  const dots = [0.02, 0.06, 0.1].map((x) =>
    sphere(group, display, 0.016, [x, 0.45, 0.205], 8, 6),
  );
  cylinder(
    group,
    mats.graphiteLight,
    [0.012, 0.012, 0.2],
    [0.18, 0.96, -0.02],
    8,
  );
  const tip = statusLight();
  sphere(group, tip, 0.035, [0.18, 1.08, -0.02], 12, 8);
  return {
    top: 1.14,
    moving: [speech, ...dots],
    animate(time, _delta, work, power) {
      speech.position.y = 0.67 + Math.sin(time * 2) * 0.006;
      for (const [k, dot] of dots.entries()) {
        const hop = Math.max(0, Math.sin(time * 9 - k * 0.9));
        dot.position.y = 0.45 + hop * 0.025 * (0.3 + work);
      }
      tip.emissiveIntensity = power * (0.4 + 1.8 * work * wave(time * 14));
    },
  };
};

/** 02 Automations: two gears over a conveyor belt. */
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

/** 03 Apps: a phone with six app tiles. */
const apps: Builder = ({ rounded, mats }, { group, screen, display }) => {
  rounded(group, mats.porcelain, [0.48, 0.07, 0.3], [0, 0.115, 0.02], 0.03);
  const phone = new Group();
  phone.position.set(0, 0.15, 0);
  phone.rotation.x = -0.2;
  group.add(phone);
  rounded(phone, mats.dark, [0.34, 0.66, 0.045], [0, 0.33, 0], 0.06);
  rounded(phone, screen, [0.295, 0.6, 0.012], [0, 0.33, 0.024], 0.035);
  rounded(
    phone,
    mats.graphiteLight,
    [0.08, 0.016, 0.01],
    [0, 0.615, 0.033],
    0.006,
  );
  const tiles = [0, 1, 2, 3, 4, 5].map((k) => {
    const x = -0.065 + (k % 2) * 0.13;
    const y = 0.5 - Math.floor(k / 2) * 0.15;
    return rounded(phone, display, [0.1, 0.1, 0.012], [x, y, 0.033], 0.025);
  });
  return {
    top: 0.84,
    moving: tiles,
    animate(time, _delta, work) {
      for (const [k, tile] of tiles.entries()) {
        const size = 1 + Math.max(0, Math.sin(time * 5 - k * 0.7)) * work * 0.3;
        tile.scale.set(size, size, 1);
      }
    },
  };
};

/** 04 Websites: a laptop with a page on it. */
const websites: Builder = ({ rounded, mats }, { group, screen, display }) => {
  rounded(group, mats.porcelain, [0.66, 0.035, 0.42], [0, 0.1, 0.06], 0.018);
  const lid = new Group();
  lid.position.set(0, 0.115, -0.15);
  lid.rotation.x = -0.26;
  group.add(lid);
  rounded(lid, mats.dark, [0.66, 0.44, 0.024], [0, 0.22, 0], 0.02);
  rounded(lid, screen, [0.6, 0.38, 0.01], [0, 0.225, 0.014], 0.015);
  rounded(lid, display, [0.54, 0.03, 0.008], [0, 0.37, 0.021], 0.008);
  rounded(lid, display, [0.12, 0.035, 0.008], [-0.2, 0.205, 0.021], 0.008);
  const banner = rounded(
    lid,
    display,
    [0.3, 0.11, 0.008],
    [-0.11, 0.285, 0.021],
    0.01,
  );
  const cards = [-0.18, 0, 0.18].map((x) =>
    rounded(lid, display, [0.15, 0.08, 0.008], [x, 0.11, 0.021], 0.01),
  );
  return {
    top: 0.6,
    moving: [banner, ...cards],
    animate(time, _delta, work) {
      for (const [k, card] of cards.entries()) {
        const lift = Math.max(0, Math.sin(time * 4.5 - k * 0.9)) * work;
        card.position.y = 0.11 + lift * 0.025;
      }
      banner.scale.x = 1 + Math.sin(time * 2.2) * 0.05 * work;
    },
  };
};

/** 05 Software: a server that writes code on a side screen. */
const software: Builder = (
  { rounded, cylinder, sphere, mats },
  { group, screen, display },
) => {
  rounded(group, mats.graphite, [0.46, 1.02, 0.42], [-0.12, 0.59, 0], 0.05);
  const leds = [0, 1, 2, 3, 4, 5].map((k) => {
    const y = 0.2 + k * 0.15;
    rounded(
      group,
      mats.graphiteLight,
      [0.4, 0.11, 0.015],
      [-0.12, y, 0.212],
      0.012,
    );
    const light = statusLight();
    const led = sphere(group, light, 0.016, [0.01, y, 0.224], 8, 6);
    led.castShadow = false;
    return light;
  });
  const pane = new Group();
  pane.position.set(0.25, 0.64, 0.1);
  pane.rotation.y = -0.35;
  group.add(pane);
  rounded(pane, mats.dark, [0.34, 0.46, 0.02], [0, 0, 0], 0.025);
  rounded(pane, screen, [0.3, 0.42, 0.008], [0, 0, 0.012], 0.015);
  const lines = [0.2, 0.14, 0.24, 0.1, 0.18, 0.12].map((width, k) => {
    const indent = k % 3 === 1 ? 0.03 : 0;
    const line = rounded(
      pane,
      display,
      [width, 0.022, 0.006],
      [-0.12 + indent, 0.16 - k * 0.06, 0.018],
      0.006,
    );
    // Grow from the left end, not from the middle.
    line.geometry = line.geometry.clone().translate(width / 2, 0, 0);
    return line;
  });
  cylinder(group, mats.graphiteLight, [0.01, 0.01, 0.42], [0.25, 0.29, 0.1], 6);
  return {
    top: 1.16,
    moving: lines,
    animate(time, _delta, work, power) {
      for (const [k, led] of leds.entries()) {
        const on = Math.sin(time * (3 + work * 9) + k * 1.7) > 0.3;
        led.emissiveIntensity = power * (0.25 + (on ? 1.6 : 0.2));
      }
      const typed = (time * 2.2) % 7;
      for (const [k, line] of lines.entries()) {
        line.scale.x = visibleScale(work > 0.05 ? clamp01(typed - k) : 1);
      }
    },
  };
};

/** 06 ERP: a wide monitor with a bar chart. */
const erp: Builder = (
  { rounded, cylinder, mats },
  { group, screen, display },
) => {
  rounded(group, mats.metal, [0.36, 0.03, 0.24], [0, 0.095, 0], 0.012);
  cylinder(group, mats.metal, [0.028, 0.028, 0.44], [0, 0.31, -0.04], 12);
  rounded(group, mats.dark, [0.98, 0.62, 0.04], [0, 0.82, 0], 0.035);
  rounded(group, screen, [0.92, 0.56, 0.01], [0, 0.82, 0.022], 0.02);
  rounded(group, display, [0.3, 0.035, 0.008], [-0.27, 1.04, 0.029], 0.008);
  const bars = [0, 1, 2, 3, 4, 5, 6].map((k) => {
    const x = -0.33 + k * 0.11;
    const bar = rounded(
      group,
      display,
      [0.07, 1, 0.008],
      [x, 0.6, 0.029],
      0.01,
    );
    bar.geometry = bar.geometry.clone().translate(0, 0.5, 0);
    return bar;
  });
  return {
    top: 1.16,
    moving: bars,
    animate(time, _delta, work) {
      for (const [k, bar] of bars.entries()) {
        bar.scale.y =
          0.12 +
          0.1 * wave(k * 1.3 + 0.7) +
          work * 0.16 * wave(time * 3 + k * 0.8);
      }
    },
  };
};

/** Each machine with its place on the floor: x and z. */
const LAYOUT = [
  [agents, -2.95, 1.55],
  [automations, -2, 1.95],
  [apps, -0.85, 2.2],
  [websites, 0.95, 2.2],
  [software, 1.9, 1.95],
  [erp, 2.85, 1.55],
] as const;

/** Rises fast, holds, then fades: how busy a machine looks after a message. */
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
    const screen = mats.machineScreen();
    const display = mats.machineDisplay();
    const edge = mats.machineEdge();
    rounded(group, mats.graphite, [0.86, 0.08, 0.62], [0, 0.04, 0], 0.03);
    rounded(group, edge, [0.8, 0.012, 0.012], [0, 0.066, 0.31], 0.005);
    const { top, moving, animate } = build(kit, { group, screen, display });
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
      /** The way a message travels from the core to this machine. */
      path,
      start(time: number) {
        started = time;
      },
      update(time: number, delta: number, lit: (delay: number) => number) {
        const power = lit(0.62 + index * 0.1);
        const work = workAt(time - started);
        screen.emissiveIntensity = power * (0.28 + 1.3 * work);
        display.emissiveIntensity = power * (0.5 + 1.7 * work);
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
    /** `beat` jumps to 1 when a message arrives and fades. */
    update(time: number, delta: number, power: number, beat: number) {
      heart.emissiveIntensity = 0.05 + (1.3 + 2.4 * beat) * power;
      halo.material.opacity = (0.22 + 0.45 * beat) * power;
      orbit.rotation.y += (0.24 + 1.2 * power) * delta;
      orbit.rotation.z = Math.sin(time * 0.6) * 0.15;
    },
  };
}
