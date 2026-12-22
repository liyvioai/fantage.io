import {
  BoxGeometry,
  type BufferGeometry,
  Color,
  InstancedMesh,
  type Material,
  MeshPhysicalMaterial,
  Object3D,
  type PerspectiveCamera,
  type Scene,
  SphereGeometry,
  Vector3,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { Kit } from "./kit";
import { clamp01, outBack, smooth } from "./math";
import { SHOP } from "./shops";
import type { Shop } from "./shops/types";

/** Seconds from the roof to a customer in the clouds. */
const FLY = 2.3;
/** Seconds between two messages, and between those of the first burst. */
const EVERY = 0.36;
const BURST_EVERY = 0.14;
const BURST = 7;
const MOST = 14;
/** The dots behind a message, and the seconds between them. */
const TRAIL = 7;
const TRAIL_GAP = 0.055;
/** Each message leaves in another direction than the one before it. */
const GOLDEN = 0.618034;

const WIDTH = 0.5;
const HEIGHT = 0.33;
const DEPTH = 0.05;

type Message = { from: Vector3; over: Vector3; to: Vector3; start: number };

type Options = {
  kit: Kit;
  scene: Scene;
  camera: PerspectiveCamera;
  island: Object3D;
  /** A message has reached somebody at this place. */
  onArrive(place: Vector3): void;
};

/** The two edges of the flap, on the front and on the back. */
function createFlap() {
  const reach = WIDTH / 2;
  const drop = HEIGHT * 0.58;
  const angle = Math.atan2(drop, reach);
  const sides = [-1, 1].map((side) => {
    const edge = new BoxGeometry(Math.hypot(reach, drop), 0.032, DEPTH + 0.016);
    edge.rotateZ(side * angle);
    edge.translate((side * reach) / 2, HEIGHT / 2 - drop / 2, 0);
    return edge;
  });
  return mergeGeometries(sides);
}

/**
 * Outreach: with Fantage the business writes first. Letters fly from the roof
 * into the clouds, and a customer comes back from where they land.
 */
export function createOutreach(options: Options) {
  const { kit, scene, camera, island, onArrive } = options;
  const paper = new MeshPhysicalMaterial({
    color: new Color("#EDEAE3"),
    roughness: 0.38,
    clearcoat: 0.7,
    clearcoatRoughness: 0.25,
  });
  const add = (shape: BufferGeometry, material: Material, most: number) => {
    const mesh = new InstancedMesh(shape, material, most);
    mesh.count = 0;
    mesh.frustumCulled = false;
    scene.add(mesh);
    return mesh;
  };
  const { token } = kit.mats;
  const letters = add(new BoxGeometry(WIDTH, HEIGHT, DEPTH), token, MOST);
  const flaps = add(createFlap(), paper, MOST);
  const dots = add(new SphereGeometry(0.045, 10, 8), token, MOST * TRAIL);

  const messages = new Set<Message>();
  const dummy = new Object3D();
  let next = 0;
  let burst = 0;
  let sent = 0;
  let wasOn = false;

  const send = (time: number, shop: Shop) => {
    if (messages.size >= MOST) return;
    sent += 1;
    // The same ring of clouds that the customers rise out of.
    const angle = -0.55 + ((sent * GOLDEN) % 1) * 4.1;
    const radius = 8 + Math.random() * 3;
    const from = shop.antenna.clone().add(SHOP).add(island.position);
    from.y += 0.14;
    const to = new Vector3(
      SHOP.x + Math.cos(angle) * radius,
      -1.4 + Math.random() * 1.6,
      SHOP.z - Math.sin(angle) * radius * 0.8,
    );
    const over = from.clone().lerp(to, 0.45);
    over.y = from.y + 1.5;
    messages.add({ from, over, to, start: time });
  };

  const place = ({ from, over, to }: Message, k: number) =>
    dummy.position
      .copy(from)
      .multiplyScalar((1 - k) ** 2)
      .addScaledVector(over, 2 * (1 - k) * k)
      .addScaledVector(to, k * k);

  /** Quick off the roof, and slower where it lands. */
  const along = (elapsed: number) => {
    const k = clamp01(elapsed / FLY);
    return k * (1.35 - 0.35 * k);
  };

  const draw = (message: Message, elapsed: number) => {
    place(message, along(elapsed));
    dummy.lookAt(camera.position);
    dummy.rotateZ(Math.sin(elapsed * 3 + message.to.x) * 0.16);
    dummy.rotateY(Math.sin(elapsed * 2.4 + message.to.z) * 0.4);
    const grown = outBack(elapsed / 0.3);
    const left = 1 - smooth((elapsed - FLY + 0.3) / 0.3);
    dummy.scale.setScalar(Math.max(0.001, grown * left));
    dummy.updateMatrix();
    letters.setMatrixAt(letters.count, dummy.matrix);
    flaps.setMatrixAt(flaps.count, dummy.matrix);
    letters.count += 1;
    flaps.count += 1;

    dummy.rotation.set(0, 0, 0);
    for (let i = 1; i <= TRAIL; i++) {
      const before = elapsed - 0.06 - i * TRAIL_GAP;
      if (before <= 0) break;
      place(message, along(before));
      dummy.scale.setScalar(Math.max(0.001, (1 - i / (TRAIL + 1)) * left));
      dummy.updateMatrix();
      dots.setMatrixAt(dots.count, dummy.matrix);
      dots.count += 1;
    }
  };

  const update = (time: number, shop: Shop, on: boolean) => {
    if (on && !wasOn) {
      burst = BURST;
      next = time + 0.35;
    }
    wasOn = on;
    if (on && time >= next) {
      send(time, shop);
      burst = Math.max(0, burst - 1);
      next = time + (burst ? BURST_EVERY : EVERY);
    }

    for (const mesh of [letters, flaps, dots]) mesh.count = 0;
    for (const message of messages) {
      const elapsed = time - message.start;
      if (elapsed < FLY) {
        draw(message, elapsed);
        continue;
      }
      messages.delete(message);
      if (on) onArrive(message.to);
    }
    for (const mesh of [letters, flaps, dots]) {
      mesh.instanceMatrix.needsUpdate = true;
    }
  };

  return { update };
}
