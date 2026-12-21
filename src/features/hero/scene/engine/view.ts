import { Fog, PerspectiveCamera, type Scene, Vector3 } from "three";
import type { Viewport } from "../protocol";
import { clamp01 } from "./math";

const BACKGROUND = "#0A0C0D";
const TARGET = new Vector3(0.25, -1.8, 0);

/** The camera: follows the pointer a little and moves closer on scroll. */
export function createView(scene: Scene) {
  const camera = new PerspectiveCamera(24, 1.6, 0.1, 200);
  const fog = new Fog(BACKGROUND, 28, 56);
  scene.fog = fog;
  scene.background = fog.color;

  const pointer = { x: 0, y: 0 };
  const eased = { x: 0, y: 0 };
  const size = { width: 1, height: 1 };
  const point = new Vector3();
  /** The copy is on the left of the island, not above it. */
  let beside = true;

  return {
    camera,

    /** Both from -1 to 1, measured over the window. */
    aim(x: number, y: number) {
      pointer.x = x;
      pointer.y = y;
    },

    resize({ width, height, ...viewport }: Viewport) {
      size.width = width;
      size.height = height;
      beside = viewport.beside;
      camera.aspect = width / height;
      // Beside the copy, the island sits to the right of the middle.
      if (beside) {
        camera.setViewOffset(width, height, -0.2 * width, 0, width, height);
      } else {
        camera.clearViewOffset();
      }
      camera.updateProjectionMatrix();
    },

    update(time: number, delta: number, scroll: number, still: boolean) {
      const follow = still ? 0 : 1 - 0.955 ** (delta * 60);
      eased.x += (pointer.x - eased.x) * follow;
      eased.y += (pointer.y - eased.y) * follow;
      const near = clamp01(scroll / 700);
      let distance =
        32 * Math.max(1, (1000 / Math.max(size.height, 500)) ** 0.4);
      let targetY = TARGET.y;
      if (!beside) {
        // Far enough for the island's width, and for the roof on tablets.
        distance = Math.max(36, 9.6 / (0.4252 * camera.aspect));
        targetY = -3.6;
      }
      distance *= 1 - 0.12 * near;
      const drift = still ? 0 : Math.sin(time * 0.13) * 0.02;
      const turn = 0.26 + eased.x * 0.09 + drift;
      const height = 0.33 - eased.y * 0.035 - near * 0.05;
      camera.position.set(
        TARGET.x + distance * Math.cos(height) * Math.sin(turn),
        targetY + distance * Math.sin(height),
        TARGET.z + distance * Math.cos(height) * Math.cos(turn),
      );
      camera.lookAt(TARGET.x, targetY - near * 0.4, TARGET.z);
      camera.updateMatrixWorld();
      fog.near = distance + 1;
      fog.far = distance + 30;
    },

    /** Where a point in the world is on the stage, in CSS pixels. */
    toStage(x: number, y: number, z: number) {
      point.set(x, y, z).project(camera);
      return {
        x: (point.x * 0.5 + 0.5) * size.width,
        y: (-point.y * 0.5 + 0.5) * size.height,
      };
    },
  };
}

export type View = ReturnType<typeof createView>;
