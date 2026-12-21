import {
  BufferAttribute,
  BufferGeometry,
  Matrix4,
  Mesh,
  type PerspectiveCamera,
  type Scene,
  ShaderMaterial,
} from "three";
import { RAW_COLOR } from "../look";
import type { Look } from "./looks";

/** Covers the screen behind everything else, and finds each pixel's ray. */
const VERTEX = /* glsl */ `
uniform mat4 uUnproject;
uniform mat4 uCameraWorld;
varying vec3 vRay;
void main() {
  vec4 far = uUnproject * vec4(position.xy, 1.0, 1.0);
  vRay = mat3(uCameraWorld) * (far.xyz / far.w);
  gl_Position = vec4(position.xy, 1.0, 1.0);
}
`;

const FRAGMENT = /* glsl */ `
uniform vec3 uZenith;
uniform vec3 uMiddle;
uniform vec3 uHorizon;
uniform vec3 uNadir;
uniform vec3 uGlow;
uniform vec3 uSun;
uniform float uStars;
uniform float uDisc;
uniform float uTime;
varying vec3 vRay;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float stars(vec3 ray) {
  vec2 p = vec2(atan(ray.x, -ray.z), ray.y) * 95.0;
  vec2 cell = floor(p);
  float seed = hash(cell);
  if (seed < 0.86) return 0.0;
  vec2 at = vec2(hash(cell + 7.1), hash(cell + 3.7)) * 0.7 + 0.15;
  float size = 0.035 + 0.07 * fract(seed * 91.0);
  float shine = 0.65 + 0.35 * sin(uTime * (0.6 + seed * 1.7) + seed * 80.0);
  return smoothstep(size, size * 0.2, length(p - cell - at)) * shine;
}

void main() {
  vec3 ray = normalize(vRay);
  float up = ray.y;
  vec3 color = mix(uHorizon, uMiddle, smoothstep(-0.02, 0.13, up));
  color = mix(color, uZenith, smoothstep(0.08, 0.42, up));
  color = mix(color, uNadir, smoothstep(0.0, -0.22, up));
  float toSun = max(dot(ray, uSun), 0.0);
  // Light scattered around the sun, then its bright heart. No hard edge.
  color = mix(color, uGlow, 0.34 * pow(toSun, 22.0));
  color += uGlow * uDisc * (0.16 * pow(toSun, 130.0) + 0.3 * pow(toSun, 900.0));
  color = mix(color, uGlow * 0.3 + vec3(0.68, 0.6, 0.46), uDisc * smoothstep(0.99945, 0.99985, toSun));
  if (uStars > 0.01 && up > 0.0) {
    color += vec3(0.85, 0.95, 1.0) * stars(ray) * uStars * smoothstep(0.02, 0.24, up);
  }
  gl_FragColor = vec4(color, 1.0);
}
`;

export function createSky(scene: Scene, camera: PerspectiveCamera, look: Look) {
  const uniforms = {
    uUnproject: { value: camera.projectionMatrixInverse },
    uCameraWorld: { value: new Matrix4() },
    uZenith: { value: look.zenith },
    uMiddle: { value: look.middle },
    uHorizon: { value: look.horizon },
    uNadir: { value: look.nadir },
    uGlow: { value: look.glow },
    uSun: { value: look.sun },
    uStars: { value: 0 },
    uDisc: { value: 0 },
    uTime: { value: 0 },
  };
  const material = new ShaderMaterial({
    uniforms,
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    depthWrite: false,
  });
  material.defines = RAW_COLOR;
  const triangle = new BufferGeometry();
  triangle.setAttribute(
    "position",
    new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3),
  );
  const sky = new Mesh(triangle, material);
  sky.frustumCulled = false;
  // After the island, so that hidden sky costs nothing.
  sky.renderOrder = 1;
  scene.add(sky);

  return {
    update(time: number) {
      uniforms.uCameraWorld.value.copy(camera.matrixWorld);
      uniforms.uStars.value = look.stars;
      uniforms.uDisc.value = look.disc;
      uniforms.uTime.value = time;
    },
  };
}
