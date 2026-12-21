import {
  Color,
  DepthTexture,
  HalfFloatType,
  type PerspectiveCamera,
  type Scene,
  ShaderMaterial,
  Vector2,
  type WebGLRenderer,
  WebGLRenderTarget,
} from "three";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { createDepthPass } from "./depth-pass";
import type { Shot } from "./shots";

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
#include <common>
uniform sampler2D uScene;
uniform sampler2D tDiffuse;
uniform bool uHasBloom;
uniform vec2 uShade;
uniform float uMist;
uniform vec3 uMistColor;
varying vec2 vUv;
void main() {
  vec3 color = texture2D(uScene, vUv).rgb;
  if (uHasBloom) color += texture2D(tDiffuse, vUv).rgb;
  // A lens lets in less light at its corners, and film deepens the shadows.
  vec2 corner = vUv - 0.5;
  color *= 1.0 - 0.42 * dot(corner, corner);
  color = mix(color, color * color * (3.0 - 2.0 * color), 0.22 * (1.0 - step(1.0, color)));
  color *= 1.0 - 0.8 * uShade.x * smoothstep(0.62, 0.0, vUv.x);
  color *= 1.0 - 0.94 * uShade.y * smoothstep(0.54, 0.31, vUv.y);
  color = mix(color, uMistColor, smoothstep(1.05 * uMist, 1.05 * uMist - 0.6, vUv.y));
  gl_FragColor = sRGBTransferOETF(vec4(color, 1.0));
  // A little noise keeps the sky free of bands.
  gl_FragColor.rgb += (rand(gl_FragCoord.xy) - 0.5) / 160.0;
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
  camera: PerspectiveCamera,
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
  const depth = createDepthPass(renderer, scene, camera);
  const uniforms = {
    uScene: { value: target.texture },
    uHasBloom: { value: true },
    uShade: { value: new Vector2() },
    uMist: { value: 0 },
    // The page below the film: --color-mist in globals.css.
    uMistColor: { value: new Color("#edf3f2") },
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
    resize(width: number, height: number, hasBloom: boolean) {
      uniforms.uHasBloom.value = hasBloom;
      target.setSize(width, height);
      bloom.setSize(width, height);
    },

    /** `glow` is 1 at night, and less when the whole sky is bright. */
    grade({ shade, upright, mist }: Shot, glow: number, beside: boolean) {
      bloom.strength = STRENGTH * glow;
      if (beside) uniforms.uShade.value.set(...shade);
      else uniforms.uShade.value.set(0, upright[2]);
      uniforms.uMist.value = mist;
    },

    render() {
      renderer.setRenderTarget(target);
      depth.render();
      renderer.autoClear = false;
      renderer.render(scene, camera);
      renderer.autoClear = true;
      if (uniforms.uHasBloom.value) {
        bloom.render(renderer, target, target, 0, false);
        return;
      }
      renderer.setRenderTarget(null);
      screen.render(renderer);
    },

    dispose() {
      depth.dispose();
      target.depthTexture?.dispose();
      target.dispose();
      bloom.dispose();
      combine.dispose();
      screen.dispose();
    },
  };
}

export type Post = ReturnType<typeof createPost>;
