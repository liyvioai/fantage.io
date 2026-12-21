import {
  NoToneMapping,
  PCFShadowMap,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
} from "three";
import type { SceneCommand, SceneEvent, SceneOptions } from "../protocol";
import { createAnchors } from "./anchors";
import { createReflections } from "./lights";
import { applyDesignLook } from "./look";
import { createPicker } from "./picking";
import { createPost } from "./post";
import { createQualityGuard } from "./quality";
import { tourStep } from "./tour";
import { createView } from "./view";
import { createWorld } from "./world";

const MAX_PIXEL_RATIO = 1.75;
const MIN_PIXEL_RATIO = 0.75;
const INDUSTRIES = 6;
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
  const touched = { ...options.touched };
  let { viewport, power, industry } = options;
  let maxPixelRatio = MAX_PIXEL_RATIO;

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
  const view = createView(scene);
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
    send,
  });
  // Shaders depend on where they draw to, so compile them for that target.
  renderer.setRenderTarget(post.target);
  await renderer.compileAsync(scene, view.camera);
  renderer.setRenderTarget(null);

  const anchors = createAnchors(view, world);
  const pick = createPicker(view, world);
  let time = 0;
  let scroll = 0;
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

  const guide = () => {
    const step = tourStep({ time, changed: lastChange, power, touched });
    if (step === "power-on") {
      setPower(true);
      send({ type: "power", on: true });
    } else if (step === "next-industry") {
      setIndustry((industry + 1) % INDUSTRIES);
      send({ type: "industry", index: industry });
    }
  };

  const step = (delta: number) => {
    time += delta;
    if (!still) guide();
    view.update(time, delta, scroll, still);
    world.update(time, delta);
    if (!still && time - lastReport < REPORT_EVERY) return;
    lastReport = time;
    send({ type: "economy", level: world.level() });
    send({ type: "reach", people: world.city.people() });
  };

  const draw = () => {
    // Shadows move slowly enough to redraw them every other frame.
    renderer.shadowMap.autoUpdate = still;
    renderer.shadowMap.needsUpdate = frame % 2 === 0;
    frame += 1;
    post.render();
    send({ type: "frame", frame: anchors.read(time) });
  };

  const resize = () => {
    const { width, height, pixelRatio } = viewport;
    if (!width || !height) return;
    const ratio = Math.min(pixelRatio, maxPixelRatio);
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    const buffer = renderer.getDrawingBufferSize(
      world.city.uniforms.uRes.value,
    );
    post.resize(buffer.x, buffer.y);
    view.resize(viewport);
    world.city.fitStage(viewport.beside, ratio);
    anchors.invalidate();
    step(0);
    draw();
  };

  /** Fewer pixels first, then no bloom, then fewer pixels again. */
  const guard = createQualityGuard(() => {
    if (Math.min(viewport.pixelRatio, maxPixelRatio) > 1) maxPixelRatio = 1;
    else if (post.dropBloom()) return;
    else maxPixelRatio = MIN_PIXEL_RATIO;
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
        touched.power = true;
        setPower(command.on);
        break;
      case "industry":
        touched.industry = true;
        setIndustry(command.index);
        break;
      case "resize":
        viewport = command.viewport;
        resize();
        return;
      case "scroll":
        scroll = command.y;
        break;
      case "aim":
        view.aim(command.x, command.y);
        return;
      case "hover":
      case "click":
        send({ type: command.type, target: pick(command.x, command.y) });
        return;
      case "draw":
        animate();
        return;
      case "seek":
        while (time < command.time) step(1 / 60);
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
