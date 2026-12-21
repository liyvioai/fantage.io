import { Group, Mesh, TorusGeometry, Vector3 } from "three";
import type { ShopKit } from "./parts";
import type { Shop } from "./types";

/** Clinic: white, a glass stair tower, a lit red cross and an ambulance. */
export function createClinic(kit: ShopKit): Shop {
  const {
    block,
    rounded,
    cylinder,
    sphere,
    matte,
    carPaint,
    wallFace,
    framedWindow,
    glow,
    person,
    shrub,
    wheel,
    antenna,
    cornerRun,
    plinth,
    glassPane,
    mats,
  } = kit;
  const shop = new Group();
  const width = 3.3,
    depth = 1.9,
    ground = 1.12,
    upper = 0.98,
    front = depth / 2,
    base = 0.1;
  const upperY = base + ground,
    top = upperY + upper,
    roof = top + 0.05;
  plinth(shop, width, depth, mats.concrete);
  block(
    shop,
    mats.white,
    [width, ground + upper, depth * 0.55],
    [0, base + (ground + upper) / 2, -depth * 0.225],
  );
  block(
    shop,
    mats.white,
    [width, upper, depth * 0.45],
    [0, upperY + upper / 2, depth * 0.275],
  );
  block(
    shop,
    mats.white,
    [0.14, ground, depth * 0.45],
    [-width / 2 + 0.07, base + ground / 2, depth * 0.275],
  );
  block(
    shop,
    mats.white,
    [0.9, ground, depth * 0.45],
    [width / 2 - 0.45, base + ground / 2, depth * 0.275],
  );
  rounded(
    shop,
    mats.white,
    [width + 0.08, 0.06, depth + 0.08],
    [0, top + 0.02, 0],
    0.012,
  );
  const glassZ = front - 0.07;
  rounded(
    shop,
    mats.interior("#8EA6B8"),
    [2.25, ground - 0.04, 0.03],
    [-0.38, base + ground / 2, depth * 0.05 + 0.02],
    0.01,
  );
  block(
    shop,
    matte("#C9CDC9", 0.5),
    [2.25, 0.02, glassZ - 0.08],
    [-0.38, base + 0.01, (glassZ + 0.08) / 2],
  );
  glassPane(shop, [2.25, ground - 0.06], [-0.38, base + ground / 2, glassZ]);
  for (let k = 0; k <= 5; k++)
    rounded(
      shop,
      mats.white,
      [0.035, ground, 0.06],
      [-1.5 + k * 0.45, base + ground / 2, glassZ + 0.02],
      0.008,
    );
  rounded(
    shop,
    mats.white,
    [2.3, 0.05, 0.06],
    [-0.38, base + ground - 0.025, glassZ + 0.02],
    0.01,
  );
  const doorX = -0.825;
  rounded(
    shop,
    mats.white,
    [0.43, 0.05, 0.06],
    [doorX, base + 0.82, glassZ + 0.03],
    0.01,
  );
  rounded(
    shop,
    mats.white,
    [0.95, 0.04, 0.62],
    [doorX, base + 0.95, front + 0.24],
    0.012,
  );
  const cl = rounded(
    shop,
    mats.cool,
    [0.8, 0.012, 0.02],
    [doorX, base + 0.925, front + 0.5],
    0.004,
  );
  cl.castShadow = false;
  block(shop, mats.white, [0.62, 0.26, 0.18], [-0.25, base + 0.13, 0.36]);
  rounded(
    shop,
    mats.oak,
    [0.66, 0.025, 0.22],
    [-0.25, base + 0.27, 0.36],
    0.008,
  );
  person(shop, [-0.25, base, 0.22], "#2F7F7A", { pants: "#2F7F7A" });
  for (const x of [0.2, 0.42]) {
    rounded(shop, mats.teal, [0.17, 0.03, 0.16], [x, base + 0.15, 0.55], 0.01);
    rounded(shop, mats.teal, [0.17, 0.15, 0.03], [x, base + 0.22, 0.47], 0.01);
  }
  person(shop, [0.2, base + 0.03, 0.55], "#B69B72", { seated: true });
  cylinder(shop, mats.white, [0.06, 0.05, 0.12], [-1.3, base + 0.06, 0.4], 12);
  shrub(shop, [-1.3, base + 0.22, 0.4], 0.11, 2);
  const frontWall = wallFace(shop, [0, 0, front], 0);
  for (let k = 0; k < 7; k++)
    framedWindow(
      frontWall,
      mats.coolWindow,
      mats.white,
      [-1.43 + k * 0.315, upperY + 0.5],
      [0.26, 0.34],
      0.025,
    );
  rounded(
    frontWall,
    mats.white,
    [width - 1.06, 0.05, 0.1],
    [-0.4, upperY + 0.3, 0.04],
    0.01,
  );
  rounded(
    frontWall,
    mats.white,
    [width - 1.06, 0.03, 0.06],
    [-0.4, upperY + 0.7, 0.03],
    0.01,
  );
  const sideWall = wallFace(shop, [width / 2, 0, 0], Math.PI / 2);
  for (const x of [0.03, 0.35, 0.67]) {
    framedWindow(
      sideWall,
      mats.coolWindow,
      mats.white,
      [x, upperY + 0.5],
      [0.26, 0.34],
      0.025,
    );
  }
  rounded(
    sideWall,
    mats.white,
    [1.0, 0.05, 0.1],
    [0.35, upperY + 0.3, 0.04],
    0.01,
  );
  for (const x of [0.15, 0.55]) {
    framedWindow(
      sideWall,
      mats.coolWindow,
      mats.white,
      [x, base + 0.55],
      [0.3, 0.4],
      0.025,
    );
  }
  const tx = width / 2 - 0.32,
    tz = front - 0.3,
    th = ground + upper + 0.32;
  const tw = cylinder(
    shop,
    mats.tower,
    [0.4, 0.4, th],
    [tx, base + th / 2, tz],
    40,
  );
  tw.receiveShadow = false;
  for (const y of [0.03, ground, th - 0.04]) {
    cylinder(shop, mats.white, [0.43, 0.43, 0.07], [tx, base + y, tz], 40);
  }
  cylinder(
    shop,
    mats.white,
    [0.45, 0.45, 0.05],
    [tx, base + th + 0.025, tz],
    40,
  );
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    const mu = rounded(
      shop,
      mats.white,
      [0.022, th, 0.022],
      [tx + Math.cos(a) * 0.414, base + th / 2, tz + Math.sin(a) * 0.414],
      0.005,
    );
    mu.receiveShadow = false;
  }
  const cr = new Group();
  cr.position.set(-0.9, roof + 0.42, front - 0.3);
  shop.add(cr);
  rounded(cr, mats.white, [0.52, 0.52, 0.08], [0, 0, 0], 0.04);
  rounded(cr, mats.cross, [0.36, 0.115, 0.03], [0, 0, 0.045], 0.01);
  rounded(cr, mats.cross, [0.115, 0.36, 0.03], [0, 0, 0.045], 0.01);
  for (const x of [-0.15, 0.15]) {
    cylinder(cr, mats.steel, [0.018, 0.018, 0.22], [x, -0.36, -0.02], 6);
  }
  block(
    shop,
    matte("#B9BDBF", 0.5, 0.4),
    [0.5, 0.2, 0.42],
    [0.35, roof + 0.1, -0.45],
  );
  for (const x of [0.23, 0.47]) {
    cylinder(shop, mats.dark, [0.08, 0.08, 0.02], [x, roof + 0.21, -0.45], 16);
  }
  // ambulance at the curb
  const ambulance = new Group();
  ambulance.position.set(1.15, 0.02, 3.48);
  shop.add(ambulance);
  const awh = carPaint("#F2F2EE");
  rounded(ambulance, awh, [0.7, 0.42, 0.42], [-0.1, 0.31, 0], 0.05);
  rounded(ambulance, awh, [0.32, 0.27, 0.4], [0.42, 0.235, 0], 0.05);
  rounded(ambulance, mats.glassDark, [0.06, 0.13, 0.36], [0.565, 0.3, 0], 0.02);
  const red = matte("#C9302C", 0.55);
  rounded(ambulance, red, [0.71, 0.055, 0.426], [-0.1, 0.24, 0], 0.008);
  for (const side of [-1, 1]) {
    rounded(
      ambulance,
      red,
      [0.13, 0.04, 0.01],
      [-0.15, 0.4, side * 0.212],
      0.004,
    );
    rounded(
      ambulance,
      red,
      [0.04, 0.13, 0.01],
      [-0.15, 0.4, side * 0.212],
      0.004,
    );
  }
  for (const x of [-0.3, 0.4]) {
    for (const z of [0.19, -0.19]) wheel(ambulance, x, z, 0.075, 0.06);
  }
  rounded(ambulance, mats.dark, [0.1, 0.035, 0.34], [0.38, 0.385, 0], 0.01);
  const redSiren = rounded(
    ambulance,
    mats.sirenRed,
    [0.08, 0.04, 0.14],
    [0.38, 0.41, -0.085],
    0.01,
  );
  const blueSiren = rounded(
    ambulance,
    mats.sirenBlue,
    [0.08, 0.04, 0.14],
    [0.38, 0.41, 0.085],
    0.01,
  );
  redSiren.castShadow = false;
  blueSiren.castShadow = false;
  const redGlow = glow("#FF3B3B", 0.5, 0);
  redGlow.position.set(0.38, 0.44, -0.09);
  ambulance.add(redGlow);
  const blueGlow = glow("#3B7BFF", 0.5, 0);
  blueGlow.position.set(0.38, 0.44, 0.09);
  ambulance.add(blueGlow);
  // ramp rails, a patient in a wheelchair, the doctor, a bench
  for (const z of [front + 0.18, front + 0.5]) {
    const r = cylinder(
      shop,
      mats.steel,
      [0.008, 0.008, 0.6],
      [-1.34, 0.24, z],
      6,
    );
    r.rotation.z = Math.PI / 2;
    for (const x of [-1.62, -1.07]) {
      cylinder(shop, mats.steel, [0.008, 0.008, 0.24], [x, 0.12, z], 6);
    }
  }
  const wheelchair = new Group();
  wheelchair.position.set(-0.32, 0, front + 0.62);
  wheelchair.rotation.y = 2.23;
  shop.add(wheelchair);
  rounded(wheelchair, mats.black, [0.13, 0.02, 0.13], [0, 0.15, 0], 0.005);
  rounded(wheelchair, mats.black, [0.13, 0.15, 0.02], [0, 0.23, -0.065], 0.005);
  for (const side of [-1, 1]) {
    const wheelRing = new Mesh(
      new TorusGeometry(0.075, 0.01, 6, 20),
      mats.steel,
    );
    wheelRing.position.set(side * 0.08, 0.08, -0.02);
    wheelRing.rotation.y = Math.PI / 2;
    wheelchair.add(wheelRing);
    sphere(wheelchair, mats.black, 0.02, [side * 0.05, 0.02, 0.07], 6, 4);
  }
  person(wheelchair, [0, 0.03, 0], "#6E7F5C", { seated: true });
  const doctor = person(shop, [-0.06, 0, front + 0.42], "#F1F3F2", {
    ry: -0.9,
    pants: "#3C4A5E",
  });
  rounded(shop, mats.oak, [0.5, 0.03, 0.16], [0.75, 0.16, front + 0.42], 0.01);
  for (const x of [0.55, 0.95]) {
    rounded(
      shop,
      mats.charcoal,
      [0.03, 0.15, 0.14],
      [x, 0.075, front + 0.42],
      0.005,
    );
  }
  person(shop, [0.85, 0.04, front + 0.42], "#9C4F3D", { seated: true });
  for (const [k, x] of [0.35, 1.25].entries()) {
    rounded(shop, mats.white, [0.26, 0.2, 0.26], [x, 0.1, front + 0.32], 0.03);
    shrub(shop, [x, 0.3, front + 0.32], 0.14, k);
  }
  const mast = antenna(shop, [0.2, roof, -0.55]);
  const run = cornerRun(shop, -width / 2 - 0.06, front + 0.08, roof);

  return {
    group: shop,
    antenna: mast,
    run,
    door: new Vector3(doorX, 0.45, front + 0.3),
    light: "#E8F4FF",
    lightStrength: 0.45,
    chimneys: [],
    exit: "walk",
    rigid: [],
    posed: [doctor.group],
    onSale() {},
    reset() {},
    animate(time: number, still: boolean) {
      const a = Math.sin(time * 4.2) > 0 ? 1 : 0;
      mats.sirenRed.emissiveIntensity = 0.2 + 0.9 * a;
      mats.sirenBlue.emissiveIntensity = 0.2 + 0.9 * (1 - a);
      redGlow.material.opacity = 0.35 * a;
      blueGlow.material.opacity = 0.35 * (1 - a);
      doctor.arms[1].rotation.x = still
        ? -0.3
        : -0.3 - 0.25 * Math.max(0, Math.sin(time * 2.1));
    },
  };
}
