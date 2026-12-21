import { Group, type Scene, type Texture, Vector3 } from "three";
import type { SceneEvent } from "../protocol";
import { bake } from "./bake";
import { createCity } from "./city";
import { createComets, signalMaterial } from "./city/comets";
import { createRoutes } from "./city/routes";
import { createSight } from "./city/sight";
import { buildIsland } from "./island";
import { createKit } from "./kit";
import { lightUp } from "./lamps";
import { createLever } from "./lever";
import { createLights } from "./lights";
import { buildMachineRoom } from "./machine-room";
import { createCore, createMachines } from "./machines";
import { createMaterials } from "./materials";
import { createMessages } from "./messages";
import { createPower } from "./power";
import { buildShops, SHOP } from "./shops";
import { createShopStage } from "./shops/stage";
import { createDoorRings, createPulses } from "./signals";
import { createSmoke } from "./smoke";
import { createSoil } from "./soil";
import { buildStreet, createTraffic } from "./street";
import { createVault } from "./vault";
import type { View } from "./view";
import { createWalkers } from "./walkers";

type Options = {
  scene: Scene;
  view: View;
  reflections: Texture;
  industry: number;
  power: boolean;
  /** One finished frame instead of an animation. */
  still: boolean;
  send: (event: SceneEvent) => void;
};

/** The last six months in the still frame: with Fantage, and without. */
const FINISHED = {
  on: { profits: [4, 7, 11, 16, 20, 20], level: 1 },
  off: { profits: [4, 3, 2, 0, -2, -3], level: -0.15 },
};

/** 1 at the start, then fades. */
const fade = (elapsed: number, speed: number) =>
  Math.exp(-Math.max(0, elapsed) * speed);

/** Builds everything in the scene and moves it, frame by frame. */
export function createWorld(options: Options) {
  const { scene, view, still, send } = options;
  const { camera } = view;
  const mats = createMaterials(options.reflections);
  const kit = createKit(mats);
  const lights = createLights(scene);
  const island = new Group();
  scene.add(island);
  buildIsland(kit, island);
  buildMachineRoom(kit, island);
  buildStreet(kit, island, lights.street);
  const machines = createMachines(kit, island);
  const core = createCore(kit, island);
  const vault = createVault(kit, island);
  const power = createPower(options.power);
  const lever = createLever(kit, island, options.power);
  const traffic = createTraffic(kit, island);
  const walkers = createWalkers(kit, island);

  bake(island, [
    lever.group,
    core.orbit,
    ...traffic.cars,
    ...walkers.people,
    ...vault.moving,
    ...machines.map(({ group }) => group),
  ]);

  const smoke = createSmoke(island);
  const soil = createSoil(island);
  const pulses = createPulses(kit, island);
  const rings = createDoorRings(island);
  const shops = buildShops(kit, island, smoke.puff);
  const stage = createShopStage(shops, smoke, options.industry);

  const city = createCity(scene);
  const canSee = createSight(
    camera,
    island.position,
    () => stage.current().solids,
    city.uniforms.uFadeX.value,
  );
  const signals = signalMaterial(city);
  const comets = createComets(scene, city, signals, canSee);
  const routes = createRoutes(scene, city, signals, canSee, camera);

  let level = 0;
  let antennaAt = -99;
  let coreAt = -99;
  let nextComet = 0;
  let sales = 0;
  let activeMachine = 0;
  const door = new Vector3();
  const antenna = new Vector3();

  const messages = createMessages({
    kit,
    scene,
    camera,
    island,
    machines,
    pulses,
    events: {
      onAntenna(time) {
        antennaAt = time;
      },
      onCore(time) {
        coreAt = time;
      },
      onMachine(index, time) {
        activeMachine = index;
        const machine = machines[index];
        if (machine) {
          const { x, y, z } = machine.position;
          const from = new Vector3(x, y + machine.top * 0.75, z + 0.12);
          vault.mint(from, time);
        }
        send({ type: "machine", index });
      },
      onMissed() {
        send({ type: "message", answered: false });
      },
      onSale(time) {
        const shop = stage.current();
        door.copy(shop.door).add(SHOP);
        rings.ring(door, time);
        shop.onSale(time);
        sales += 1;
        if (shop.exit && sales % 2 === 0) walkers.send(time, door, shop.exit);
        send({ type: "message", answered: true });
      },
    },
  });

  const tintWindow = () => {
    lights.shopWindow.color.set(stage.current().light);
  };
  tintWindow();

  return {
    vault,
    machines,
    city,
    islandPosition: island.position,
    shop: stage.current,
    activeMachine: () => activeMachine,
    /** How well the business does: -0.3 to 1. */
    level: () => level,
    /** How bright the machine room is. */
    power: () => power.lit(0.6),

    setPower(on: boolean, time: number) {
      lever.grab();
      power.set(on, still ? -99 : time);
    },

    setIndustry(index: number, time: number) {
      stage.show(index, time, still);
      walkers.clear();
      rings.clear();
      routes.clear();
      tintWindow();
    },

    update(time: number, delta: number) {
      power.tick(time);
      const on = power.on();
      const since = power.since();
      const { lit } = power;

      island.position.y = still ? 0 : Math.sin(time * 0.55) * 0.05;
      mats.islandPosition.value.copy(island.position);
      const shop = stage.current();
      door.copy(shop.door).add(SHOP);

      if (still) {
        const finished = on ? FINISHED.on : FINISHED.off;
        level = finished.level;
        vault.freeze(finished.profits);
      } else {
        messages.update(time, shop, on);
        walkers.update(time, door, on);
        rings.update(time);
        traffic.update(time);
        soil(time);
        level = vault.levelAt(time, on);
      }
      vault.update(time, on, still);
      stage.update(time, still);
      smoke.update(time);

      const coreBeat = fade(time - coreAt, 5);
      lever.update(time, on, since, still);
      core.update(time, still ? 0 : delta, lit(0.55), coreBeat);
      for (const machine of machines) {
        machine.update(time, still ? 0 : delta, lit);
      }
      lightUp(mats, lights, power, time, {
        antenna: fade(time - antennaAt, 6),
        core: coreBeat,
        gold: vault.gold(),
        window: shop.lightStrength,
      });

      city.update(time, delta, level, on, still);
      if (still) return;
      antenna.copy(shop.antenna).add(SHOP).add(island.position);
      const outreach = routes.update(time, delta, antenna, on, since, () => {
        antennaAt = time;
      });
      if (on && time >= nextComet) {
        if (comets.send(time)) antennaAt = time;
        const pace = 0.25 + 0.75 * outreach;
        nextComet = time + (0.16 + Math.random() * 0.26) / pace;
      }
      comets.update(time);
    },
  };
}

export type World = ReturnType<typeof createWorld>;
