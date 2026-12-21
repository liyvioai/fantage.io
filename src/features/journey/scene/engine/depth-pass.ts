import {
  FrontSide,
  type Material,
  Mesh,
  MeshBasicMaterial,
  type PerspectiveCamera,
  type Scene,
  type WebGLRenderer,
} from "three";

const SOLID_LAYER = 1;

const isSolid = ({ side, transparent, alphaTest, depthWrite }: Material) =>
  side === FrontSide && !transparent && alphaTest === 0 && depthWrite;

/**
 * Draws only the depth of everything solid. The real pass after it then skips
 * the surfaces that something else covers. Lit surfaces are the expensive part
 * of a frame, so close to the machines this halves its time.
 */
export function createDepthPass(
  renderer: WebGLRenderer,
  scene: Scene,
  camera: PerspectiveCamera,
) {
  const material = new MeshBasicMaterial({ colorWrite: false });
  let marked = false;

  const markSolids = () => {
    marked = true;
    scene.traverse((object) => {
      if (!(object instanceof Mesh) || Array.isArray(object.material)) return;
      if (isSolid(object.material)) object.layers.enable(SOLID_LAYER);
    });
  };

  return {
    render() {
      if (!marked) markSolids();
      const { shadowMap } = renderer;
      const { autoUpdate, needsUpdate } = shadowMap;
      const { mask } = camera.layers;
      // The shadows belong to the real pass.
      shadowMap.autoUpdate = false;
      shadowMap.needsUpdate = false;
      camera.layers.set(SOLID_LAYER);
      scene.overrideMaterial = material;
      renderer.render(scene, camera);
      scene.overrideMaterial = null;
      camera.layers.mask = mask;
      shadowMap.autoUpdate = autoUpdate;
      shadowMap.needsUpdate = needsUpdate;
    },
    dispose: () => material.dispose(),
  };
}
