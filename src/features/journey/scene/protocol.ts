import type { Room } from "../rooms";

/**
 * What the page and the scene say to each other. The scene runs in a worker, so
 * building and drawing it never blocks a click or a scroll.
 */

export type Viewport = {
  width: number;
  height: number;
  pixelRatio: number;
  /** The words are beside the scene, not on top of it. */
  beside: boolean;
  /** For each stop, the free part of the screen next to its words. */
  rooms: readonly (Room | null)[];
};

/** The parts of the scene that react to a click. */
export type Target = "shop" | "lever";

export type SceneOptions = {
  industry: number;
  /** Where on the journey to begin: see stops.ts. */
  position: number;
  /** For reduced motion: one finished frame per stop instead of a film. */
  still: boolean;
  /** Draw even without a graphics card. Slow: only for posters and tests. */
  allowSoftware: boolean;
  viewport: Viewport;
};

export type SceneCommand =
  | { type: "power"; on: boolean }
  | { type: "industry"; index: number }
  | { type: "resize"; viewport: Viewport }
  /** The camera rides to a position on the journey. */
  | { type: "travel"; position: number }
  /** The pointer over the window, both from -1 to 1. */
  | { type: "aim"; x: number; y: number }
  /** The pointer over the canvas, in WebGL's coordinates. */
  | { type: "hover" | "click"; x: number; y: number }
  /** Move on by the time that has passed, and draw. */
  | { type: "draw" }
  | { type: "seek"; time: number; position: number };

export type StartMessage = {
  type: "start";
  canvas: OffscreenCanvas;
  options: SceneOptions;
};

export type SceneEvent =
  /** The first frame is on the canvas. */
  | { type: "ready" }
  | { type: "failed"; reason: string }
  /** The frame that was asked for is on the canvas. */
  | { type: "frame" }
  | { type: "economy"; level: number }
  /** The story threw the switch, or the next shop came by on its own. */
  | { type: "power"; on: boolean }
  | { type: "industry"; index: number }
  | { type: "hover" | "click"; target: Target | null }
  | { type: "sought" };
