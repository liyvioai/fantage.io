import { BESIDE } from "../layout";
import { findRooms } from "../rooms";
import { createEvent } from "./events";
import type {
  SceneCommand,
  SceneEvent,
  SceneOptions,
  StartMessage,
  Target,
} from "./protocol";

/** Milliseconds between two frames. Fast screens show every second one. */
const MIN_INTERVAL = 13;

type Options = Omit<SceneOptions, "viewport"> & {
  /** The canvas is added here and fills it. */
  stage: HTMLElement;
  /** Everything that stands on top of it. */
  journey: HTMLElement;
};

export const canRunScene = () =>
  "OffscreenCanvas" in window &&
  "transferControlToOffscreen" in HTMLCanvasElement.prototype;

/** Starts the scene in a worker and puts its canvas on the stage. */
export function createScene({ stage, journey, ...options }: Options) {
  const canvas = document.createElement("canvas");
  canvas.className = "absolute inset-0 size-full animate-appear";
  const worker = new Worker(new URL("./engine/worker.ts", import.meta.url), {
    type: "module",
  });
  const post = (command: SceneCommand) => worker.postMessage(command);
  const viewport = () => ({
    width: stage.clientWidth,
    height: stage.clientHeight,
    pixelRatio: window.devicePixelRatio,
    beside: window.matchMedia(BESIDE).matches,
    rooms: findRooms(journey),
  });

  const events = {
    ready: createEvent<void>(),
    failed: createEvent<string>(),
    economy: createEvent<number>(),
    power: createEvent<boolean>(),
    industry: createEvent<number>(),
    click: createEvent<Target>(),
    sought: createEvent<void>(),
  };

  // The page asks for each frame, and only when the last one is done. A worker
  // that sets its own pace keeps the graphics card from drawing the page.
  let request = 0;
  let asked = 0;
  let drawing = false;
  const animate = (now: number) => {
    request = requestAnimationFrame(animate);
    if (drawing || now - asked < MIN_INTERVAL) return;
    drawing = true;
    asked = now;
    post({ type: "draw" });
  };
  const pause = () => {
    cancelAnimationFrame(request);
    request = 0;
  };
  const resume = () => {
    if (!options.still && !request) request = requestAnimationFrame(animate);
  };

  const receive = (event: SceneEvent) => {
    switch (event.type) {
      case "ready":
        stage.append(canvas);
        return events.ready.send();
      case "failed":
        return events.failed.send(event.reason);
      case "frame":
        drawing = false;
        return;
      case "economy":
        return events.economy.send(event.level);
      case "power":
        return events.power.send(event.on);
      case "industry":
        return events.industry.send(event.index);
      case "hover":
        canvas.style.cursor = event.target ? "var(--cursor-point)" : "";
        return;
      case "click":
        if (event.target) events.click.send(event.target);
        return;
      case "sought":
        return events.sought.send();
    }
  };
  worker.onmessage = ({ data }: MessageEvent<SceneEvent>) => receive(data);
  worker.onerror = ({ message }) => events.failed.send(message);

  const offscreen = canvas.transferControlToOffscreen();
  const start: StartMessage = {
    type: "start",
    canvas: offscreen,
    options: { ...options, viewport: viewport() },
  };
  worker.postMessage(start, [offscreen]);

  const resize = () => post({ type: "resize", viewport: viewport() });
  const observer = new ResizeObserver(resize);
  observer.observe(stage);

  const listeners = new AbortController();
  const listen = { passive: true, signal: listeners.signal };
  window.addEventListener(
    "pointermove",
    ({ clientX, clientY }) =>
      post({
        type: "aim",
        x: (clientX / window.innerWidth) * 2 - 1,
        y: (clientY / window.innerHeight) * 2 - 1,
      }),
    listen,
  );
  for (const [name, type] of [
    ["pointermove", "hover"],
    ["click", "click"],
  ] as const) {
    canvas.addEventListener(
      name,
      ({ clientX, clientY }) => {
        const { left, top, width, height } = canvas.getBoundingClientRect();
        post({
          type,
          x: ((clientX - left) / width) * 2 - 1,
          y: 1 - ((clientY - top) / height) * 2,
        });
      },
      listen,
    );
  }

  return {
    /** The camera rides to this position: see stops.ts. */
    travel: (position: number) => post({ type: "travel", position }),
    /** Both count as the visitor's choice, so the story leaves them alone. */
    setPower: (on: boolean) => post({ type: "power", on }),
    setIndustry: (index: number) => post({ type: "industry", index }),

    /** The first frame is on the stage. */
    onReady: events.ready.on,
    /** The scene could not start, or stopped with an error. */
    onFailed: events.failed.on,
    /** The level of the business, from -0.3 to 1. */
    onEconomy: events.economy.on,
    /** The scene threw the switch, or changed the industry, on its own. */
    onPower: events.power.on,
    onIndustry: events.industry.on,
    /** A click on the shop or on the lever. */
    onPick: events.click.on,

    resize,
    pause,
    resume,

    /** Plays silently up to `time` and shows that frame. For posters. */
    seek: (time: number, position: number) =>
      new Promise<void>((resolve) => {
        const stop = events.sought.on(() => {
          stop();
          resolve();
        });
        pause();
        post({ type: "seek", time, position });
      }),

    /** Ending the worker frees everything the scene has allocated. */
    dispose() {
      pause();
      worker.terminate();
      observer.disconnect();
      listeners.abort();
      canvas.remove();
      for (const event of Object.values(events)) event.clear();
    },
  };
}

export type JourneyScene = ReturnType<typeof createScene>;
