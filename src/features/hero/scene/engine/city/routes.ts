import {
  LineSegments,
  type PerspectiveCamera,
  Plane,
  Points,
  Raycaster,
  type Scene,
  Vector2,
  Vector3,
} from "three";
import { clamp01, lerp, smooth } from "../math";
import { type City, cityMaterial, geometryFrom } from ".";
import type { signalMaterial } from "./comets";
import { CITY, inRiver } from "./layout";
import { ROUTE_FRAGMENT, ROUTE_VERTEX } from "./shaders";
import type { Sight } from "./sight";

const COUNT = 18;
/** Points along one route, and the line vertices between them. */
const POINTS = 40;
const VERTICES = (POINTS - 1) * 2;
/** Packets per second along a route. */
const FLOW = 0.42;

type Route = {
  active: boolean;
  /** 0 to 1: routes fade in quickly and out slowly. */
  opacity: number;
  arrived: boolean;
  start: number;
  duration: number;
  life: number;
  phase: number;
  toX: number;
  toZ: number;
  path: Vector3[];
};

const bell = (distance: number, width: number) =>
  Math.exp(-((distance / width) ** 2));

/**
 * Outreach routes. With Fantage on, lines leave the antenna one at a time and
 * land on homes further out: a few at first, then more and more.
 */
export function createRoutes(
  scene: Scene,
  city: City,
  material: ReturnType<typeof signalMaterial>,
  canSee: Sight,
  camera: PerspectiveCamera,
) {
  const { random, uniforms } = city;
  const linePosition = new Float32Array(COUNT * VERTICES * 3);
  const lineStrength = new Float32Array(COUNT * VERTICES);
  const lineGeometry = geometryFrom({
    position: [linePosition, 3],
    aA: [lineStrength, 1],
  });
  const packetPosition = new Float32Array(COUNT * 2 * 3);
  const packetStrength = new Float32Array(COUNT * 2);
  const packetGeometry = geometryFrom({
    position: [packetPosition, 3],
    aA: [packetStrength, 1],
    aK: [new Float32Array(COUNT * 2), 1],
  });
  const lines = new LineSegments(
    lineGeometry,
    cityMaterial(uniforms, ROUTE_VERTEX, ROUTE_FRAGMENT),
  );
  const packets = new Points(packetGeometry, material);
  lines.frustumCulled = false;
  packets.frustumCulled = false;
  scene.add(lines, packets);

  const routes: Route[] = Array.from({ length: COUNT }, () => ({
    active: false,
    opacity: 0,
    arrived: false,
    start: 0,
    duration: 1,
    life: 10,
    phase: 0,
    toX: 0,
    toZ: 0,
    path: Array.from({ length: POINTS }, () => new Vector3()),
  }));

  const ray = new Raycaster();
  const pointer = new Vector2();
  const ground = new Plane(new Vector3(0, 1, 0), -CITY.y);
  const target = new Vector3();
  const bend = new Vector3();
  const onScreen = new Vector3();
  let toTheLeft = false;
  let next = 0;

  /** Draws the curve into `path`. False if it would leave the stage. */
  const trace = (path: Vector3[], from: Vector3) => {
    for (const [k, point] of path.entries()) {
      const u = k / (POINTS - 1);
      point
        .copy(from)
        .multiplyScalar((1 - u) ** 2)
        .addScaledVector(bend, 2 * (1 - u) * u)
        .addScaledVector(target, u * u);
      if (k % 6 !== 0) continue;
      onScreen.copy(point).project(camera);
      if (onScreen.y > 0.85 || onScreen.x > 1.02) return false;
    }
    return true;
  };

  const open = (time: number, from: Vector3, ramp: number) => {
    const route = routes.find(({ active, opacity }) => !active && opacity <= 0);
    if (!route) return false;
    const range = Math.max(city.reach() * 1.15, 55 + 50 * ramp);
    // Pick visible spots on screen, left and right in turn, so routes fan out.
    toTheLeft = !toTheLeft;
    const edge = uniforms.uFadeX.value.y + 0.06;

    for (let tries = 0; tries < 40; tries++) {
      const left = toTheLeft && tries < 24;
      pointer.set(
        left ? lerp(edge, 0.3, random()) : 0.3 + 0.67 * random(),
        left ? 0.15 + 0.65 * random() : -0.6 + 1.4 * random(),
      );
      ray.setFromCamera(pointer, camera);
      if (!ray.ray.intersectPlane(ground, target)) continue;
      const { x, z } = target;
      if (z > -25 || Math.hypot(x, z) > range) continue;
      if (inRiver(x, z, 0.4) || !canSee(x, z)) continue;

      const distance = Math.hypot(x - from.x, z - from.z);
      // Lower the arc until all of it fits on the stage.
      for (let lift = 1.6; lift > -2.5; lift -= 1.2) {
        bend.set(
          lerp(from.x, x, 0.3),
          from.y + lift + distance * 0.01,
          lerp(from.z, z, 0.3),
        );
        if (!trace(route.path, from)) continue;
        route.active = true;
        route.arrived = false;
        route.start = time;
        route.duration = 1.1 + distance * 0.012;
        route.life = 9 + random() * 7;
        route.toX = x;
        route.toZ = z;
        route.phase = random();
        return true;
      }
    }
    return false;
  };

  const setPacket = (
    route: Route,
    index: number,
    along: number,
    strength: number,
  ) => {
    const place = along * (POINTS - 1);
    const k = Math.min(POINTS - 2, Math.floor(place));
    const [from, to] = [route.path[k], route.path[k + 1]];
    if (from && to) {
      onScreen.lerpVectors(from, to, place - k);
      onScreen.toArray(packetPosition, index * 3);
    }
    packetStrength[index] = strength;
  };

  const draw = (route: Route, index: number, time: number) => {
    const first = index * VERTICES;
    const drawn = smooth((time - route.start) / route.duration);
    if (drawn >= 1 && !route.arrived) {
      route.arrived = true;
      city.land(route.toX, route.toZ, time);
    }
    const flow = time * FLOW + route.phase;
    const heads = route.arrived ? [flow % 1, (flow + 0.5) % 1] : [];

    for (let v = 0; v < VERTICES; v++) {
      const k = (v + 1) >> 1;
      const along = k / (POINTS - 1);
      route.path[k]?.toArray(linePosition, (first + v) * 3);
      let strength = 0;
      if (along <= drawn + 0.001) {
        strength = 0.4;
        for (const head of heads) strength += 1.1 * bell(along - head, 0.05);
        if (!route.arrived) strength += 1.3 * bell(along - drawn, 0.06);
      }
      lineStrength[first + v] = strength * route.opacity;
    }

    const packet = index * 2;
    if (!route.arrived) {
      setPacket(route, packet, drawn, route.opacity * 1.2);
      packetStrength[packet + 1] = 0;
      return;
    }
    for (const [i, head] of heads.entries()) {
      const strength = route.opacity * Math.min(1, head * 8) * 0.95;
      setPacket(route, packet + i, head, strength);
    }
  };

  return {
    /** Lets every route fade: the business behind them has changed. */
    clear() {
      for (const route of routes) route.active = false;
    },

    /**
     * `since` is how long the switch has been on. Returns how far the
     * outreach has ramped up, from 0 to 1.
     */
    update(
      time: number,
      delta: number,
      from: Vector3,
      on: boolean,
      since: number,
      onSignal: () => void,
    ) {
      const ramp = on ? clamp01((since - 0.5) / 14) : 0;
      if (on && since > 0.5 && time >= next) {
        const active = routes.filter((route) => route.active).length;
        if (active < 3 + Math.round(15 * ramp) && open(time, from, ramp)) {
          onSignal();
        }
        next = time + 1.5 - 1.15 * ramp;
      }
      for (const [index, route] of routes.entries()) {
        if (!on || time - route.start > route.life) route.active = false;
        route.opacity = clamp01(
          route.opacity + (route.active ? delta / 0.25 : -delta / 0.7),
        );
        if (route.opacity > 0) {
          draw(route, index, time);
          continue;
        }
        lineStrength.fill(0, index * VERTICES, (index + 1) * VERTICES);
        packetStrength.fill(0, index * 2, index * 2 + 2);
      }
      for (const geometry of [lineGeometry, packetGeometry]) {
        geometry.getAttribute("position").needsUpdate = true;
        geometry.getAttribute("aA").needsUpdate = true;
      }
      return ramp;
    },
  };
}
