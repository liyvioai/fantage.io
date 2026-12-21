import { Group, Mesh, type Object3D, TorusGeometry, Vector3 } from "three";
import type { Kit } from "./kit";
import { clamp01, visibleScale } from "./math";
import { stride } from "./people";
import type { Exit } from "./shops/types";

const SHIRTS = [
  "#8E6B52",
  "#4E6A7A",
  "#9C4F3D",
  "#D2C3A2",
  "#34404B",
  "#6E7F5C",
  "#B69B72",
  "#7A5C8E",
];

/** Foot traffic: customers walk in; buyers, patients and members walk out. */
export function createWalkers(kit: Kit, island: Object3D) {
  const { person, rounded, matte, mats } = kit;
  const handle = new TorusGeometry(0.022, 0.005, 4, 10, Math.PI);

  const walkers = SHIRTS.map((shirt, i) => {
    const walker = person(island, [0, 0.05, 0], shirt, {
      pants: i % 2 ? "#2B2F36" : "#3C4A5E",
      ...(i % 3 === 0 && { hair: "#5A3B26" }),
    });
    walker.group.visible = false;
    const bags = [-1, 1].map((side) => {
      const bag = new Group();
      bag.position.set(side * 0.088, 0.16, 0.01);
      bag.visible = false;
      walker.group.add(bag);
      const paper = side < 0 ? mats.kraft : matte("#E9E2D4", 0.85);
      rounded(bag, paper, [0.075, 0.09, 0.035], [0, 0, 0], 0.008);
      const grip = new Mesh(handle, mats.black);
      grip.position.y = 0.045;
      bag.add(grip);
      return bag;
    });
    return {
      person: walker,
      bags,
      route: [new Vector3(), new Vector3(), new Vector3()] as const,
      phase: Math.random() * 6,
      start: 0,
      speed: 0.6,
      exit: null as Exit | null,
    };
  });
  let next = 0.4;

  /** With an exit someone leaves the shop, without one a customer walks in. */
  const send = (time: number, door: Vector3, exit: Exit | null) => {
    const free = walkers.find(({ person }) => !person.group.visible);
    if (!free) return;
    const side = Math.random() < 0.5 ? -1 : 1;
    const lane = 1.56 + Math.random() * 0.14;
    const [first, corner, last] = free.route;
    const [street, inside] = exit ? [last, first] : [first, last];
    street.set(side * 3.85, 0.05, lane);
    corner.set(door.x, 0.05, lane);
    inside.set(door.x, 0.1, door.z - 0.12);
    free.exit = exit;
    free.start = time;
    free.speed = exit === "jog" ? 1.1 : 0.5 + Math.random() * 0.18;
    for (const bag of free.bags) bag.visible = exit === "bags";
    free.person.group.visible = true;
  };

  const clear = () => {
    for (const { person } of walkers) person.group.visible = false;
  };

  const update = (time: number, door: Vector3, busy: boolean) => {
    for (const { person, route, phase, start, speed, exit } of walkers) {
      const { group, arms } = person;
      if (!group.visible) continue;
      const [first, corner, last] = route;
      const firstLeg = first.distanceTo(corner);
      const length = firstLeg + corner.distanceTo(last);
      const walked = (time - start) * speed;
      if (walked >= length) {
        group.visible = false;
        continue;
      }
      const turned = walked > firstLeg;
      const [from, to] = turned ? [corner, last] : [first, corner];
      const along = turned
        ? (walked - firstLeg) / Math.max(0.001, length - firstLeg)
        : walked / Math.max(0.001, firstLeg);
      const jogging = exit === "jog";
      const step = (time + phase) * (jogging ? 13 : 9);
      group.position.lerpVectors(from, to, along);
      group.position.y += Math.abs(Math.sin(step)) * (jogging ? 0.03 : 0.014);
      group.rotation.y = Math.atan2(to.x - from.x, to.z - from.z);
      group.scale.setScalar(
        visibleScale(Math.min(clamp01(walked / 0.25), (length - walked) / 0.3)),
      );
      stride(person, step, jogging ? 0.8 : 0.45);
      // Hands with bags in them barely swing.
      if (exit === "bags") for (const arm of arms) arm.rotation.x *= 0.25;
    }

    if (time <= next) return;
    const onStreet = walkers.filter(({ person }) => person.group.visible);
    if (onStreet.length < (busy ? 5 : 2)) send(time, door, null);
    next = time + (busy ? 0.7 : 2.2) + Math.random() * 0.6;
  };

  const people = walkers.map(({ person }) => person.group);
  return { people, send, clear, update };
}
