import {
  NoToneMapping,
  PCFShadowMap,
  Scene,
  SRGBColorSpace,
  Vector2,
  WebGLRenderer,
} from "three";
import type { SceneCommand, SceneEvent, SceneOptions } from "../protocol";
import { createReflections } from "./lights";
import { applyDesignLook } from "./look";
import { createPicker } from "./picking";
import { createPost } from "./post";
import { createQualityGuard, levelsFor } from "./quality";
import { loadCloudTexture } from "./sky/clouds";
import { isPowered, leverWorks, showNextShop } from "./tour";
import { createView } from "./view";
import { createWorld } from "./world";

const INDUSTRIES = 6;
const CLOUDS = "/hero/clouds.webp";
/** Seconds between two updates of the numbers in the console. */
const REPORT_EVERY = 0.2;
/** The longest step the animation takes at once, in seconds. */
const MAX_STEP = 0.1;

/** Drawing on the processor is far too slow, and browsers do not always say so. */
const isSoftware = (gl: WebGLRenderingContext | WebGL2RenderingContext) => {
  const names = gl.getExtension("WEBGL_debug_renderer_info");
  const name = names && gl.getParameter(names.UNMASKED_RENDERER_WEBGL);
  return /swiftshader|llvmpipe|basic render/i.test(String(name));
};

/** Builds the scene, draws the first frame, and then follows commands. */
export async function createEngine(
  canvas: OffscreenCanvas,
  options: SceneOptions,
  send: (event: SceneEvent) => void,
) {
  const { still } = options;
  let { viewport, industry } = options;
  /** What the visitor chose with the switch, once there is one. */
  let chosen: boolean | null = null;
  let picked = false;
  let power = isPowered(options.position, chosen);
  let quality = 0;

  applyDesignLook();
  const renderer = new WebGLRenderer({
    canvas,
    // The scene is smoothed in its own buffer, not on the canvas.
    antialias: false,
    failIfMajorPerformanceCaveat: !options.allowSoftware,
  });
  if (!options.allowSoftware && isSoftware(renderer.getContext())) {
    throw new Error("No graphics card");
  }
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const scene = new Scene();
  const view = createView(options.position);
  const clouds = await loadCloudTexture(
    new URL(CLOUDS, self.location.origin).href,
  );
  const post = createPost(renderer, scene, view.camera);
  const reflections = createReflections(renderer);
  scene.environment = reflections.texture;
  const world = createWorld({
    scene,
    view,
    reflections: reflections.texture,
    industry,
    power,
    still,
    clouds,
  });
  // Shaders depend on where they draw to, so compile them for that target.
  renderer.setRenderTarget(post.target);
  await renderer.compileAsync(scene, view.camera);
  renderer.setRenderTarget(null);

  // The first cloud picture goes to the graphics card now, not on scroll.
  renderer.initTexture(clouds);

  const pick = createPicker(view, world);
  let time = 0;
  let frame = 0;
  let lastReport = -99;
  let lastChange = 0;

  const setPower = (on: boolean) => {
    if (on === power) return;
    power = on;
    world.setPower(on, time);
  };
  const setIndustry = (index: number) => {
    lastChange = time;
    if (index === industry) return;
    industry = index;
    world.setIndustry(index, time);
  };

  /** The story throws the switch and shows one shop after another. */
  const guide = () => {
    const position = view.position();
    const powered = isPowered(position, chosen);
    if (powered !== power) {
      setPower(powered);
      send({ type: "power", on: powered });
    }
    if (still || !showNextShop({ time, changed: lastChange, position, picked }))
      return;
    setIndustry((industry + 1) % INDUSTRIES);
    send({ type: "industry", index: industry });
  };

  const step = (delta: number) => {
    time += delta;
    view.update(time, delta, still);
    guide();
    world.update(time, delta);
    if (!still && time - lastReport < REPORT_EVERY) return;
    lastReport = time;
    send({ type: "economy", level: world.level() });
  };

  const draw = () => {
    // Shadows move slowly enough to redraw them every other frame.
    renderer.shadowMap.autoUpdate = still;
    renderer.shadowMap.needsUpdate = frame % 2 === 0;
    frame += 1;
    post.grade(view.shot(), world.look.bloom, viewport.beside);
    post.render();
    send({ type: "frame" });
  };

  const resize = () => {
    const { width, height } = viewport;
    if (!width || !height) return;
    const levels = levelsFor(viewport);
    const level = levels[Math.min(quality, levels.length - 1)];
    if (!level) return;
    renderer.setPixelRatio(level.pixelRatio);
    renderer.setSize(width, height, false);
    const buffer = renderer.getDrawingBufferSize(new Vector2());
    post.resize(buffer.x, buffer.y, level.bloom);
    view.resize(viewport);
    step(0);
    draw();
  };

  const guard = createQualityGuard((steps) => {
    const last = levelsFor(viewport).length - 1;
    const next = Math.min(quality + steps, last);
    if (next === quality) return;
    quality = next;
    resize();
  });

  let last = performance.now();
  const animate = () => {
    const now = performance.now();
    const elapsed = (now - last) / 1000;
    last = now;
    guard(elapsed);
    step(Math.min(elapsed, MAX_STEP));
    draw();
  };

  resize();

  return (command: SceneCommand) => {
    switch (command.type) {
      case "power":
        chosen = command.on;
        setPower(command.on);
        break;
      case "industry":
        picked = true;
        setIndustry(command.index);
        break;
      case "resize":
        viewport = command.viewport;
        resize();
        return;
      case "travel":
        view.travel(command.position);
        break;
      case "aim":
        view.aim(command.x, command.y);
        return;
      case "hover":
      case "click": {
        const target = pick(command.x, command.y);
        const works = target !== "lever" || leverWorks(view.position());
        send({ type: command.type, target: works ? target : null });
        return;
      }
      case "draw":
        animate();
        return;
      case "seek":
        view.jump(command.position);
        while (time < command.time) step(1 / 60);
        step(0);
        draw();
        send({ type: "sought" });
        return;
    }
    if (still) {
      step(0);
      draw();
    }
  };
}
