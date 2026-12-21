import {
  BufferAttribute,
  BufferGeometry,
  type Object3D,
  Points,
  PointsMaterial,
} from "three";

const COUNT = 46;
const TOP = -5.35;
const DROP = 2.2;

/** Crumbs of soil that trickle off the underside of the island. */
export function createSoil(island: Object3D) {
  const position = new BufferAttribute(new Float32Array(COUNT * 3), 3);
  const crumbs = Array.from({ length: COUNT }, (_, i) => {
    position.setX(i, (Math.random() - 0.5) * 6.4);
    position.setZ(i, (Math.random() - 0.5) * 4.4 - 0.1);
    return { offset: Math.random(), speed: 0.12 + Math.random() * 0.16 };
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", position);
  const points = new Points(
    geometry,
    new PointsMaterial({
      color: "#7A6A58",
      size: 0.03,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    }),
  );
  points.frustumCulled = false;
  island.add(points);

  return (time: number) => {
    for (const [i, { offset, speed }] of crumbs.entries()) {
      position.setY(i, TOP - ((offset + time * speed) % 1) * DROP);
    }
    position.needsUpdate = true;
  };
}
