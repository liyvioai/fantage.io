import {
  AdditiveBlending,
  BoxGeometry,
  type ColorRepresentation,
  CylinderGeometry,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  type MeshStandardMaterial,
  type Object3D,
  PlaneGeometry,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
} from "three";
import { type Materials, standard } from "./materials";
import type { Vec2, Vec3 } from "./math";
import { glowTexture, lightConeTexture } from "./textures";

/** Parts smaller than this cast no shadow: nobody could see it. */
const SHADOW_SIZE = 0.07;

/** A box with rounded edges: half of each side's segments bend the corner. */
function roundedBoxGeometry([w, h, d]: Vec3, radius: number) {
  const smallest = Math.min(w, h, d);
  const segments = smallest < 0.15 ? 4 : 8;
  const r = Math.min(radius, smallest / 2 - 0.0005);
  const geometry = new BoxGeometry(w, h, d, segments, segments, segments);
  const positions = geometry.getAttribute("position");
  const normals = geometry.getAttribute("normal");
  const core = [w / 2 - r, h / 2 - r, d / 2 - r] as const;

  /** Where a grid line lands, and the nearest point of the inner core. */
  const bend = (value: number, half: number, inner: number) => {
    const u = value / half;
    const size = Math.abs(u);
    const moved =
      size <= 0.5
        ? (u / 0.5) * inner
        : Math.sign(u) * (inner + ((size - 0.5) / 0.5) * r);
    return [moved, Math.max(-inner, Math.min(inner, moved))] as const;
  };

  for (let i = 0; i < positions.count; i++) {
    const [x, cx] = bend(positions.getX(i), w / 2, core[0]);
    const [y, cy] = bend(positions.getY(i), h / 2, core[1]);
    const [z, cz] = bend(positions.getZ(i), d / 2, core[2]);
    let nx = x - cx;
    let ny = y - cy;
    let nz = z - cz;
    const length = Math.hypot(nx, ny, nz);
    if (length < 1e-6) {
      nx = normals.getX(i);
      ny = normals.getY(i);
      nz = normals.getZ(i);
    } else {
      nx /= length;
      ny /= length;
      nz /= length;
    }
    positions.setXYZ(i, cx + nx * r, cy + ny * r, cz + nz * r);
    normals.setXYZ(i, nx, ny, nz);
  }
  return geometry;
}

/** The small shapes everything in the scene is assembled from. */
export function createBuilders(mats: Materials) {
  const roundedBoxes = new Map<string, BoxGeometry>();
  const mattes = new Map<string, MeshStandardMaterial>();
  const paints = new Map<string, MeshPhysicalMaterial>();
  const glowMap = glowTexture();
  const coneMap = lightConeTexture();
  let windows = 0;

  const add = <T extends Mesh>(
    parent: Object3D,
    mesh: T,
    position: Vec3,
    size: number,
  ) => {
    mesh.position.set(...position);
    mesh.castShadow = size >= SHADOW_SIZE;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  const block = (
    parent: Object3D,
    material: MeshStandardMaterial,
    size: Vec3,
    position: Vec3,
  ) =>
    add(
      parent,
      new Mesh(new BoxGeometry(...size), material),
      position,
      SHADOW_SIZE,
    );

  const rounded = (
    parent: Object3D,
    material: MeshStandardMaterial,
    size: Vec3,
    position: Vec3,
    radius: number,
  ) => {
    const key = `${size.join()}/${radius}`;
    const geometry = roundedBoxes.get(key) ?? roundedBoxGeometry(size, radius);
    roundedBoxes.set(key, geometry);
    return add(
      parent,
      new Mesh(geometry, material),
      position,
      Math.max(...size),
    );
  };

  const cylinder = (
    parent: Object3D,
    material: MeshStandardMaterial,
    [top, bottom, height]: Vec3,
    position: Vec3,
    segments: number,
  ) =>
    add(
      parent,
      new Mesh(new CylinderGeometry(top, bottom, height, segments), material),
      position,
      Math.max(top * 2, bottom * 2, height),
    );

  const sphere = (
    parent: Object3D,
    material: MeshStandardMaterial,
    radius: number,
    position: Vec3,
    widthSegments: number,
    heightSegments: number,
  ) =>
    add(
      parent,
      new Mesh(
        new SphereGeometry(radius, widthSegments, heightSegments),
        material,
      ),
      position,
      radius * 2,
    );

  const panel = (
    parent: Object3D,
    material: MeshStandardMaterial,
    size: Vec2,
    position: Vec3,
    [rx, ry]: Vec2 = [0, 0],
  ) => {
    const mesh = new Mesh(new PlaneGeometry(...size), material);
    mesh.rotation.set(rx, ry, 0);
    return add(parent, mesh, position, 0);
  };

  /** A plain colour. Asking twice for the same one shares the material. */
  const matte = (color: string, roughness = 0.8, metalness = 0) => {
    const key = `${color}/${roughness}/${metalness}`;
    const material = mattes.get(key) ?? standard(color, roughness, metalness);
    mattes.set(key, material);
    return material;
  };

  const carPaint = (color: string) => {
    const material =
      paints.get(color) ??
      new MeshPhysicalMaterial({
        color,
        roughness: 0.32,
        metalness: 0.25,
        clearcoat: 1,
        clearcoatRoughness: 0.12,
      });
    paints.set(color, material);
    return material;
  };

  /** A group on a wall, so windows can be placed in the wall's own plane. */
  const wallFace = (parent: Object3D, position: Vec3, turn: number) => {
    const face = new Group();
    face.position.set(...position);
    face.rotation.y = turn;
    parent.add(face);
    return face;
  };

  const framedWindow = (
    face: Object3D,
    pane: MeshStandardMaterial,
    frame: MeshStandardMaterial,
    [x, y]: Vec2,
    [w, h]: Vec2,
    bar = 0.035,
  ) => {
    // Every other warm window shows a different room.
    const alternate = pane === mats.window && windows++ % 2 === 1;
    const glass = new Mesh(
      new PlaneGeometry(w, h),
      alternate ? mats.windowAlt : pane,
    );
    glass.position.set(x, y, 0.006);
    face.add(glass);
    const side = w / 2 + bar / 2;
    const top = h / 2 + bar / 2;
    rounded(face, frame, [w + bar * 2, bar, 0.05], [x, y + top, 0.02], 0.008);
    rounded(
      face,
      frame,
      [w + bar * 2, bar * 1.3, 0.07],
      [x, y - top, 0.03],
      0.008,
    );
    rounded(face, frame, [bar, h, 0.05], [x - side, y, 0.02], 0.008);
    rounded(face, frame, [bar, h, 0.05], [x + side, y, 0.02], 0.008);
  };

  /** Light that adds to whatever is behind it. */
  const additive = {
    transparent: true,
    blending: AdditiveBlending,
    depthWrite: false,
  };

  const glow = (color: ColorRepresentation, size: number, opacity: number) => {
    const sprite = new Sprite(
      new SpriteMaterial({ map: glowMap, color, opacity, ...additive }),
    );
    sprite.scale.set(size, size, 1);
    return sprite;
  };

  const coneMaterial = (color: ColorRepresentation, opacity: number) =>
    new MeshBasicMaterial({
      map: coneMap,
      color,
      opacity,
      side: DoubleSide,
      ...additive,
    });

  const poolMaterial = (color: ColorRepresentation, opacity: number) =>
    new MeshBasicMaterial({ map: glowMap, color, opacity, ...additive });

  return {
    mats,
    block,
    rounded,
    cylinder,
    sphere,
    panel,
    matte,
    carPaint,
    wallFace,
    framedWindow,
    additive,
    glow,
    coneMaterial,
    poolMaterial,
  };
}

export type Builders = ReturnType<typeof createBuilders>;
