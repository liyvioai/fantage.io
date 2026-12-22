import { Color, Group, type Scene, type Texture, Vector3 } from "three";
import { hourAt, stopIndex } from "../../stops";
import { bake } from "./bake";
import { createCustomers } from "./customers";
import { buildIsland } from "./island";
import { createKit } from "./kit";
import { lightUp } from "./lamps";
import { createLever } from "./lever";
import { createLights } from "./lights";
import { buildMachineRoom } from "./machine-room";
import { createCore, createMachines } from "./machines";
import { createMaterials } from "./materials";
import { clamp01, smooth } from "./math";
import { createOutreach } from "./outreach";
import { createPower } from "./power";
import { buildShops, SHOP } from "./shops";
import { createShopStage } from "./shops/stage";
import { createDoorRings, createPulses } from "./signals";
import { createClouds } from "./sky/clouds";
import { createLook } from "./sky/looks";
import { createSky } from "./sky/sky";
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
  clouds: Texture;
  industry: number;
  power: boolean;
  /** One finished frame instead of an animation. */
  still: boolean;
};

/** The last six months in a still frame: with Fantage, and without. */
const FINISHED = {
  on: { profits: [4, 7, 11, 16, 20, 20], level: 1 },
  off: { profits: [4, 3, 2, 0, -2, -3], level: -0.15 },
};

/** The camera passes the six machines between these two positions. */
const FIRST_MACHINE = stopIndex("machines") - 0.4;
const LAST_MACHINE = stopIndex("machines-3") + 0.4;
/** Seconds between two jobs of the machine in front of the camera. */
const WORK_EVERY = 2.2;

const SHOP_GLOW = new Color("#FFB875");
const ROOM_GLOW = new Color("#14B88A");

/** 1 at the start, then fades. */
const fade = (elapsed: number, speed: number) =>
  Math.exp(-Math.max(0, elapsed) * speed);

/** Builds everything in the scene and moves it, frame by frame. */
export function createWorld(options: Options) {
  const { scene, view, still } = options;
  const { camera } = view;
  const mats = createMaterials(options.reflections);
  const kit = createKit(mats);
  const lights = createLights(scene);
  const look = createLook();
  const sky = createSky(scene, camera, look.now);
  const clouds = createClouds(scene, camera, look.now, options.clouds);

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

  let level = 0;
  let antennaAt = -99;
  let coreAt = -99;
  let sales = 0;
  let nextWork = 0;
  let lastMachine = -1;
  const door = new Vector3();

  const customers = createCustomers({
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
        const machine = machines[index];
        if (!machine) return;
        const { x, y, z } = machine.position;
        const from = new Vector3(x, y + machine.top * 0.75, z + 0.12);
        vault.mint(from, time);
      },
      onSale(time) {
        const shop = stage.current();
        door.copy(shop.door).add(SHOP);
        rings.ring(door, time);
        shop.onSale(time);
        vault.pour(door, time);
        sales += 1;
        if (shop.exit && sales % 2 === 0) walkers.send(time, door, shop.exit);
      },
    },
  });

  const outreach = createOutreach({
    kit,
    scene,
    camera,
    island,
    onArrive: customers.reply,
  });

  const tintWindow = () => {
    lights.shopWindow.color.set(stage.current().light);
  };
  tintWindow();

  /** The machine the camera passes keeps itself busy. */
  const workInView = (time: number) => {
    const along =
      (view.position() - FIRST_MACHINE) / (LAST_MACHINE - FIRST_MACHINE);
    if (along < 0 || along >= 1 || !power.on()) return;
    const index = Math.floor(along * machines.length);
    if (index === lastMachine && time < nextWork) return;
    lastMachine = index;
    nextWork = time + WORK_EVERY;
    machines[index]?.start(time);
  };

  return {
    vault,
    machines,
    look: look.now,
    islandPosition: island.position,
    shop: stage.current,
    /** How well the business does: -0.3 to 1. */
    level: () => level,

    setPower(on: boolean, time: number) {
      lever.grab();
      power.set(on, still ? -99 : time);
    },

    setIndustry(index: number, time: number) {
      stage.show(index, time, still);
      walkers.clear();
      rings.clear();
      tintWindow();
    },

    update(time: number, delta: number) {
      power.tick(time);
      const on = power.on();
      const since = power.since();
      const { lit } = power;

      const hour = hourAt(view.position());
      const night = 1 - smooth((hour - 29.8) / 1.1);
      look.at(hour);
      lights.follow(look.now);
      const { deck, part } = view.shot();
      clouds.shop.copy(SHOP_GLOW).multiplyScalar(0.55 * night);
      clouds.room.copy(ROOM_GLOW).multiplyScalar(0.7 * lit(0.55) * night);
      clouds.update(still ? 0 : time, deck, part);
      sky.update(still ? 0 : time);

      island.position.y = still ? 0 : Math.sin(time * 0.55) * 0.05;
      mats.islandPosition.value.copy(island.position);
      const shop = stage.current();
      door.copy(shop.door).add(SHOP);

      if (still) {
        const finished = on ? FINISHED.on : FINISHED.off;
        level = finished.level;
        vault.freeze(finished.profits);
      } else {
        outreach.update(time, shop, on);
        customers.update(time, shop, on);
        walkers.update(time, door, on);
        rings.update(time);
        traffic.update(time);
        soil(time);
        workInView(time);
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
        window: shop.lightStrength * clamp01(0.3 + night),
      });
    },
  };
}

export type World = ReturnType<typeof createWorld>;
