import {
  Color,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  type Object3D,
  type PerspectiveCamera,
  type Scene,
  SphereGeometry,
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

/** How long each part of a message's journey takes, in seconds. */
const FLY = 1.8;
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

type Bubble = {
  group: Group;
  chat: Group;
  envelope: Group;
  paper: MeshPhysicalMaterial;
};

type Message = {
  bubble: Bubble;
  from: Vector3;
  machine: number;
  /** It flies in, then Fantage answers it, or nobody does. */
  stage: "flying" | "answered" | "missed" | "walk-in";
  start: number;
  landed: Vector3;
  pulse: Object3D | null;
  /** The bubble went down the antenna and is free for the next message. */
  released: boolean;
  beat: boolean;
  worked: boolean;
};

export type MessageEvents = {
  /** The antenna, the core or a machine has just received a message. */
  onAntenna(time: number): void;
  onCore(time: number): void;
  onMachine(index: number, time: number): void;
  onMissed(time: number): void;
  onSale(time: number): void;
};

type Options = {
  kit: Kit;
  scene: Scene;
  camera: PerspectiveCamera;
  island: Object3D;
  machines: readonly Machine[];
  pulses: ReturnType<typeof createPulses>;
  events: MessageEvents;
};

function createBubbles({ rounded }: Kit, scene: Scene): Bubble[] {
  const dotShape = new SphereGeometry(0.022, 10, 8);
  return Array.from({ length: 10 }, () => {
    const paper = new MeshPhysicalMaterial({
      color: CREAM,
      roughness: 0.4,
      clearcoat: 0.6,
      clearcoatRoughness: 0.3,
    });
    const ink = new MeshStandardMaterial({ color: "#2A2F33", roughness: 0.6 });
    const group = new Group();
    const chat = new Group();
    const envelope = new Group();
    group.add(chat, envelope);
    group.visible = false;
    scene.add(group);

    rounded(chat, paper, [0.38, 0.27, 0.09], [0, 0, 0], 0.1);
    const tail = rounded(
      chat,
      paper,
      [0.1, 0.1, 0.07],
      [-0.11, -0.13, 0],
      0.025,
    );
    tail.rotation.z = Math.PI / 4;
    for (const x of [-0.075, 0, 0.075]) {
      const dot = new Mesh(dotShape, ink);
      dot.position.set(x, 0.005, 0.047);
      chat.add(dot);
    }

    rounded(envelope, paper, [0.38, 0.26, 0.05], [0, 0, 0], 0.035);
    for (const side of [-1, 1]) {
      const flap = rounded(
        envelope,
        ink,
        [0.23, 0.02, 0.012],
        [side * 0.09, 0.04, 0.03],
        0.006,
      );
      flap.rotation.z = side * 0.55;
    }
    return { group, chat, envelope, paper };
  });
}

/** Customer messages: they fly to the antenna and are answered or missed. */
export function createMessages(options: Options) {
  const { kit, scene, camera, island, machines, pulses, events } = options;
  const bubbles = createBubbles(kit, scene);
  const messages = new Set<Message>();
  let next = 0.3;
  let machine = 0;
  let unanswered = 0;

  const target = new Vector3();
  const middle = new Vector3();

  /** A point in the shop, as it is in the world right now. */
  const inWorld = (point: Vector3) =>
    target.copy(point).add(SHOP).add(island.position);

  const spawn = (time: number) => {
    const bubble = bubbles.find(({ group }) => !group.visible);
    if (!bubble) return;
    const { group, chat, envelope, paper } = bubble;
    envelope.visible = Math.random() < 0.3;
    chat.visible = !envelope.visible;
    paper.color.copy(CREAM);
    paper.emissive.setRGB(0, 0, 0);
    const angle = -0.35 + Math.random() * 2.3;
    const radius = 6.6 + Math.random() * 1.8;
    const from = new Vector3(
      SHOP.x + Math.cos(angle) * radius,
      3 + Math.random() * 1.8,
      SHOP.z - Math.sin(angle) * radius * 0.8,
    );
    group.position.copy(from);
    group.rotation.set(0, 0, 0);
    group.scale.setScalar(visibleScale(0));
    group.visible = true;
    messages.add({
      bubble,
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

  const fly = (message: Message, time: number, shop: Shop, on: boolean) => {
    const { group } = message.bubble;
    const elapsed = time - message.start;
    const k = smooth(elapsed / FLY);
    const to = inWorld(shop.antenna);
    to.y += 0.14;
    middle.copy(message.from).add(to).multiplyScalar(0.5);
    middle.y += 1.3;
    group.position
      .copy(message.from)
      .multiplyScalar((1 - k) ** 2)
      .addScaledVector(middle, 2 * (1 - k) * k)
      .addScaledVector(to, k * k);
    group.scale.setScalar(visibleScale(clamp01(elapsed / 0.25)));
    group.lookAt(camera.position);
    if (elapsed < FLY) return;

    message.start = time;
    message.landed.copy(group.position);
    if (on) {
      message.stage = "answered";
      message.pulse = pulses.take();
      events.onAntenna(time);
      return;
    }
    // Without Fantage, one customer in three still walks in.
    unanswered += 1;
    message.stage = unanswered % 3 === 0 ? "walk-in" : "missed";
    if (message.stage === "missed") events.onMissed(time);
  };

  /** Turns amber, shakes, and falls. Returns true when it is gone. */
  const miss = ({ bubble, landed }: Message, elapsed: number) => {
    const { group, paper } = bubble;
    const alarm = clamp01(elapsed / SHAKE);
    paper.color.lerpColors(CREAM, AMBER, alarm);
    paper.emissive.copy(WARNING_GLOW).multiplyScalar(alarm);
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
    { bubble, landed }: Message,
    elapsed: number,
    time: number,
    shop: Shop,
  ) => {
    const k = clamp01(elapsed / WALK_IN);
    bubble.group.position.lerpVectors(landed, inWorld(shop.door), smooth(k));
    bubble.group.scale.setScalar(visibleScale(1 - k * 0.75));
    if (k < 1) return false;
    events.onSale(time);
    return true;
  };

  /** Down the corner of the building, to the core, then to one machine. */
  const answer = (
    message: Message,
    elapsed: number,
    time: number,
    shop: Shop,
  ) => {
    const { bubble, pulse } = message;
    if (!message.released) {
      const shrink = clamp01(elapsed / 0.22);
      bubble.group.scale.setScalar(visibleScale(1 - shrink));
      message.released = shrink === 1;
      bubble.group.visible = !message.released;
    }

    const station = machines[message.machine];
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
      if (!message.beat) events.onCore(time);
      message.beat = true;
      if (pulse) {
        const along = smooth((elapsed - AT_CORE) / ROUTE);
        station?.path.getPointAt(along, pulse.position);
      }
    } else if (!message.worked) {
      message.worked = true;
      if (pulse) pulse.visible = false;
      message.pulse = null;
      station?.start(time);
      events.onMachine(message.machine, time);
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
    for (const message of messages) {
      if (message.stage === "flying") {
        fly(message, time, shop, on);
        continue;
      }
      const elapsed = time - message.start;
      const { stage, bubble } = message;
      const done =
        stage === "missed"
          ? miss(message, elapsed)
          : stage === "walk-in"
            ? walkIn(message, elapsed, time, shop)
            : answer(message, elapsed, time, shop);
      if (!done) continue;
      if (stage !== "answered") bubble.group.visible = false;
      messages.delete(message);
    }
  };

  return { update };
}
