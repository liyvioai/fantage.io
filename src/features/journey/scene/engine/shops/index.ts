import { type Box3, type Object3D, Vector3 } from "three";
import { bake } from "../bake";
import type { Kit } from "../kit";
import type { Puff } from "../smoke";
import { createClinic } from "./clinic";
import { createGym } from "./gym";
import { createHouse } from "./house";
import { createWarehouse } from "./logistics";
import { createShopKit, type ShopKit } from "./parts";
import { createRestaurant } from "./restaurant";
import { createBoutique } from "./retail";
import type { Shop } from "./types";

/** Where every shop stands on the island. */
export const SHOP = new Vector3(-0.05, 0, -1.3);

/** In the order of the industry chips. */
const BUILDERS = [
  createRestaurant,
  createBoutique,
  createClinic,
  createWarehouse,
  createHouse,
  createGym,
] as const;

export type PlacedShop = Shop & {
  /** The box around each solid part, in the shop's own space. */
  solids: readonly Box3[];
};

function place(
  build: (kit: ShopKit) => Shop,
  kit: ShopKit,
  island: Object3D,
): PlacedShop {
  const shop = build(kit);
  const moving = [...shop.rigid, ...shop.posed];
  const solids = bake(shop.group, moving);
  for (const part of shop.rigid) bake(part, moving);
  shop.group.position.copy(SHOP);
  shop.group.visible = false;
  island.add(shop.group);
  return { ...shop, solids };
}

export function buildShops(kit: Kit, island: Object3D, puff: Puff) {
  const shopKit = createShopKit(kit, (x, y, z, time, options) =>
    puff(x + SHOP.x, y + SHOP.y, z + SHOP.z, time, options),
  );
  return BUILDERS.map((build) => place(build, shopKit, island));
}
