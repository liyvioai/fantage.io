import { MathUtils, PerspectiveCamera } from "three";
import { fitInto } from "../../rooms";
import type { Viewport } from "../protocol";
import { lerp } from "./math";
import { between, SHOTS, type Shot, shotAt } from "./shots";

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
  /** On upright screens: for each stop, the units across and how far down. */
  let upright = SHOTS.map(({ subject }) => ({
    across: subject.width,
    down: 0,
  }));

  const uprightAt = (at: number) => {
    const { index, k } = between(at);
    const from = upright[index] ?? { across: 10, down: 0 };
    const to = upright[index + 1] ?? from;
    return {
      across: lerp(from.across, to.across, k),
      down: lerp(from.down, to.down, k),
    };
  };

  /** On a tablet held sideways the words need more of the width. */
  const crowding = () => Math.max(0, 1.55 / camera.aspect - 1);

  const frame = () => {
    const { width, height } = size;
    camera.aspect = width / height;
    camera.fov = shot.lens;
    const [right, down] = beside
      ? [shot.shift[0] * (1 + 1.6 * crowding()), shot.shift[1]]
      : [0, uprightAt(position).down];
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
      upright = SHOTS.map(({ subject }, i) => {
        const room = viewport.rooms[i] ?? { from: 0, to: height };
        const { across, middle } = fitInto(subject, room, width);
        return { across, down: middle / height - 0.5 };
      });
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

      let distance =
        shot.distance * (1 + 1.3 * crowding() * Math.min(1, shot.shift[0] * 5));
      if (!beside) {
        // Far enough back for the whole subject to fit next to the words.
        const half = Math.tan(MathUtils.degToRad(shot.lens / 2));
        distance = uprightAt(position).across / (2 * half * camera.aspect);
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
