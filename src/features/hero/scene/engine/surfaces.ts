import type { MeshStandardMaterial, Vector3 } from "three";

/**
 * Procedural surfaces: brick, stone, soil, paving. They are drawn in the
 * island's own space, so the pattern stays put while the island floats.
 */
const LIBRARY = /* glsl */ `
varying vec3 vIP;
varying vec3 vIN;
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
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
  col *= 0.8 + 0.4 * vn(q * 31.0);
  col = mix(col, vec3(0.19, 0.165, 0.14) * (0.7 + 0.6 * vn(q * 40.0)), smoothstep(0.74, 0.8, vn(q * 7.5 + 3.1)) * 0.9);
  col = mix(col, vec3(0.16, 0.15, 0.13) * (0.75 + 0.5 * vn(q * 45.0)), smoothstep(-0.3, -0.22, vIP.y));
  col = mix(col, vec3(0.075, 0.068, 0.062) * (0.8 + 0.4 * fbm(q * 5.0)), (1.0 - smoothstep(-4.7, -3.9, vIP.y)) * 0.7);
  diffuseColor.rgb = col;
}
`,
  concrete: /* glsl */ `
{
  vec2 q = faceUV();
  float n = fbm(q * 3.0) * 0.6 + vn(q * 23.0) * 0.4;
  float j = max(lineAA(q.x / 0.9, 0.012), lineAA(q.y / 0.45, 0.02)) * fadeAA(q.y / 0.45);
  diffuseColor.rgb *= (0.8 + 0.32 * n) * (1.0 - 0.3 * j);
}
`,
  brick: /* glsl */ `
{
  vec2 q = faceUV();
  float rv = q.y / 0.085;
  float row = floor(rv);
  float bv = q.x / 0.21 + mod(row, 2.0) * 0.5;
  vec3 b = diffuseColor.rgb * (0.72 + 0.5 * h21(vec2(floor(bv), row))) * (0.88 + 0.24 * vn(q * 55.0));
  float m = max(lineAA(rv, 0.09), lineAA(bv, 0.035)) * fadeAA(rv);
  if (abs(vIN.y) > 0.6) m = 0.0;
  diffuseColor.rgb = mix(b, vec3(0.25, 0.23, 0.2), m);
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
  diffuseColor.rgb = b * (1.0 - 0.28 * m);
}
`,
  planks: /* glsl */ `
{
  vec2 q = faceUV();
  float rv = (abs(vIN.y) > 0.6 ? vIP.z : vIP.y) / 0.08;
  vec3 b = diffuseColor.rgb * (0.9 + 0.14 * h21(vec2(floor(rv), 3.0))) * (0.92 + 0.16 * vn(vec2(q.x * 14.0, rv * 3.0)));
  float sh = (1.0 - smoothstep(0.0, 0.2 + fwidth(rv), fract(rv))) * fadeAA(rv);
  diffuseColor.rgb = b * (1.0 - 0.36 * sh);
}
`,
  paving: /* glsl */ `
{
  if (abs(vIN.y) < 0.6) { diffuseColor.rgb *= 0.85 + 0.25 * vn(faceUV() * 30.0); }
  else {
    vec2 cv = vIP.xz / 0.62;
    vec3 b = diffuseColor.rgb * (0.86 + 0.22 * h21(floor(cv))) * (0.9 + 0.2 * vn(vIP.xz * 25.0));
    float m = max(lineAA(cv.x, 0.025), lineAA(cv.y, 0.025)) * fadeAA(cv.y);
    diffuseColor.rgb = b * (1.0 - 0.45 * m);
  }
}
`,
  sidewalk: /* glsl */ `
{
  vec2 cv = vIP.xz / vec2(0.46, 0.27);
  vec3 b = diffuseColor.rgb * (0.88 + 0.2 * h21(floor(cv))) * (0.9 + 0.2 * vn(vIP.xz * 25.0));
  float m = max(lineAA(cv.x, 0.03), lineAA(cv.y, 0.04)) * fadeAA(cv.y);
  if (abs(vIN.y) < 0.6) m = 0.0;
  diffuseColor.rgb = b * (1.0 - 0.4 * m);
}
`,
  asphalt: /* glsl */ `
{
  vec2 q = vIP.xz;
  float pd = smoothstep(0.58, 0.68, fbm(q * 1.15 + 4.0));
  diffuseColor.rgb *= (0.75 + 0.45 * fbm(q * 4.0)) * (0.9 + 0.2 * vn(q * 70.0)) * (1.0 - 0.35 * pd);
}
`,
  grass: /* glsl */ `
{ vec2 q = vIP.xz; diffuseColor.rgb *= (0.7 + 0.5 * fbm(q * 3.0)) * (0.85 + 0.3 * vn(q * 60.0)); }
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
{ vec2 q = faceUV(); diffuseColor.rgb *= (0.6 + 0.7 * fbm(q * 2.2)) * (0.85 + 0.3 * vn(q * 28.0)); }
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
  leaf: /* glsl */ `
{ vec3 p = vIP * 5.0; float n = vn(p.xy + p.z * 0.7) * 0.6 + vn(p.zy * 2.3) * 0.4; diffuseColor.rgb *= 0.6 + 0.75 * n; }
`,
};

export type Pattern = keyof typeof PATTERNS;

/** Paving is worn unevenly, and the asphalt holds a few wet patches. */
const ROUGHNESS: { [Key in Pattern]?: string } = {
  paving: "roughnessFactor *= 0.75 + 0.35 * vn(vIP.xz * 1.7);",
  asphalt:
    "{ float wet = smoothstep(0.58, 0.68, fbm(vIP.xz * 1.15 + 4.0)); roughnessFactor = mix(roughnessFactor, 0.1, wet); }",
};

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
        "#include <common>\nvarying vec3 vIP;\nvarying vec3 vIN;\nuniform vec3 uIsle;",
      )
      .replace(
        "#include <project_vertex>",
        "#include <project_vertex>\nvIP = (modelMatrix * vec4(transformed, 1.0)).xyz - uIsle;\nvIN = normalize(mat3(modelMatrix) * objectNormal);",
      );
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${LIBRARY}`)
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>\n${PATTERNS[pattern]}`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>\n${ROUGHNESS[pattern] ?? ""}`,
      );
  };
  material.customProgramCacheKey = () => `surface-${pattern}`;
  return material;
}
