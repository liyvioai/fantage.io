import { Mesh, type Object3D, SphereGeometry } from "three";
import type { Kit } from "./kit";
import { pick } from "./math";

/** The room under the street: floor, walls, light strips and server racks. */
export function buildMachineRoom(
  { rounded, panel, mats }: Kit,
  island: Object3D,
) {
  const { roomFloor, roomWall, graphite, graphiteLight, strips } = mats;
  const quarter = Math.PI / 2;
  panel(island, roomFloor, [6.98, 5.48], [0, -2.715, 0.25], [-quarter, 0]);
  panel(island, graphite, [6.98, 5.48], [0, -0.665, 0.25], [quarter, 0]);
  panel(island, roomWall, [6.98, 2.06], [0, -1.69, -2.485]);
  for (const side of [-1, 1]) {
    panel(
      island,
      roomWall,
      [5.48, 2.06],
      [side * 3.485, -1.69, 0.25],
      [0, -side * quarter],
    );
    rounded(
      island,
      strips[0],
      [0.06, 2, 0.06],
      [side * 3.43, -1.69, 2.9],
      0.025,
    );
    rounded(
      island,
      strips[1],
      [0.05, 0.04, 5.36],
      [side * 3.44, -2.69, 0.24],
      0.018,
    );
  }
  rounded(island, strips[2], [6.86, 0.04, 0.05], [0, -2.69, -2.44], 0.018);

  const ledShape = new SphereGeometry(0.022, 8, 6);
  for (const [i, x] of [-2.7, -1.35, 0, 1.35, 2.7].entries()) {
    rounded(island, graphite, [1.05, 0.62, 0.42], [x, -2.41, -2.2], 0.05);
    rounded(
      island,
      graphiteLight,
      [0.9, 0.025, 0.02],
      [x, -2.42, -1.985],
      0.008,
    );
    for (let k = 0; k < 4; k++) {
      const led = new Mesh(ledShape, pick(mats.leds, i + k));
      led.position.set(x - 0.38 + k * 0.1, -2.25, -1.985);
      island.add(led);
    }
  }
}
