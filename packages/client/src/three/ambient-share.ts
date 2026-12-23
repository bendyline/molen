// How much of a pixel's light came from the sky all round rather than from the sun or a lamp: what
// ambient occlusion may take away.
//
// Occlusion says how much of the surroundings a point sees, so it dims the light that arrives from
// all round and leaves the sun alone. Laid over a finished picture it dims both, and sunlit walls
// turn grubby. Only the material knows the two apart, so every lit WebGL material leaves the
// answer in the frame's alpha: 1 less the sky's share of what it draws. Nothing else reads that
// alpha (the canvas is made opaque when the frame ends), it costs no second draw buffer, and it
// blends the right way by itself: glass, smoke or a glow drawn over a wall adds its own alpha,
// which leaves less of the wall to dim. Haze adds light of its own, so it lowers the share.
//
// What is left is the sun's to within a little, and a contact shadow takes it. It must not take the
// light of a signal's lens under its visor, or a lit window's: a surface that mostly shines by
// itself says 1, all but no sky, which reads as nothing to dim at all.
//
// Unlit materials, and transparent ones, write the alpha they always did, 1 for a solid one: no
// share. So do those whose alpha is their coverage (leaf cards: alpha to coverage) where they are
// whole. Along a leaf's edge that alpha reads as a share it is not; the reader knows such a pixel by
// the whole leaf beside it. Having the material blend its alpha to 1 instead is exact, but blending
// has the GPU shade every card of a crown, the hidden ones too: 6 ms a frame on a leafy street.
//
// Related: frame-effects.ts (the reader), renderer.ts (the shader hook), depth-target.ts.

import * as THREE from 'three';

const AT = '#include <dithering_fragment>';
/** Only lit shaders have it, and no other hook takes it out (`lights_fragment_begin` some do). */
const LIT = '#include <lights_fragment_end>';

/** Give a lit WebGL shader its sky share in alpha: true when it was added. */
export function injectAmbientShare(shader: THREE.WebGLProgramParametersWithUniforms): boolean {
  const { fragmentShader } = shader;
  if (
    !fragmentShader.includes(LIT) ||
    !fragmentShader.includes('#include <opaque_fragment>') ||
    !fragmentShader.includes(AT) ||
    // Three's word for a material that writes no alpha of its own.
    !THREE.ShaderChunk.opaque_fragment.includes('#ifdef OPAQUE')
  )
    return false;
  shader.fragmentShader = fragmentShader.replace(
    AT,
    `#ifdef OPAQUE
	{
		const vec3 molenLuma = vec3( 0.2126, 0.7152, 0.0722 );
		float molenSky = dot( reflectedLight.indirectDiffuse + reflectedLight.indirectSpecular, molenLuma );
		float molenShare = clamp( molenSky / max( dot( outgoingLight, molenLuma ), 1e-4 ), 0.0, 1.0 );
		#ifdef USE_FOG
			molenShare *= 1.0 - fogFactor;
		#endif
		// What mostly shines by itself has neither to lose.
		float molenOwn = dot( totalEmissiveRadiance, molenLuma ) / max( dot( outgoingLight, molenLuma ), 1e-4 );
		gl_FragColor.a = mix( 1.0 - molenShare, 1.0, smoothstep( 0.4, 0.7, molenOwn ) );
	}
#endif
${AT}`,
  );
  return true;
}
