// Water, wet streets and glass that reflect what the frame shows, on WebGL.
//
// Those materials take their reflections from the sky's map, which has no buildings in it. With
// this on, each of their pixels first follows its reflection through the last frame, and where it
// comes upon something there takes that instead: a skyline in the harbor, a lit sign on a wet road.
//
// It happens in the material's own shader, not in a pass over the finished frame. A pass would
// have to be told how smooth each pixel is, which way its ripples face and how much of its color
// is reflection already: a second draw buffer, 59 MB at 2560 x 1440 with four samples, and one
// more output of every material. The material knows all that, mixes the reflection in as it would
// the sky's, and only pixels that reflect pay for any. What it reads is there already: the frame
// effects (frame-effects.ts) resolve each frame's color and work out its distances for occlusion.
// The color gets smaller levels too, a third more memory (5 MB there), for rougher surfaces.
//
// The last frame is read as the last camera saw it, so what stands still is where it was however
// the camera moves, and what moves is a frame late. Its colors are display colors, turned back into
// light (display-curve.ts). What it does not show, behind the camera or something nearer, the sky's
// map stands in for, as it did for everything.
//
// The search is long, and a shader with it is compiled whole even where a uniform turns it off. On
// Windows, where browsers draw WebGL with Direct3D 11, its compiler fails on the terrain's water with
// it ("internal error: compilation aborted unexpectedly"), and the page loses its context at the
// first pond (2026-12-23). With 4 steps for its 24 it failed too. So the renderer leaves it out until a
// host asks for reflections, and never puts it in where Direct3D draws, or might
// (`screenReflectionsCompile`): there water, streets and glass keep the sky alone.
//
// Related: renderer.ts (`setScreenReflections`), sky-reflections.ts, reflection-probe.ts.

import * as THREE from 'three';
import { lightOfDisplay } from './display-curve';

/** Reflections of the frame itself in water, wet streets and glass. Every field is optional. */
export interface ScreenReflectionSettings {
  /** Share of the frame's reflection that replaces the sky's, 0 to 1. */
  strength?: number;
  /** How far a reflection is followed, meters. */
  reach?: number;
  /** Roughness from which there are none: they fade out from two thirds of it. */
  roughness?: number;
}

export const SCREEN_REFLECTION_DEFAULTS: Readonly<Required<ScreenReflectionSettings>> =
  Object.freeze({ strength: 1, reach: 6_000, roughness: 0.6 });

const RANGES: { [K in keyof ScreenReflectionSettings]-?: readonly [number, number] } = {
  strength: [0, 1],
  reach: [1, 100_000],
  roughness: [0.01, 1],
};

/** Settings with defaults filled in, or `undefined` for none. Throws RangeError on nonsense. */
export function resolveScreenReflections(
  settings: ScreenReflectionSettings | undefined,
): Required<ScreenReflectionSettings> | undefined {
  if (settings === undefined) return undefined;
  const resolved = { ...SCREEN_REFLECTION_DEFAULTS };
  for (const key of Object.keys(RANGES) as (keyof ScreenReflectionSettings)[]) {
    const value = settings[key];
    if (value === undefined) continue;
    const [low, high] = RANGES[key];
    if (typeof value !== 'number' || !Number.isFinite(value) || value < low || value > high)
      throw new RangeError(`Screen reflection ${key} must be a number from ${low} to ${high}`);
    resolved[key] = value;
  }
  return resolved;
}

/** What a finished frame leaves to be reflected in the next. */
export interface SeenFrame {
  /** Its display colors, with smaller levels. */
  color: WebGLTexture;
  /** Distance from the camera at half the size, meters. */
  away: WebGLTexture;
  /** Its size, pixels. */
  width: number;
  height: number;
}

/** How one material reflects the frame. */
export interface ScreenReflectionSurface {
  /**
   * What stands no higher over the surface than this is part of it, meters (default 0.03). A pane
   * sits in a frame, which its reflections would else catch on.
   */
  clear?: number;
  /**
   * Distance from the camera past which it reflects the sky's map alone, meters (default: none).
   * For what is small on the screen from there: a tower's windows would sparkle.
   */
  within?: number;
  /** Only add the search (`molenSeenAlong`), for a shader that puts it to use itself. */
  own?: boolean;
}

/**
 * Have a lit WebGL material reflect the frame while the renderer's screen reflections are on. For
 * water, wet ground and glass, whose shaders have two textures to spare (WebGL promises sixteen).
 * Call it before the material first draws; a `clone()` stays marked.
 */
export function enableScreenReflections<T extends THREE.Material>(
  material: T,
  surface: ScreenReflectionSurface = {},
): T {
  material.userData.molenScreenReflections = { ...surface };
  return material;
}

const ENVIRONMENT = '#include <envmap_physical_pars_fragment>';
const SKY = 'return envMapColor.rgb * envMapIntensity;';

const seen = (curve: string): string => /* glsl */ `
#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV ) && defined( TONE_MAPPING )
	#define MOLEN_SEEN
	uniform sampler2D molenSeenColor;
	uniform highp sampler2D molenSeenAway;
	// From this frame's view to the last one's; 1 / P00, 1 / P11 and the projection's shift there.
	uniform highp mat4 molenSeenFrom;
	uniform vec4 molenSeenLens;
	// Strength (0: none), reach (m), the roughness where they end, the last frame's height (pixels).
	uniform vec4 molenSeenLimits;
	// The clear sky as drawn, at the horizon and overhead, and in w how much of it clouds cover.
	uniform vec3 molenSeenHorizon;
	uniform vec4 molenSeenZenith;
	// The clouds' display color, and in w whether the sky is known at all.
	uniform vec4 molenSeenCloud;
	${curve}
	vec2 molenSeenAt( vec3 at ) {
		return ( at.xy / ( molenSeenLens.xy * - at.z ) - molenSeenLens.zw ) * 0.5 + 0.5;
	}
	// The sky as drawn, along a direction in the world that goes up. The sky's map has its light, not
	// its look: paler, and nearly white under clouds. Water that takes the frame's own sky where that
	// is in view and the map's where it is not would change color with every tilt of the head.
	vec3 molenSeenSky( vec3 way, vec3 map ) {
		if ( molenSeenCloud.w <= 0.0 ) return map;
		vec3 clear = mix( molenSeenHorizon, molenSeenZenith.rgb, pow( saturate( way.y ), 0.45 ) );
		return mix( clear, molenLightOf( molenSeenCloud.rgb ), molenSeenZenith.w );
	}
	// The color's level for what is far off: a rough surface gathers light from a cone, so many pixels
	// wide there. Nearer to the surface than to the eye the cone is narrower, by its share of the way.
	float molenSeenLevel( float roughness ) {
		return log2( max( roughness * roughness * 0.6 * molenSeenLimits.w / ( 2.0 * molenSeenLens.y ), 1.0 ) );
	}
	// The distance the last frame shows at uv, and whether a way that is at ray meters there has gone
	// behind it. What lies in the reflecting surface itself (through from, facing up) never counts: a
	// texel has the distance of one of its four pixels, and a way that leaves the surface at a low
	// angle would else find that surface before anything.
	bool molenSeenBehind( highp vec2 uv, highp float ray, highp vec3 from, vec3 up, out highp float there ) {
		ivec2 size = textureSize( molenSeenAway, 0 );
		ivec2 texel = clamp( ivec2( uv * vec2( size ) ), ivec2( 0 ), size - 1 );
		there = texelFetch( molenSeenAway, texel, 0 ).r;
		if ( ray <= there ) return false;
		vec2 ndc = ( vec2( texel ) + 0.25 ) / vec2( size ) * 2.0 - 1.0 + molenSeenLens.zw;
		return dot( vec3( ndc * molenSeenLens.xy * there, - there ) - from, up ) > MOLEN_SEEN_CLEAR + 0.001 * there;
	}
	// The light that comes along dir (view space) as the last frame shows it, and how sure that is, for
	// a surface that faces up. What the frame shows is taken to be so thick, as a share of its
	// distance: a way that passes farther behind it than that goes on. With sky, a way that meets
	// nothing takes the sky the frame shows there.
	vec4 molenSeenAlong( vec3 dir, vec3 up, float roughness, float thick, bool sky ) {
		float keep = molenSeenLimits.x *
			( 1.0 - smoothstep( molenSeenLimits.z * 0.67, molenSeenLimits.z, roughness ) );
		#ifdef MOLEN_SEEN_WITHIN
			keep *= 1.0 - smoothstep( MOLEN_SEEN_WITHIN * 0.5, MOLEN_SEEN_WITHIN, vViewPosition.z );
		#endif
		if ( keep <= 0.0 ) return vec4( 0.0 );
		highp vec3 from = ( molenSeenFrom * vec4( - vViewPosition, 1.0 ) ).xyz;
		// Behind the last camera: the view has jumped.
		if ( from.z > - 0.05 ) return vec4( 0.0 );
		highp vec3 along = mat3( molenSeenFrom ) * dir;
		vec3 facing = mat3( molenSeenFrom ) * up;
		float reach = molenSeenLimits.y;
		// Short of the camera's own plane.
		if ( along.z > 0.0 ) reach = min( reach, ( - from.z - 0.2 ) / along.z );
		if ( reach <= 0.0 ) return vec4( 0.0 );
		highp vec3 to = from + along * reach;
		highp vec2 start = molenSeenAt( from );
		highp vec2 over = molenSeenAt( to ) - start;
		// On the screen a straight line's distance goes by its inverse.
		highp float near = 1.0 / - from.z;
		highp float far = 1.0 / - to.z - near;
		// Up to the edge of the picture.
		vec2 sides = ( step( 0.0, over ) - start ) / ( over + vec2( equal( over, vec2( 0.0 ) ) ) * 1e-6 );
		float last = clamp( min( sides.x, sides.y ), 0.0, 1.0 );
		float texel = 1.0 / max( length( over * vec2( textureSize( molenSeenAway, 0 ) ) ), 1e-3 );
		float steps = min( float( MOLEN_SEEN_STEPS ), ceil( last / texel ) );
		float stagger = fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) );
		float before = 0.0;
		float hit = - 1.0;
		highp float was = - from.z;
		highp float there;
		for ( int i = 0; i < MOLEN_SEEN_STEPS; i ++ ) {
			if ( float( i ) >= steps ) break;
			// Closer together at first, where a curb is all there is to find. The last at the very end:
			// most of the distance lies in the last few texels of a long way.
			float t = float( i ) + 1.0 >= steps ? 1.0 : ( float( i ) + 0.25 + 0.75 * stagger ) / steps;
			t *= last * sqrt( t );
			highp float ray = 1.0 / ( near + far * t );
			if ( molenSeenBehind( start + over * t, ray, from, facing, there ) && there > was - 0.5 - thick * there ) {
				hit = t;
				break;
			}
			before = t;
			was = ray;
		}
		if ( hit < 0.0 ) {
			if ( ! sky || along.z >= 0.0 ) return vec4( 0.0 );
			vec2 uv = molenSeenAt( along );
			// The sky changes slowly round the horizon: past the sides, what is at the side will do.
			uv.x = clamp( uv.x, 0.02, 0.98 );
			keep *= smoothstep( 0.0, 0.2, min( uv.y, 1.0 - uv.y ) );
			if ( keep <= 0.0 || textureLod( molenSeenAway, uv, 0.0 ).r < 1e8 ) return vec4( 0.0 );
			return vec4( molenLightOf( textureLod( molenSeenColor, uv, molenSeenLevel( roughness ) ).rgb ), keep );
		}
		for ( int i = 0; i < 5; i ++ ) {
			float t = ( before + hit ) * 0.5;
			if ( molenSeenBehind( start + over * t, 1.0 / ( near + far * t ), from, facing, there ) ) hit = t;
			else before = t;
		}
		highp vec2 uv = start + over * hit;
		highp float ray = 1.0 / ( near + far * hit );
		molenSeenBehind( uv, ray, from, facing, there );
		// Off by no more than the way goes from one texel to the next, and its thickness.
		highp float next = abs( 1.0 / max( near + far * ( hit + texel ), 1e-7 ) - ray );
		if ( abs( ray - there ) > 1.0 + thick * there + 2.0 * next ) return vec4( 0.0 );
		vec2 inside = min( uv, 1.0 - uv );
		keep *= smoothstep( 0.0, 0.06, min( inside.x, inside.y ) );
		highp vec3 met = vec3( ( uv * 2.0 - 1.0 + molenSeenLens.zw ) * molenSeenLens.xy * ray, - ray );
		float level = molenSeenLevel( roughness * sqrt( min( 1.0, distance( met, from ) / ray ) ) );
		return vec4( molenLightOf( textureLod( molenSeenColor, uv, level ).rgb ), keep );
	}
#endif
`;

/** How many places along its way each reflection is looked for, before the last few halvings. */
const STEPS = 24;

const BLANK = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
BLANK.name = 'molen:nothing-seen';
BLANK.needsUpdate = true;

export interface ScreenReflectionUniforms {
  molenSeenColor: THREE.IUniform<THREE.Texture>;
  molenSeenAway: THREE.IUniform<THREE.Texture>;
  molenSeenFrom: THREE.IUniform<THREE.Matrix4>;
  molenSeenLens: THREE.IUniform<THREE.Vector4>;
  molenSeenLimits: THREE.IUniform<THREE.Vector4>;
  molenSeenHorizon: THREE.IUniform<THREE.Color>;
  molenSeenZenith: THREE.IUniform<THREE.Vector4>;
  molenSeenCloud: THREE.IUniform<THREE.Vector4>;
  [name: string]: THREE.IUniform;
}

/** Give a marked material's shader the search: true when it was added. */
export function injectScreenReflections(
  shader: THREE.WebGLProgramParametersWithUniforms,
  uniforms: ScreenReflectionUniforms,
  material: THREE.Material | undefined,
  toneMapping: THREE.ToneMapping,
): boolean {
  const surface = material?.userData.molenScreenReflections as ScreenReflectionSurface | undefined;
  if (surface === undefined) return false;
  const curve = lightOfDisplay(toneMapping, 'molenLightOf');
  const environment = THREE.ShaderChunk.envmap_physical_pars_fragment;
  const at = environment.indexOf(SKY);
  if (curve === undefined || at < 0 || !shader.fragmentShader.includes(ENVIRONMENT)) return false;
  Object.assign(shader.uniforms, uniforms);
  // Under a clearcoat the search has been made already, for the surface itself: near enough.
  const reflecting = environment
    .replace(
      'vec3 getIBLIrradiance(',
      'vec4 molenSeenLight = vec4( - 1.0 );\n\tvec3 getIBLIrradiance(',
    )
    .replace(
      SKY,
      `#ifdef MOLEN_SEEN
				if ( molenSeenLight.a < 0.0 )
					molenSeenLight = molenSeenAlong( normalize( ( viewMatrix * vec4( reflectVec, 0.0 ) ).xyz ), normal, roughness, 0.15, false );
				return mix( envMapColor.rgb * envMapIntensity, molenSeenLight.rgb, molenSeenLight.a );
			#endif
			${SKY}`,
    );
  shader.fragmentShader = shader.fragmentShader.replace(
    ENVIRONMENT,
    () =>
      `#define MOLEN_SEEN_STEPS ${STEPS}
#define MOLEN_SEEN_CLEAR ${(surface.clear ?? 0.03).toFixed(3)}
${surface.within === undefined ? '' : `#define MOLEN_SEEN_WITHIN ${surface.within.toFixed(1)}`}
${seen(curve)}
${surface.own === true ? environment : reflecting}`,
  );
  return true;
}

const DIRECT3D = /Direct3D|D3D/i;
/**
 * Names that say what draws instead: ANGLE's other backends, Mesa's software and Apple's GPUs. The
 * name of a GPU alone is not enough: Adreno is in Windows computers as well as phones.
 */
const NOT_DIRECT3D = /Vulkan|Metal|OpenGL|llvmpipe|\bApple\b/i;

/**
 * Whether the search can be put in the shaders of a WebGL context by this renderer name. Only where
 * the name says that something other than Direct3D compiles them: getting it wrong costs the page its
 * graphics context, and browsers may hide the name ("WebKit WebGL", "Mozilla") or make one up.
 */
export function screenReflectionsCompile(rendererName: string): boolean {
  return !DIRECT3D.test(rendererName) && NOT_DIRECT3D.test(rendererName);
}

/**
 * Let go of the programs of the marked materials under `root`, so that each is built again, by now
 * with the search, when it is next drawn. Their keys do not say whether they have it.
 */
export function releaseReflectivePrograms(root: THREE.Object3D): void {
  const marked = new Set<THREE.Material>();
  root.traverse((object) => {
    const material = (object as THREE.Mesh).material as
      | THREE.Material
      | THREE.Material[]
      | undefined;
    for (const one of Array.isArray(material) ? material : [material])
      if (one?.userData.molenScreenReflections !== undefined) marked.add(one);
  });
  for (const material of marked) material.dispose();
}

const now = new THREE.Matrix4();
const shift = new THREE.Matrix4();
const zenith = new THREE.Color();
const cloud = new THREE.Color();

/** One renderer's last frame, as its reflective materials read it. */
export class ScreenReflections {
  readonly uniforms: ScreenReflectionUniforms = {
    molenSeenColor: { value: BLANK },
    molenSeenAway: { value: BLANK },
    molenSeenFrom: { value: new THREE.Matrix4() },
    molenSeenLens: { value: new THREE.Vector4(1, 1, 0, 0) },
    molenSeenLimits: { value: new THREE.Vector4(0, 1, 1, 1) },
    molenSeenHorizon: { value: new THREE.Color() },
    molenSeenZenith: { value: new THREE.Vector4() },
    molenSeenCloud: { value: new THREE.Vector4() },
  };
  private readonly color = new THREE.ExternalTexture();
  private readonly away = new THREE.ExternalTexture();
  /** The world to the last frame's view, about the origin it was drawn from. */
  private readonly view = new THREE.Matrix4();
  private readonly origin = new THREE.Vector3();
  private kept = false;

  /**
   * Before a frame is drawn: what its materials may reflect, seen from its camera. `haze` is the
   * color its far ground fades to, which is what a closed sky looks like.
   */
  begin(
    settings: Required<ScreenReflectionSettings>,
    camera: THREE.Camera,
    origin: readonly [number, number, number],
    sky: { drawnSky(horizon: THREE.Color, zenith: THREE.Color): number } | undefined,
    haze: THREE.Color | undefined,
  ): void {
    if (!this.kept) return;
    const { uniforms } = this;
    // Without a drawn sky the map is all there is.
    const clouds = sky?.drawnSky(uniforms.molenSeenHorizon.value, zenith) ?? 0;
    uniforms.molenSeenZenith.value.set(
      zenith.r,
      zenith.g,
      zenith.b,
      haze ? Math.min(1, clouds) : 0,
    );
    if (haze !== undefined) {
      // Clear air leaves the haze as blue as the sky it stands for: clouds are grey.
      const grey = haze.r * 0.2126 + haze.g * 0.7152 + haze.b * 0.0722;
      cloud.setRGB(grey, grey, grey).lerp(haze, 0.2).convertLinearToSRGB();
    }
    uniforms.molenSeenCloud.value.set(cloud.r, cloud.g, cloud.b, sky === undefined ? 0 : 1);
    camera.updateMatrixWorld();
    shift.makeTranslation(
      origin[0] - this.origin.x,
      origin[1] - this.origin.y,
      origin[2] - this.origin.z,
    );
    now.multiplyMatrices(shift, camera.matrixWorld);
    uniforms.molenSeenFrom.value.multiplyMatrices(this.view, now);
    uniforms.molenSeenColor.value = this.color;
    uniforms.molenSeenAway.value = this.away;
    const limits = uniforms.molenSeenLimits.value;
    limits.set(settings.strength, settings.reach, settings.roughness, limits.w);
  }

  /** After it is drawn, and for any other picture of the scene: nothing to reflect. */
  end(): void {
    const { uniforms } = this;
    uniforms.molenSeenLimits.value.x = 0;
    uniforms.molenSeenColor.value = BLANK;
    uniforms.molenSeenAway.value = BLANK;
  }

  /** Keep a finished frame for the next, or with `undefined` keep none. */
  keep(
    frame: SeenFrame | undefined,
    camera: THREE.Camera,
    origin: readonly [number, number, number],
  ): void {
    this.kept = frame !== undefined;
    if (frame === undefined) return;
    this.color.sourceTexture = frame.color;
    this.away.sourceTexture = frame.away;
    this.view.copy(camera.matrixWorldInverse);
    this.origin.fromArray(origin);
    const p = camera.projectionMatrix.elements;
    this.uniforms.molenSeenLens.value.set(
      1 / (p[0] as number),
      1 / (p[5] as number),
      p[8] as number,
      p[9] as number,
    );
    this.uniforms.molenSeenLimits.value.w = frame.height;
  }
}
