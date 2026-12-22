import { PICTURE } from "./clouds";
import { SHEET } from "./pictures";

const HEAD = /* glsl */ `#version 300 es
precision highp float;
/** All places are in CSS pixels, from the top left of the footer. */
uniform vec2 view;
`;

const TO_SCREEN = /* glsl */ `
vec4 toScreen(vec2 at) {
  return vec4(at.x / view.x * 2.0 - 1.0, 1.0 - at.y / view.y * 2.0, 0.0, 1.0);
}`;

/** A rectangle on the page. */
export const BOX = /* glsl */ `${HEAD}
uniform vec4 box;
out vec2 at;
${TO_SCREEN}
void main() {
  at = box.xy + box.zw * vec2(gl_VertexID & 1, gl_VertexID >> 1);
  gl_Position = toScreen(at);
}`;

export const SKY = /* glsl */ `${HEAD}
uniform vec3 zenith;
uniform vec3 middle;
uniform vec3 horizon;
uniform vec3 glow;
uniform vec3 deep;
uniform vec2 sun;
uniform float level;
/** How far the light of the horizon reaches up: to the top of the logo. */
uniform float haze;
uniform float day;
uniform float time;
in vec2 at;
out vec4 color;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  float up = clamp((level - at.y) / level, 0.0, 1.0);
  vec3 sky = mix(horizon, middle, smoothstep(0.0, haze * 1.15, level - at.y));
  sky = mix(sky, zenith, smoothstep(haze, level, level - at.y));
  sky = mix(sky, deep, smoothstep(level, view.y, at.y));

  float far = length((at - sun) / vec2(1.6, 1.0)) / haze;
  sky += glow * (exp(-far * 1.7) * 0.4 + exp(-far * 3.4) * 0.34) * (0.25 + 0.75 * day);
  float disc = length(at - sun) - min(36.0, haze * 0.27);
  sky = mix(sky, vec3(1.0, 0.985, 0.92), smoothstep(1.0, -1.0, disc) * day);

  vec2 cell = floor(at / 26.0);
  vec2 inside = fract(at / 26.0) - 0.5;
  float seed = hash(cell);
  vec2 place = (vec2(hash(cell + 7.0), hash(cell + 19.0)) - 0.5) * 0.8;
  float star = smoothstep(0.05, 0.0, length(inside - place)) * step(0.72, seed);
  star *= 0.55 + 0.45 * sin(time * (0.6 + seed) + seed * 90.0);
  sky += star * smoothstep(0.1, 0.5, up) * (1.0 - day) * 0.8;

  color = vec4(sky + (hash(at) - 0.5) / 160.0, 1.0);
}`;

const LINEAR = /* glsl */ `
vec3 toLinear(vec3 color) { return pow(color, vec3(2.2)); }
vec3 toView(vec3 color) { return pow(max(color, 0.0), vec3(1.0 / 2.2)); }
`;

export const cloudVertex = (count: number) => /* glsl */ `${HEAD}
uniform vec4 places[${count}];
uniform vec4 looks[${count}];
uniform int first;
uniform float unit;
uniform float deck;
uniform float time;
uniform float rise;
out vec2 uv;
out vec2 at;
out float near;
${TO_SCREEN}
void main() {
  vec4 place = places[first + gl_InstanceID];
  vec4 look = looks[first + gl_InstanceID];
  near = place.w;
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  vec2 center = vec2(view.x * 0.5, deck) + place.xy * unit;
  center.x += sin(time * 0.05 + look.z) * 0.035 * unit * (0.4 + near);
  center.x += place.x * (1.0 - rise) * 0.18 * unit * near;
  center.y += sin(time * 0.13 + look.z * 1.7) * 0.005 * unit;
  center.y -= (1.0 - rise) * 0.05 * unit * near;
  at = center + (corner - 0.5) * vec2(1.0, ${PICTURE.shape}) * place.z * unit;
  gl_Position = toScreen(at);
  float side = look.y > 0.5 ? 1.0 - corner.x : corner.x;
  vec2 picture = vec2(mod(look.x, ${PICTURE.columns}.0), floor(look.x / ${PICTURE.columns}.0));
  uv = (picture + vec2(side, corner.y)) / vec2(${PICTURE.columns}.0, ${PICTURE.rows}.0);
}`;

export const CLOUD = /* glsl */ `${HEAD}
uniform sampler2D map;
uniform vec3 sunlight;
uniform vec3 skylight;
uniform vec3 horizon;
uniform vec3 deep;
uniform vec2 sun;
uniform float level;
uniform float day;
in vec2 uv;
in vec2 at;
in float near;
out vec4 color;
${LINEAR}
void main() {
  vec4 cloud = texture(map, uv);
  if (cloud.a < 0.004) discard;
  float far = length((at - sun) / vec2(1.7, 1.0)) / view.y;
  float light = mix(cloud.r, cloud.g, 0.45) * (0.72 + 0.7 * exp(-far * 2.6));
  vec3 lit = toLinear(sunlight) * light * 0.95
    + toLinear(skylight) * (0.3 + 0.7 * cloud.b);
  vec3 shown = toView(lit);
  shown = mix(shown, horizon, (1.0 - near) * 0.42);
  shown = mix(shown, deep, 0.88 * smoothstep(level + view.y * 0.1, view.y * 0.985, at.y));
  color = vec4(shown, 1.0) * cloud.a;
}`;

/** The logo is a solid sign: each pixel looks back along its depth. */
export const LOGO = /* glsl */ `${HEAD}
uniform vec4 box;
uniform sampler2D logo;
uniform vec3 horizon;
uniform vec3 sunlight;
uniform vec3 skylight;
uniform vec2 away;
uniform vec2 sun;
uniform float foot;
uniform float day;
in vec2 at;
out vec4 color;
const float DEPTH = 0.085;
const int STEPS = 22;

vec3 part(vec2 place) { return texture(logo, (place - box.xy) / box.zw).rgb; }
float cover(vec3 parts) { return min(1.0, parts.r + parts.g + parts.b); }
/** Where the pixel at \`at\` hits the sign, when it is that deep. */
vec2 back(float depth) {
  float k = depth * DEPTH;
  return (at - k * away) / (1.0 - k);
}
vec3 paint(vec3 parts) {
  return vec3(0.955, 0.965, 0.955) * parts.r
    + vec3(0.0, 0.52, 0.4) * parts.g
    + vec3(0.8, 0.83, 0.82) * parts.b;
}

void main() {
  vec3 front = part(at);
  float seen = cover(front);
  vec3 side = vec3(0.0);
  float solid = 0.0;
  if (seen < 0.995) {
    float low = 0.0;
    for (int i = 1; i <= STEPS; i++) {
      float depth = float(i) / float(STEPS);
      if (cover(part(back(depth))) > 0.5) {
        for (int j = 0; j < 4; j++) {
          float half_ = (low + depth) * 0.5;
          if (cover(part(back(half_))) > 0.5) depth = half_; else low = half_;
        }
        vec2 hit = back(depth);
        vec2 size = vec2(textureSize(logo, 0));
        vec2 uv = (hit - box.xy) / box.zw;
        vec2 px = 5.0 / size;
        float x = cover(textureLod(logo, uv + vec2(px.x, 0.0), 2.5).rgb)
          - cover(textureLod(logo, uv - vec2(px.x, 0.0), 2.5).rgb);
        float y = cover(textureLod(logo, uv + vec2(0.0, px.y), 2.5).rgb)
          - cover(textureLod(logo, uv - vec2(0.0, px.y), 2.5).rgb);
        vec2 normal = -vec2(x, y) / max(0.001, length(vec2(x, y)));
        float top = max(0.0, -normal.y);
        float toSun = max(0.0, dot(normal, normalize(sun - hit)));
        vec3 parts = part(hit);
        vec3 base = paint(parts / max(0.001, parts.r + parts.g + parts.b));
        vec3 light = skylight * (0.5 + 0.55 * top) + sunlight * (0.5 * toSun + 0.3 * top);
        side = base * light * (1.05 - 0.4 * depth);
        solid = 1.0;
        break;
      }
      low = depth;
    }
  }
  float along = (at.y - box.y) / (foot - box.y);
  vec3 face = paint(front) / max(0.001, seen);
  face *= mix(vec3(1.0), mix(skylight * 1.6, vec3(1.0), 0.8), 0.7);
  vec3 shown = mix(side, face, seen);
  vec3 mist = mix(horizon, sunlight, 0.35);
  shown = mix(shown, mist, 0.6 * smoothstep(0.8, 1.2, along));
  float alpha = max(seen, solid);
  alpha *= 1.0 - smoothstep(1.02, 1.16, along);
  color = vec4(shown, 1.0) * alpha;
}`;

/**
 * The dots of the page grow into letters, and the letters into blocks of sky.
 * It draws twice: first it takes the sky away, then it adds the letters.
 */
export const CELLS = /* glsl */ `${HEAD}
uniform vec2 cell;
/** Red: the letter. Green: page. Blue: open. Alpha: how clear the letter is. */
uniform sampler2D cells;
uniform sampler2D letters;
uniform float erase;
uniform vec3 plain;
uniform vec3 accent;
in vec2 at;
out vec4 color;
void main() {
  vec2 id = floor(at / cell);
  vec2 inside = fract(at / cell) - 0.5;
  vec4 state = texelFetch(cells, ivec2(id), 0);
  float edge = max(abs(inside.x), abs(inside.y)) * 2.0;
  float clear = step(edge, max(state.g, state.b) * 1.02) * step(0.01, max(state.g, state.b));
  if (erase > 0.5) {
    color = vec4(0.0, 0.0, 0.0, clear);
    return;
  }
  /* From a dot at the top to a whole letter three rows below. */
  float grown = max(smoothstep(-1.0, 3.0, id.y), state.b);
  vec2 from = inside * vec2(cell.x / cell.y, 1.0) / mix(0.35, 1.0, grown);
  float letter = floor(state.r * 255.0 + 0.5);
  vec2 place = vec2(mod(letter, ${SHEET.columns}.0), floor(letter / ${SHEET.columns}.0));
  float ink = step(max(abs(from.x), abs(from.y)), 0.5)
    * texture(letters, (place + from + 0.5) / ${SHEET.columns}.0).a * state.a;
  float point = smoothstep(1.7, 0.9, length(inside * cell)) * 0.7
    * smoothstep(3.0, 0.0, id.y) * step(state.a, 0.01);
  ink = max(ink, point * clear);
  vec3 tint = mix(vec3(1.0), mix(plain, accent, state.b), clear);
  color = vec4(tint, 1.0) * ink * mix(0.6, 1.0, clear);
}`;
