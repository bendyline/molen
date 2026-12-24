// Aerial perspective for WebGL: haze that builds with distance, thins with height and warms toward
// the sun, in place of three's flat fog curve.
//
// Real haze is denser near the ground. Seen along a ray, what matters is how much air of what
// density the ray crosses: exponential extinction over the ray's length, scaled by the mean of the
// density profile exp(-h / H) between the camera's height and the point's (an exact integral). A
// street a kilometre off is a little softer, a skyline 8 km off half gone, a ridge stands clear of
// the valley below it, and from an airliner the ground is veiled much less than its distance
// alone would say. The haze takes the scene fog's color, warmer toward the sun's bearing, as a
// clear afternoon sky is around the sun.
//
// The scene's own `Fog` keeps its meaning and still applies: whichever fogs more wins. A host (the
// Earth view) moves the linear fog out to the edge of what it streams, so ground ends invisibly
// there, and weather that brings the visibility in (WeatherVisual.fogFor) still closes it.
//
// How it reaches the shaders: three's fog chunks are rewritten in every shader the renderer's
// shared hook builds (cloud-shadows.ts, installWebGlCloudShadows), so a material needs nothing of
// its own. Fog is mixed after tone mapping in WebGL, so `fogColor` is a display color and so is
// the warmth applied to it. The uniforms are one shared object: `writeHaze` once a frame updates
// every program.
//
// WebGPU reads the same uniforms in webgpu-haze.ts. Its fog runs before tone mapping, so it tone-maps
// both colors, blends them as here and returns the radiance that shows the blend (webgpu-display-fog.ts).
//
// Related: renderer.ts (`setHaze`, the per-frame write), weather/clouds.ts (the cloud deck's own
// copy of the same curve), packages/earth/src/client/atmosphere.ts (the Earth view's settings).

import * as THREE from 'three';
import { knowsPosition } from './lit-inputs';

/** Aerial perspective settings, in scene units (meters in the Earth view). */
export interface HazeSettings {
  /**
   * Extinction per unit of distance at height 0 on a clear day. The default, 8.1e-5 per meter,
   * hazes ground at sea level 4% at 500 m, 15% at 2 km and about half at 8 km.
   */
  density?: number;
  /** The height over which the haze thins by a factor of e. Default 1200. */
  scaleHeight?: number;
  /** How much warmer the haze is toward the sun's bearing, 0–1. Default 0.5. */
  warmth?: number;
}

/** The defaults `HazeSettings` fills in. */
export const HAZE_DEFAULTS: Readonly<Required<HazeSettings>> = Object.freeze({
  density: 8.1e-5,
  scaleHeight: 1_200,
  warmth: 0.5,
});

export interface HazeUniforms {
  /** Density at height 0, 1 / scale height, the camera's height, and 1 when on (0 off). */
  molenHaze: { value: THREE.Vector4 };
  /** The sun's horizontal bearing as a unit (x, z) in world axes, in .x and .z, and warmth in .w. */
  molenHazeSun: { value: THREE.Vector4 };
  /**
   * Fog with a top (ogTop of the weather): the top's height and the camera's, in the same frame
   * (absolute world Y), and 1 when on. Only the part of a view below the top is fogged.
   */
  molenFogTop: { value: THREE.Vector4 };
}

export function createHazeUniforms(): HazeUniforms {
  return {
    molenHaze: { value: new THREE.Vector4(0, 0, 0, 0) },
    molenHazeSun: { value: new THREE.Vector4(0, 0, 0, 0) },
    molenFogTop: { value: new THREE.Vector4(0, 0, 0, 0) },
  };
}

/** Settings with their defaults filled in, checked; undefined turns the haze off. */
export function resolveHaze(
  settings: HazeSettings | undefined,
): Required<HazeSettings> | undefined {
  if (settings === undefined) return undefined;
  const resolved = { ...HAZE_DEFAULTS, ...settings };
  if (!(resolved.density >= 0) || !Number.isFinite(resolved.density))
    throw new RangeError('Haze density must be a finite number of at least 0');
  if (!(resolved.scaleHeight > 0) || !Number.isFinite(resolved.scaleHeight))
    throw new RangeError('Haze scale height must be a positive number');
  if (!(resolved.warmth >= 0 && resolved.warmth <= 1))
    throw new RangeError('Haze warmth must be between 0 and 1');
  return resolved;
}

/**
 * One frame's haze: `cameraHeight` is the camera's height in the haze's frame (height 0 where the
 * density is `density`), `sun` the direction toward the sun in world axes, and `clear` how much
 * of the sun's warmth reaches the haze (1 clear, 0 under a closed deck).
 */
export function writeHaze(
  uniforms: HazeUniforms,
  settings: Required<HazeSettings> | undefined,
  cameraHeight: number,
  sun: THREE.Vector3 | undefined,
  clear = 1,
): void {
  const haze = uniforms.molenHaze.value;
  if (settings === undefined || settings.density === 0) {
    haze.set(0, 0, 0, 0);
    return;
  }
  haze.set(
    settings.density,
    1 / settings.scaleHeight,
    Number.isFinite(cameraHeight) ? cameraHeight : 0,
    1,
  );
  const bearing = uniforms.molenHazeSun.value;
  const flat = sun === undefined ? 0 : Math.hypot(sun.x, sun.z);
  // A sun overhead, or one below the horizon, has no side of the sky to warm.
  if (sun === undefined || flat < 1e-3 || sun.y <= 0) bearing.set(0, 0, 0, 0);
  else
    bearing.set(sun.x / flat, 0, sun.z / flat, settings.warmth * Math.max(0, Math.min(1, clear)));
}

/**
 * One frame's fog top (see HazeUniforms.molenFogTop): 	op and cameraHeight in absolute
 * world Y; undefined turns it off, and fog applies at every height as before.
 */
export function writeFogTop(
  uniforms: HazeUniforms,
  top: number | undefined,
  cameraHeight: number,
): void {
  const value = uniforms.molenFogTop.value;
  if (top === undefined || !Number.isFinite(top) || !Number.isFinite(cameraHeight))
    value.set(0, 0, 0, 0);
  else value.set(top, cameraHeight, 1, 0);
}

const RAY = 'varying vec3 vMolenHazeView;';

const PARS_VERTEX = `
#ifdef USE_FOG
${RAY}
#endif`;

const VERTEX = `
#ifdef USE_FOG
	vMolenHazeView = mvPosition.xyz;
#endif`;

const PARS_FRAGMENT = `
#ifdef USE_FOG
${RAY}
uniform vec4 molenHaze;
uniform vec4 molenHazeSun;
uniform vec4 molenFogTop;
#endif`;

/** In place of three's final fog mix; `fogFactor` and `fogColor` are three's. */
const MIX = `vec3 molenFogColor = fogColor;
#ifndef FOG_EXP2
	if ( molenFogTop.z > 0.0 ) {
		// Fog with a top: only the stretch of the view below it is fogged, so valleys fill
		// and ridges above it stand clear, and from above the fog is seen into, not through.
		vec3 molenSpan = ( vec4( vMolenHazeView, 0.0 ) * viewMatrix ).xyz;
		float molenFrom = molenFogTop.y;
		float molenTo = molenFogTop.y + molenSpan.y;
		float molenLow = min( molenFrom, molenTo );
		float molenHigh = max( molenFrom, molenTo );
		float molenBelow = molenHigh - molenLow < 1e-3 ? step( molenLow, molenFogTop.x ) : clamp( ( molenFogTop.x - molenLow ) / ( molenHigh - molenLow ), 0.0, 1.0 );
		fogFactor = smoothstep( fogNear, fogFar, length( molenSpan ) * molenBelow );
	}
#endif
	if ( molenHaze.w > 0.0 ) {
		// The view-space offset turned into world axes (the view matrix's rotation is orthonormal).
		vec3 molenRay = ( vec4( vMolenHazeView, 0.0 ) * viewMatrix ).xyz;
		float molenA = max( molenHaze.z, 0.0 ) * molenHaze.y;
		float molenB = max( molenHaze.z + molenRay.y, 0.0 ) * molenHaze.y;
		// The mean of exp(-h / H) along the ray, exactly; level rays take the limit.
		float molenColumn = abs( molenB - molenA ) < 1e-4 ? exp( - molenA ) : ( exp( - molenA ) - exp( - molenB ) ) / ( molenB - molenA );
		float molenHazed = 1.0 - exp( - molenHaze.x * length( molenRay ) * molenColumn );
		vec2 molenFlat = molenRay.xz / max( length( molenRay.xz ), 1e-4 );
		float molenToward = max( dot( molenFlat, molenHazeSun.xz ), 0.0 );
		float molenWarm = molenHazeSun.w * molenToward * molenToward;
		molenFogColor = clamp( molenFogColor * vec3( 1.0 + 0.10 * molenWarm, 1.0 + 0.02 * molenWarm, 1.0 - 0.14 * molenWarm ), 0.0, 1.0 );
		fogFactor = max( fogFactor, molenHazed );
	}
#ifdef MOLEN_FOG_DIMS
	// Light added over the scene (additive glows): fog takes it away, and adds no fog of its own
	// over what is already fogged behind it.
	molenFogColor = vec3( 0.0 );
#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, molenFogColor, fogFactor );`;

const THREE_MIX = 'gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );';
const THREE_DEPTH = 'varying float vFogDepth;';

/**
 * Give a WebGL shader the haze: true when it was added. A shader is left as it is unless it has
 * all four of three's fog chunks (and three's mix is where this expects it).
 */
export function injectHaze(
  shader: THREE.WebGLProgramParametersWithUniforms,
  uniforms: HazeUniforms,
): boolean {
  const includes = {
    parsVertex: '#include <fog_pars_vertex>',
    vertex: '#include <fog_vertex>',
    parsFragment: '#include <fog_pars_fragment>',
    fragment: '#include <fog_fragment>',
  };
  if (shader.isRawShaderMaterial) return false;
  if (
    !shader.vertexShader.includes(includes.parsVertex) ||
    !shader.vertexShader.includes(includes.vertex)
  )
    return false;
  if (
    !shader.fragmentShader.includes(includes.parsFragment) ||
    !shader.fragmentShader.includes(includes.fragment)
  )
    return false;
  const chunk = THREE.ShaderChunk.fog_fragment;
  if (!chunk.includes(THREE_MIX)) return false;
  const pars = THREE.ShaderChunk.fog_pars_fragment;
  if (knowsPosition(shader) && pars.includes(THREE_DEPTH)) {
    // Both of what fog needs passed, three's depth and the ray here, are the pixel's place.
    shader.vertexShader = shader.vertexShader
      .replace(includes.parsVertex, '')
      .replace(includes.vertex, '');
    shader.fragmentShader = shader.fragmentShader
      .replace(
        includes.parsFragment,
        `${pars.replace(THREE_DEPTH, '')}${PARS_FRAGMENT.replace(RAY, '')}`,
      )
      .replace(
        includes.fragment,
        chunk
          .replace(THREE_MIX, MIX)
          .replaceAll('vFogDepth', 'vViewPosition.z')
          .replaceAll('vMolenHazeView', '- vViewPosition'),
      );
  } else {
    shader.vertexShader = shader.vertexShader
      .replace(includes.parsVertex, `${includes.parsVertex}${PARS_VERTEX}`)
      .replace(includes.vertex, `${includes.vertex}${VERTEX}`);
    shader.fragmentShader = shader.fragmentShader
      .replace(includes.parsFragment, `${includes.parsFragment}${PARS_FRAGMENT}`)
      .replace(includes.fragment, chunk.replace(THREE_MIX, MIX));
  }
  Object.assign(shader.uniforms, uniforms);
  return true;
}
