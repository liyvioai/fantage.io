import { ShaderChunk } from "three";

/**
 * The design was lit and graded on three.js r149. Two things changed since,
 * and both would change how the scene looks:
 *
 * 1. Lamps fell off as (1 - distance / range) ^ decay, not by inverse square.
 * 2. Every material was tone-mapped on its own, before bloom and before the
 *    additive city was drawn on top. three.js now does it once, at the end.
 *
 * These patches bring both back. The renderer's own tone mapping stays off.
 */

/** three.js r155 made light units physical, which divides them by pi. */
export const LIGHT = Math.PI;

const EXPOSURE = 1.12;

const FALLOFF = /* glsl */ `float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	if ( cutoffDistance > 0.0 && decayExponent > 0.0 ) {
		return pow( saturate( 1.0 - lightDistance / cutoffDistance ), decayExponent );
	}
	return 1.0;
}`;

const TONE_MAP = /* glsl */ `
vec3 heroToneMap( vec3 color ) {
	const mat3 toAces = mat3(
		0.59719, 0.07600, 0.02840,
		0.35458, 0.90834, 0.13383,
		0.04823, 0.01566, 0.83777
	);
	const mat3 fromAces = mat3(
		1.60475, -0.10208, -0.00327,
		-0.53108, 1.10813, -0.07276,
		-0.07367, -0.00605, 1.07602
	);
	color = toAces * ( color * ${(EXPOSURE / 0.6).toFixed(6)} );
	color = ( color * ( color + 0.0245786 ) - 0.000090537 )
		/ ( color * ( 0.983729 * color + 0.4329510 ) + 0.238081 );
	return clamp( fromAces * color, 0.0, 1.0 );
}
`;

/** Set on a material's `defines` to keep its colours exactly as given. */
export const RAW_COLOR = { HERO_RAW_COLOR: "" };

let patched = false;

export function applyDesignLook() {
  if (patched) return;
  patched = true;

  ShaderChunk.lights_pars_begin = ShaderChunk.lights_pars_begin.replace(
    /float getDistanceAttenuation\([\s\S]*?\n}/,
    FALLOFF,
  );
  // Lamps are small and many: skip the ones that do not reach this pixel.
  ShaderChunk.lights_fragment_begin =
    ShaderChunk.lights_fragment_begin.replaceAll(
      "RE_Direct( directLight",
      "if ( directLight.visible ) RE_Direct( directLight",
    );
  ShaderChunk.common += TONE_MAP;
  ShaderChunk.tonemapping_fragment = /* glsl */ `
#ifndef HERO_RAW_COLOR
	gl_FragColor.rgb = heroToneMap( gl_FragColor.rgb );
#endif
`;
}
