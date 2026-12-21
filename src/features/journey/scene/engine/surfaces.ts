import type { MeshStandardMaterial, Vector3 } from "three";

/**
 * Procedural surfaces: brick, stone, soil, paving. They are drawn in the
 * island's own space, so the pattern stays put while the island floats.
 */
const LIBRARY = /* glsl */ `
varying vec3 vIP;
varying vec3 vIN;
varying vec2 vData;
/** Set by a pattern, in scene units: joints lie deeper than bricks. */
float surfaceHeight = 0.0;
float h21(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
/** Grain that fades out before it is finer than the pixels. */
float grain(vec2 p) { vec2 w = fwidth(p); return mix(0.5, vn(p), clamp(1.6 - 1.6 * max(w.x, w.y), 0.0, 1.0)); }
float fbm(vec2 p) { float s = 0.0; float a = 0.5; for (int i = 0; i < 4; i++) { s += a * vn(p); p = p * 2.03 + 1.7; a *= 0.5; } return s; }
vec2 faceUV() { vec3 n = abs(vIN); return n.y > 0.6 ? vIP.xz : (n.x > n.z ? vIP.zy : vIP.xy); }
float lineAA(float v, float w) { float f = fract(v); float d = min(f, 1.0 - f); float aa = fwidth(v) * 0.8; return 1.0 - smoothstep(w - aa, w + aa, d); }
float fadeAA(float v) { return clamp(2.0 - fwidth(v) * 8.0, 0.0, 1.0); }
`;

const PATTERNS = {
  strata: /* glsl */ `
{
  vec2 q = faceUV();
  float wob = fbm(vec2(q.x * 0.7, vIP.y * 0.5)) * 0.5 + vn(vec2(q.x * 2.6, vIP.y * 1.7)) * 0.12;
  float yy = vIP.y + wob;
  float hb = h21(vec2(floor(yy * 2.3), 7.31));
  vec3 col = hb < 0.28 ? vec3(0.058, 0.036, 0.022) : (hb < 0.55 ? vec3(0.1, 0.066, 0.041) : (hb < 0.8 ? vec3(0.142, 0.104, 0.068) : vec3(0.046, 0.034, 0.027)));
  col *= 0.78 + 0.22 * smoothstep(0.0, 0.12, fract(yy * 2.3));
  col *= 0.8 + 0.4 * grain(q * 31.0);
  float stone = vn(vec2(q.x * 8.0, vIP.y * 13.0) + 3.1);
  float pebble = smoothstep(0.83, 0.87, stone);
  col = mix(col, vec3(0.17, 0.145, 0.12) * (0.65 + 0.5 * grain(q * 24.0)), pebble * 0.85);
  surfaceHeight = 0.02 * pebble + 0.008 * vn(q * 14.0);
  col = mix(col, vec3(0.16, 0.15, 0.13) * (0.75 + 0.5 * grain(q * 45.0)), smoothstep(-0.3, -0.22, vIP.y));
  col = mix(col, vec3(0.075, 0.068, 0.062) * (0.8 + 0.4 * fbm(q * 5.0)), (1.0 - smoothstep(-4.7, -3.9, vIP.y)) * 0.7);
  diffuseColor.rgb = col;
}
`,
  concrete: /* glsl */ `
{
  vec2 q = faceUV();
  float n = fbm(q * 3.0) * 0.6 + grain(q * 23.0) * 0.4;
  float j = max(lineAA(q.x / 0.9, 0.012), lineAA(q.y / 0.45, 0.02)) * fadeAA(q.y / 0.45);
  diffuseColor.rgb *= (0.8 + 0.32 * n) * (1.0 - 0.3 * j);
}
`,
  brick: /* glsl */ `
{
  vec2 q = faceUV();
  float rv = q.y / 0.058;
  float row = floor(rv);
  float bv = q.x / 0.15 + mod(row, 2.0) * 0.5;
  float tone = h21(vec2(floor(bv), row));
  vec3 b = diffuseColor.rgb * (0.7 + 0.5 * tone) * (0.84 + 0.32 * grain(q * 60.0));
  b = mix(b, b * vec3(0.55, 0.5, 0.52), step(0.9, tone));
  float m = max(lineAA(rv, 0.1), lineAA(bv, 0.04)) * fadeAA(rv);
  if (abs(vIN.y) > 0.6) m = 0.0;
  surfaceHeight = -0.012 * m + 0.003 * grain(q * 60.0);
  diffuseColor.rgb = mix(b, vec3(0.2, 0.18, 0.16), m * 0.85);
  diffuseColor.rgb *= 0.8 + 0.34 * fbm(vec2(q.x * 5.0, q.y * 1.1));
}
`,
  stone: /* glsl */ `
{
  vec2 q = faceUV();
  float rv = q.y / 0.24;
  float row = floor(rv);
  float bv = q.x / 0.5 + mod(row, 2.0) * 0.37;
  vec3 b = diffuseColor.rgb * (0.9 + 0.16 * h21(vec2(floor(bv), row))) * (0.9 + 0.2 * fbm(q * 9.0));
  float m = max(lineAA(rv, 0.025), lineAA(bv, 0.012)) * fadeAA(rv);
  if (abs(vIN.y) > 0.6) m = 0.0;
  surfaceHeight = -0.01 * m;
  diffuseColor.rgb = b * (1.0 - 0.28 * m) * (0.86 + 0.24 * fbm(vec2(q.x * 4.0, q.y)));
}
`,
  planks: /* glsl */ `
{
  vec2 q = faceUV();
  float rv = (abs(vIN.y) > 0.6 ? vIP.z : vIP.y) / 0.08;
  vec3 b = diffuseColor.rgb * (0.9 + 0.14 * h21(vec2(floor(rv), 3.0))) * (0.92 + 0.16 * vn(vec2(q.x * 14.0, rv * 3.0)));
  float sh = (1.0 - smoothstep(0.0, 0.2 + fwidth(rv), fract(rv))) * fadeAA(rv);
  surfaceHeight = -0.01 * sh;
  diffuseColor.rgb = b * (1.0 - 0.36 * sh);
}
`,
  paving: /* glsl */ `
{
  if (abs(vIN.y) < 0.6) { diffuseColor.rgb *= 0.85 + 0.25 * grain(faceUV() * 30.0); }
  else {
    vec2 cv = vIP.xz / 0.62;
    vec3 b = diffuseColor.rgb * (0.86 + 0.22 * h21(floor(cv))) * (0.9 + 0.2 * grain(vIP.xz * 25.0));
    float m = max(lineAA(cv.x, 0.025), lineAA(cv.y, 0.025)) * fadeAA(cv.y);
    surfaceHeight = -0.008 * m;
    diffuseColor.rgb = b * (1.0 - 0.45 * m) * (0.82 + 0.32 * fbm(vIP.xz * 1.6));
  }
}
`,
  sidewalk: /* glsl */ `
{
  vec2 cv = vIP.xz / vec2(0.46, 0.27);
  vec3 b = diffuseColor.rgb * (0.88 + 0.2 * h21(floor(cv))) * (0.9 + 0.2 * grain(vIP.xz * 25.0));
  float m = max(lineAA(cv.x, 0.03), lineAA(cv.y, 0.04)) * fadeAA(cv.y);
  if (abs(vIN.y) < 0.6) m = 0.0;
  surfaceHeight = -0.008 * m;
  diffuseColor.rgb = b * (1.0 - 0.4 * m) * (0.84 + 0.3 * fbm(vIP.xz * 1.9));
}
`,
  asphalt: /* glsl */ `
{
  vec2 q = vIP.xz;
  float worn = smoothstep(0.35, 0.75, fbm(vec2(q.x * 0.5, q.y * 3.2) + 4.0));
  diffuseColor.rgb *= (0.82 + 0.3 * fbm(q * 3.0)) * (0.8 + 0.4 * grain(q * 48.0)) * (0.9 + 0.28 * worn);
  surfaceHeight = 0.004 * grain(q * 48.0);
}
`,
  grass: /* glsl */ `
{
  vec2 q = vIP.xz;
  float tuft = vn(q * 9.0);
  float blade = grain(vec2(q.x * 60.0 + 3.0 * tuft, q.y * 26.0));
  vec3 dry = diffuseColor.rgb * vec3(1.75, 1.35, 0.8);
  diffuseColor.rgb = mix(diffuseColor.rgb, dry, 0.55 * fbm(q * 2.2)) * (0.6 + 0.4 * tuft) * (0.7 + 0.6 * blade);
  surfaceHeight = 0.012 * blade + 0.02 * tuft;
}
`,
  corrugated: /* glsl */ `
{
  vec2 q = faceUV();
  float v = (abs(vIN.x) > 0.6 ? vIP.z : vIP.x) / 0.085;
  float s = 0.5 + 0.5 * sin(v * 6.2832);
  diffuseColor.rgb *= mix(0.85, 0.68 + 0.45 * s, fadeAA(v)) * (0.9 + 0.2 * fbm(q * 2.0));
}
`,
  rock: /* glsl */ `
{ vec2 q = faceUV(); diffuseColor.rgb *= (0.6 + 0.7 * fbm(q * 2.2)) * (0.85 + 0.3 * grain(q * 28.0)); }
`,
  shingle: /* glsl */ `
{
  float rv = vIP.y / 0.07;
  float row = floor(rv);
  float bv = vIP.x / 0.13 + mod(row, 2.0) * 0.5;
  vec3 b = diffuseColor.rgb * (0.75 + 0.45 * h21(vec2(floor(bv), row)));
  float sh = (1.0 - smoothstep(0.0, 0.22 + fwidth(rv), fract(rv))) * fadeAA(rv);
  float m = lineAA(bv, 0.03) * fadeAA(bv);
  diffuseColor.rgb = b * (1.0 - 0.45 * max(sh, m * 0.7));
}
`,
  /** Each leaf brings its own shade, and how deep in the crown it is. */
  leaf: /* glsl */ `
{
  vec3 sunny = diffuseColor.rgb * vec3(1.9, 1.45, 0.7);
  diffuseColor.rgb = mix(diffuseColor.rgb, sunny, vData.x * 0.6) * (0.3 + 0.85 * vData.y);
}
`,
};

export type Pattern = keyof typeof PATTERNS;

/** Paving and asphalt are worn unevenly. */
const ROUGHNESS: { [Key in Pattern]?: string } = {
  paving: "roughnessFactor *= 0.75 + 0.35 * vn(vIP.xz * 1.7);",
  asphalt: "roughnessFactor *= 0.86 + 0.2 * vn(vIP.xz * 2.3);",
};

/** Walls are darker where they meet the ground, as in the shade of a corner. */
const GROUNDED: ReadonlySet<Pattern> = new Set([
  "brick",
  "stone",
  "planks",
  "corrugated",
] as const);
const GROUND_SHADE =
  "diffuseColor.rgb *= mix(0.55, 1.0, smoothstep(0.02, 0.6, vIP.y));";

/** Tilts the normal along the slope of `surfaceHeight`. */
const RELIEF = /* glsl */ `
{
  vec3 across = dFdx(-vViewPosition);
  vec3 along = dFdy(-vViewPosition);
  vec3 r1 = cross(along, normal);
  vec3 r2 = cross(normal, across);
  float det = dot(across, r1);
  vec3 slope = sign(det) * (dFdx(surfaceHeight) * r1 + dFdy(surfaceHeight) * r2);
  normal = normalize(abs(det) * normal - slope);
}
`;

/** Draws `pattern` over a standard material. */
export function drawPattern(
  material: MeshStandardMaterial,
  pattern: Pattern,
  islandPosition: { value: Vector3 },
) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uIsle = islandPosition;
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying vec3 vIP;\nvarying vec3 vIN;\nvarying vec2 vData;\nuniform vec3 uIsle;",
      )
      .replace(
        "#include <project_vertex>",
        "#include <project_vertex>\nvIP = (modelMatrix * vec4(transformed, 1.0)).xyz - uIsle;\nvIN = normalize(mat3(modelMatrix) * objectNormal);\nvData = uv;",
      );
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${LIBRARY}`)
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>\n${PATTERNS[pattern]}\n${GROUNDED.has(pattern) ? GROUND_SHADE : ""}`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>\n${ROUGHNESS[pattern] ?? ""}`,
      )
      .replace(
        "#include <normal_fragment_maps>",
        `#include <normal_fragment_maps>\n${RELIEF}`,
      );
  };
  material.customProgramCacheKey = () => `surface-${pattern}`;
  return material;
}
