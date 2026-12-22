import {
  Color,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  type Object3D,
  type PerspectiveCamera,
  type Scene,
  TorusGeometry,
  Vector3,
} from "three";
import type { Kit } from "./kit";
import { CORE, HEART, type Machine } from "./machines";
import { AMBER } from "./materials";
import { clamp01, smooth, visibleScale } from "./math";
import { SHOP } from "./shops";
import type { Shop } from "./shops/types";
import type { createPulses } from "./signals";

const CREAM = new Color("#EDEAE3");
const WARNING_GLOW = new Color("#5A3300");

/** How long each part of a customer's journey takes, in seconds. */
const FLY = 2.6;
const DOWN = 0.55;
const PIPE = 0.45;
const ROUTE = 0.7;
const AT_CORE = DOWN + PIPE;
const AT_MACHINE = AT_CORE + ROUTE;
const DONE = AT_MACHINE + 0.4;
const SHAKE = 0.35;
const FALL = 1.45;
const WALK_IN = 0.6;

const PIPE_TOP = new Vector3(CORE.x, -0.8, CORE.z);

/** What a customer brings: a wish to buy, an order or a payment. */
type Token = {
  group: Group;
  shapes: readonly Group[];
  skin: MeshPhysicalMaterial;
};

type Customer = {
  token: Token;
  from: Vector3;
  machine: number;
  /** Flies in, then the system serves them, or nobody does. */
  stage: "flying" | "served" | "lost" | "walk-in";
  start: number;
  landed: Vector3;
  pulse: Object3D | null;
  /** The token went down the antenna and is free for the next customer. */
  released: boolean;
  beat: boolean;
  worked: boolean;
};

export type CustomerEvents = {
  /** The antenna, the core or a machine has just received a customer. */
  onAntenna(time: number): void;
  onCore(time: number): void;
  onMachine(index: number, time: number): void;
  onSale(time: number): void;
};

type Options = {
  kit: Kit;
  scene: Scene;
  camera: PerspectiveCamera;
  island: Object3D;
  machines: readonly Machine[];
  pulses: ReturnType<typeof createPulses>;
  events: CustomerEvents;
};

function createTokens({ rounded, sphere, cylinder, mats }: Kit, scene: Scene) {
  const handle = new TorusGeometry(0.075, 0.012, 8, 20, Math.PI);
  return Array.from({ length: 10 }, (): Token => {
    const skin = new MeshPhysicalMaterial({
      color: CREAM,
      roughness: 0.38,
      clearcoat: 0.7,
      clearcoatRoughness: 0.25,
    });
    const group = new Group();
    const [person, bag, card] = [new Group(), new Group(), new Group()];
    group.add(person, bag, card);
    group.visible = false;
    scene.add(group);

    const disc = cylinder(person, skin, [0.2, 0.2, 0.045], [0, 0, 0], 40);
    disc.rotation.x = Math.PI / 2;
    sphere(person, mats.token, 0.058, [0, 0.055, 0.02], 20, 14);
    const shoulders = sphere(
      person,
      mats.token,
      0.1,
      [0, -0.085, 0.012],
      24,
      14,
    );
    shoulders.scale.set(1, 0.72, 0.4);

    rounded(bag, skin, [0.3, 0.32, 0.12], [0, -0.04, 0], 0.025);
    rounded(bag, mats.token, [0.31, 0.05, 0.125], [0, -0.12, 0], 0.012);
    for (const z of [-0.035, 0.035]) {
      const loop = new Mesh(handle, mats.token);
      loop.position.set(0, 0.12, z);
      bag.add(loop);
    }

    rounded(card, skin, [0.42, 0.27, 0.022], [0, 0, 0], 0.01);
    rounded(card, mats.token, [0.421, 0.05, 0.024], [0, 0.07, 0], 0.004);
    rounded(card, mats.gold, [0.07, 0.055, 0.026], [-0.13, -0.025, 0], 0.006);
    return { group, shapes: [person, bag, card], skin };
  });
}

/** Customers: they fly to the shop, and are served or lost. */
export function createCustomers(options: Options) {
  const { kit, scene, camera, island, machines, pulses, events } = options;
  const tokens = createTokens(kit, scene);
  const customers = new Set<Customer>();
  /** Where outreach has just found somebody. They come from there. */
  const replies: Vector3[] = [];
  let next = 0.3;
  let machine = 0;
  let turnedAway = 0;
  let shape = 0;

  const target = new Vector3();
  const middle = new Vector3();

  /** A point in the shop, as it is in the world right now. */
  const inWorld = (point: Vector3) =>
    target.copy(point).add(SHOP).add(island.position);

  const spawn = (time: number) => {
    const token = tokens.find(({ group }) => !group.visible);
    if (!token) return;
    const { group, shapes, skin } = token;
    shape = (shape + 1) % shapes.length;
    for (const [i, other] of shapes.entries()) other.visible = i === shape;
    skin.color.copy(CREAM);
    skin.emissive.setRGB(0, 0, 0);
    // They rise out of the clouds, from every side but the front.
    const angle = -0.55 + Math.random() * 4.1;
    const radius = 8 + Math.random() * 3;
    const from =
      replies.shift() ??
      new Vector3(
        SHOP.x + Math.cos(angle) * radius,
        -1.6 + Math.random() * 1.8,
        SHOP.z - Math.sin(angle) * radius * 0.8,
      );
    group.position.copy(from);
    group.rotation.set(0, 0, 0);
    group.scale.setScalar(visibleScale(0));
    group.visible = true;
    customers.add({
      token,
      from,
      machine,
      stage: "flying",
      start: time,
      landed: new Vector3(),
      pulse: null,
      released: false,
      beat: false,
      worked: false,
    });
    machine = (machine + 1) % machines.length;
  };

  const fly = (customer: Customer, time: number, shop: Shop, on: boolean) => {
    const { group } = customer.token;
    const elapsed = time - customer.start;
    const k = smooth(elapsed / FLY);
    const to = inWorld(shop.antenna);
    to.y += 0.14;
    middle.copy(customer.from).add(to).multiplyScalar(0.5);
    middle.y += 3;
    group.position
      .copy(customer.from)
      .multiplyScalar((1 - k) ** 2)
      .addScaledVector(middle, 2 * (1 - k) * k)
      .addScaledVector(to, k * k);
    group.scale.setScalar(visibleScale(clamp01(elapsed / 0.25)));
    group.lookAt(camera.position);
    group.rotateY(Math.sin(elapsed * 2.4 + customer.machine) * 0.5);
    if (elapsed < FLY) return;

    customer.start = time;
    customer.landed.copy(group.position);
    if (on) {
      customer.stage = "served";
      customer.pulse = pulses.take();
      events.onAntenna(time);
      return;
    }
    // Without Fantage, one customer in three still walks in.
    turnedAway += 1;
    customer.stage = turnedAway % 3 === 0 ? "walk-in" : "lost";
  };

  /** Turns amber, shakes, and falls. Returns true when it is gone. */
  const lose = ({ token, landed }: Customer, elapsed: number) => {
    const { group, skin } = token;
    const alarm = clamp01(elapsed / SHAKE);
    skin.color.lerpColors(CREAM, AMBER, alarm);
    skin.emissive.copy(WARNING_GLOW).multiplyScalar(alarm);
    const fall = clamp01((elapsed - SHAKE) / 1.1);
    const shake = elapsed < SHAKE ? Math.sin(elapsed * 18) * 0.03 : 0;
    group.position.set(
      landed.x + fall * 0.25,
      landed.y + shake - fall * fall * 2.6,
      landed.z + fall * 0.4,
    );
    group.scale.setScalar(visibleScale(1 - fall));
    group.rotation.z += fall > 0 ? 0.02 : 0;
    return elapsed > FALL;
  };

  const walkIn = (
    { token, landed }: Customer,
    elapsed: number,
    time: number,
    shop: Shop,
  ) => {
    const k = clamp01(elapsed / WALK_IN);
    token.group.position.lerpVectors(landed, inWorld(shop.door), smooth(k));
    token.group.scale.setScalar(visibleScale(1 - k * 0.75));
    if (k < 1) return false;
    events.onSale(time);
    return true;
  };

  /** Down the corner of the building, to the core, then to one machine. */
  const serve = (
    customer: Customer,
    elapsed: number,
    time: number,
    shop: Shop,
  ) => {
    const { token, pulse } = customer;
    if (!customer.released) {
      const shrink = clamp01(elapsed / 0.22);
      token.group.scale.setScalar(visibleScale(1 - shrink));
      customer.released = shrink === 1;
      token.group.visible = !customer.released;
    }

    const station = machines[customer.machine];
    if (elapsed < DOWN) {
      if (pulse) {
        const { top, bottom } = shop.run;
        const roof = shop.antenna.distanceTo(top);
        const wall = top.distanceTo(bottom);
        const travelled = smooth(elapsed / DOWN) * (roof + wall);
        if (travelled < roof) {
          pulse.position.lerpVectors(shop.antenna, top, travelled / roof);
        } else {
          pulse.position.lerpVectors(top, bottom, (travelled - roof) / wall);
        }
        pulse.position.add(SHOP);
      }
    } else if (elapsed < AT_CORE) {
      pulse?.position.lerpVectors(
        PIPE_TOP,
        HEART,
        smooth((elapsed - DOWN) / PIPE),
      );
    } else if (elapsed < AT_MACHINE) {
      if (!customer.beat) events.onCore(time);
      customer.beat = true;
      if (pulse) {
        const along = smooth((elapsed - AT_CORE) / ROUTE);
        station?.path.getPointAt(along, pulse.position);
      }
    } else if (!customer.worked) {
      customer.worked = true;
      if (pulse) pulse.visible = false;
      customer.pulse = null;
      station?.start(time);
      events.onMachine(customer.machine, time);
    }
    if (elapsed <= DONE) return false;
    events.onSale(time);
    return true;
  };

  const update = (time: number, shop: Shop, on: boolean) => {
    if (time >= next) {
      spawn(time);
      next =
        time + (on ? 0.6 + Math.random() * 0.3 : 1.25 + Math.random() * 0.5);
    }
    for (const customer of customers) {
      if (customer.stage === "flying") {
        fly(customer, time, shop, on);
        continue;
      }
      const elapsed = time - customer.start;
      const { stage, token } = customer;
      const done =
        stage === "lost"
          ? lose(customer, elapsed)
          : stage === "walk-in"
            ? walkIn(customer, elapsed, time, shop)
            : serve(customer, elapsed, time, shop);
      if (!done) continue;
      if (stage !== "served") token.group.visible = false;
      customers.delete(customer);
    }
  };

  return {
    update,
    reply(place: Vector3) {
      // Only the newest: a customer must not come back long after the letter.
      replies[0] = place;
    },
  };
}
