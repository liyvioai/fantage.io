import {
  type Box3,
  BufferAttribute,
  BufferGeometry,
  type Material,
  Matrix3,
  Matrix4,
  Mesh,
  type Object3D,
  Vector3,
} from "three";

type Batch = {
  material: Material;
  cast: boolean;
  receive: boolean;
  parts: { geometry: BufferGeometry; matrix: Matrix4 }[];
};

const isStill = (object: Object3D, moving: ReadonlySet<Object3D>) =>
  object.visible && !moving.has(object);

function merge({ parts, material, cast, receive }: Batch) {
  let vertices = 0;
  let corners = 0;
  for (const { geometry } of parts) {
    const count = geometry.getAttribute("position").count;
    vertices += count;
    corners += geometry.index?.count ?? count;
  }

  const position = new Float32Array(vertices * 3);
  const normal = new Float32Array(vertices * 3);
  const uv = new Float32Array(vertices * 2);
  const index = new Uint32Array(corners);
  const point = new Vector3();
  const direction = new Matrix3();
  let vertex = 0;
  let corner = 0;

  for (const { geometry, matrix } of parts) {
    const positions = geometry.getAttribute("position");
    const normals = geometry.getAttribute("normal");
    const uvs = geometry.getAttribute("uv");
    direction.getNormalMatrix(matrix);
    for (let i = 0; i < positions.count; i++) {
      point
        .fromBufferAttribute(positions, i)
        .applyMatrix4(matrix)
        .toArray(position, (vertex + i) * 3);
      point
        .fromBufferAttribute(normals, i)
        .applyMatrix3(direction)
        .normalize()
        .toArray(normal, (vertex + i) * 3);
      uv[(vertex + i) * 2] = uvs.getX(i);
      uv[(vertex + i) * 2 + 1] = uvs.getY(i);
    }
    const count = geometry.index?.count ?? positions.count;
    for (let i = 0; i < count; i++) {
      index[corner + i] = vertex + (geometry.index?.getX(i) ?? i);
    }
    vertex += positions.count;
    corner += count;
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(position, 3));
  geometry.setAttribute("normal", new BufferAttribute(normal, 3));
  geometry.setAttribute("uv", new BufferAttribute(uv, 2));
  geometry.setIndex(new BufferAttribute(index, 1));
  const mesh = new Mesh(geometry, material);
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  return mesh;
}

/**
 * Joins every mesh under `root` that shares a material into one, so a building
 * of 200 parts costs about 20 draw calls. Objects in `moving` keep their own
 * meshes. Returns the box around each solid part, in the space of `root`.
 */
export function bake(root: Object3D, moving: readonly Object3D[] = []) {
  const skip = new Set(moving);
  const batches = new Map<string, Batch>();
  const joined: Mesh[] = [];
  const solids: Box3[] = [];

  const collect = (parent: Object3D, matrix: Matrix4) => {
    for (const child of parent.children) {
      if (!isStill(child, skip)) continue;
      child.updateMatrix();
      const world = new Matrix4().multiplyMatrices(matrix, child.matrix);
      collect(child, world);
      // Subclasses (instanced meshes) and see-through parts stay as they are.
      if (child.constructor !== Mesh) continue;
      const mesh = child as Mesh<BufferGeometry, Material>;
      if (mesh.material.transparent) continue;
      const key = `${mesh.material.uuid}${mesh.castShadow}${mesh.receiveShadow}`;
      const batch = batches.get(key) ?? {
        material: mesh.material,
        cast: mesh.castShadow,
        receive: mesh.receiveShadow,
        parts: [],
      };
      batch.parts.push({ geometry: mesh.geometry, matrix: world });
      batches.set(key, batch);
      joined.push(mesh);
      mesh.geometry.computeBoundingBox();
      if (mesh.geometry.boundingBox) {
        solids.push(mesh.geometry.boundingBox.clone().applyMatrix4(world));
      }
    }
  };
  collect(root, new Matrix4());

  for (const mesh of joined) {
    // Children (a glow on a bulb) move up to where the mesh was.
    for (const child of [...mesh.children]) mesh.parent?.attach(child);
    mesh.removeFromParent();
  }
  for (const batch of batches.values()) root.add(merge(batch));
  return solids;
}
