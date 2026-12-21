/**
 * The city at night. Every layer adds light to the dark ground, and turns from
 * warm to emerald where the business is already known.
 */

/** The reach, its moving edge, the rings, and the fades around the copy. */
const REACH = /* glsl */ `
uniform float uReach;
uniform vec4 uRings;
uniform float uTime;
uniform float uPx;
uniform vec2 uFadeX;
uniform vec2 uFadeY;
float reachedAt(float r, float soft) { return 1.0 - smoothstep(uReach - soft, uReach + 0.4, r); }
float rimAt(float r, float w) { float q = (r - uReach) / w; return exp(-q * q); }
float ringsAt(float r, float w) {
  float s = 0.0;
  for (int i = 0; i < 4; i++) { float rr = uRings[i]; if (rr > 0.0) { float q = (r - rr) / w; s += exp(-q * q); } }
  return min(s, 1.0);
}
float fadeAt(vec4 clip, float dist) {
  vec2 nd = clip.xy / clip.w;
  return smoothstep(uFadeX.x, uFadeX.y, nd.x) * (1.0 - smoothstep(138.0, 205.0, dist)) * (1.0 - smoothstep(uFadeY.x, uFadeY.y, nd.y));
}
`;

/** Street lamps: dots up close, one even line far away. */
export const STREET_VERTEX = /* glsl */ `
attribute float aB;
attribute float aU;
${REACH}
varying vec3 vCol;
varying float vU;
void main() {
  vU = aU;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  float r = length(position.xz);
  float re = reachedAt(r, 3.0);
  vec3 warm = vec3(0.62, 0.4, 0.18);
  vec3 emr = vec3(0.1, 0.75, 0.46);
  vec3 c = mix(warm, emr, re) * aB + vec3(0.42, 1.0, 0.74) * (0.16 * rimAt(r, 1.4) + 0.4 * ringsAt(r, 1.5) * re);
  vCol = c * fadeAt(gl_Position, -mv.z);
}
`;

export const STREET_FRAGMENT = /* glsl */ `
varying vec3 vCol;
varying float vU;
void main() {
  float p = 0.5 + 0.5 * cos(vU * 11.42);
  float k = smoothstep(0.12, 0.45, fwidth(vU) / 0.55);
  gl_FragColor = vec4(vCol * mix(p * p * p * p * 2.2, 0.62, k), 1.0);
}
`;

export const HOME_VERTEX = /* glsl */ `
attribute float aS;
${REACH}
varying vec3 vCol;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  float r = length(position.xz);
  float re = reachedAt(r, 2.0);
  float ring = ringsAt(r, 1.6) * re;
  float tw = 0.65 + 0.35 * sin(uTime * (1.3 + aS * 2.2) + aS * 50.0);
  vec3 warm = vec3(0.95, 0.62, 0.28) * (0.25 + 0.4 * aS);
  vec3 emr = vec3(0.16, 0.9, 0.56) * (0.4 + 0.5 * aS) * tw;
  vec3 c = mix(warm, emr, re) + vec3(0.5, 1.0, 0.8) * (0.7 * ring + 0.2 * rimAt(r, 1.4));
  float dist = -mv.z;
  vCol = c * fadeAt(gl_Position, dist);
  gl_PointSize = clamp((1.15 + 0.45 * re + 1.1 * ring) * uPx * 62.0 / dist, 1.0, 3.2 * uPx);
}
`;

export const HOME_FRAGMENT = /* glsl */ `
varying vec3 vCol;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = dot(c, c) * 4.0;
  if (d > 1.0) discard;
  gl_FragColor = vec4(vCol * (1.0 - 0.7 * d), 1.0);
}
`;

/** The haze on the ground, and small rings where a signal lands. */
export const GROUND_VERTEX = /* glsl */ `
varying vec3 vW;
varying float vDist;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  vec4 mv = viewMatrix * w;
  vDist = -mv.z;
  gl_Position = projectionMatrix * mv;
}
`;

export const GROUND_FRAGMENT = /* glsl */ `
${REACH}
uniform vec2 uRes;
uniform vec4 uPing[6];
varying vec3 vW;
varying float vDist;
void main() {
  float r = length(vW.xz);
  float re = reachedAt(r, 6.0);
  float pg = 0.0;
  for (int i = 0; i < 6; i++) {
    vec4 p = uPing[i];
    if (p.z >= 0.0 && p.z < 1.0) { float q = (length(vW.xz - p.xy) - p.z * 3.0) / 0.3; pg += exp(-q * q) * (1.0 - p.z); }
  }
  float rx = -24.0 + 9.0 * sin(vW.z * 0.028 + 0.6) + 3.0 * sin(vW.z * 0.071);
  float land = smoothstep(2.0, 2.7, abs(vW.x - rx));
  vec3 col = (vec3(0.6, 0.36, 0.14) * 0.02 * (1.0 - re) + vec3(0.04, 0.5, 0.3) * 0.03 * re) * land;
  col += vec3(0.4, 1.0, 0.72) * (0.07 * rimAt(r, 1.2) + 0.18 * ringsAt(r, 1.2) * re + 0.5 * pg);
  vec2 sc = gl_FragCoord.xy / uRes;
  float f = smoothstep(uFadeX.x * 0.5 + 0.5, uFadeX.y * 0.5 + 0.5, sc.x) * (1.0 - smoothstep(138.0, 205.0, vDist)) * (1.0 - smoothstep(uFadeY.x * 0.5 + 0.5, uFadeY.y * 0.5 + 0.5, sc.y));
  gl_FragColor = vec4(col * f, 1.0);
}
`;

/** Signals: a bright head with a tail behind it. */
export const SIGNAL_VERTEX = /* glsl */ `
attribute float aA;
attribute float aK;
${REACH}
varying float vA;
varying float vK;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  float dist = -mv.z;
  vA = aA * fadeAt(gl_Position, dist);
  vK = aK;
  gl_PointSize = aA > 0.0 ? mix(4.6, 1.4, aK) * (0.55 + 0.45 * min(aA, 1.6)) * uPx * clamp(70.0 / dist, 0.72, 1.5) : 0.0;
}
`;

export const SIGNAL_FRAGMENT = /* glsl */ `
varying float vA;
varying float vK;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = dot(c, c) * 4.0;
  if (d > 1.0) discard;
  vec3 col = mix(vec3(0.85, 1.0, 0.93) * 2.2, vec3(0.1, 0.8, 0.5) * 0.9, sqrt(vK));
  gl_FragColor = vec4(col * min(vA, 1.0) * (1.0 - 0.6 * d), 1.0);
}
`;

export const ROUTE_VERTEX = /* glsl */ `
attribute float aA;
${REACH}
varying float vA;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  vA = aA * fadeAt(gl_Position, -mv.z);
}
`;

export const ROUTE_FRAGMENT = /* glsl */ `
varying float vA;
void main() {
  vec3 color = mix(vec3(0.1, 0.78, 0.5), vec3(0.75, 1.0, 0.9), clamp(vA - 0.6, 0.0, 1.0));
  gl_FragColor = vec4(color * vA, 1.0);
}
`;
