import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  type IUniform,
  LineSegments,
  Mesh,
  PlaneGeometry,
  Points,
  type Scene,
  ShaderMaterial,
  Vector2,
  Vector4,
} from "three";
import { PEOPLE_PER_HOME, reachRadius } from "../economy";
import { lerp } from "../math";
import {
  CITY,
  createGrid,
  createHomes,
  createNeighbours,
  createRandom,
  createStreets,
} from "./layout";
import {
  GROUND_FRAGMENT,
  GROUND_VERTEX,
  HOME_FRAGMENT,
  HOME_VERTEX,
  STREET_FRAGMENT,
  STREET_VERTEX,
} from "./shaders";

/** A pulse ring leaves the business this often, and grows this fast. */
const RING_EVERY = 1.9;
const RING_SPEED = 30;
const LANDING_TIME = 0.9;

export function cityMaterial(
  uniforms: Record<string, IUniform>,
  vertexShader: string,
  fragmentShader: string,
) {
  return new ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
}

/** Builds a geometry from named arrays, each with its size per point. */
export function geometryFrom(
  attributes: Record<string, readonly [Float32Array, number]>,
) {
  const geometry = new BufferGeometry();
  for (const [name, [values, size]] of Object.entries(attributes)) {
    geometry.setAttribute(name, new BufferAttribute(values, size));
  }
  return geometry;
}

function createUniforms() {
  return {
    uReach: { value: reachRadius(0) },
    uRings: { value: new Vector4(-1, -1, -1, -1) },
    uTime: { value: 0 },
    /** Device pixels per CSS pixel, and the size of the drawing buffer. */
    uPx: { value: 1 },
    uRes: { value: new Vector2(1, 1) },
    /** Where the city fades out: next to the copy, and near the top. */
    uFadeX: { value: new Vector2(-0.34, -0.04) },
    uFadeY: { value: new Vector2(0.9, 1) },
    /** x and z of a landed signal, how far its ring is, when it landed. */
    uPing: { value: Array.from({ length: 6 }, () => new Vector4(0, 0, -1, 0)) },
  };
}

/** The market below the island. */
export function createCity(scene: Scene) {
  const random = createRandom();
  const grid = createGrid(random);
  const uniforms = createUniforms();

  const streets = createStreets(grid, random);
  const homes = createHomes(grid, random);
  const neighbours = createNeighbours(homes);

  const ground = new Mesh(
    new PlaneGeometry(CITY.right - CITY.left, CITY.front - CITY.back),
    cityMaterial(uniforms, GROUND_VERTEX, GROUND_FRAGMENT),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(
    (CITY.left + CITY.right) / 2,
    CITY.y - 0.03,
    (CITY.back + CITY.front) / 2,
  );
  ground.renderOrder = -1;
  const layers = [
    ground,
    new LineSegments(
      geometryFrom({
        position: [streets.position, 3],
        aB: [streets.brightness, 1],
        aU: [streets.distance, 1],
      }),
      cityMaterial(uniforms, STREET_VERTEX, STREET_FRAGMENT),
    ),
    new Points(
      geometryFrom({ position: [homes.position, 3], aS: [homes.seed, 1] }),
      cityMaterial(uniforms, HOME_VERTEX, HOME_FRAGMENT),
    ),
  ];
  for (const layer of layers) layer.frustumCulled = false;
  scene.add(...layers);

  const rings = [-99, -99, -99, -99];
  let ringCount = 0;
  let nextRing = 0;
  let landings = 0;

  return {
    uniforms,
    grid,
    neighbours,
    random,
    reach: () => uniforms.uReach.value,

    /** A small ring on the ground where a signal arrives. */
    land(x: number, z: number, time: number) {
      uniforms.uPing.value[landings % 6]?.set(x, z, 0, time);
      landings += 1;
    },

    people: () => neighbours.within(uniforms.uReach.value) * PEOPLE_PER_HOME,

    /** The city fades out behind the copy on the left, and in the sky. */
    fitStage(beside: boolean, pixelRatio: number) {
      uniforms.uPx.value = pixelRatio;
      uniforms.uFadeX.value.set(beside ? -0.34 : -3, beside ? -0.04 : -2.9);
      uniforms.uFadeY.value.set(beside ? 0.9 : 0.5, beside ? 1 : 0.96);
    },

    update(
      time: number,
      delta: number,
      level: number,
      on: boolean,
      still: boolean,
    ) {
      const target = reachRadius(level);
      const { uReach, uRings, uTime, uPing } = uniforms;
      uReach.value = still
        ? target
        : lerp(uReach.value, target, 1 - 0.97 ** (delta * 60));
      uTime.value = time;
      if (!still && on && time >= nextRing) {
        rings[ringCount % 4] = time;
        ringCount += 1;
        nextRing = time + RING_EVERY;
      }
      for (const [i, start] of rings.entries()) {
        const radius = (time - start) * RING_SPEED;
        const visible = !still && radius >= 0 && radius < uReach.value + 6;
        uRings.value.setComponent(i, visible ? radius : -1);
      }
      for (const ping of uPing.value) {
        if (ping.z >= 0) {
          ping.z = Math.min(1.01, (time - ping.w) / LANDING_TIME);
        }
      }
    },
  };
}

export type City = ReturnType<typeof createCity>;
