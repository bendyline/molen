/**
 * The scatter material as a stand's crowns are drawn with it (`./stands.ts`): what places each crown
 * of a patch, and what its leaves look like from the air.
 *
 * Placing: a patch is one instance, but a wood ends where its ground does, so each vertex knows the
 * foot and the bit of its crown (`STAND_FOOT_ATTRIBUTE`). A crown whose bit is cleared is folded into
 * a point; the others stand upright, each on the ground under its own foot, from the plane and
 * curvature the patch was fitted to. The shade drawn between crowns (`BETWEEN` in ./stand-geometry.ts)
 * goes the same way under those at the wood's edge (`standEdges`), which have nothing to meet there.
 *
 * Leaves: seen from above a crown is boughs of leaves lit from every side, with small soft shades
 * between them: tones from a third to twice the mean, in grains of a couple of meters down to a
 * hand's width, finer in some crowns than in others. That is three octaves of noise here, each fading
 * out as a pixel comes to cover it, and the mean stays where it is as they fade. (The single tree's
 * far level, `scatterFactor` in ./scatter-material.ts, is patches of leaves with clean gaps between
 * them, right for a crown standing alone at a few hundred meters; a whole wood of it was camouflage.)
 * Near enough to tell, a crown's outline is ragged with them too.
 *
 * WebGL only, as stands are.
 */
import * as THREE from 'three';
import { STAND_FOOT_ATTRIBUTE } from './stand-geometry';

/** Per instance: which crowns of the patch stand, a bit each. */
export const STAND_MASK = 'standMask';
/** Per instance: which of them stand at the wood's edge, where the shade between crowns ends. */
export const STAND_EDGE = 'standEdge';
/** Per instance: the ground's slope along x and z, and its curvature xx, zz and xz (`standGround`). */
export const STAND_SLOPE = 'standSlope';
export const STAND_BEND = 'standBend';

/**
 * The octaves of leaves: how far apart they lie, meters, how far their tone goes either way of the
 * mean, and how far they stand proud of the crown, meters.
 */
const GRAINS = [
  { size: 1.9, tone: 0.12, relief: 0.35 },
  { size: 0.4, tone: 0.3, relief: 0.08 },
  { size: 0.13, tone: 0.3, relief: 0.03 },
] as const;
/** Mean square of a grain's noise once it is stretched to [-1, 1] (by sampling). */
const GRAIN_SQUARE = 0.33;
/**
 * The clumps the leaves lie in, between the two: how far apart, meters, how far they stand proud,
 * and the mean light of their pattern (`scatterClumps`), which it is scaled by.
 */
const CLUMP = 1.05;
const CLUMP_RELIEF = 0.2;
const CLUMP_MEAN = 0.85;
/** Footprints, as shares of a grain's size, over which it fades out. */
const GRAIN_FADE: readonly [number, number] = [0.6, 1.5];
/** The finest leaves' and the coarsest leaves' size, against the grains'. */
const LEAF_SIZES: readonly [number, number] = [0.75, 1.3];
/** How far round from the camera a crown's surface has turned where its leaves begin to part. */
const RAGGED = 0.3;

const VERTEX_HEAD = /* glsl */ `
attribute uint ${STAND_MASK};
attribute uint ${STAND_EDGE};
attribute vec2 ${STAND_SLOPE};
attribute vec3 ${STAND_BEND};
attribute vec3 ${STAND_FOOT_ATTRIBUTE};
flat varying vec3 vStandCrown;
`;

const PLACE = /* glsl */ `
#include <begin_vertex>
	float standPart = fract( ${STAND_FOOT_ATTRIBUTE}.z );
	vStandCrown = vec3( ${STAND_FOOT_ATTRIBUTE}.xy, step( 0.1, standPart ) );
	uint standBit = uint( ${STAND_FOOT_ATTRIBUTE}.z + 0.5 );
	if ( ( ( ${STAND_MASK} >> standBit ) & 1u ) == 0u ) transformed = vec3( 0.0 );
	// The shade between crowns is there for the next one's to meet: not past the last tree.
	else if ( standPart > 0.02 && standPart < 0.1 && ( ( ${STAND_EDGE} >> standBit ) & 1u ) == 1u ) transformed = vec3( 0.0 );
	vec2 standAt = ( instanceMatrix * vec4( ${STAND_FOOT_ATTRIBUTE}.x, 0.0, ${STAND_FOOT_ATTRIBUTE}.y, 0.0 ) ).xz;
	float standRise = dot( ${STAND_SLOPE}, standAt ) +
		dot( ${STAND_BEND}, vec3( standAt * standAt, standAt.x * standAt.y ) );
`;

const RAISE = /* glsl */ `
	transformed.y += standRise / instanceMatrix[ 1 ][ 1 ];
#include <project_vertex>
`;

/** One octave: its tone into `light`, what that adds to the mean into `mean`, its relief into `tilt`. */
const grain = (
  { size, tone, relief }: (typeof GRAINS)[number],
  index: number,
): string => /* glsl */ `
	fade = 1.0 - smoothstep( ${GRAIN_FADE[0].toFixed(2)}, ${GRAIN_FADE[1].toFixed(2)}, footprint / ( leaf * ${size.toFixed(2)} ) );
	if ( fade > 0.0 ) {
		vec3 slope;
		float raw = scatterValue( at / ${size.toFixed(2)} + ${(index * 17.3).toFixed(1)}, slope );
		float grain = 2.0 * smoothstep( 0.15, 0.85, raw ) - 1.0;
		light += ${tone.toFixed(2)} * fade * grain;
		mean += ${(tone * tone * GRAIN_SQUARE).toFixed(5)} * fade * fade;
		tilt += slope * ( fade * ${(relief / size).toFixed(4)} );
		${index === 0 ? '' : 'edge = grain * fade;'}
	}
`;

const LEAVES = /* glsl */ `
flat varying vec3 vStandCrown;

// The light of a stand's leaves at this fragment, about 1; cut: over 0 where no leaf is.
float standLeaves( vec2 atlas, out float cut ) {
	float height = clamp( vScatterCanopy - 1.0, 0.0, 1.0 );
	cut = -1.0;
	float shade = mix( 0.72, 1.08, smoothstep( 0.0, 0.95, height ) );
	// Bark, and a leaf card, whose leaves are the atlas's.
	if ( atlas.x > 0.94 && atlas.y < 0.7 ) return 1.0;
	scatterLeaf = 1.0;
	if ( atlas.x < 0.94 ) return shade;
	float footprint = max( length( fwidth( vScatterLocal ) ), 0.0001 );
	float own = scatterHash( floor( vStandCrown.xy * 8.0 + 0.5 ) );
	float leaf = mix( ${LEAF_SIZES[0].toFixed(2)}, ${LEAF_SIZES[1].toFixed(2)}, own );
	vec3 at = scatterTurn( vScatterLocal, 1.15 ) / leaf + own * vec3( 61.0, 37.0, 53.0 );
	float light = 1.0;
	float mean = 1.0;
	vec3 tilt = vec3( 0.0 );
	float fade;
	float edge = 0.0;
	float near = 0.0;
	${GRAINS.map(grain).join('')}
	// Not so near that a clump is a hand's width of picture: there it is a scale.
	fade = ( 1.0 - smoothstep( 0.35, 1.0, footprint / ( leaf * ${CLUMP.toFixed(2)} ) ) ) *
		smoothstep( 0.02, 0.09, footprint / leaf );
	float clumps = 1.0;
	if ( fade > 0.0 ) {
		vec3 slope;
		clumps = mix( 1.0, scatterClumps( at / ${CLUMP.toFixed(2)}, vec3( 0.36, 0.48, 0.8 ), slope ) * ${(1 / CLUMP_MEAN).toFixed(4)}, fade );
		tilt += slope * ( fade * ${(CLUMP_RELIEF / CLUMP).toFixed(4)} );
		near = fade;
	}
	scatterSlope = scatterUnturn( tilt, 1.15 );
	float facing = abs( dot( normalize( vNormal ), normalize( vViewPosition ) ) );
	cut = near * ${RAGGED.toFixed(2)} * ( 0.5 - edge ) - facing - 0.02;
	return light * light / mean * clumps * shade;
}
`;

const FACTOR = 'diffuseColor.rgb *= scatterFactor( vMapUv, diffuseColor.rgb );';

function placed(vertexShader: string): string {
  return `${VERTEX_HEAD}${vertexShader
    .replace('#include <begin_vertex>', PLACE)
    .replace('#include <project_vertex>', RAISE)}`;
}

let depth: THREE.MeshDepthMaterial | undefined;

/** What a stand's trees with leaves are drawn into the sun's shadow maps with, one for all. */
export function standDepthMaterial(): THREE.MeshDepthMaterial {
  if (depth === undefined) {
    // The shadow pass gives it the leaves' map and their alpha test (three's getDepthMaterial).
    depth = new THREE.MeshDepthMaterial();
    depth.onBeforeCompile = (shader): void => {
      shader.vertexShader = placed(shader.vertexShader);
    };
    depth.customProgramCacheKey = (): string => 'worldgen-stand-depth@2';
    depth.name = 'worldgen:stand:depth';
  }
  return depth;
}

const made = new WeakMap<THREE.Material, THREE.Material>();

/** `base` (the scatter material, or its opaque twin) drawing stands' patches, one per material. */
export function standMaterial(base: THREE.Material): THREE.Material {
  const known = made.get(base);
  if (known !== undefined) return known;
  const material = base.clone();
  material.onBeforeCompile = function (this: THREE.Material, shader, renderer): void {
    base.onBeforeCompile.call(this, shader, renderer);
    shader.vertexShader = placed(shader.vertexShader);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        FACTOR,
        // A crown drawn as its own plant is shaded as that is.
        `float standCut = - 1.0;
       if ( vStandCrown.z > 0.5 ) ${FACTOR}
       else diffuseColor.rgb *= standLeaves( vMapUv, standCut );
       #ifdef USE_ALPHATEST
         diffuseColor.a = min( diffuseColor.a, 0.5 - 4.0 * standCut );
       #endif`,
      )
      .replace('void main() {', () => `${LEAVES}\nvoid main() {`);
  };
  const key = base.customProgramCacheKey.bind(base);
  material.customProgramCacheKey = (): string => `${key()}|stand@5`;
  material.name = `${base.name}:stand`;
  base.addEventListener('dispose', () => {
    material.dispose();
    made.delete(base);
  });
  made.set(base, material);
  return material;
}
