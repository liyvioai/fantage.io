import { chromium } from "@playwright/test";
import sharp from "sharp";

/**
 * Renders the scene's clouds once, so the site only has to draw pictures of
 * them. Each cloud is a real volume that light travels through. The colour
 * channels hold how much light reaches it from three sides, so the scene can
 * light the same picture for dusk, night and morning:
 *
 *   red    the sun from the front right
 *   green  the sun from behind
 *   blue   the open sky above
 *   alpha  how solid it is
 *
 * CHROMIUM_PATH=… node scripts/bake-clouds.ts
 */
const OUTPUT = "public/hero/clouds.webp";
const COLUMNS = 2;
const ROWS = 4;
const WIDTH = 768;
const HEIGHT = 320;
/** Small tiles keep one draw call from blocking the graphics card. */
const TILE = 64;

const FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
uniform vec2 uOrigin;
uniform float uSeed;
out vec4 color;

float hash(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.x + p.y) * p.z);
}
vec3 hash3(vec3 p) {
  return vec3(hash(p), hash(p + 17.1), hash(p + 41.7));
}
float noise(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x),
        mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
        mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
/** Round bumps, like a cauliflower. */
float billow(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  float d = 1.0;
  for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) {
    vec3 g = vec3(x, y, z);
    vec3 r = g + hash3(i + g) - f;
    d = min(d, dot(r, r));
  }
  return 1.0 - sqrt(d);
}
float smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}
/** A heap of balls on a flat base. */
float heap(vec3 p) {
  float d = 9.0;
  for (int i = 0; i < 11; i++) {
    vec3 h = hash3(vec3(float(i) * 3.7 + 1.3, uSeed * 7.31, 2.9));
    float across = (float(i) + 0.5) / 11.0 * 2.0 - 1.0;
    float body = 1.0 - across * across;
    vec3 c = vec3(across * 1.42 + (h.x - 0.5) * 0.22, -0.3 + h.y * 0.42 * body, (h.z - 0.5) * 0.6);
    float r = 0.1 + (0.13 + 0.22 * h.x) * body;
    d = smin(d, length((p - c) * vec3(0.92, 1.0, 1.0)) - r, 0.16);
  }
  return smin(d, 9.0, 0.1);
}
float density(vec3 p) {
  float d = heap(p);
  if (d > 0.2) return 0.0;
  vec3 q = p * 2.6 + uSeed * 11.0;
  float n = billow(q) * 0.55 + billow(q * 2.3) * 0.28 + billow(q * 5.1) * 0.13;
  n += (noise(q * 9.0) - 0.5) * 0.09;
  d += (0.62 - n) * 0.36;
  /* Wisps at the base, where the air is warmer. */
  float base = smoothstep(-0.52, -0.2, p.y + (noise(p * 3.0 + uSeed) - 0.5) * 0.2);
  return clamp(-d * 9.0, 0.0, 1.0) * base;
}
float light(vec3 p, vec3 dir) {
  float sum = 0.0;
  float step = 0.035;
  float t = 0.02;
  for (int i = 0; i < 8; i++) {
    sum += density(p + dir * t) * step;
    t += step;
    step *= 1.35;
  }
  return exp(-sum * 7.0) * 0.72 + exp(-sum * 1.6) * 0.28;
}
void main() {
  vec2 uv = (gl_FragCoord.xy + uOrigin) / vec2(${WIDTH}.0, ${HEIGHT}.0);
  vec2 xy = (uv * 2.0 - 1.0) * vec2(1.72, 0.717) + vec2(0.0, -0.06);
  vec3 front = normalize(vec3(0.62, 0.62, 0.5));
  vec3 back = normalize(vec3(0.35, 0.3, -0.9));
  vec3 up = vec3(0.0, 1.0, 0.0);
  float through = 1.0;
  vec3 sum = vec3(0.0);
  float weight = 0.0;
  const int STEPS = 72;
  float dz = 1.9 / float(STEPS);
  float jitter = hash(vec3(gl_FragCoord.xy + uOrigin, uSeed));
  for (int i = 0; i < STEPS; i++) {
    vec3 p = vec3(xy, 0.95 - (float(i) + jitter) * dz);
    float d = density(p);
    if (d < 0.004) continue;
    float a = 1.0 - exp(-d * dz * 26.0);
    float w = a * through;
    sum += w * vec3(light(p, front), light(p, back), light(p, up));
    weight += w;
    through *= 1.0 - a;
    if (through < 0.01) break;
  }
  float edge = smoothstep(0.0, 0.09, uv.x) * smoothstep(0.0, 0.09, 1.0 - uv.x)
    * smoothstep(0.0, 0.06, uv.y) * smoothstep(0.0, 0.06, 1.0 - uv.y);
  color = vec4(weight > 0.0 ? sum / weight : vec3(0.5), (1.0 - through) * edge);
}`;

const { CHROMIUM_PATH } = process.env;
const browser = await chromium.launch({
  ...(CHROMIUM_PATH && { executablePath: CHROMIUM_PATH }),
  args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage();

const clouds = [];
for (let index = 0; index < COLUMNS * ROWS; index++) {
  const pixels = await page.evaluate(
    async ({ fragment, width, height, tile, seed }) => {
      const canvas = new OffscreenCanvas(tile, tile);
      const gl = canvas.getContext("webgl2", { premultipliedAlpha: false });
      if (!gl) throw new Error("No WebGL");
      const program = gl.createProgram();
      const sources = [
        [
          gl.VERTEX_SHADER,
          "#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID%2,gl_VertexID/2)*4.-1.;gl_Position=vec4(p,0,1);}",
        ],
        [gl.FRAGMENT_SHADER, fragment],
      ] as const;
      for (const [type, source] of sources) {
        const shader = gl.createShader(type) as WebGLShader;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        const log = gl.getShaderInfoLog(shader);
        if (log) console.log(log);
        gl.attachShader(program, shader);
      }
      gl.linkProgram(program);
      gl.useProgram(program);
      gl.uniform1f(gl.getUniformLocation(program, "uSeed"), seed);
      const origin = gl.getUniformLocation(program, "uOrigin");
      const out = new Uint8Array(width * height * 4);
      const part = new Uint8Array(tile * tile * 4);
      for (let y = 0; y < height; y += tile) {
        for (let x = 0; x < width; x += tile) {
          gl.uniform2f(origin, x, y);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
          gl.readPixels(0, 0, tile, tile, gl.RGBA, gl.UNSIGNED_BYTE, part);
          for (let row = 0; row < tile; row++) {
            // WebGL's first row is the bottom one.
            const to = ((height - 1 - y - row) * width + x) * 4;
            out.set(part.subarray(row * tile * 4, (row + 1) * tile * 4), to);
          }
        }
      }
      let text = "";
      for (let i = 0; i < out.length; i += 8192) {
        text += String.fromCharCode(...out.subarray(i, i + 8192));
      }
      return btoa(text);
    },
    {
      fragment: FRAGMENT,
      width: WIDTH,
      height: HEIGHT,
      tile: TILE,
      seed: index + 1,
    },
  );
  clouds.push(Buffer.from(pixels, "base64"));
}
await browser.close();

const { size } = await sharp({
  create: {
    width: WIDTH * COLUMNS,
    height: HEIGHT * ROWS,
    channels: 4,
    background: { r: 128, g: 128, b: 128, alpha: 0 },
  },
})
  .composite(
    clouds.map((input, index) => ({
      input,
      raw: { width: WIDTH, height: HEIGHT, channels: 4 as const },
      left: (index % COLUMNS) * WIDTH,
      top: Math.floor(index / COLUMNS) * HEIGHT,
    })),
  )
  .webp({ quality: 82, alphaQuality: 88, smartSubsample: true, effort: 6 })
  .toFile(OUTPUT);
console.log(`${OUTPUT}: ${Math.round(size / 1024)} KB`);
