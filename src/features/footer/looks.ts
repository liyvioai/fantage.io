import { toRgb } from "@/lib/webgl";

/** The same sky as in the film, at night and at sunrise. */
const NIGHT = {
  zenith: "#0f3541",
  middle: "#0c2a35",
  horizon: "#1f5660",
  glow: "#2b7076",
  sunlight: "#6ba4ae",
  skylight: "#0e303a",
  deep: "#030b10",
};
const SUNRISE = {
  zenith: "#0e3b4c",
  middle: "#437484",
  horizon: "#f0a983",
  glow: "#ffb27c",
  sunlight: "#ffbf9c",
  skylight: "#3d6578",
  deep: "#0a2029",
};

type Name = keyof typeof NIGHT;
const COLORS = Object.keys(NIGHT) as Name[];

const parsed = COLORS.map((name) => ({
  name,
  night: toRgb(NIGHT[name]),
  sunrise: toRgb(SUNRISE[name]),
}));

/** The colours of the sky: 0 is night, 1 is sunrise. */
export function lookAt(day: number) {
  return parsed.map(({ name, night, sunrise }) => ({
    name,
    color: night.map((from, i) => from + ((sunrise[i] ?? from) - from) * day),
  }));
}
