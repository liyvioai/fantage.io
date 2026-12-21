import {
  Color,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  type IUniform,
  LinearMipmapLinearFilter,
  Mesh,
  type PerspectiveCamera,
  PlaneGeometry,
  type Scene,
  ShaderMaterial,
  Texture,
} from "three";
import { RAW_COLOR } from "../look";
import { lerp } from "../math";
import type { Look } from "./looks";

/** The pictures in clouds.webp: see scripts/bake-clouds.ts. */
const COLUMNS = 2;
const ROWS = 4;
const SHAPE = 320 / 768;
/** The two pictures without holes. */
const DENSE = [3, 4] as const;

export type Cloud = {
  x: number;
  y: number;
  z: number;
  /** Width in scene units. */
  size: number;
  cell: number;
  mirrored: boolean;
  /** Which way it moves to open the view, and how far. */
  parts: number;
  /** How much it follows the cloud deck up and down: 0 for the far ones. */
  near: number;
};

/** The same sky on every visit, and in every poster. */
function createRandom(seed = 7) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

/** A sea of clouds around the island, denser and larger toward the horizon. */
export function layOutClouds(): Cloud[] {
  const random = createRandom();
  const between = (from: number, to: number) => lerp(from, to, random());
  const clouds: Cloud[] = [];
  const add = (
    x: number,
    y: number,
    z: number,
    size: number,
    near: number,
    cell = Math.floor(random() * COLUMNS * ROWS),
  ) =>
    clouds.push({
      x,
      y,
      z,
      size,
      near,
      cell,
      mirrored: random() < 0.5,
      parts: near * (x < 0 ? -1 : 1) * between(0.8, 1.2),
    });

  // The collar: hides what is under the street until we go down there.
  for (let i = 0; i < 15; i++) {
    const angle = (i / 15) * Math.PI * 2 + between(-0.1, 0.1);
    const radius = between(5.6, 7.2);
    add(
      Math.sin(angle) * radius * 1.05,
      between(-2.4, -1.75),
      Math.cos(angle) * radius,
      between(7, 9.5),
      1,
    );
  }
  // The open front of the rooms, and what upright screens see below it.
  for (const [i, [x, y, z, size]] of (
    [
      [-0.6, -2.4, 5, 8.5],
      [-3.6, -2.45, 5.4, 8],
      [2.8, -2.7, 6.1, 8],
      [-2.5, -4.3, 5.5, 8.5],
      [2.3, -4.5, 5.8, 9],
      [-4.2, -6, 6.4, 9],
      [1, -6.2, 6, 10],
    ] as const
  ).entries()) {
    add(x, y, z, size, 1, DENSE[i % 2]);
  }
  // In front of the island, between it and the visitor.
  for (let i = 0; i < 12; i++) {
    add(between(-11, 11), between(-4.6, -3), between(6, 11), between(8, 12), 1);
  }
  // The sea.
  for (let ring = 0; ring < 5; ring++) {
    const radius = 13 * 1.62 ** ring;
    const count = 11 + ring * 2;
    for (let i = 0; i < count; i++) {
      const angle = ((i + between(-0.35, 0.35)) / count) * Math.PI * 1.5;
      const out = radius * between(0.85, 1.2);
      add(
        Math.sin(angle - Math.PI * 0.75) * out,
        between(-1, 0.4) - 4.2 - radius * 0.018,
        -Math.cos(angle - Math.PI * 0.75) * out,
        out * between(0.5, 0.85) + 4,
        0.35 / (ring + 1),
      );
    }
  }
  return clouds;
}

const VERTEX = /* glsl */ `
attribute vec3 aCenter;
attribute vec2 aSize;
attribute vec4 aLook;
uniform float uDeck;
uniform float uPart;
uniform float uTime;
uniform vec3 uShop;
uniform vec3 uRoom;
varying vec2 vUv;
varying float vAlpha;
varying float vHaze;
varying vec3 vLamp;
void main() {
  vec3 center = aCenter;
  center.x += aLook.z * uPart * 9.0 + sin(uTime * 0.05 + aCenter.z) * 0.5;
  center.y += aLook.w * uDeck + sin(uTime * 0.11 + aCenter.x) * 0.12;
  vec4 seen = viewMatrix * vec4(center, 1.0);
  float distance = -seen.z;
  seen.xy += position.xy * aSize;
  gl_Position = projectionMatrix * seen;

  float side = aLook.y > 0.5 ? 1.0 - uv.x : uv.x;
  vec2 cell = vec2(mod(aLook.x, ${COLUMNS}.0), floor(aLook.x / ${COLUMNS}.0));
  vUv = (cell + vec2(side, 1.0 - uv.y)) / vec2(${COLUMNS}.0, ${ROWS}.0);
  vAlpha = smoothstep(1.5, 5.5, distance) * (1.0 - smoothstep(110.0, 170.0, distance));
  vHaze = smoothstep(26.0, 130.0, distance);
  /* The lights of the island fall on the clouds next to it. */
  float shop = length(center - vec3(0.0, 0.8, 1.0));
  float room = length(center - vec3(0.0, -2.0, 2.0));
  vLamp = uShop * exp(-shop * shop * 0.018) + uRoom * exp(-room * room * 0.02);
}
`;

const FRAGMENT = /* glsl */ `
uniform sampler2D uMap;
uniform vec3 uSunLight;
uniform vec3 uSkyLight;
uniform vec3 uHorizon;
uniform float uBehind;
varying vec2 vUv;
varying float vAlpha;
varying float vHaze;
varying vec3 vLamp;
void main() {
  vec4 cloud = texture2D(uMap, vUv);
  float alpha = cloud.a * vAlpha;
  if (alpha < 0.004) discard;
  float sun = mix(cloud.r, cloud.g, uBehind);
  vec3 color = uSunLight * sun * 0.86 + uSkyLight * (0.34 + 0.66 * cloud.b);
  color += vLamp * (0.35 + 0.65 * cloud.r);
  gl_FragColor = vec4(mix(color, uHorizon, vHaze * 0.72), alpha);
}
`;

export async function loadCloudTexture(url: string) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Clouds: HTTP ${response.status}`);
  const image = await createImageBitmap(await response.blob(), {
    premultiplyAlpha: "none",
    colorSpaceConversion: "none",
  });
  const texture = new Texture(image);
  texture.flipY = false;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.anisotropy = 2;
  texture.needsUpdate = true;
  return texture;
}

export function createClouds(
  scene: Scene,
  camera: PerspectiveCamera,
  look: Look,
  map: Texture,
) {
  const clouds = layOutClouds();
  const quad = new PlaneGeometry(1, 1);
  const geometry = new InstancedBufferGeometry();
  geometry.index = quad.index;
  geometry.setAttribute("position", quad.getAttribute("position"));
  geometry.setAttribute("uv", quad.getAttribute("uv"));
  const attribute = (name: string, size: number) => {
    const values = new InstancedBufferAttribute(
      new Float32Array(clouds.length * size),
      size,
    );
    geometry.setAttribute(name, values);
    return values;
  };
  const center = attribute("aCenter", 3);
  const size = attribute("aSize", 2);
  const looks = attribute("aLook", 4);

  const uniforms = {
    uMap: { value: map },
    uDeck: { value: 0 },
    uPart: { value: 0 },
    uTime: { value: 0 },
    uShop: { value: new Color() },
    uRoom: { value: new Color() },
    uSunLight: { value: look.cloudSun },
    uSkyLight: { value: look.cloudSky },
    uHorizon: { value: look.horizon },
    uBehind: { value: 0.5 },
  } satisfies Record<string, IUniform>;
  const material = new ShaderMaterial({
    uniforms,
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    transparent: true,
    depthWrite: false,
  });
  material.defines = RAW_COLOR;
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  scene.add(mesh);

  const order = clouds.map((cloud) => ({ cloud, depth: 0 }));
  /** Clouds are see-through, so the far ones have to be drawn first. */
  const sort = (deck: number, part: number) => {
    const { matrixWorldInverse: view } = camera;
    const [, , a = 0, , , , b = 0, , , , c = 0] = view.elements;
    for (const item of order) {
      const { x, y, z, parts, near } = item.cloud;
      item.depth = a * (x + parts * part * 9) + b * (y + near * deck) + c * z;
    }
    order.sort((one, other) => one.depth - other.depth);
    for (const [i, { cloud }] of order.entries()) {
      center.setXYZ(i, cloud.x, cloud.y, cloud.z);
      size.setXY(i, cloud.size, cloud.size * SHAPE);
      const mirrored = cloud.mirrored ? 1 : 0;
      looks.setXYZW(i, cloud.cell, mirrored, cloud.parts, cloud.near);
    }
    center.needsUpdate = true;
    size.needsUpdate = true;
    looks.needsUpdate = true;
  };

  return {
    /** The glow of the shop and of the machine room on the clouds. */
    shop: uniforms.uShop.value,
    room: uniforms.uRoom.value,

    /** `deck` lifts the clouds near the island, `part` opens them. */
    update(time: number, deck: number, part: number) {
      uniforms.uTime.value = time;
      uniforms.uDeck.value = deck;
      uniforms.uPart.value = part;
      sort(deck, part);
    },
  };
}
