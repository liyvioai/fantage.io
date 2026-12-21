import {
  AdditiveBlending,
  Mesh,
  MeshBasicMaterial,
  type Object3D,
  RingGeometry,
  SphereGeometry,
  type Vector3,
} from "three";
import type { Kit } from "./kit";

/** Bright points that carry a message through the conduits. */
export function createPulses({ glow }: Kit, island: Object3D) {
  const shape = new SphereGeometry(0.06, 16, 12);
  const material = new MeshBasicMaterial({ color: "#D1FAE5" });
  const pulses = Array.from({ length: 10 }, () => {
    const mesh = new Mesh(shape, material);
    mesh.add(glow("#34D399", 0.6, 0.9));
    mesh.visible = false;
    island.add(mesh);
    return mesh;
  });
  return {
    take() {
      const free = pulses.find((pulse) => !pulse.visible);
      if (free) free.visible = true;
      return free ?? null;
    },
  };
}

/** A ring that spreads from the shop door with every sale. */
export function createDoorRings(island: Object3D) {
  const shape = new RingGeometry(0.15, 0.19, 48);
  const rings = [0, 1, 2, 3].map(() => {
    const material = new MeshBasicMaterial({
      color: "#34D399",
      transparent: true,
      opacity: 0,
      blending: AdditiveBlending,
      depthWrite: false,
    });
    const mesh = new Mesh(shape, material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.visible = false;
    island.add(mesh);
    return { mesh, material, start: -99 };
  });

  return {
    ring(door: Vector3, time: number) {
      const oldest = rings.reduce((a, b) => (a.start < b.start ? a : b));
      oldest.start = time;
      oldest.mesh.position.set(door.x, 0.115, door.z);
    },
    clear() {
      for (const ring of rings) ring.start = -99;
    },
    update(time: number) {
      for (const { mesh, material, start } of rings) {
        const age = (time - start) / 0.9;
        mesh.visible = age >= 0 && age <= 1;
        mesh.scale.setScalar(1 + age * 2.4);
        material.opacity = 0.9 * (1 - age);
      }
    },
  };
}
