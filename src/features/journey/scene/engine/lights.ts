import {
  Color,
  type ColorRepresentation,
  DirectionalLight,
  DoubleSide,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  PMREMGenerator,
  PointLight,
  Scene,
  SpotLight,
  type WebGLRenderer,
} from "three";
import { LIGHT, RAW_COLOR } from "./look";
import type { Vec3 } from "./math";
import type { Look } from "./sky/looks";

/** What shiny surfaces reflect: a dark studio with four softboxes. */
export function createReflections(renderer: WebGLRenderer) {
  const studio = new Scene();
  studio.background = new Color("#030404");

  const softbox = (
    size: readonly [number, number],
    position: Vec3,
    rotation: Vec3,
    strength: number,
    color: ColorRepresentation = "#FFFFFF",
  ) => {
    const material = new MeshBasicMaterial({
      color: new Color(color).multiplyScalar(strength),
      side: DoubleSide,
    });
    material.defines = RAW_COLOR;
    const box = new Mesh(new PlaneGeometry(...size), material);
    box.position.set(...position);
    box.rotation.set(...rotation);
    studio.add(box);
  };
  softbox([10, 3], [0, 9, 2], [Math.PI / 2, 0, 0], 2);
  softbox([3, 8], [-10, 3, 3], [0, Math.PI / 2, 0], 0.9, "#BFD4FF");
  softbox([3, 8], [10, 3, 0], [0, -Math.PI / 2, 0], 0.8, "#FFE6C7");
  softbox([8, 1.2], [0, 1, -10], [0, 0, 0], 1, "#10B981");

  const generator = new PMREMGenerator(renderer);
  const target = generator.fromScene(studio, 0.04);
  generator.dispose();
  studio.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    object.geometry.dispose();
    object.material.dispose();
  });
  return target;
}

function lamp(
  scene: Scene,
  color: ColorRepresentation,
  intensity: number,
  range: number,
  position: Vec3 = [0, 0, 0],
) {
  const light = new PointLight(color, intensity * LIGHT, range, 2);
  light.position.set(...position);
  scene.add(light);
  return light;
}

/** Sun or moon, warm practical lamps, and the emerald system light below. */
export function createLights(scene: Scene) {
  const air = new HemisphereLight();

  const key = new SpotLight("#FFFFFF", 1, 64, 0.45, 0.9, 1);
  key.position.set(6.5, 16, 10.5);
  key.target.position.set(0.2, -1.4, 0);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  key.shadow.camera.near = 8;
  key.shadow.camera.far = 42;
  scene.add(key, key.target);

  /** From behind: the last sun, the moon, then the first sun. */
  const rim = new DirectionalLight();
  rim.position.set(-9, 11, -10);
  const fill = new DirectionalLight("#E4ECFF", 0.16 * LIGHT);
  fill.position.set(-10, 2, 9);
  scene.add(air, rim, fill);

  /** The hour of the day falls on the island. */
  const follow = (look: Look) => {
    key.color.copy(look.key.color);
    key.intensity = look.key.power * LIGHT;
    rim.color.copy(look.rim.color);
    rim.intensity = look.rim.power * LIGHT;
    air.color.copy(look.air.color);
    air.groundColor.copy(look.airGround);
    air.intensity = look.air.power * LIGHT;
  };

  return {
    follow,
    machineRoom: [
      lamp(scene, "#D2FFEE", 0, 6.5, [-1.9, -1.1, 1.7]),
      lamp(scene, "#D2FFEE", 0, 6.5, [1.9, -1.1, 1.7]),
    ],
    core: lamp(scene, "#10B981", 0, 4.5, [0, -1.5, 1.3]),
    street: [
      lamp(scene, "#FFC88A", 1.4, 5.5),
      lamp(scene, "#FFC88A", 1.2, 5),
    ] as const,
    shopWindow: lamp(scene, "#FFC98F", 0.5, 4.4, [0, 0.85, 0.75]),
    vault: lamp(scene, "#FFC56E", 0.5, 6, [0.4, -3.45, 2.75]),
  };
}

export type Lights = ReturnType<typeof createLights>;
