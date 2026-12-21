import {
  type Camera,
  DepthTexture,
  HalfFloatType,
  type Scene,
  ShaderMaterial,
  Vector2,
  type WebGLRenderer,
  WebGLRenderTarget,
} from "three";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";

/**
 * The design's strength was 0.5 before three.js started to multiply it by 3.
 * Only the brightest lights glow.
 */
const STRENGTH = 0.5 / 3;
const THRESHOLD = 0.82;
/** How much each blur size adds: mostly tight glows, no fog. */
const BLOOM_FACTORS = [1, 0.7, 0.4, 0.15, 0.05];

const VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

/** Adds the bloom and converts to the colour space of the screen. */
const FRAGMENT = /* glsl */ `
uniform sampler2D uScene;
uniform sampler2D tDiffuse;
uniform bool uHasBloom;
varying vec2 vUv;
void main() {
  vec3 color = texture2D(uScene, vUv).rgb;
  if (uHasBloom) color += texture2D(tDiffuse, vUv).rgb;
  gl_FragColor = sRGBTransferOETF(vec4(color, 1.0));
}
`;

/**
 * Smooth edges, bloom on the lights, then the screen. three.js's composer adds
 * the bloom inside the multisampled buffer, which then has to be resolved a
 * second time. That is a third of a frame on a laptop, so here the last pass
 * combines the two.
 */
export function createPost(
  renderer: WebGLRenderer,
  scene: Scene,
  camera: Camera,
) {
  if (!renderer.extensions.has("EXT_color_buffer_float")) {
    throw new Error("The scene needs float colour buffers");
  }
  // The default depth buffer of a multisampled target has 16 bits, which makes
  // surfaces that almost touch flicker. A depth texture has 24.
  const target = new WebGLRenderTarget(16, 16, {
    type: HalfFloatType,
    samples: 4,
    depthTexture: new DepthTexture(16, 16),
    resolveDepthBuffer: false,
  });
  const uniforms = {
    uScene: { value: target.texture },
    uHasBloom: { value: true },
  };
  const combine = new ShaderMaterial({
    uniforms,
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    depthTest: false,
    depthWrite: false,
  });
  const screen = new FullScreenQuad(combine);

  const bloom = new UnrealBloomPass(
    new Vector2(256, 256),
    STRENGTH,
    0,
    THRESHOLD,
  );
  const factors = bloom.compositeMaterial.uniforms.bloomFactors;
  if (factors) factors.value = BLOOM_FACTORS;
  // Its last step draws the finished bloom with this material.
  Object.assign(uniforms, { tDiffuse: bloom.blendMaterial.uniforms.tDiffuse });
  bloom.blendMaterial.dispose();
  bloom.blendMaterial = combine;
  bloom.renderToScreen = true;

  return {
    /** Where the scene is drawn, so shaders can be compiled for it. */
    target,

    /** In real pixels. */
    resize(width: number, height: number) {
      target.setSize(width, height);
      bloom.setSize(width, height);
    },

    /** Returns false when the bloom was already off. */
    dropBloom() {
      if (!uniforms.uHasBloom.value) return false;
      uniforms.uHasBloom.value = false;
      return true;
    },

    render() {
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      if (uniforms.uHasBloom.value) {
        bloom.render(renderer, target, target, 0, false);
        return;
      }
      renderer.setRenderTarget(null);
      screen.render(renderer);
    },

    dispose() {
      target.depthTexture?.dispose();
      target.dispose();
      bloom.dispose();
      combine.dispose();
      screen.dispose();
    },
  };
}

export type Post = ReturnType<typeof createPost>;
