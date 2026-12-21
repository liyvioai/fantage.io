import type { SceneCommand, SceneEvent, StartMessage } from "../protocol";
import { createEngine } from "./engine";

const send = (event: SceneEvent) => self.postMessage(event);

const start = async ({ canvas, options }: StartMessage) => {
  const engine = await createEngine(canvas, options, send);
  send({ type: "ready" });
  return engine;
};

let engine: ReturnType<typeof start> | null = null;

self.onmessage = async ({
  data,
}: MessageEvent<StartMessage | SceneCommand>) => {
  try {
    if (data.type === "start") {
      engine = start(data);
      await engine;
      return;
    }
    // Commands that arrive while the scene is built wait here, in order.
    const run = await engine;
    run?.(data);
  } catch (error) {
    send({ type: "failed", reason: String(error) });
  }
};
