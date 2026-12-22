// How a lit surface reads the sun's shadow maps (WebGL).
//
// Three nested maps cover the ground a view shows: a near one in front of the camera
// (near-shadow.ts, a few tens of meters, drawn every frame), the focused one (shadow-focus.ts, three's own map for
// the light) and a far one (far-shadow.ts, kilometers, static scenery). Each is read from its
// middle out to HANDOVER of its half-width, and fades into the next over the rest. A fragment
// reads the one map it is in, or two in the band between. The subject's own map
// (subject-shadow.ts) goes around the three.
//
// The lookup. Three's takes five taps in a disk half a texel wide, turned by a noise of the pixel's
// place. That left every texel of the map standing on the wall it fell on: under a ledge the sun
// runs almost along the wall, a texel is stretched ten or fifteen times down it, and the ledge's
// shadow ended in a comb. Finer texels only make a finer comb. Here four taps are placed and
// weighted so that the four texels the hardware blends in each add up to a tent over 3 x 3 texels:
// the shadow changes smoothly as a fragment crosses the map, at any angle, without noise. A tent
// over 5 x 5 (nine taps) was smoother still, but a lookup must stand off its surface by as much as
// the filter reaches, or light leaks in from behind the wall: the shadow under a 15 cm ledge came
// away from it and lost half its length.

import * as THREE from 'three';
import type { FarShadowUniforms } from './far-shadow';
import type { NearShadowUniforms } from './near-shadow';

/** Where a map starts handing over to the next one out, as a share of its half-width. */
export const HANDOVER = 0.8;

const PARS_VERTEX = /* glsl */ `
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	uniform mat4 molenNearShadowMatrix;
	uniform vec4 molenNearShadow;
	uniform mat4 molenFarShadowMatrix;
	uniform vec4 molenFarShadow;
	varying vec3 vMolenNearShadowCoord;
	varying vec3 vMolenFarShadowCoord;
#endif
`;

// Sunlight is parallel: the maps' coordinates need no divide.
const VERTEX = /* glsl */ `
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	vMolenNearShadowCoord = ( molenNearShadowMatrix * ( worldPosition + vec4( shadowWorldNormal * molenNearShadow.z, 0.0 ) ) ).xyz;
	vMolenFarShadowCoord = ( molenFarShadowMatrix * ( worldPosition + vec4( shadowWorldNormal * molenFarShadow.z, 0.0 ) ) ).xyz;
#endif
`;

const PARS_FRAGMENT = /* glsl */ `
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	uniform vec4 molenNearShadow;
	uniform vec4 molenFarShadow;
	uniform sampler2DShadow molenNearShadowMap;
	uniform sampler2DShadow molenFarShadowMap;
	varying vec3 vMolenNearShadowCoord;
	varying vec3 vMolenFarShadowCoord;
	// A tent over 3 x 3 texels, in four taps the hardware blends four texels in.
	float molenShadowTent3( sampler2DShadow map, vec2 size, vec3 coord ) {
		vec2 at = coord.xy * size;
		vec2 base = floor( at + 0.5 );
		vec2 f = at + 0.5 - base;
		base -= 0.5;
		vec2 w0 = 3.0 - 2.0 * f;
		vec2 w1 = 1.0 + 2.0 * f;
		vec2 p0 = ( base + ( 2.0 - f ) / w0 - 1.0 ) / size;
		vec2 p1 = ( base + f / w1 + 1.0 ) / size;
		return (
			w0.x * w0.y * texture( map, vec3( p0, coord.z ) ) +
			w1.x * w0.y * texture( map, vec3( p1.x, p0.y, coord.z ) ) +
			w0.x * w1.y * texture( map, vec3( p0.x, p1.y, coord.z ) ) +
			w1.x * w1.y * texture( map, vec3( p1, coord.z ) )
		) / 16.0;
	}
	// How far out from the middle of its map a point is, across the light: 1 at the edge.
	float molenShadowEdge( vec3 coord ) {
		vec2 fromCenter = abs( coord.xy - 0.5 ) * 2.0;
		return max( fromCenter.x, fromCenter.y );
	}
	// The first directional light's shadow, from whichever of its maps this fragment is in. A
	// parked map (no intensity) is not read at all. A host that asks three for a softer edge
	// (a shadow radius over its default of 1) gets three's own lookup.
	float molenSunShadow( int index, sampler2DShadow map, vec2 mapSize, float intensity, float bias, float radius, vec4 coord ) {
		if ( index != 0 ) return getShadow( map, mapSize, intensity, bias, radius, coord );
		if ( intensity <= 0.0 ) return 1.0;
		float near = 0.0;
		if ( molenNearShadow.x > 0.0 && vMolenNearShadowCoord.z <= 1.0 )
			near = 1.0 - smoothstep( molenNearShadow.w, 1.0, molenShadowEdge( vMolenNearShadowCoord ) );
		float lit = 1.0;
		if ( near < 1.0 ) {
			float edge = molenShadowEdge( coord.xyz );
			float far = molenFarShadow.x > 0.0 ? smoothstep( molenFarShadow.w, 1.0, edge ) : 0.0;
			float depth = coord.z + bias;
			if ( radius > 1.0 ) lit = getShadow( map, mapSize, 1.0, bias, radius, coord );
			else if ( edge < 1.0 && depth <= 1.0 ) lit = molenShadowTent3( map, mapSize, vec3( coord.xy, depth ) );
			if ( far > 0.0 ) {
				// Past the far map's own edge there is sunlight, fading in from inside it.
				float farEdge = molenShadowEdge( vMolenFarShadowCoord );
				float farDepth = vMolenFarShadowCoord.z + molenFarShadow.y;
				float farLit = 1.0;
				if ( farEdge < 1.0 && farDepth <= 1.0 )
					farLit = mix(
						molenShadowTent3( molenFarShadowMap, vec2( textureSize( molenFarShadowMap, 0 ) ), vec3( vMolenFarShadowCoord.xy, farDepth ) ),
						1.0,
						smoothstep( 0.8, 1.0, farEdge )
					);
				lit = mix( lit, farLit, far );
			}
		}
		if ( near > 0.0 )
			lit = mix(
				lit,
				molenShadowTent3( molenNearShadowMap, vec2( textureSize( molenNearShadowMap, 0 ) ), vec3( vMolenNearShadowCoord.xy, vMolenNearShadowCoord.z + molenNearShadow.y ) ),
				near
			);
		return mix( 1.0, lit, intensity );
	}
	#else
	#define molenSunShadow( index, map, mapSize, intensity, bias, radius, coord ) getShadow( map, mapSize, intensity, bias, radius, coord )
	#endif
#endif
`;

const ARGUMENTS =
  'directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] )';

/** Three's shadow lookup for a directional light, as its lighting chunk writes it (r184-r186). */
export const DIRECTIONAL_SHADOW_CALL: string = `getShadow( ${ARGUMENTS}`;

/**
 * Give a WebGL shader built from three's lighting chunks the sun's near and far maps; false if it
 * has none of them (an unlit or hand-written shader), which is then left as it was.
 */
export function injectSunShadow(
  shader: THREE.WebGLProgramParametersWithUniforms,
  near: NearShadowUniforms,
  far: FarShadowUniforms,
): boolean {
  const parsVertex = '#include <shadowmap_pars_vertex>';
  const vertex = '#include <shadowmap_vertex>';
  const parsFragment = '#include <shadowmap_pars_fragment>';
  const lights = '#include <lights_fragment_begin>';
  let fragment = shader.fragmentShader;
  // The cloud shadow has already written the lighting chunk out in full; do so otherwise.
  if (fragment.includes(lights))
    fragment = fragment.replace(lights, THREE.ShaderChunk.lights_fragment_begin);
  if (
    !shader.vertexShader.includes(parsVertex) ||
    !shader.vertexShader.includes(vertex) ||
    !fragment.includes(parsFragment) ||
    !fragment.includes(DIRECTIONAL_SHADOW_CALL)
  )
    return false;
  shader.vertexShader = shader.vertexShader
    .replace(parsVertex, `${parsVertex}\n${PARS_VERTEX}`)
    .replace(vertex, `${vertex}\n${VERTEX}`);
  shader.fragmentShader = fragment
    .replace(parsFragment, `${parsFragment}\n${PARS_FRAGMENT}`)
    .replace(DIRECTIONAL_SHADOW_CALL, `molenSunShadow( UNROLLED_LOOP_INDEX, ${ARGUMENTS}`);
  Object.assign(shader.uniforms, near, far);
  return true;
}

/**
 * What a sun map's sampler holds while there is no map. A shadow sampler must always have a depth
 * texture with a comparison to read, drawn from or not: three's own stand-in for a null value is
 * never uploaded, the unit then holds a color texture, and the driver rejects every draw of every
 * lit shader.
 */
export function noShadowMap(name: string): THREE.DepthTexture {
  const none = new THREE.DepthTexture(1, 1);
  none.name = name;
  none.compareFunction = THREE.LessEqualCompare;
  none.needsUpdate = true;
  return none;
}
