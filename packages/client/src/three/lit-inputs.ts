// What a lit pixel works out for itself instead of having it passed from the vertex shader (WebGL).
//
// Every value a vertex shader passes on is written for every vertex and carried to every pixel, and
// a city draws millions of vertices a frame. A lit shader passes the pixel's place (three's
// `vViewPosition`) and normal (`vNormal`) already. The fog's depth, the haze's ray and the point's
// place in each of the sun's four shadow maps, 18 numbers, all follow from those two. Worked out
// here they come to the same values, since each is a linear function of the place and the normal as
// interpolated (so the normal is taken as it arrives, not normalized again). On an Apple M5 Max
// (2026-12-24) this took about a sixth off a frame from the air over Osaka at night, and next to
// nothing off one from its streets.
//
// A shader that lacks either input keeps the passed values: an unlit or hand-written one, a
// flat-shaded one (three passes no normal for it; told apart in the shader by FLAT_SHADED), and one
// whose geometry has no normals, for which three offsets the lookups by nothing.
//
// Used by haze.ts, sun-shadow.ts and subject-shadow.ts.

import type * as THREE from 'three';

const POSITION = 'varying vec3 vViewPosition;';
const SET_POSITION = 'vViewPosition = - mvPosition.xyz;';
/** Where three's lighting chunk starts, written out in full: before any light is looked at. */
const LIGHTING = 'vec3 geometryPosition = - vViewPosition;';

/** Whether a shader's pixels know their place relative to the camera, as three's lit ones do. */
export function knowsPosition(shader: THREE.WebGLProgramParametersWithUniforms): boolean {
  return (
    shader.vertexShader.includes(POSITION) &&
    shader.vertexShader.includes(SET_POSITION) &&
    shader.fragmentShader.includes(POSITION)
  );
}

/**
 * Whether a lit shader's pixels can work out their shadow maps' coordinates. `fragment` is its
 * fragment shader with the lighting chunk written out in full.
 */
export function knowsShadowCoords(
  shader: THREE.WebGLProgramParametersWithUniforms,
  fragment: string,
): boolean {
  return (
    knowsPosition(shader) &&
    fragment.includes('#include <normal_pars_fragment>') &&
    fragment.includes(LIGHTING) &&
    (shader as { vertexNormals?: boolean }).vertexNormals !== false
  );
}

/** GLSL condition under which the coordinates are passed after all, given `knowsShadowCoords`. */
export const passedWhen = (known: boolean): string => (known ? 'defined( FLAT_SHADED )' : '1');

/**
 * Work out shadow coordinates ahead of the lighting. `assign` reads `litPlace`, the point in the
 * scene (w 1), and `litNormal`, its normal there (w 0).
 */
export function beforeLighting(fragment: string, assign: string): string {
  return fragment.replace(
    LIGHTING,
    () => /* glsl */ `#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0 && ! defined( FLAT_SHADED )
	{
		vec4 litPlace = vec4( cameraPosition + ( vec4( - vViewPosition, 0.0 ) * viewMatrix ).xyz, 1.0 );
		vec4 litNormal = vec4( ( vec4( vNormal, 0.0 ) * viewMatrix ).xyz, 0.0 );
${assign}
	}
#endif
${LIGHTING}`,
  );
}
