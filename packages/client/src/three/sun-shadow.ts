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
//
// Softening. The sun is half a degree across, so a shadow's edge blurs by a hundredth of the way
// back to what casts it: a curb's is sharp, a tower's a hand or two wide. The maps can only be asked
// whether something stands in front of a given depth (they are read through comparing samplers), so
// the lookup asks at depths moved toward the sun, which leaves out whatever stands closer than that.
// Eight probes round the widest blur say whether anything a few meters up casts here at all: nearly
// everywhere they agree, and the lookup is done. Where they do not, the same probes at sixteen
// distances give the caster's, and sixteen taps over a disc of the width that makes blur the edge.
// They lie on a golden-angle spiral, whose taps line up along no edge, so the blur has neither steps
// nor noise. What stands closer keeps the sharp edge above.
//
// What it costs. three's unroller writes the softening's loops out in full: left as loops, their
// texture reads took a fifth of the time to draw a night frame in which none of them ran, and more
// by day (2026-12-24, Chrome on an Apple M5 Max; the same reads without a loop cost next to nothing
// idle). Keep it so: no `for` around a `texture` here without the pragmas. A light that
// gives no light, the sun at night, is not looked up at all. The maps' coordinates are worked out
// here rather than passed (lit-inputs.ts).

import * as THREE from 'three';
import type { FarShadowUniforms } from './far-shadow';
import { beforeLighting, knowsShadowCoords, passedWhen } from './lit-inputs';
import type { NearShadowUniforms } from './near-shadow';

/** Where a map starts handing over to the next one out, as a share of its half-width. */
export const HANDOVER = 0.8;

/** `passed`: GLSL condition under which the vertex shader passes the coordinates (lit-inputs.ts). */
const parsVertexCode = (passed: string): string => /* glsl */ `
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0 && ${passed}
	uniform mat4 molenNearShadowMatrix;
	uniform vec4 molenNearShadow;
	uniform mat4 molenFarShadowMatrix;
	uniform vec4 molenFarShadow;
	varying vec3 vMolenNearShadowCoord;
	varying vec3 vMolenFarShadowCoord;
#endif
`;

// Sunlight is parallel: the maps' coordinates need no divide.
const vertexCode = (passed: string): string => /* glsl */ `
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0 && ${passed}
	vMolenNearShadowCoord = ( molenNearShadowMatrix * ( worldPosition + vec4( shadowWorldNormal * molenNearShadow.z, 0.0 ) ) ).xyz;
	vMolenFarShadowCoord = ( molenFarShadowMatrix * ( worldPosition + vec4( shadowWorldNormal * molenFarShadow.z, 0.0 ) ) ).xyz;
#endif
`;

/** The same, and three's own coordinates for each light, in the fragment shader. */
const FRAGMENT_COORDS = /* glsl */ `		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * ( litPlace + litNormal * directionalLightShadows[ i ].shadowNormalBias );
		}
		#pragma unroll_loop_end
		#if defined( SHADOWMAP_TYPE_PCF )
		vMolenNearShadowCoord = ( molenNearShadowMatrix * ( litPlace + litNormal * molenNearShadow.z ) ).xyz;
		vMolenFarShadowCoord = ( molenFarShadowMatrix * ( litPlace + litNormal * molenFarShadow.z ) ).xyz;
		#endif`;

/** three's own declaration and sum of those coordinates, in its shadow chunks. */
const THREE_COORD = 'varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];';
const THREE_COORD_SET =
  'vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;';

const parsFragmentCode = (passed: string): string => /* glsl */ `
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	#if ! ( ${passed} ) || defined( SHADOWMAP_TYPE_PCF )
	uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
	uniform vec4 molenNearShadow;
	uniform vec4 molenFarShadow;
	uniform sampler2DShadow molenNearShadowMap;
	uniform sampler2DShadow molenFarShadowMap;
	#if ${passed}
	varying vec3 vMolenNearShadowCoord;
	varying vec3 vMolenFarShadowCoord;
	#else
	vec3 vMolenNearShadowCoord;
	vec3 vMolenFarShadowCoord;
	#endif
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
	uniform mat4 molenNearShadowMatrix;
	uniform mat4 molenFarShadowMatrix;
	float molenDepthToward( mat4 matrix, vec3 toSun ) {
		return dot( vec3( matrix[ 0 ].z, matrix[ 1 ].z, matrix[ 2 ].z ), toSun );
	}
	// Toward the sun, and the width of its shadows' edges for each meter back to what casts them: 0
	// for the same edge at any distance.
	uniform vec4 molenSunSoft;
	const vec2 molenDisc[ 16 ] = vec2[ 16 ](
		vec2( 0.1768, 0.0000 ), vec2( -0.2258, 0.2068 ), vec2( 0.0346, -0.3938 ), vec2( 0.2846, 0.3712 ),
		vec2( -0.5222, -0.0924 ), vec2( 0.4947, -0.3147 ), vec2( -0.1655, 0.6155 ), vec2( -0.3156, -0.6076 ),
		vec2( 0.6846, 0.2500 ), vec2( -0.7123, 0.2940 ), vec2( 0.3434, -0.7337 ), vec2( 0.2537, 0.8089 ),
		vec2( -0.7647, -0.4432 ), vec2( 0.8971, -0.1972 ), vec2( -0.5475, 0.7788 ), vec2( -0.1265, -0.9761 )
	);
	// Meters toward the sun: what stands closer than SOFT_FROM keeps a sharp edge, past SHARP_TO it has
	// a soft one, and from SOFT_TO on it blurs no wider. Between the first two both edges count.
	#define MOLEN_SOFT_FROM 3.0
	#define MOLEN_SHARP_TO 6.0
	#define MOLEN_SOFT_TO 60.0
	// \`lit\`, the sharp shadow at \`coord\`, with the edges of what stands far up the sun's way blurred.
	// \`near\` is how far the near map has taken over there; the blur always comes from the focused one.
	float molenSoften( sampler2DShadow map, vec2 mapSize, float bias, vec3 coord, float near, float lit ) {
		mat4 matrix = directionalShadowMatrix[ 0 ];
		float texels = length( vec3( matrix[ 0 ].x, matrix[ 1 ].x, matrix[ 2 ].x ) ) * mapSize.x;
		// Radii, in texels. Up to eight the taps still overlap; under this one there is nothing to add.
		float widest = min( 0.5 * molenSunSoft.w * MOLEN_SOFT_TO * texels, 8.0 );
		if ( widest < 1.25 ) return lit;
		float toward = molenDepthToward( matrix, molenSunSoft.xyz );
		// Eight probes, one near the middle and the outer ones past the disc's edge, so that no blur
		// starts between them.
		vec2 ring = 1.35 * widest / mapSize;
		float open = 0.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < 8; i ++ ) {
			open += texture( map, vec3( coord.xy + molenDisc[ UNROLLED_LOOP_INDEX * 2 ] * ring, coord.z + toward * MOLEN_SOFT_FROM ) );
		}
		#pragma unroll_loop_end
		if ( open > 7.99 ) return lit;
		if ( open < 0.01 && lit < 0.01 ) {
			// Dark all round: but a gap between leaves is smaller than the blur, and lights all of it.
			float gaps = 0.0;
			#pragma unroll_loop_start
			for ( int i = 0; i < 8; i ++ ) {
				gaps += texture( map, vec3( coord.xy + molenDisc[ UNROLLED_LOOP_INDEX * 2 + 1 ] * widest / mapSize, coord.z + toward * MOLEN_SOFT_FROM ) );
			}
			#pragma unroll_loop_end
			if ( gaps < 0.01 ) return 0.0;
		}
		// Each probe at two distances, as far from the middle of the range on either side.
		float beyond = 0.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < 8; i ++ ) {
			{
				vec2 at = coord.xy + molenDisc[ UNROLLED_LOOP_INDEX * 2 ] * ring;
				float share = ( float( UNROLLED_LOOP_INDEX * 2 ) + 1.0 ) / 32.0;
				vec2 away = MOLEN_SOFT_FROM * pow( vec2( MOLEN_SOFT_TO / MOLEN_SOFT_FROM ), vec2( share, 1.0 - share ) );
				beyond += 2.0 - texture( map, vec3( at, coord.z + toward * away.x ) ) - texture( map, vec3( at, coord.z + toward * away.y ) );
			}
		}
		#pragma unroll_loop_end
		float away = MOLEN_SOFT_FROM * pow( MOLEN_SOFT_TO / MOLEN_SOFT_FROM, clamp( beyond / ( 2.0 * ( 8.0 - open ) ), 0.0, 1.0 ) );
		float radius = clamp( 0.5 * molenSunSoft.w * away * texels, 1.0, widest );
		// The sharp shadow with all that stands close left out: lit where there is nothing else.
		float past = near < 1.0 ? molenShadowTent3( map, mapSize, vec3( coord.xy, coord.z + bias + toward * MOLEN_SHARP_TO ) ) : 1.0;
		if ( near > 0.0 )
			past = mix(
				past,
				molenShadowTent3( molenNearShadowMap, vec2( textureSize( molenNearShadowMap, 0 ) ), vMolenNearShadowCoord + vec3( 0.0, 0.0, molenNearShadow.y + molenDepthToward( molenNearShadowMatrix, molenSunSoft.xyz ) * MOLEN_SHARP_TO ) ),
				near
			);
		// What stands close dims what is left by its share. But the map keeps only what stands nearest
		// the sun: under a tower it no longer knows of the ledge close by, whose shadow the tower's
		// soft edge would then light up. There the taps past the tower's edge look for it themselves,
		// each from as close to the surface as a tilted one leaves it.
		bool under = past < 0.02;
		float soft = 0.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < 16; i ++ ) {
			{
				vec2 off = molenDisc[ i ] * radius;
				float from = under ? max( 0.2, 1.5 * length( off ) / texels ) : MOLEN_SOFT_FROM;
				soft += texture( map, vec3( coord.xy + off / mapSize, coord.z + toward * from ) );
			}
		}
		#pragma unroll_loop_end
		return min( soft / 16.0, under ? 1.0 : lit / past );
	}
	// The first directional light's shadow, from whichever of its maps this fragment is in. A
	// parked map (no intensity) is not read at all. A host that asks three for a softer edge
	// (a shadow radius over its default of 1) gets three's own lookup.
	float molenSunShadow( int index, sampler2DShadow map, vec2 mapSize, float intensity, float bias, float radius, vec4 coord, bool facing ) {
		if ( index != 0 ) return getShadow( map, mapSize, intensity, bias, radius, coord );
		if ( intensity <= 0.0 ) return 1.0;
		float near = 0.0;
		if ( molenNearShadow.x > 0.0 && vMolenNearShadowCoord.z <= 1.0 )
			near = 1.0 - smoothstep( molenNearShadow.w, 1.0, molenShadowEdge( vMolenNearShadowCoord ) );
		float lit = 1.0;
		float edge = molenShadowEdge( coord.xyz );
		if ( near < 1.0 ) {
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
		// Inside the focused map alone, before it hands over to the far one's meters of texel.
		// A face turned from the sun shows no edge of a shadow (leaves let some light through, blurred or not).
		if ( facing && molenSunSoft.w > 0.0 && radius <= 1.0 && edge < molenFarShadow.w && coord.z <= 1.0 )
			lit = molenSoften( map, mapSize, bias, coord.xyz, near, lit );
		return mix( 1.0, lit, intensity );
	}
	// Whether the sun reaches a point so many meters nearer to it: past what stands close over a
	// surface (a crown's own leaves over its underside), and not past the building behind it. The
	// maps hold depth along the light, so it is the same texel at another depth: one tap.
	#define MOLEN_SUN_OVER
	float molenSunOver( sampler2DShadow map, float intensity, vec4 coord, vec3 toSun, float meters ) {
		if ( intensity <= 0.0 ) return 1.0;
		float lit = 1.0;
		if ( molenNearShadow.x > 0.0 && molenShadowEdge( vMolenNearShadowCoord ) < molenNearShadow.w )
			lit = texture( molenNearShadowMap, vMolenNearShadowCoord + vec3( 0.0, 0.0, meters * molenDepthToward( molenNearShadowMatrix, toSun ) ) );
		else if ( molenShadowEdge( coord.xyz ) < 1.0 )
			lit = texture( map, coord.xyz + vec3( 0.0, 0.0, meters * molenDepthToward( directionalShadowMatrix[ 0 ], toSun ) ) );
		else if ( molenFarShadow.x > 0.0 && molenShadowEdge( vMolenFarShadowCoord ) < 1.0 )
			lit = texture( molenFarShadowMap, vMolenFarShadowCoord + vec3( 0.0, 0.0, meters * molenDepthToward( molenFarShadowMatrix, toSun ) ) );
		return mix( 1.0, lit, intensity );
	}
	#else
	#define molenSunShadow( index, map, mapSize, intensity, bias, radius, coord, facing ) getShadow( map, mapSize, intensity, bias, radius, coord )
	#endif
#endif
`;

const ARGUMENTS =
  'directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ]';
/** Whether a surface faces the light at hand, in that chunk's own names. */
const FACING = 'dot( geometryNormal, directLight.direction ) > 0.0';

/** Where the sun is and how wide its shadows' edges grow, for every lit shader to share. */
export interface SunSoftUniforms {
  /** Toward the sun, and the edge's width for each meter back to the caster (0: no softening). */
  molenSunSoft: { value: THREE.Vector4 };
}

/** The sun is half a degree across: how wide an edge it casts from a meter away. */
export const SUN_WIDTH = 0.0093;

export function createSunSoftUniforms(): SunSoftUniforms {
  return { molenSunSoft: { value: new THREE.Vector4(0, 1, 0, 0) } };
}

/** Three's shadow lookup for a directional light, as its lighting chunk writes it (r184-r186). */
export const DIRECTIONAL_SHADOW_CALL: string = `getShadow( ${ARGUMENTS} )`;

/** Where that chunk has a directional light's color, before its shadow is looked up. */
const DIRECTIONAL_INFO = 'getDirectionalLightInfo( directionalLight, directLight );';
/** A dark light is not visible, as three has it for point and spot lights: no lookup is made. */
const DARK_UNSEEN = 'directLight.visible = directLight.color != vec3( 0.0 );';

/**
 * Give a WebGL shader built from three's lighting chunks the sun's nested maps; false if it
 * has none of them (an unlit or hand-written shader), which is then left as it was.
 */
export function injectSunShadow(
  shader: THREE.WebGLProgramParametersWithUniforms,
  near: NearShadowUniforms,
  far: FarShadowUniforms,
  soft: SunSoftUniforms,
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
  const chunks = THREE.ShaderChunk;
  const known =
    knowsShadowCoords(shader, fragment) &&
    chunks.shadowmap_pars_vertex.includes(THREE_COORD) &&
    chunks.shadowmap_vertex.includes(THREE_COORD_SET) &&
    chunks.shadowmap_pars_fragment.includes(THREE_COORD);
  const passed = passedWhen(known);
  if (known) fragment = beforeLighting(fragment, FRAGMENT_COORDS);
  /** One of three's chunks, with `code` in it only where the coordinates are passed. */
  const own = (include: string, chunk: string, code: string, otherwise = ''): string =>
    known
      ? chunk.replace(code, `\n#if ${passed}\n${code}\n#else\n${otherwise}\n#endif\n`)
      : include;
  shader.vertexShader = shader.vertexShader
    .replace(
      parsVertex,
      () =>
        `${own(parsVertex, chunks.shadowmap_pars_vertex, THREE_COORD)}\n${parsVertexCode(passed)}`,
    )
    .replace(
      vertex,
      () => `${own(vertex, chunks.shadowmap_vertex, THREE_COORD_SET)}\n${vertexCode(passed)}`,
    );
  shader.fragmentShader = fragment
    .replace(
      parsFragment,
      () =>
        `${own(
          parsFragment,
          chunks.shadowmap_pars_fragment,
          THREE_COORD,
          THREE_COORD.replace('varying ', ''),
        )}\n${parsFragmentCode(passed)}`,
    )
    .replace(DIRECTIONAL_INFO, `${DIRECTIONAL_INFO}\n\t\t${DARK_UNSEEN}`)
    .replace(
      DIRECTIONAL_SHADOW_CALL,
      `molenSunShadow( UNROLLED_LOOP_INDEX, ${ARGUMENTS}, ${FACING} )`,
    );
  Object.assign(shader.uniforms, near, far, soft);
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
