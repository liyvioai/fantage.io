import { MathUtils, PerspectiveCamera } from "three";
import type { Viewport } from "../protocol";
import { type Shot, shotAt } from "./shots";

/** How fast the camera catches up with the scrollbar, per second. */
const CATCH_UP = 4.2;

/** The camera: travels along the shots, and follows the pointer a little. */
export function createView(start: number) {
  const camera = new PerspectiveCamera(34, 1.6, 0.1, 400);
  const pointer = { x: 0, y: 0 };
  const eased = { x: 0, y: 0 };
  const size = { width: 1, height: 1 };
  let beside = true;
  let goal = start;
  let position = start;
  let shot: Shot = shotAt(start);

  const frame = () => {
    const { width, height } = size;
    camera.aspect = width / height;
    camera.fov = shot.lens;
    const [right, down] = beside ? shot.shift : [0, shot.upright[0]];
    camera.setViewOffset(
      width,
      height,
      -right * width,
      -down * height,
      width,
      height,
    );
  };

  return {
    camera,
    position: () => position,
    shot: () => shot,

    /** Both from -1 to 1, measured over the window. */
    aim(x: number, y: number) {
      pointer.x = x;
      pointer.y = y;
    },

    travel(to: number) {
      goal = to;
    },

    /** Without the ride: for the first frame, posters and reduced motion. */
    jump(to: number) {
      goal = to;
      position = to;
    },

    resize({ width, height, ...viewport }: Viewport) {
      size.width = width;
      size.height = height;
      beside = viewport.beside;
    },

    update(time: number, delta: number, still: boolean) {
      const step = still ? 1 : 1 - Math.exp(-delta * CATCH_UP);
      position += (goal - position) * step;
      if (Math.abs(goal - position) < 0.0005) position = goal;
      shot = shotAt(position);
      frame();

      const follow = still ? 0 : 1 - 0.955 ** (delta * 60);
      eased.x += (pointer.x - eased.x) * follow;
      eased.y += (pointer.y - eased.y) * follow;
      const drift = still ? 0 : Math.sin(time * 0.13) * 0.014;
      const turn = shot.turn + eased.x * 0.05 + drift;
      const tilt = shot.tilt - eased.y * 0.018;

      let { distance } = shot;
      if (!beside) {
        // Far enough back for the whole subject to fit across the screen.
        const half = Math.tan(MathUtils.degToRad(shot.lens / 2));
        distance = Math.max(
          distance * 0.8,
          shot.upright[1] / (2 * half * camera.aspect),
        );
      }
      const [x, y, z] = shot.at;
      camera.position.set(
        x + distance * Math.cos(tilt) * Math.sin(turn),
        y + distance * Math.sin(tilt),
        z + distance * Math.cos(tilt) * Math.cos(turn),
      );
      camera.lookAt(x, y, z);
      camera.updateMatrixWorld();
    },
  };
}

export type View = ReturnType<typeof createView>;
