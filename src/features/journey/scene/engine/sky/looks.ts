import { Color, Vector3 } from "three";
import { clamp01, lerp, type Vec3 } from "../math";

/** The light and the colours of one moment of the night. */
const LOOKS = [
  {
    hour: 18.87,
    zenith: "#0D2A3A",
    middle: "#3E6A7C",
    horizon: "#EDA57E",
    nadir: "#6E6C7C",
    glow: "#FF9F68",
    cloudSun: "#FFBE96",
    cloudSky: "#4C6E83",
    stars: 0.2,
    disc: 1,
    key: ["#FFD3A8", 1.7],
    air: ["#8DB0C0", "#6B5A54", 0.75],
    rim: ["#FF9C6A", 1.5],
    sun: [-0.8, 0.012, -1],
    bloom: 1,
  },
  {
    hour: 20.4,
    zenith: "#0A212D",
    middle: "#1E4856",
    horizon: "#94706F",
    nadir: "#25323E",
    glow: "#A86A5C",
    cloudSun: "#A88583",
    cloudSky: "#23424F",
    stars: 0.55,
    disc: 0,
    key: ["#FFDDB8", 1.25],
    air: ["#456374", "#2A2624", 0.55],
    rim: ["#C48A86", 1],
    sun: [-0.5, -0.03, -1],
    bloom: 1,
  },
  {
    hour: 22,
    zenith: "#030B10",
    middle: "#0A232C",
    horizon: "#1B4B54",
    nadir: "#07171D",
    glow: "#1E565B",
    cloudSun: "#5E98A3",
    cloudSky: "#0E303A",
    stars: 1,
    disc: 0,
    key: ["#E8ECEC", 1.15],
    air: ["#2F4552", "#0C1012", 0.45],
    rim: ["#8EB4E0", 0.85],
    sun: [-0.45, 0.02, -1],
    bloom: 1,
  },
  {
    hour: 28,
    zenith: "#051017",
    middle: "#0F2B36",
    horizon: "#2C545F",
    nadir: "#0A1A21",
    glow: "#6C7F85",
    cloudSun: "#6E98A4",
    cloudSky: "#133640",
    stars: 0.9,
    disc: 0,
    key: ["#E8ECEC", 1.1],
    air: ["#324A57", "#0C1012", 0.48],
    rim: ["#8EB4E0", 0.85],
    sun: [0.5, -0.02, -1],
    bloom: 1,
  },
  {
    hour: 29.67,
    zenith: "#10303F",
    middle: "#3D6876",
    horizon: "#E39A80",
    nadir: "#42505B",
    glow: "#FF9E70",
    cloudSun: "#EDAE96",
    cloudSky: "#34596A",
    stars: 0.3,
    disc: 0,
    key: ["#FFE0C8", 1.3],
    air: ["#54707E", "#2C2826", 0.6],
    rim: ["#FFA684", 1.2],
    sun: [0.5, 0.0, -1],
    bloom: 1,
  },
  {
    hour: 31,
    zenith: "#3E8FAB",
    middle: "#8CC4D1",
    horizon: "#E4ECE4",
    nadir: "#D3E2E1",
    glow: "#FFEBC8",
    cloudSun: "#EBD9C4",
    cloudSky: "#88B0BE",
    stars: 0,
    disc: 1,
    key: ["#FFF0D9", 3.1],
    air: ["#D3EAF1", "#A79C8C", 1.35],
    rim: ["#FFE4BC", 1.8],
    sun: [0.42, 0.14, -1],
    bloom: 0.1,
  },
] as const;

type Light = { color: Color; power: number };

const colorOf = (value: string) => new Color(value);

const parse = (look: (typeof LOOKS)[number]) => ({
  hour: look.hour,
  zenith: colorOf(look.zenith),
  middle: colorOf(look.middle),
  horizon: colorOf(look.horizon),
  nadir: colorOf(look.nadir),
  glow: colorOf(look.glow),
  cloudSun: colorOf(look.cloudSun),
  cloudSky: colorOf(look.cloudSky),
  airGround: colorOf(look.air[1]),
  key: { color: colorOf(look.key[0]), power: look.key[1] } as Light,
  air: { color: colorOf(look.air[0]), power: look.air[2] } as Light,
  rim: { color: colorOf(look.rim[0]), power: look.rim[1] } as Light,
  sun: new Vector3(...(look.sun as Vec3)).normalize(),
  stars: look.stars as number,
  disc: look.disc as number,
  bloom: look.bloom as number,
});

export type Look = ReturnType<typeof parse>;

const COLORS = [
  "zenith",
  "middle",
  "horizon",
  "nadir",
  "glow",
  "cloudSun",
  "cloudSky",
  "airGround",
] as const;
const LIGHTS = ["key", "air", "rim"] as const;

/** Returns a look that `at` moves to any hour between dusk and morning. */
export function createLook() {
  const looks = LOOKS.map(parse);
  const now = parse(LOOKS[0]);

  return {
    now,
    at(hour: number) {
      const next = looks.findIndex((look) => look.hour > hour);
      const to = looks[next === -1 ? looks.length - 1 : next];
      const from =
        looks[next === -1 ? looks.length - 1 : Math.max(0, next - 1)];
      if (!from || !to) return now;
      const span = to.hour - from.hour;
      const k = span > 0 ? clamp01((hour - from.hour) / span) : 0;
      for (const name of COLORS) now[name].lerpColors(from[name], to[name], k);
      for (const name of LIGHTS) {
        now[name].color.lerpColors(from[name].color, to[name].color, k);
        now[name].power = lerp(from[name].power, to[name].power, k);
      }
      now.sun.lerpVectors(from.sun, to.sun, k).normalize();
      now.stars = lerp(from.stars, to.stars, k);
      now.disc = lerp(from.disc, to.disc, k);
      now.bloom = lerp(from.bloom, to.bloom, k);
      return now;
    },
  };
}
