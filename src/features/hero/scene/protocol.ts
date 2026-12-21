/**
 * What the page and the scene say to each other. The scene runs in a worker, so
 * building and drawing it never blocks a click or a scroll.
 */

/** A place on the stage, in CSS pixels. */
export type Point = { x: number; y: number };

export type Viewport = {
  width: number;
  height: number;
  pixelRatio: number;
  /** The page's copy is on the left of the scene, not above it. */
  beside: boolean;
};

/** What the visitor has taken over. The scene then leaves it alone. */
export type Touched = { power: boolean; industry: boolean };

/** The parts of the scene that react to a click. */
export type Target = "shop" | "lever";

export type SceneOptions = {
  industry: number;
  power: boolean;
  touched: Touched;
  /** For reduced motion: one finished frame instead of an animation. */
  still: boolean;
  /** Draw even without a graphics card. Slow: only for posters and tests. */
  allowSoftware: boolean;
  viewport: Viewport;
};

/** Where the labels go in the frame that was just drawn. */
export type Frame = {
  /** Seconds since the scene started. */
  time: number;
  machines: Point[];
  lever: Point;
  vault: Point;
  city: Point;
  now: Point;
  /** The ends of the lines from the copy and the console. */
  shop: Point;
  machineRoom: Point;
  active: Point;
  /** How bright the machine room is, from 0 to 1. */
  power: number;
  /** How well the business does, from -0.3 to 1. */
  level: number;
};

export type SceneCommand =
  | { type: "power"; on: boolean }
  | { type: "industry"; index: number }
  | { type: "resize"; viewport: Viewport }
  | { type: "scroll"; y: number }
  /** The pointer over the window, both from -1 to 1. */
  | { type: "aim"; x: number; y: number }
  /** The pointer over the canvas, in WebGL's coordinates. */
  | { type: "hover" | "click"; x: number; y: number }
  /** Move on by the time that has passed, and draw. */
  | { type: "draw" }
  | { type: "seek"; time: number };

export type StartMessage = {
  type: "start";
  canvas: OffscreenCanvas;
  options: SceneOptions;
};

export type SceneEvent =
  /** The first frame is on the canvas. */
  | { type: "ready" }
  | { type: "failed"; reason: string }
  | { type: "frame"; frame: Frame }
  | { type: "economy"; level: number }
  | { type: "reach"; people: number }
  | { type: "message"; answered: boolean }
  | { type: "machine"; index: number }
  /** The scene threw the switch or changed the industry on its own. */
  | { type: "power"; on: boolean }
  | { type: "industry"; index: number }
  | { type: "hover" | "click"; target: Target | null }
  | { type: "sought" };
