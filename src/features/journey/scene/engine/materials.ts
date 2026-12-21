import {
  Color,
  type ColorRepresentation,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  type MeshStandardMaterialParameters,
  type Texture,
  Vector3,
} from "three";
import { drawPattern, type Pattern } from "./surfaces";
import {
  floorTexture,
  rollerDoorTexture,
  roomTexture,
  studioTexture,
  wallTexture,
} from "./textures";

export const EMERALD = new Color("#10B981");
export const AMBER = new Color("#F5A524");

export function standard(
  color: ColorRepresentation,
  roughness = 0.85,
  metalness = 0,
  extra: MeshStandardMaterialParameters = {},
) {
  return new MeshStandardMaterial({ color, roughness, metalness, ...extra });
}

/** A lamp, screen or lit window: a dark body with its own light. */
function lit(
  color: ColorRepresentation,
  emissive: ColorRepresentation,
  emissiveIntensity: number,
  extra: MeshStandardMaterialParameters = {},
) {
  return new MeshStandardMaterial({
    color,
    emissive,
    emissiveIntensity,
    ...extra,
  });
}

const GLASSY = { roughness: 0.25, metalness: 0.1 };

/** An unlit green status light. Each one that blinks alone needs its own. */
export const statusLight = () => lit("#06130E", "#34D399", 0);

export function createMaterials(reflections: Texture) {
  /** Read by every patterned surface. The frame loop keeps it current. */
  const islandPosition = { value: new Vector3() };

  const surface = (
    pattern: Pattern,
    color: ColorRepresentation,
    extra: MeshStandardMaterialParameters,
  ) => drawPattern(standard(color, 0.85, 0, extra), pattern, islandPosition);

  /** Polished metal: reflects the studio more strongly than the scene does. */
  const polished = (
    color: ColorRepresentation,
    roughness: number,
    metalness: number,
    envMapIntensity: number,
    emissive: ColorRepresentation = "#000000",
  ) =>
    standard(color, roughness, metalness, {
      emissive,
      envMap: reflections,
      envMapIntensity,
    });

  const blinds = roomTexture("blinds");
  const interiors: MeshStandardMaterial[] = [];

  return {
    islandPosition,

    // Ground and building surfaces
    earth: surface("strata", "#FFFFFF", { roughness: 0.96 }),
    concrete: surface("concrete", "#8F8C86", { roughness: 0.9 }),
    plaza: surface("paving", "#6B665E", { roughness: 0.78 }),
    walk: surface("sidewalk", "#7B766C", { roughness: 0.8 }),
    asphalt: surface("asphalt", "#2A2D31", { roughness: 0.86 }),
    grass: surface("grass", "#35502C", { roughness: 0.95 }),
    rock: surface("rock", "#4A4540", { roughness: 0.95, flatShading: true }),
    leaves: [
      surface("leaf", "#3C6233", { roughness: 0.8 }),
      surface("leaf", "#31562F", { roughness: 0.8 }),
      surface("leaf", "#4C6E33", { roughness: 0.8 }),
    ],
    brick: surface("brick", "#86402E", { roughness: 0.9 }),
    stone: surface("stone", "#D9D0C0", {}),
    stoneDark: surface("stone", "#8F8576", {}),
    siding: surface("planks", "#D6D0C3", { roughness: 0.82 }),
    garageDoor: surface("planks", "#C9C6BE", {
      roughness: 0.6,
      metalness: 0.2,
    }),
    deck: surface("planks", "#7A5A3F", { roughness: 0.8 }),
    corrugated: surface("corrugated", "#6A757C", {
      roughness: 0.5,
      metalness: 0.45,
    }),
    corrugatedRoof: surface("corrugated", "#535D64", {
      roughness: 0.45,
      metalness: 0.5,
    }),
    shingle: surface("shingle", "#3B4148", {}),
    container: (color: string) =>
      surface("corrugated", color, { roughness: 0.6, metalness: 0.3 }),

    // Plain materials
    curb: standard("#8E887F"),
    line: standard("#C9C3B6", 0.7),
    trunk: standard("#4E3A2C", 0.9),
    root: standard("#3A2A1E", 0.95),
    porcelain: new MeshPhysicalMaterial({
      color: "#ECE8E0",
      roughness: 0.42,
      clearcoat: 0.6,
      clearcoatRoughness: 0.35,
    }),
    graphite: standard("#1B1F22", 0.55, 0.25),
    graphiteLight: standard("#262B2F", 0.6, 0.2),
    dark: standard("#141618", 0.45, 0.3),
    metal: polished("#CFC6B4", 0.28, 1, 1.2),
    steel: standard("#7A8086", 0.34, 0.85),
    chrome: polished("#E4E6E8", 0.16, 1, 1.4),
    glassDark: new MeshPhysicalMaterial({
      color: "#10171A",
      roughness: 0.1,
      metalness: 0.3,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
    }),
    glass: new MeshPhysicalMaterial({
      color: "#0F171A",
      roughness: 0.06,
      metalness: 0.35,
      transparent: true,
      opacity: 0.28,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      depthWrite: false,
    }),
    kraft: standard("#B08F68", 0.9),
    wood: standard("#7C5B41"),
    espresso: standard("#2E1F17", 0.6, 0.05),
    oak: standard("#A57E57", 0.75),
    cream: standard("#E8DECB", 0.8),
    charcoal: standard("#2D3034", 0.8),
    white: standard("#E0DCD3", 0.78),
    black: standard("#1C1F22", 0.55, 0.3),
    shutter: standard("#2F4A3C", 0.7),
    teal: standard("#2F7F7A", 0.7),
    rubber: standard("#1A1C1E", 0.9),
    tire: standard("#151618"),
    yellow: standard("#E2B231", 0.55),
    bronze: polished("#5B4632", 0.42, 0.75, 1.1),
    bronzeDark: standard("#3A2C20", 0.5, 0.6),
    gold: polished("#E2AE48", 0.26, 1, 1.6, "#4A2C06"),
    debt: standard("#B4532A", 0.5, 0.45, {
      emissive: "#4A1A00",
      emissiveIntensity: 0.5,
    }),
    bill: standard("#E8C98A"),
    token: standard("#0F7A5A", 0.45, 0.1),
    mannequin: standard("#D8D2C8", 0.45),
    rollerDoor: standard("#FFFFFF", 0.6, 0.3, { map: rollerDoorTexture() }),
    roomFloor: standard("#FFFFFF", 0.5, 0.25, { map: floorTexture() }),
    roomWall: standard("#FFFFFF", 0.75, 0.1, { map: wallTexture() }),
    vaultWall: standard("#2B231B", 0.5, 0.45),
    vaultFloor: standard("#241D16", 0.2, 0.35),
    depositBox: standard("#5E6368", 0.38, 0.85),

    // Lights: the frame loop drives their intensity
    window: lit("#2A2418", "#FFFFFF", 0.3, {
      ...GLASSY,
      emissiveMap: roomTexture("curtains"),
    }),
    windowAlt: lit("#2A2418", "#FFFFFF", 0.3, {
      ...GLASSY,
      emissiveMap: blinds,
    }),
    coolWindow: lit("#1A2228", "#D2E6FF", 0.3, {
      ...GLASSY,
      emissiveMap: blinds,
    }),
    studio: lit("#1A2228", "#FFFFFF", 0.3, {
      ...GLASSY,
      emissiveMap: studioTexture(),
    }),
    cool: lit("#16202A", "#D6F0FF", 0.3, { roughness: 0.3 }),
    tower: lit("#1C2A33", "#8FC8EE", 0.3, { roughness: 0.15, metalness: 0.5 }),
    sign: lit("#2A2418", "#FFDDAE", 0.4, { roughness: 0.4 }),
    bulb: lit("#3A3020", "#FFC46B", 1),
    bollard: lit("#3A3020", "#FFD9A3", 0.4),
    lamp: lit("#3A3020", "#FFD39A", 1.8),
    candle: lit("#3A2A10", "#FFB347", 1.4),
    halo: lit("#2A2418", "#FFD39A", 1),
    haloCool: lit("#16202A", "#CFEFFF", 1),
    headlight: lit("#333333", "#FFF1D6", 2.2),
    taillight: lit("#330000", "#FF3B2F", 1.6),
    sirenRed: lit("#330000", "#FF3B3B", 0.3),
    sirenBlue: lit("#000033", "#3B7BFF", 0.3),
    cross: lit("#4A1010", "#FF4D4D", 0.6, { roughness: 0.4 }),
    antenna: lit("#0E3B2C", "#10B981", 0.2, { roughness: 0.35 }),
    conduit: lit("#0C2A20", "#10B981", 0.04, { roughness: 0.45 }),
    heart: lit("#0E3B2C", "#10B981", 0.06, { roughness: 0.3 }),
    goldStrip: lit("#2A2010", "#FFCF80", 0.4, { roughness: 0.4 }),
    knob: lit("#3A2A0A", "#F5A524", 1, { roughness: 0.35 }),
    sold: lit("#0E3B2C", "#10B981", 0.6, { roughness: 0.5 }),
    pin: lit("#C8432F", "#E0533D", 0.3, { roughness: 0.35 }),
    strips: [
      lit("#16211D", "#C8FCE6", 0, { roughness: 0.4 }),
      lit("#16211D", "#C8FCE6", 0, { roughness: 0.4 }),
      lit("#16211D", "#C8FCE6", 0, { roughness: 0.4 }),
    ] as const,
    leds: [statusLight(), statusLight(), statusLight()],

    /** The lit back wall of a shop. */
    interior(glow: ColorRepresentation) {
      const material = lit("#1C150D", glow, 0.5, { roughness: 0.7 });
      interiors.push(material);
      return material;
    },
    interiors,

    /** A screen with a picture on it. */
    machinePicture: (picture: Texture) =>
      lit("#04100B", "#FFFFFF", 0, { roughness: 0.3, emissiveMap: picture }),
    machineDisplay: () => lit("#0B1713", "#D1FAE5", 0, { roughness: 0.4 }),
    machineGold: () => lit("#2A2010", "#F2C14E", 0, { roughness: 0.4 }),
    machineEdge: () => lit("#0B1713", "#10B981", 0, { roughness: 0.4 }),
  };
}

export type Materials = ReturnType<typeof createMaterials>;
