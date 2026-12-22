/**
 * Every dot is a person in the market. All of their places are worked out on
 * the graphics card: six shapes, and the way from each one to the next.
 */
export const VERTEX = `#version 300 es
precision highp float;

/** Four random numbers that stay with a dot. */
layout(location = 0) in vec4 seed;

uniform mat4 camera;
uniform float time;
/** 2.5 is halfway between the third shape and the fourth. */
uniform float stage;
uniform vec2 grid;
uniform float size;
uniform float distance;
/** 1 when the words stand beside the dots. */
uniform float beside;
/** Where the words below the dots begin, from -1 to 1. */
uniform float words;
uniform vec2 pointer;
uniform float aspect;
uniform vec3 plain;
uniform vec3 accent;
uniform vec3 money;

out vec4 color;

const float PI = 3.14159265;

struct Dot {
  vec3 at;
  /** How much of the accent and of the money colour, then the opacity. */
  vec3 tone;
};

vec2 round_edge(float along, vec2 half_size) {
  float total = 4.0 * (half_size.x + half_size.y);
  float d = along * total;
  if (d < 2.0 * half_size.x) return vec2(d - half_size.x, half_size.y);
  d -= 2.0 * half_size.x;
  if (d < 2.0 * half_size.y) return vec2(half_size.x, half_size.y - d);
  d -= 2.0 * half_size.y;
  if (d < 2.0 * half_size.x) return vec2(half_size.x - d, -half_size.y);
  return vec2(-half_size.x, d - 2.0 * half_size.x - half_size.y);
}

vec3 bend(vec3 a, vec3 b, vec3 c, vec3 d, float k) {
  float r = 1.0 - k;
  return a * r * r * r + b * 3.0 * r * r * k + c * 3.0 * r * k * k + d * k * k * k;
}

/** The whole market: a wide, moving crowd. */
Dot crowd(vec2 g) {
  float x = (g.x - 0.5) * 30.0;
  float z = (g.y - 0.5) * 19.0 - 2.0;
  float y = 0.42 * sin(x * 0.5 + time * 0.32)
    + 0.36 * sin(z * 0.62 - time * 0.26 + x * 0.3)
    + 0.18 * sin(x * 1.25 + z * 0.9 + time * 0.5);
  float buyer = step(0.985, seed.x);
  float shine = 0.6 + 0.4 * sin(time * 1.4 + seed.y * 40.0);
  return Dot(vec3(x, y - 0.6, z), vec3(buyer * shine, 0.0, mix(0.62, 1.0, buyer)));
}

/** A map of who will pay: the best buyers stand on the summit. */
Dot map(vec2 g) {
  float x = (g.x - 0.5) * 11.5;
  float z = (g.y - 0.5) * 10.5;
  float y = 2.7 * exp(-(pow(x - 0.5, 2.0) + pow(z + 0.1, 2.0)) / 2.1)
    + 1.15 * exp(-(pow(x + 3.1, 2.0) + pow(z - 1.9, 2.0)) / 1.9)
    + 0.95 * exp(-(pow(x - 3.4, 2.0) + pow(z - 2.4, 2.0)) / 1.5)
    + 0.7 * exp(-(pow(x + 2.6, 2.0) + pow(z + 3.0, 2.0)) / 2.0)
    + 0.05 * sin(x * 2.0 + time * 0.6) * sin(z * 2.0 - time * 0.5);
  float line = 1.0 - smoothstep(0.1, 0.3, abs(fract(y * 3.4 - time * 0.1) - 0.5));
  float summit = smoothstep(1.05, 1.75, y);
  float edge = smoothstep(6.0, 4.2, length(vec2(x, z * 1.1)));
  float best = smoothstep(2.1, 2.5, y);
  return Dot(
    vec3(x, y - 1.1, z),
    vec3(max(summit, line * 0.35), best, (0.3 + 0.55 * line + 0.4 * summit) * edge)
  );
}

/** Five channels that lead to one place. The wide ones earn their budget. */
Dot channels(vec2 g) {
  float lane = min(4.0, floor(g.y * 5.0));
  float wide = lane < 1.0 ? 0.36 : lane < 2.0 ? 0.3 : lane < 3.0 ? 0.22 : lane < 4.0 ? 0.16 : 0.1;
  float u = fract(g.x + seed.z * 0.02 + time * (0.045 + 0.05 * wide));
  vec3 from = vec3(-4.4, 1.55 - lane * 0.86, sin(lane * 2.3) * 1.3);
  vec3 to = vec3(1.1, 0.0, 0.0);
  float k = min(1.0, u / 0.74);
  float on = max(0.0, (u - 0.74) / 0.26);
  vec3 at = bend(from, from + vec3(3.6, 0.0, 0.0), to - vec3(3.0, 0.0, 0.0), to, k);
  at += vec3(on * 4.6, on * on * 0.7, 0.0);
  float thick = mix(wide, 0.2, smoothstep(0.35, 1.0, k)) + on * 0.1;
  float angle = seed.x * 2.0 * PI;
  float r = sqrt(seed.y) * thick;
  at.yz += r * vec2(cos(angle), sin(angle));
  float good = lane < 2.0 ? 0.55 : 0.0;
  return Dot(at, vec3(max(good, smoothstep(0.5, 0.74, u)), smoothstep(0.8, 0.9, u) * step(0.55, seed.w), (0.5 + 0.45 * k) * smoothstep(0.02, 0.26, u)));
}

/** A shop's page. Visitors come in, press the button and become orders. */
Dot page(vec2 g) {
  vec2 h = vec2(2.95, 1.95);
  float p = g.x;
  vec3 at;
  vec3 tone;
  if (p < 0.2) {
    float layer = floor(seed.y * 4.0);
    float corner = floor(seed.x * 640.0) / 640.0;
    at = vec3(round_edge(corner, h + layer * 0.03), 0.0);
    tone = vec3(0.0, 0.0, 0.95);
  } else if (p < 0.26) {
    float row = floor(seed.y * 2.0) * 0.03;
    at = vec3((g.y - 0.5) * 2.0 * h.x, h.y - 0.42 - row, 0.0);
    tone = vec3(0.0, 0.0, 0.7);
  } else if (p < 0.4) {
    float line = floor(seed.z * 3.0);
    float wide = line < 1.0 ? 2.1 : line < 2.0 ? 1.75 : 1.2;
    at = vec3(-2.6 + floor(g.y * 52.0) / 52.0 * wide, 1.0 - line * 0.4 - floor(seed.y * 6.0) * 0.042, 0.0);
    tone = vec3(0.0, 0.0, 1.0);
  } else if (p < 0.52) {
    vec2 b = vec2(floor(g.y * 46.0) / 46.0, floor(seed.y * 12.0) / 12.0);
    float press = 0.06 * pow(max(0.0, sin(time * 2.2)), 8.0);
    at = vec3(-2.6 + b.x * 1.5, -0.42 - b.y * 0.42, 0.16 - press);
    tone = vec3(1.0, 0.0, 1.0);
  } else if (p < 0.8) {
    vec2 c = vec2(floor(g.y * 60.0) / 60.0, floor(seed.y * 58.0) / 58.0);
    at = vec3(0.1 + c.x * 2.5, 1.12 - c.y * 2.55, 0.0);
    float disc = 1.0 - smoothstep(0.8, 0.84, length(at.xy - vec2(1.35, -0.1)));
    at.z = disc * (0.28 + 0.12 * sin(time * 0.9 + at.x * 2.0));
    tone = vec3(disc, 0.0, mix(0.4, 0.95, disc));
  } else {
    float u = fract(seed.x + time * (0.07 + seed.w * 0.03));
    vec3 button = vec3(-1.85, -0.62, 0.3);
    vec3 a = bend(vec3(-0.6 + seed.y * 1.6, -4.4 - seed.z * 0.6, 3.6), vec3(-1.4, -3.0, 3.4), vec3(-2.3, -1.6, 2.2), button, min(1.0, u * 1.7));
    float out_of = max(0.0, u * 1.7 - 1.0) / 0.7;
    at = a + vec3(out_of * 6.6, out_of * 3.1 - sin(out_of * PI) * 0.9, sin(out_of * PI) * 1.6);
    at += (seed.yzw - 0.5) * 0.28 * (1.0 - smoothstep(0.35, 0.58, u) * 0.6);
    tone = vec3(0.0, step(0.588, u), 0.9 * (1.0 - smoothstep(0.85, 1.0, u)));
  }
  at.z += 0.1 * sin(at.x * 0.9 + time * 0.7);
  return Dot(at, tone);
}

/** Customers who come round again, with the business in the middle. */
Dot loop(vec2 g) {
  if (g.y > 0.84) {
    float up = seed.x * 2.0 - 1.0;
    float angle = seed.y * 2.0 * PI + time * 0.25;
    float r = sqrt(1.0 - up * up);
    float beat = 0.92 + 0.05 * sin(time * 2.2);
    return Dot(vec3(r * cos(angle), up, r * sin(angle)) * beat, vec3(1.0, 0.0, 0.55 + 0.45 * seed.z));
  }
  float ring = g.y < 0.5 ? 0.0 : 1.0;
  float angle = g.x * 2.0 * PI + time * mix(0.3, 0.2, ring) + seed.w * 0.03;
  float around = seed.x * 2.0 * PI;
  float thick = mix(0.3, 0.16, ring) * sqrt(seed.y);
  float radius = mix(2.35, 3.25, ring) + thick * cos(around);
  vec3 at = vec3(radius * cos(angle), thick * sin(around), radius * sin(angle));
  float tilt = mix(0.0, 0.34, ring);
  at.xy = mat2(cos(tilt), sin(tilt), -sin(tilt), cos(tilt)) * at.xy;
  float front = 0.5 + 0.5 * sin(angle - 0.6);
  float again = step(0.86, seed.z) * smoothstep(0.55, 0.9, front);
  return Dot(at, vec3(front * 0.9 * (1.0 - ring * 0.6), again, 0.4 + 0.5 * front));
}

/** Twelve months of profit, and the costs that sink. */
Dot profit(vec2 g) {
  if (g.y > 0.9) {
    float x = g.x * 8.6 - 4.3;
    float row = floor(seed.y * 3.0) * 0.035;
    float y = 0.85 - 1.15 * smoothstep(-3.0, 4.0, x) + 0.05 * sin(x * 2.0 + time);
    return Dot(vec3(x, y + row, 0.75), vec3(0.0, 0.0, 1.0));
  }
  float month = min(11.0, floor(12.0 * pow(g.x, 0.66)));
  float tall = month < 3.0 ? 0.62 - month * 0.08 : 0.5 + 0.034 * pow(month - 2.0, 2.0);
  vec3 cell = vec3(floor(seed.x * 6.0) / 5.0 - 0.5, 0.0, floor(seed.z * 6.0) / 5.0 - 0.5);
  float steps = floor(tall / 0.085);
  float level = floor(seed.y * steps) * 0.085;
  float top = step(steps - 1.5, floor(seed.y * steps));
  float live = step(2.5, month);
  float wave = 0.03 * sin(time * 1.6 - month * 0.55);
  return Dot(
    vec3((month - 5.5) * 0.72 + cell.x * 0.46, level * (1.0 + wave) - 1.6, cell.z * 0.46),
    vec3(0.0, live, mix(0.55, 0.8 + 0.2 * top, live))
  );
}

Dot shape(int index, vec2 g) {
  if (index <= 0) return crowd(g);
  if (index == 1) return map(g);
  if (index == 2) return channels(g);
  if (index == 3) return page(g);
  if (index == 4) return loop(g);
  return profit(g);
}

void main() {
  float id = float(gl_VertexID);
  vec2 g = (vec2(mod(id, grid.x), floor(id / grid.x)) + 0.5) / grid;
  int from = int(floor(stage));
  float along = fract(stage);
  Dot dot_a = shape(from, g);
  // Not all at once: every dot leaves in its own time.
  float k = smoothstep(0.0, 1.0, clamp(along * 1.6 - seed.w * 0.6, 0.0, 1.0));
  if (k > 0.0) {
    Dot dot_b = shape(from + 1, g);
    float swirl = sin(k * PI);
    dot_a.at = mix(dot_a.at, dot_b.at, k);
    dot_a.at += swirl * 0.55 * vec3(
      sin(seed.x * 30.0 + dot_a.at.y * 1.3),
      cos(seed.y * 30.0 + dot_a.at.x * 1.1),
      sin(seed.z * 30.0 + time)
    );
    dot_a.tone = mix(dot_a.tone, dot_b.tone, k);
  }
  gl_Position = camera * vec4(dot_a.at, 1.0);

  // The dots make room for the pointer.
  vec2 away = gl_Position.xy / gl_Position.w - pointer;
  float near_pointer = exp(-dot(away * vec2(aspect, 1.0), away * vec2(aspect, 1.0)) * 26.0);
  gl_Position.xy += away * near_pointer * 0.42 * gl_Position.w;

  float strong = max(dot_a.tone.x, dot_a.tone.y);
  gl_PointSize = size * (0.75 + 0.5 * seed.z + 0.5 * strong) / gl_Position.w;
  vec3 mixed = mix(mix(plain, accent, dot_a.tone.x), money, dot_a.tone.y);
  float far = smoothstep(distance + 10.5, distance - 1.5, gl_Position.w);
  // No dots behind the words.
  vec2 place = gl_Position.xy / gl_Position.w;
  float hidden = min(stage, 1.0) * mix(
    smoothstep(words + 0.08, words - 0.02, place.y),
    smoothstep(0.08, -0.3, place.x),
    beside
  );
  color = vec4(mixed, clamp(dot_a.tone.z, 0.0, 1.0) * mix(0.12, 1.0, far) * (1.0 - hidden));
}
`;

export const FRAGMENT = `#version 300 es
precision mediump float;
in vec4 color;
out vec4 pixel;
void main() {
  float shape = 1.0 - smoothstep(0.34, 0.5, length(gl_PointCoord - 0.5));
  float alpha = color.a * shape;
  pixel = vec4(color.rgb * alpha, alpha);
}
`;
