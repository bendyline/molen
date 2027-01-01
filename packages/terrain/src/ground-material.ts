// Ground variation for terrain and landcover: world-space mottling, hue drift, bare specks and
// fine grain, dry and lush patches on vegetated ground, a small procedural relief that catches the
// sun, and organic edges between neighboring land classes. It is all computed in the shader, so
// it costs no texture and no upload. Flat landcover polygons would otherwise read as one solid
// swatch from edge to edge, meeting their neighbors along straight polygon edges.

import {
  SNOW_COVER_COLOR,
  SNOW_COVER_GLSL,
  SNOW_COVER_PERIOD,
  snowLineNode,
  writeSnowCoverValue,
} from '@bendyline/molen-client/snow';
import type { SnowCoverData } from '@bendyline/molen-schema';
import * as THREE from 'three';
import type { MeshStandardNodeMaterial, Node } from 'three/webgpu';
import { SURFACE_DETAIL_GLSL, SURFACE_DETAIL_PACKING } from './compact-attributes';
import { BLADE_MAP_METRES, BLADE_MAP_SIZE, bladeMap } from './ground-blades';
import {
  TERRAIN_GROUND_CROWN_FULL,
  TERRAIN_GROUND_CROWN_OFFSETS,
  TERRAIN_GROUND_CROWNS,
  TERRAIN_GROUND_LATTICE_SIZE,
  terrainGroundLattice,
} from './ground-crowns';
import { TERRAIN_TRACK_GLSL, terrainTrackNode } from './rail-material';

export interface TerrainGroundMaterialOptions {
  roughness?: number;
  /** Variation amount: 0 is the flat vertex color, 1 the default, up to 2. */
  strength?: number;
  /**
   * Landcover geometries carry per-field row and soil attributes and the neighboring-class blend
   * (`landcoverBlend`) that softens class boundaries.
   */
  agriculture?: boolean;
}

/** Vertex-colored ground for either the legacy WebGL renderer or the WebGPU node renderer. */
export type TerrainGroundMaterial = THREE.MeshStandardMaterial | MeshStandardNodeMaterial;

/**
 * Meters after which the pattern repeats. The noise is periodic over it, so the host can pass
 * its floating origin reduced by this period: the shader then adds small numbers, keeping full
 * float precision, and a rebase never shifts the pattern. Every cell size below divides it.
 */
const PERIOD = SNOW_COVER_PERIOD;
/** Noise cell sizes, meters: broad mottling, mid patches, clumps, grain, and dry/lush areas. */
const BROAD = 64;
const MID = 16;
const FINE = 4;
const CLUMP = 2;
const GRAIN = 1;
const PATCH = 128;
/** Hue drift between yellower and bluer greens, bare specks in turf, and close-up grain. */
const HUE = 32;
const SPECK = 0.5;
/**
 * Soil's share where a speck shows. At 2 m cells and 22% the specks were olive blotches a meter
 * across, which read as camouflage from 15–40 m; small and faint they read as thin turf.
 */
const SPECK_SHARE = 0.14;
/** Share of the specks taken out from about 18 m on, with the turf grain that hid them. */
const SPECK_CALM = 0.6;
const MICRO = 0.5;
const NANO = 0.25;
/** Blade-scale grain: what keeps turf crisp a few meters from a street-level camera. */
const BLADE = 0.0625;
/** Meters of warp on the tuft and speckle coordinates: enough to hide the lattice, not to smear. */
const WARP = 0.8;
/** Land-class boundary noise: wandering edges with ragged fringes. */
const EDGE = 8;
const FRINGE = 2;
const TUFT = 0.5;
/**
 * Meters over which the 2 m-and-finer turf layers (clumps, grain and its warp, half- and
 * quarter-meter grain, specks) fade out with distance. Past about 60 m they are calmed to a
 * fifth or less and read as busy camouflage on a big lawn seen from the air, yet a lawn filling
 * an aerial view paid for every lookup: on an Apple M2 that view ran GPU-bound and throttled.
 */
const OCTAVE_REACH: [number, number] = [60, 120];
/** Mottling's share of brightness at full strength (value noise is mostly within ±0.3). */
const MOTTLE = 0.34;
/**
 * Share of the 2 m clump and 1 m grain layers taken out on turf (and of the 4 m layer, below).
 * At full weight they made blobs a meter or two across that read as camouflage from 15–40 m;
 * the half-meter grain keeps it grassy.
 */
const CALM_CLUMP = 0.65;
const CALM_GRAIN = 0.8;
/** Share of turf mottle taken out between 40 and 160 m from the camera. */
const LAWN_DISTANCE_CALM = 0.55;
/**
 * Half-meter grain taken out on turf, and quarter-meter grain added. Strong half-meter cells
 * read as blobs a meter across from 10–30 m (camouflage); quarter-meter grain reads as sward.
 */
const CALM_MICRO = 0.35;
const NANO_GAIN = 0.4;
/**
 * Share of the 4 m-to-quarter-meter turf layers taken out from about 18 m on. Up close they
 * are grass; from a rooftop or across a street at full weight they swung turf brightness ±20%
 * in blobs a meter across, which read as camouflage rather than lawn. At half weight a lawn
 * 20 m off still varied 11% in 10–20 pixel blotches; real turf there is near even.
 */
const TURF_CALM = 0.7;
/** How strongly turf brightness drives its cool/warm cast. */
const SHADE_GAIN = 1.5;
/** Straw-colored dry areas and darker, bluer lush areas on green ground. */
const DRY: [number, number, number] = [1.28, 1.08, 0.6];
const LUSH: [number, number, number] = [0.82, 0.93, 0.9];
/** Hue of turf mottled darker (lusher) and lighter (drier) than its average. */
const SHADE_COOL: [number, number, number] = [0.95, 1.0, 1.06];
const SHADE_WARM: [number, number, number] = [1.02, 1.0, 0.94];
/** Yellow-green and blue-green ends of the hue drift. */
const WARM: [number, number, number] = [1.03, 1.02, 0.93];
const COOL: [number, number, number] = [0.94, 1.0, 1.06];
/** Share of green ground's saturation taken out, so sunlit turf is grass, not lime. */
const MUTE = 0.28;
/**
 * Keep sunlit greens quiet, with a little more blue in the lighter grasses.
 * The shader, distant ground textures and the matching tuft colors share this
 * linear tint. Neutral and straw tones fall outside the green mask.
 */
const TURF: [number, number, number] = [0.79, 0.85, 0.79];
/** Linear color of bare soil showing through turf. */
const SOIL: [number, number, number] = [0.2, 0.15, 0.09];
/*
 * Paved ground (grey land cover: yards, lots, works, aprons) takes no tone here. Each mapped
 * paved area takes one tone, whole, where the land cover is painted (`terrainPavedAreaTone`,
 * paving-tone.ts), and unmapped ground stays even under the broad mottling above. Until
 * 2026-12-12 the shader cut all near-neutral ground into 32 m cells of a warped grid, each up to
 * 0.7 stops lighter or darker: wavy, diagonal patches of stark grey that no lot was ever paved in
 * (Mike, 2026-12-12).
 */
/** Relief amplitude in meters per noise layer (clumps, tufts, close grain). */
const RELIEF: [number, number, number] = [0.08, 0.04, 0.016];
/**
 * Ground detail (the `landcoverDetail` attribute): shrub crowns (see `TERRAIN_GROUND_CROWNS`)
 * and lighter bare-soil patches in 32 m cells. Single shrubs that small cannot be drawn by the
 * thousand to the horizon, so the ground carries them; near the camera scatter's `crowns` rules
 * stand a shrub on each crown. With a host's plant reach (`setTerrainGroundCrownReach`) each crown
 * is painted exactly where its plant is not drawn, crossfading as the plant shrinks away; without
 * one the painted crowns give way inside `BRUSH_NEAR` (and leave bare ground there).
 */
const BRUSH_SHARE = TERRAIN_GROUND_CROWNS.share;
const BRUSH_CELL = TERRAIN_GROUND_CROWNS.cell;
const BRUSH_RADIUS = TERRAIN_GROUND_CROWNS.radius;
const BRUSH_FULL = TERRAIN_GROUND_CROWN_FULL;
const BRUSH_AT = TERRAIN_GROUND_CROWN_OFFSETS;
/**
 * Meters per pixel over which crowns resolve; coarser, the ground takes their mean color. A
 * crown drawn more than a few pixels across but flat reads as a splotch painted on the ground
 * from any height but the air's, so they resolve only once they are large on screen (a 2 to 5 m
 * crown at 0.25 m per pixel is 8 to 20 pixels), where a host's plants stand on them anyway.
 * They were drawn from 1.5 m per pixel, out to about 300 m from a helicopter.
 */
const BRUSH_RESOLVE: [number, number] = [0.25, 0.75];
const BRUSH_NEAR: [number, number] = [25, 60];
/**
 * Linear sunlit crown colors, each crown drawn between them: the grey-green of creosote and sage
 * and the warmer olive of mesquite and bursage. They match the scatter's shrub models in the same
 * light, since those plants stand on these crowns near the camera. The earlier values, matched to
 * Yuma orthophotos (0.062, 0.066, 0.025 and 0.082, 0.058, 0.019), drew at half the shrubs'
 * brightness and browner: from a helicopter or a hillside the crowns read as dark holes in the
 * ground rather than brush.
 */
const BRUSH_GREEN: [number, number, number] = [0.15, 0.17, 0.075];
const BRUSH_OLIVE: [number, number, number] = [0.17, 0.155, 0.065];
/** Share of the sunlit color left at a crown's shaded rim; the dome's own shading adds to it. */
const BRUSH_RIM = 0.7;
/**
 * Leafy lobes that break a crown's outline (noise cell in meters, and the share of the radius
 * they move it by), and the leaf clumps that mottle its top (cell, and the brightness swing).
 * Both fade out with the footprint, before their cells shimmer.
 */
const BRUSH_LOBE: [number, number] = [1, 0.5];
const BRUSH_CLUMP: [number, number] = [0.5, 0.55];
const BRUSH_DETAIL_FADE: [number, number] = [0.12, 0.35];
/**
 * Height of a crown's dome over its radius, for the bump the light models: a painted crown is
 * lit on the sun's side and shaded away from it, which is what reads as a shrub from the air
 * rather than a stain. It flattens out as the crown shrinks toward a few pixels.
 */
const BRUSH_DOME = 0.45;
const BRUSH_DOME_FADE: [number, number] = [0.2, 0.6];
/**
 * A crown's area-weighted color: the rim blend, smoothstep(0.2, 1, r), averages 0.608 over a
 * disc, and the two tones average to their midpoint.
 */
const brushMean = (i: 0 | 1 | 2): number =>
  ((BRUSH_GREEN[i] + BRUSH_OLIVE[i]) / 2) * (1 + (BRUSH_RIM - 1) * 0.608);
const BRUSH_MEAN: [number, number, number] = [brushMean(0), brushMean(1), brushMean(2)];
const BARE_CELL = 32;
/**
 * Finer noise that breaks a bare patch's outline (cells in meters, and each one's weight beside
 * the 32 m cells' 0.55), and half the width of its edge in that sum. One noise cut at a hard edge
 * drew rounded blobs in two flat tones: from the air, camouflage. The finer cells fade to their
 * mean between `BARE_FADE` meters a pixel, before they would shimmer. The threshold in the shader
 * keeps the share of the ground a patch covers (23% at detail 0.15, 41% at 1).
 */
const BARE_FINE: readonly [cell: number, weight: number][] = [
  [8, 0.27],
  [4, 0.18],
];
const BARE_EDGE = 0.16;
const BARE_FADE: [number, number] = [1.5, 4];
/** The noise sum above which a patch starts, at `landcoverDetail.y` 0, and its change to 1. */
const BARE_AT: [number, number] = [0.633, -0.094];
/**
 * Undergrowth (`landcoverDetail.y` below zero: minus how thick it stands, as woods carry): the
 * shrubs, saplings and bracken under trees. A host's own plants stand within some tens of meters
 * of the camera, and beyond them the floor of a wood seen between its crowns was one flat green, a
 * lawn with trees on it. Leafy masses a few meters across stand over browner gaps of litter, with
 * relief the sun models. Two of the noises lie at 45 degrees to each other, so their lattices
 * never show; each fades to its mean before it would shimmer, and the pattern settles to the two
 * tones' mean, which is the ground's own lightness a little less green: litter shows in it.
 */
const UNDERGROWTH: readonly {
  cell: number;
  weight: number;
  at: [number, number];
  turned?: true;
}[] = [
  // Turned 45 degrees by a sum and a difference, which stretches it: 5.7 m cells.
  { cell: 8, weight: 0.38, at: [23, 61], turned: true },
  { cell: 2, weight: 0.4, at: [71, 37] },
  { cell: 1, weight: 0.22, at: [5, 113] },
];
/** Half the width, about the noise sum's mean, over which gap turns to leaf. */
const UNDERGROWTH_EDGE = 0.15;
const UNDERGROWTH_GAP: [number, number, number] = [0.72, 0.58, 0.52];
const UNDERGROWTH_LEAF: [number, number, number] = [1.38, 1.34, 1.08];
/**
 * Relief of the broadest noise, meters from gap to leaf. The finer ones have none: a bump's slope
 * is taken between neighboring pixels, and cells only a few pixels across came out ribbed.
 */
const UNDERGROWTH_RELIEF = 1.6;
/** What is left of it where a host's own plants stand (nearer than `BRUSH_NEAR`). */
const UNDERGROWTH_NEAR = 0.35;
/**
 * A wood's ground is painted as its crowns look from above, which is right from far off, where that
 * is what the ground stands for. Close by it is the floor between the trunks, and stayed a lawn in
 * the sun and black in the shade: fallen leaves, needles and soil are browner than crowns are, and
 * paler, for crowns shade themselves (`WOOD_LITTER`). Between `WOOD_SHADOWS` meters the trees'
 * shadows on it give out, and it is painted as dark as they leave it (`WOOD_SHADE`), or each gap
 * between crowns would light up there. By `WOOD_FLOOR_FADE` it is what the crowns look like again.
 */
const WOOD_LITTER: [number, number, number] = [1.6, 1.04, 0.92];
const WOOD_SHADE: [number, number, number] = [0.85, 0.62, 0.55];
const WOOD_SHADOWS: [number, number] = [60, 120];
const WOOD_FLOOR_FADE: [number, number] = [500, 2500];
/**
 * Rock (`landcoverDetail.x` below zero: minus the share of it showing, as `steepGround` and mapped
 * bare rock carry). One flat color on a cliff read as a bank of dirt, and beds of smooth noise as
 * a hillside with contour lines drawn on it. A cliff is broken faces: each catches the light as one
 * plane, darker ones lie deeper, and cracks run between them. So its relief is noise over a lattice
 * of tetrahedra, straight between corners, which is flat faces meeting at edges, sampled at the
 * ground's height as well as its plan so a face is as whole on a wall as on a slope; and its
 * cracks are where a second such field crosses its middle, straight from face to face.
 *
 * Cell (meters), how fast height runs through it (below one, faces stand taller than wide), swing
 * of brightness from the deepest face to the proudest, and relief (meters). Cells divide the
 * ground's period; each fades before it would shimmer.
 */
const ROCK_FACES: readonly (readonly [cell: number, rise: number, tone: number, relief: number])[] =
  [
    [16, 0.5, 0.34, 6.5],
    [4, 0.6, 0.3, 1.5],
  ];
/** The cracks' cell and rise as above, half their width in the field's own units, and shade. */
const ROCK_CRACK: readonly [cell: number, rise: number, width: number, shade: number] = [
  16, 0.22, 0.035, 0.5,
];
/** Share of the rock color a face keeps at its mean: cracks darken it. */
const ROCK_MEAN = 1.03;
/** Linear lift of a worn, bare-soil patch over its ground. */
const BARE: [number, number, number] = [1.3, 1.24, 1.14];
/**
 * Lying snow (see `setTerrainGroundSnow`). Through the transition band above the snow line it
 * arrives as patches, thresholded against these noise cells (meters, with their weights) so the
 * covered share of the ground follows the line's smooth cover; past `SNOW_PATCH_FADE` meters the
 * patches are sub-pixel and the ground takes that share evenly.
 */
const SNOW_PATCH: readonly (readonly [cell: number, weight: number, x: number, z: number])[] = [
  [16, 0.6, 91, 37],
  [4, 0.4, 23, 7],
];
const SNOW_PATCH_EDGE = 0.12;
const SNOW_PATCH_FADE: [number, number] = [300, 1500];
/**
 * World-normal up component across which ground goes from shedding snow to holding it: faces
 * steeper than about 58 degrees stay bare rock, and those under about 40 degrees are covered.
 */
const SNOW_HOLD: [number, number] = [0.53, 0.77];
/** How far the patch noise moves that threshold, so a cliff's snow edge is ragged. */
const SNOW_HOLD_RAGGED = 0.12;
/** Brightness variation of the snow surface over 32 m: drifts and hollows. */
const SNOW_DRIFT = 0.1;
/**
 * Wind drifts: the snow surface's own relief, which the light then models, where bare turf has
 * its tufts. Each wave is whole cycles across the ground's period along x and z (so a
 * floating-origin rebase keeps the pattern; 6.5 m, 4.1 m and 1.1 m long here, the first and
 * last nearly parallel as wind lays them), its height in meters, and how many cycles the 32 m
 * tone noise bends it by, which keeps the crests from running straight. Each fades as half its
 * length nears two pixels, like the turf's layers. Waves rather than the noise lattice: a bump
 * taken from that 8-bit texture is stippled, which only plain white shows.
 */
const SNOW_WAVES: readonly (readonly [x: number, z: number, height: number, bend: number])[] = [
  [560, 290, 0.09, 1.5],
  [930, -370, 0.04, -1.1],
  [3300, 1900, 0.012, 2.3],
];
const snowWaveCell = (x: number, z: number): number => PERIOD / Math.hypot(x, z) / 2;
/** Tint of a drift's hollow against its crest: denser snow, lit more by the sky. */
const SNOW_HOLLOW: [number, number, number] = [0.92, 0.955, 1];
/** Share of the turf's bump relief that snow smooths away. */
const SNOW_SMOOTH = 0.85;
/**
 * Paving under snow: a road or lot is ploughed and driven on, so packed, greyer snow covers
 * between `SNOW_ROAD[0]` and `SNOW_ROAD[1]` of it in 2 m patches with the paving showing through;
 * sidewalks and plazas keep more, and unpaved bands and track ballast nearly all of it.
 */
const SNOW_PACKED: [number, number, number] = [0.6, 0.63, 0.67];
const SNOW_ROAD: [number, number] = [0.4, 0.85];
const SNOW_WALK: [number, number] = [0.75, 0.95];
const SNOW_LOOSE = 0.95;
const glslVec3 = (v: readonly number[]): string => `vec3(${v.map((x) => x.toFixed(3)).join(', ')})`;
const glslVec2 = (v: readonly number[]): string => `vec2(${v.map((x) => x.toFixed(1)).join(', ')})`;
/**
 * Texels across the shared lattice texture, and the largest cell read from it. A cell of 4 m or
 * finer repeats in 512 cells, a span that still divides the 4096 m period. One filtered fetch at
 * a smoothstep-remapped coordinate is exactly value noise, where hashing its four corners cost
 * about sixty instructions: most of the ground's per-pixel cost on an Apple M2.
 */
const NOISE_SIZE = TERRAIN_GROUND_LATTICE_SIZE;
const NOISE_MAX_CELL = 4;

let noiseLattice: THREE.DataTexture | undefined;

/**
 * Random values at integer lattice points, wrapping and linearly filtered (shared, never
 * disposed). The bytes are `terrainGroundLattice()`, which scatter reads the crowns from.
 */
function groundNoiseLattice(): THREE.DataTexture {
  if (noiseLattice === undefined) {
    noiseLattice = new THREE.DataTexture(
      terrainGroundLattice(),
      NOISE_SIZE,
      NOISE_SIZE,
      THREE.RedFormat,
      THREE.UnsignedByteType,
    );
    noiseLattice.name = 'terrain:noise-lattice';
    noiseLattice.wrapS = noiseLattice.wrapT = THREE.RepeatWrapping;
    noiseLattice.magFilter = noiseLattice.minFilter = THREE.LinearFilter;
    noiseLattice.generateMipmaps = false;
    noiseLattice.needsUpdate = true;
  }
  return noiseLattice;
}

interface TerrainGroundState {
  origin: { value: THREE.Vector2 };
  strength: { value: number };
  /** Snow line (rendered Y), transition band, amount (0 is none): `writeSnowCoverValue`. */
  snow: { value: THREE.Vector4 };
  wetness?: { value: number };
  wetnessAt?: number;
  /** Pavement only: meters a pixel may span across a rail in 3D (`setTerrainPavementRailFootprint`). */
  railFootprint?: { value: number };
  /** The host's plant reach (full, radius, shrink, 1), or all zero: `setTerrainGroundCrownReach`. */
  crownReach?: { value: THREE.Vector4 };
}

const noSnow = (): THREE.Vector4 => new THREE.Vector4(0, 150, 0, 0);

/** Vertex shader lines for the snow varying: world height, and how far the surface faces up. */
const SNOW_VERTEX_GLSL = /* glsl */ `
       vec3 terrainSnowNormal = mat3(modelMatrix) * objectNormal;
       float terrainSnowLength = length(terrainSnowNormal);
       vTerrainSnow = vec2((modelMatrix * vec4(transformed, 1.0)).y,
         terrainSnowLength > 0.0 ? terrainSnowNormal.y / terrainSnowLength : 1.0);`;

const states = new WeakMap<THREE.Material, TerrainGroundState>();

// `terrainGroundHash` below is Dave Hoskins' "Hash without Sine", MIT, Copyright (c) 2014 David
// Hoskins (package NOTICE.md).
const GLSL = /* glsl */ `
  varying vec2 vTerrainGround;
  varying vec2 vTerrainSnow;
  uniform float terrainGroundStrength;
  uniform sampler2D terrainGroundNoiseMap;
  uniform vec4 terrainGroundSnow;
  uniform vec4 terrainGroundCrownReach;
  ${SNOW_COVER_GLSL}

  float terrainGroundHash(vec2 c, float period) {
    c -= period * floor(c / period);
    vec3 p3 = fract(vec3(c.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float terrainGroundNoise(vec2 p, float cell) {
    float period = ${PERIOD.toFixed(1)} / cell;
    vec2 q = p / cell;
    vec2 i = floor(q);
    vec2 f = q - i;
    vec2 u = f * f * (3.0 - 2.0 * f);
    if (cell <= ${NOISE_MAX_CELL.toFixed(1)})
      return textureLod(terrainGroundNoiseMap, (i + u + 0.5) / ${NOISE_SIZE.toFixed(1)}, 0.0).r;
    float a = terrainGroundHash(i, period);
    float b = terrainGroundHash(i + vec2(1.0, 0.0), period);
    float c = terrainGroundHash(i + vec2(0.0, 1.0), period);
    float d = terrainGroundHash(i + vec2(1.0, 1.0), period);
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  // The lattice value of one integer cell: a texel center, so bilinear lookup returns it unblended.
  float terrainGroundCell(vec2 cell) {
    return textureLod(terrainGroundNoiseMap, (cell + 0.5) / ${NOISE_SIZE.toFixed(1)}, 0.0).r;
  }

  // Share of this ground that lying snow covers: none below the snow line, patches through the
  // transition band above it, and all of it higher up, less what steep faces shed.
  float terrainGroundSnowCover(float distance) {
    float line = molenSnowLine(vTerrainGround, vTerrainSnow.x, terrainGroundSnow);
    if (line <= 0.0) return 0.0;
    vec2 p = vTerrainGround;
    float n = ${SNOW_PATCH.map(
      ([cell, weight, x, z]) =>
        `terrainGroundNoise(p + vec2(${x.toFixed(1)}, ${z.toFixed(1)}), ${cell.toFixed(1)}) * ${weight.toFixed(2)}`,
    ).join(' + ')};
    float cover = line;
    if (line < 1.0) {
      float patches = smoothstep(-${SNOW_PATCH_EDGE.toFixed(2)}, ${SNOW_PATCH_EDGE.toFixed(2)},
        mix(-${SNOW_PATCH_EDGE.toFixed(2)}, ${(1 + SNOW_PATCH_EDGE).toFixed(2)}, line) - n);
      cover = mix(patches, line,
        smoothstep(${SNOW_PATCH_FADE[0].toFixed(1)}, ${SNOW_PATCH_FADE[1].toFixed(1)}, distance));
    }
    return cover * smoothstep(${SNOW_HOLD[0].toFixed(2)}, ${SNOW_HOLD[1].toFixed(2)},
      vTerrainSnow.y + (n - 0.5) * ${SNOW_HOLD_RAGGED.toFixed(2)});
  }

  // The snow's wind drifts (see SNOW_WAVES): their height in meters, and how far up the
  // longest one this point sits (0.5 where it has faded); tone is the 32 m tone noise.
  float terrainGroundSnowDrift(float footprint, float tone, out float crest) {
    vec2 p = vTerrainGround * ${((2 * Math.PI) / PERIOD).toFixed(10)};
    float bend = (tone - 0.5) * ${(2 * Math.PI).toFixed(7)};
    float height = 0.0;
    float wave;${SNOW_WAVES.map(
      ([x, z, height, bend], i) => `
    wave = sin(dot(p, vec2(${x.toFixed(1)}, ${z.toFixed(1)})) + bend * ${bend.toFixed(2)}) *
      (1.0 - smoothstep(0.25, 0.6, footprint / ${snowWaveCell(x, z).toFixed(3)}));
    height += wave * ${height.toFixed(3)};${i === 0 ? ' crest = 0.5 + 0.5 * wave;' : ''}`,
    ).join('')}
    return height;
  }

  vec3 terrainGroundSnowColor(float tone, float crest) {
    return ${glslVec3(SNOW_COVER_COLOR)} * mix(${glslVec3(SNOW_HOLLOW)}, vec3(1.0), crest) *
      (${(1 - SNOW_DRIFT / 2).toFixed(3)} + ${SNOW_DRIFT.toFixed(3)} * tone);
  }

  // Bare patches and shrub crowns (see BRUSH_SHARE). Where crowns fall below a pixel the ground
  // settles to their mean color at their share, so scrubland keeps its tone from the air.
  // The height out is the crown's dome in meters, for the relief the light models.
  vec3 terrainGroundDetail(vec3 base, vec2 detail, float distance, out float height) {
    vec2 p = vTerrainGround;
    // Derivatives stay outside the branches: they are undefined in divergent control flow.
    float footprint = max(max(length(dFdx(p)), length(dFdy(p))), 0.0001);
    vec3 color = base;
    height = 0.0;
    if (detail.y > 0.0) {
      float edge = ${BARE_AT[0].toFixed(3)} + ${BARE_AT[1].toFixed(3)} * detail.y;
      float fine = 1.0 - smoothstep(${BARE_FADE[0].toFixed(1)}, ${BARE_FADE[1].toFixed(1)}, footprint);
      float worn = 0.5 + ${(1 - BARE_FINE.reduce((sum, [, weight]) => sum + weight, 0)).toFixed(2)} *
        (terrainGroundNoise(p + vec2(97.0, 41.0), ${BARE_CELL.toFixed(1)}) - 0.5) + fine * (
        ${BARE_FINE.map(([cell, weight], i) => `${weight.toFixed(2)} * (terrainGroundNoise(p + ${glslVec2([13 + 46 * i, 71 - 66 * i])}, ${cell.toFixed(1)}) - 0.5)`).join(' + ')});
      float patchShare = smoothstep(edge - ${BARE_EDGE.toFixed(2)}, edge + ${BARE_EDGE.toFixed(2)}, worn);
      color *= mix(vec3(1.0), ${glslVec3(BARE)}, patchShare);
    }
    if (detail.y < 0.0) {
      float growth = min(-detail.y, 1.0) * mix(${UNDERGROWTH_NEAR.toFixed(2)}, 1.0,
        smoothstep(${BRUSH_NEAR[0].toFixed(1)}, ${BRUSH_NEAR[1].toFixed(1)}, distance));
      vec2 turned = vec2(p.x + p.y, p.y - p.x);
      float layer;
      float mass = 0.0;
      float thick = 0.5;${UNDERGROWTH.map(({ cell, weight, at, turned }, i) => {
        const wide = turned ? cell * Math.SQRT1_2 : cell;
        return `
      layer = (terrainGroundNoise(${turned ? 'turned' : 'p'} + ${glslVec2(at)}, ${cell.toFixed(1)}) - 0.5) *
        (1.0 - smoothstep(0.25, 0.6, footprint / ${wide.toFixed(2)}));
      thick += ${weight.toFixed(2)} * layer;${i === 0 ? '\n      mass = layer;' : ''}`;
      }).join('')}
      float leaf = smoothstep(${(0.5 - UNDERGROWTH_EDGE).toFixed(2)}, ${(0.5 + UNDERGROWTH_EDGE).toFixed(2)}, thick);
      color *= mix(vec3(1.0), mix(${glslVec3(UNDERGROWTH_GAP)}, ${glslVec3(UNDERGROWTH_LEAF)}, leaf), growth) *
        mix(vec3(1.0), mix(${glslVec3(WOOD_LITTER)}, ${glslVec3(WOOD_SHADE)},
          smoothstep(${WOOD_SHADOWS[0].toFixed(1)}, ${WOOD_SHADOWS[1].toFixed(1)}, distance)), min(-detail.y, 1.0) *
          (1.0 - smoothstep(${WOOD_FLOOR_FADE[0].toFixed(1)}, ${WOOD_FLOOR_FADE[1].toFixed(1)}, distance)));
      height = mass * growth * ${UNDERGROWTH_RELIEF.toFixed(2)};
    }
    // With a host's plant reach (x full, y radius, z shrink, w on) each crown is painted where its
    // plant is not drawn: all within x stand, then each until its own reach between x and y.
    // The share the ground still paints at this distance is the crowns past their reach.
    vec4 reach = terrainGroundCrownReach;
    bool handoff = reach.w > 0.5;
    float brushShare = detail.x * ${BRUSH_SHARE.toFixed(2)};
    float share = brushShare * (handoff
      ? clamp((distance - reach.x + reach.z) / max(reach.y - reach.x, 1.0), 0.0, 1.0)
      : smoothstep(${BRUSH_NEAR[0].toFixed(1)}, ${BRUSH_NEAR[1].toFixed(1)}, distance));
    if (share > 0.0) {
      vec3 far = mix(color, ${glslVec3(BRUSH_MEAN)}, share);
      float resolved = 1.0 - smoothstep(${BRUSH_RESOLVE[0].toFixed(2)}, ${BRUSH_RESOLVE[1].toFixed(2)}, footprint);
      if (resolved > 0.0) {
        // One candidate crown per cell, present with probability share / BRUSH_FULL; its
        // radius and offset keep it inside the cell, so no neighbor is read. These are the
        // crowns terrainGroundCrown() places shrubs on: keep the two in step.
        vec2 cell = floor(p / ${BRUSH_CELL.toFixed(1)});
        float radius = mix(${BRUSH_RADIUS[0].toFixed(2)}, ${BRUSH_RADIUS[1].toFixed(2)},
          terrainGroundCell(cell + ${glslVec2(BRUSH_AT.radius)}));
        vec2 jitter = vec2(terrainGroundCell(cell), terrainGroundCell(cell + ${glslVec2(BRUSH_AT.jitterZ)})) - 0.5;
        vec2 center = (cell + 0.5) * ${BRUSH_CELL.toFixed(1)} + jitter * (${BRUSH_CELL.toFixed(1)} - 2.0 * radius);
        // Leafy lobes move the outline and leaf clumps mottle the top while they resolve.
        float leafy = 1.0 - smoothstep(${BRUSH_DETAIL_FADE[0].toFixed(2)}, ${BRUSH_DETAIL_FADE[1].toFixed(2)}, footprint);
        float outline = radius;
        float clumps = 1.0;
        if (leafy > 0.0) {
          outline *= 1.0 + (terrainGroundNoise(p + vec2(43.0, 19.0), ${BRUSH_LOBE[0].toFixed(1)}) - 0.5) *
            ${BRUSH_LOBE[1].toFixed(2)} * leafy;
          clumps += (terrainGroundNoise(p + vec2(7.0, 83.0), ${BRUSH_CLUMP[0].toFixed(1)}) - 0.5) *
            ${BRUSH_CLUMP[1].toFixed(2)} * leafy;
        }
        float d = length(p - center);
        float r = d / outline;
        float soft = max(footprint, 0.15);
        float crown = step(terrainGroundCell(cell + ${glslVec2(BRUSH_AT.shown)}),
            min((handoff ? brushShare : share) / ${BRUSH_FULL.toFixed(4)}, 1.0)) *
          (1.0 - smoothstep(outline - soft, outline + soft, d));
        if (handoff) {
          // This crown's plant stands to its own reach, shrinking over the last z meters.
          float plantReach = mix(reach.x, reach.y, terrainGroundCell(cell + ${glslVec2(BRUSH_AT.reach)}));
          crown *= 1.0 - clamp((plantReach - distance) / max(reach.z, 0.01), 0.0, 1.0);
        }
        vec3 lit = mix(${glslVec3(BRUSH_GREEN)}, ${glslVec3(BRUSH_OLIVE)}, terrainGroundCell(cell + vec2(131.0, 17.0)));
        vec3 shaded = lit * mix(1.0, ${BRUSH_RIM.toFixed(2)}, smoothstep(0.2, 1.0, r)) * clumps;
        far = mix(far, mix(color, shaded, crown), resolved);
        float dome = max(1.0 - r * r, 0.0);
        height += dome * dome * radius * ${BRUSH_DOME.toFixed(2)} * crown *
          (1.0 - smoothstep(${BRUSH_DOME_FADE[0].toFixed(2)}, ${BRUSH_DOME_FADE[1].toFixed(2)}, footprint));
      }
      color = far;
    }
    return color;
  }

  // One value a corner of the rock's lattice; height only shifts which one, so the plan keeps its
  // period.
  float terrainRockCorner(vec3 c, float period) {
    return terrainGroundHash(c.xy + c.z * vec2(17.0, 59.0), period);
  }

  // Noise straight across each of the six tetrahedra of a lattice cube: flat faces, meeting at
  // edges. The plan is turned 45 degrees and leaned by the height, so no face lies along an axis.
  float terrainRockFaces(vec2 plan, float level, float cell, float rise) {
    float up = level * rise;
    vec3 q = vec3(plan.x + plan.y + up * 0.6, plan.y - plan.x - up * 0.4, up) / cell;
    float period = ${PERIOD.toFixed(1)} / cell;
    vec3 i = floor(q);
    vec3 f = q - i;
    // From the cube's low corner to its high one along the axes in order of how far each has run.
    vec3 first = f.x >= f.y
      ? (f.x >= f.z ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 0.0, 1.0))
      : (f.y >= f.z ? vec3(0.0, 1.0, 0.0) : vec3(0.0, 0.0, 1.0));
    vec3 last = f.x < f.y
      ? (f.x < f.z ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 0.0, 1.0))
      : (f.y < f.z ? vec3(0.0, 1.0, 0.0) : vec3(0.0, 0.0, 1.0));
    float most = max(f.x, max(f.y, f.z));
    float least = min(f.x, min(f.y, f.z));
    float middle = f.x + f.y + f.z - most - least;
    return terrainRockCorner(i, period) * (1.0 - most) +
      terrainRockCorner(i + first, period) * (most - middle) +
      terrainRockCorner(i + 1.0 - last, period) * (middle - least) +
      terrainRockCorner(i + 1.0, period) * least;
  }

  // Broken rock (see ROCK_FACES): the brightness it multiplies its color by, and its relief in
  // meters. The footprint is the pixel's on the face itself, height included.
  float terrainGroundRock(float share, float footprint, out float height) {
    vec2 p = vTerrainGround;
    float level = vTerrainSnow.x;
    float tone = 0.0;
    float crack = 0.0;
    height = 0.0;
    float shown;
    float face;${ROCK_FACES.map(
      ([cell, rise, tone, relief]) => `
    shown = 1.0 - smoothstep(0.12, 0.35, footprint / ${cell.toFixed(1)});
    if (shown > 0.0) {
      face = (terrainRockFaces(p, level, ${cell.toFixed(1)}, ${rise.toFixed(2)}) - 0.5) * shown;
      tone += face * ${tone.toFixed(2)};
      height += face * ${relief.toFixed(2)};
    }`,
    ).join('')}
    shown = 1.0 - smoothstep(0.02, 0.06, footprint / ${ROCK_CRACK[0].toFixed(1)});
    if (shown > 0.0) {
      face = terrainRockFaces(p + vec2(311.0, 173.0), level, ${ROCK_CRACK[0].toFixed(1)}, ${ROCK_CRACK[1].toFixed(2)});
      crack = (1.0 - smoothstep(0.0, ${ROCK_CRACK[2].toFixed(3)}, abs(face - 0.5))) * shown;
    }
    height *= share;
    return mix(1.0, (${ROCK_MEAN.toFixed(2)} + tone) * (1.0 - ${ROCK_CRACK[3].toFixed(2)} * crack), share);
  }

  // The share of the neighboring class at this pixel: the interpolated weight thresholded
  // against wandering noise, so a class boundary becomes an organic, ragged edge. Far away the
  // noise would shimmer, so it settles to the smooth weight.
  float terrainGroundEdge(float weight, float distance) {
    vec2 p = vTerrainGround;
    // Up close, half-meter tufts and then blade-scale specks break the contour, so one class
    // thins into the other rather than ending on a smooth blob outline or in blob islands.
    float footprint = max(max(length(dFdx(p)), length(dFdy(p))), 0.0001);
    // Within the last few meters the tufts and specks grow to dozens of pixels and read as torn
    // paper, so there the edge keeps only its broad wander.
    float underfoot = smoothstep(0.004, 0.016, footprint);
    float tuft = (1.0 - smoothstep(0.25, 0.6, footprint / ${TUFT.toFixed(1)})) * underfoot;
    float blade = (1.0 - smoothstep(0.25, 0.6, footprint / ${(BLADE * 2).toFixed(3)})) * underfoot;
    // Inside a class (no neighbor in reach, so the weight is 0 or 1) there is no edge to draw:
    // most landcover skips all four lookups, and the finest two wherever they have faded.
    if (weight <= 0.0 || weight >= 1.0) return weight;
    float n = terrainGroundNoise(p + vec2(57.0, 211.0), ${EDGE.toFixed(1)}) * 0.66 +
      terrainGroundNoise(p + vec2(13.0, 97.0), ${FRINGE.toFixed(1)}) * 0.24 +
      (tuft > 0.0 ? mix(0.5, terrainGroundNoise(p + vec2(31.0, 5.0), ${TUFT.toFixed(1)}), tuft) : 0.5) * 0.04 +
      (blade > 0.0 ? mix(0.5, terrainGroundNoise(p + vec2(19.0, 7.0), ${(BLADE * 2).toFixed(3)}), blade) : 0.5) * 0.06;
    n = clamp((n - 0.5) * 1.7 + 0.5, 0.0, 1.0);
    float edge = weight * 1.24 - 0.12;
    float organic = 1.0 - smoothstep(edge - 0.16, edge + 0.16, n);
    return mix(weight, organic, 1.0 - smoothstep(200.0, 700.0, distance));
  }

  vec3 terrainGroundFactor(vec3 base, float distance, out float relief, out float patchDensity) {
    vec2 p = vTerrainGround;
    // Each layer fades as its cells shrink toward two pixels (the ground's own footprint,
    // grazing angles included), so detail reaches as far as it can without ever shimmering.
    float footprint = max(max(length(dFdx(p)), length(dFdy(p))), 0.0001);
    float nano = 1.0 - smoothstep(0.25, 0.6, footprint / ${NANO.toFixed(2)});
    float micro = 1.0 - smoothstep(0.25, 0.6, footprint / ${MICRO.toFixed(1)});
    float grain = 1.0 - smoothstep(0.25, 0.6, footprint / ${GRAIN.toFixed(1)});
    float fine = 1.0 - smoothstep(0.25, 0.6, footprint / ${FINE.toFixed(1)});
    float clump = 1.0 - smoothstep(0.25, 0.6, footprint / ${CLUMP.toFixed(1)});
    float specks = 1.0 - smoothstep(0.25, 0.6, footprint / ${SPECK.toFixed(1)});
    float reach = 1.0 - smoothstep(${OCTAVE_REACH[0].toFixed(1)}, ${OCTAVE_REACH[1].toFixed(1)}, distance);
    nano *= reach;
    micro *= reach;
    grain *= reach;
    clump *= reach;
    specks *= reach;
    float mid = 1.0 - smoothstep(500.0, 2000.0, distance);
    float broad = 1.0 - smoothstep(5000.0, 15000.0, distance);
    float nFine = terrainGroundNoise(p, ${FINE.toFixed(1)});
    // Tufts and speckle, on coordinates gently warped by a 2 m field so the noise lattice never
    // shows (the warp is periodic too, so rebases keep the pattern); strongest on vegetated
    // ground. The finest layers use a grid turned 45 degrees, (x + y, y - x), which stays
    // periodic and is sqrt(2) finer, so no two layers' lattices line up.
    // Each finer layer only where it still shows: past its fade every term it feeds is zero, so
    // most of a distant view skips these noise lookups (and the warp) entirely.
    // Clumps between the 4 m patches and the 1 m grain, so mid-distance turf keeps texture
    // after the finer layers have faded.
    float nClump = 0.5;
    if (clump > 0.0) nClump = terrainGroundNoise(p + vec2(0.37, 1.13), ${CLUMP.toFixed(1)});
    float nGrain = 0.5, nMicro = 0.5, nNano = 0.5;
    if (grain > 0.0) {
      vec2 w = p + (vec2(terrainGroundNoise(p + vec2(17.0, 3.0), 2.0),
        terrainGroundNoise(p + vec2(5.0, 41.0), 2.0)) - 0.5) * ${WARP.toFixed(2)};
      vec2 turned = vec2(w.x + w.y, w.y - w.x);
      nGrain = terrainGroundNoise(w, ${GRAIN.toFixed(1)});
      if (micro > 0.0) {
        nMicro = smoothstep(0.1, 0.9, terrainGroundNoise(turned, ${(MICRO * 2).toFixed(1)}));
        if (nano > 0.0) {
          nNano = smoothstep(0.15, 0.85,
            terrainGroundNoise(turned + vec2(0.37, 0.71), ${(NANO * 2).toFixed(2)}));
          float blade = 1.0 - smoothstep(0.25, 0.6, footprint / ${BLADE.toFixed(4)});
          if (blade > 0.0)
            nNano += (smoothstep(0.2, 0.8, terrainGroundNoise(turned + vec2(0.71, 0.13),
              ${(BLADE * 2).toFixed(3)})) - 0.5) * 0.8 * blade;
        }
      }
    }
    patchDensity = nGrain*0.38 + nMicro*0.47 + nNano*0.15;
    // Only green ground dries out, grows lush, drifts in hue or shows soil; paving, sand and
    // rock keep their hue.
    float green = clamp((base.g - max(base.r, base.b)) * 10.0, 0.0, 1.0);
    float calm = 1.0 - ${TURF_CALM.toFixed(2)} * green * smoothstep(6.0, 18.0, distance);
    float turf = (0.45 + 0.55 * green) * calm;
    float mottle =
      (terrainGroundNoise(p, ${BROAD.toFixed(1)}) - 0.5) * 0.55 * broad +
      (terrainGroundNoise(p, ${MID.toFixed(1)}) - 0.5) * 0.25 * (1.0 - 0.4 * green) * mid +
      (nFine - 0.5) * 0.22 * (1.0 - 0.6 * green) * fine * calm +
      (nClump - 0.5) * 0.24 * (1.0 - ${CALM_CLUMP.toFixed(2)} * green) * clump * turf +
      (nGrain - 0.5) * 0.9 * (1.0 - ${CALM_GRAIN.toFixed(2)} * green) * grain * turf +
      (nMicro - 0.5) * 0.8 * (1.0 - ${CALM_MICRO.toFixed(2)} * green) * micro * turf +
      (nNano - 0.5) * 0.7 * (1.0 + ${NANO_GAIN.toFixed(2)} * green) * nano * turf;
    // A lawn seen from 50–200 m reads as an even sward; full mottle there was a busy camouflage.
    mottle *= 1.0 - ${LAWN_DISTANCE_CALM.toFixed(2)} * green * smoothstep(40.0, 160.0, distance);
    float lum = 1.0 + mottle * ${MOTTLE.toFixed(3)} * terrainGroundStrength;
    // Darker turf is lusher and bluer, lighter turf drier and yellower: shade alone on a
    // yellow-green reads as olive camouflage.
    float turfShade = clamp((lum - 1.0) * ${SHADE_GAIN.toFixed(1)}, -1.0, 1.0);
    vec3 turfCast = turfShade < 0.0 ? ${glslVec3(SHADE_COOL)} : ${glslVec3(SHADE_WARM)};
    // Dry and lush patches, hue drift and bare specks only tint green ground: skip their
    // lookups elsewhere (paving, sand, rock), and the specks wherever they have faded.
    float area = 0.5, hue = 0.5, speck = 0.0;
    if (green > 0.0) {
      area = terrainGroundNoise(p + vec2(311.0, 173.0), ${PATCH.toFixed(1)});
      hue = terrainGroundNoise(p + vec2(71.0, 29.0), ${HUE.toFixed(1)});
      if (specks > 0.0)
        speck = smoothstep(0.68, 0.82, terrainGroundNoise(p + vec2(5.0, 143.0), ${SPECK.toFixed(1)}));
    }
    float dry = clamp(smoothstep(0.5, 0.78, area) * green * broad * 0.3 * terrainGroundStrength, 0.0, 1.0);
    float lush = clamp((1.0 - smoothstep(0.22, 0.45, area)) * green * broad * 0.35 * terrainGroundStrength, 0.0, 1.0);
    vec3 tint = mix(vec3(1.0), ${glslVec3(DRY)}, dry) * mix(vec3(1.0), ${glslVec3(LUSH)}, lush);
    tint *= mix(vec3(1.0), mix(${glslVec3(WARM)}, ${glslVec3(COOL)}, hue),
      clamp(green * mid * 0.35 * terrainGroundStrength, 0.0, 1.0));
    speck = clamp(speck * green * specks * ${SPECK_SHARE.toFixed(2)} * terrainGroundStrength *
      (1.0 - ${SPECK_CALM.toFixed(2)} * smoothstep(6.0, 18.0, distance)), 0.0, 1.0);
    tint *= mix(vec3(1.0), ${glslVec3(SOIL)} / max(base, vec3(0.001)), speck);
    tint *= mix(vec3(1.0), turfCast, abs(turfShade) * green * 0.6 * terrainGroundStrength);
    // Sunlit turf reads lime when a palette green is lit at full strength; mute it a little.
    vec3 muted = mix(vec3(dot(base, vec3(0.2126, 0.7152, 0.0722))), base, ${(1 - MUTE).toFixed(2)});
    tint *= mix(vec3(1.0), muted / max(base, vec3(0.001)) * ${glslVec3(TURF)},
      clamp(green * terrainGroundStrength, 0.0, 1.0));
    relief = ((nFine - 0.5) * ${RELIEF[0].toFixed(3)} * fine +
      (nClump - 0.5) * ${(RELIEF[1] * 0.75).toFixed(3)} * clump +
      (nGrain - 0.5) * ${RELIEF[1].toFixed(3)} * grain +
      (nMicro - 0.5) * ${RELIEF[2].toFixed(3)} * micro +
      (nNano - 0.5) * ${(RELIEF[2] * 0.5).toFixed(3)} * nano) * terrainGroundStrength * (0.4 + 0.6 * green);
    return lum * tint;
  }

  // Unparametrized bump mapping (Mikkelsen), with unnormalized screen derivatives so the relief
  // keeps its metric slope at every distance.
  vec3 terrainGroundBump(vec3 position, vec3 normal, float relief, float facing) {
    vec3 sx = dFdx(position);
    vec3 sy = dFdy(position);
    vec3 r1 = cross(sy, normal);
    vec3 r2 = cross(normal, sx);
    float det = dot(sx, r1) * facing;
    vec3 slope = sign(det) * (dFdx(relief) * r1 + dFdy(relief) * r2);
    return normalize(abs(det) * normal - slope);
  }
`;

type Tsl = typeof import('three/tsl');

/** The GLSL hash and value noise above, as TSL nodes. */
function tslNoise(tsl: Tsl): {
  hash: (cell: Node<'vec2'>, period: number) => Node<'float'>;
  noise: (p: Node<'vec2'>, size: number) => Node<'float'>;
  cell: (cell: Node<'vec2'>) => Node<'float'>;
} {
  const { dot, float, floor, fract, mix, texture, vec2, vec3 } = tsl;
  type F = Node<'float'>;
  type V2 = Node<'vec2'>;
  const lattice = groundNoiseLattice();
  // Dave Hoskins' "Hash without Sine", MIT, Copyright (c) 2014 David Hoskins (package NOTICE.md).
  const hash = (cell: V2, period: number): F => {
    const c = cell.sub(floor(cell.div(period)).mul(period));
    const p = fract(vec3(c.x, c.y, c.x).mul(0.1031));
    const q = p.add(dot(p, p.yzx.add(33.33)));
    return fract(q.x.add(q.y).mul(q.z)) as unknown as F;
  };
  const noise = (p: V2, size: number): F => {
    const period = PERIOD / size;
    const q = p.div(size);
    const i = floor(q);
    const f = q.sub(i);
    const u = f.mul(f).mul(f.mul(-2).add(3));
    // Sampled at mip 0 explicitly: the call sits inside layer branches, where implicit
    // derivatives are undefined.
    if (size <= NOISE_MAX_CELL) {
      const sampled = texture(lattice, i.add(u).add(0.5).div(NOISE_SIZE) as unknown as V2).level(
        float(0) as unknown as Node,
      ) as unknown as Node<'vec4'>;
      return sampled.r as unknown as F;
    }
    const a = hash(i, period);
    const b = hash(i.add(vec2(1, 0)), period);
    const c = hash(i.add(vec2(0, 1)), period);
    const d = hash(i.add(vec2(1, 1)), period);
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y) as unknown as F;
  };
  // terrainGroundCell: one integer cell's lattice value, read at its texel center.
  const cell = (c: V2): F =>
    (
      texture(lattice, c.add(0.5).div(NOISE_SIZE) as unknown as V2).level(
        float(0) as unknown as Node,
      ) as unknown as Node<'vec4'>
    ).r as unknown as F;
  return { hash, noise, cell };
}

/** The patch noise of terrainGroundSnowCover, as TSL nodes. */
function snowPatchNoise(
  noise: (p: Node<'vec2'>, size: number) => Node<'float'>,
  p: Node<'vec2'>,
  vec2: Tsl['vec2'],
): Node<'float'> {
  let sum: Node<'float'> | undefined;
  for (const [cell, weight, x, z] of SNOW_PATCH) {
    const term = noise(p.add(vec2(x, z)) as unknown as Node<'vec2'>, cell).mul(
      weight,
    ) as unknown as Node<'float'>;
    sum = sum === undefined ? term : (sum.add(term) as unknown as Node<'float'>);
  }
  return sum as Node<'float'>;
}

/** What open ground reflects at a grazing angle, where a smooth surface reflects all of it. */
const GROUND_SHEEN = 0.2;

function parameters(options: TerrainGroundMaterialOptions): THREE.MeshStandardMaterialParameters {
  return { vertexColors: true, roughness: options.roughness ?? 0.97, metalness: 0 };
}

function strength(options: { strength?: number }): number {
  const value = options.strength ?? 1;
  if (!Number.isFinite(value) || value < 0 || value > 2)
    throw new RangeError('Ground variation strength must be between 0 and 2');
  return value;
}

/** WebGL ground: a standard vertex-color material with the variation in its shader hooks. */
export function createTerrainGroundMaterial(
  options: TerrainGroundMaterialOptions = {},
): THREE.MeshStandardMaterial {
  // Off (all zero, w included: a bare Vector4 has w = 1) until a host sets a reach.
  const crownReach = { value: new THREE.Vector4(0, 0, 0, 0) };
  const state: TerrainGroundState = {
    origin: { value: new THREE.Vector2() },
    strength: { value: strength(options) },
    snow: { value: noSnow() },
    crownReach,
  };
  const material = new THREE.MeshStandardMaterial(parameters(options));
  material.name = 'terrain-ground';
  material.onBeforeCompile = (shader, renderer): void => {
    // Renderer-wide hooks (a Molen renderer's cloud shadows) live on the prototype.
    THREE.Material.prototype.onBeforeCompile.call(material, shader, renderer);
    Object.assign(shader.uniforms, {
      terrainGroundOrigin: state.origin,
      terrainGroundStrength: state.strength,
      terrainGroundNoiseMap: { value: groundNoiseLattice() },
      ...(options.agriculture ? { terrainGrass: { value: bladeMap() } } : {}),
      terrainGroundSnow: state.snow,
      terrainGroundCrownReach: crownReach,
    });
    shader.vertexShader = `
      ${options.agriculture ? 'attribute vec4 agricultureRows; attribute vec3 agricultureSoil; attribute vec4 landcoverBlend; attribute vec2 landcoverDetail; varying vec4 vAgricultureRows; varying vec3 vAgricultureSoil; varying vec4 vLandcoverBlend; varying vec2 vLandcoverDetail;' : ''}
      varying vec2 vTerrainGround;
      varying vec2 vTerrainSnow;
      uniform vec2 terrainGroundOrigin;
    ${shader.vertexShader}`.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
       vTerrainGround = (modelMatrix * vec4(transformed, 1.0)).xz + terrainGroundOrigin;${SNOW_VERTEX_GLSL}
       ${options.agriculture ? 'vAgricultureRows = agricultureRows; vAgricultureSoil = agricultureSoil; vLandcoverBlend = landcoverBlend; vLandcoverDetail = landcoverDetail;' : ''}`,
    );
    shader.fragmentShader = `${GLSL}
      ${options.agriculture ? 'uniform sampler2D terrainGrass; varying vec4 vAgricultureRows; varying vec3 vAgricultureSoil; varying vec4 vLandcoverBlend; varying vec2 vLandcoverDetail;' : ''}
    ${shader.fragmentShader}`
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
       float terrainGroundDistance = length(vViewPosition);
       float terrainGroundCrownHeight = 0.0;
       ${
         options.agriculture
           ? `
       diffuseColor.rgb = mix(diffuseColor.rgb, vLandcoverBlend.yzw,
         terrainGroundEdge(vLandcoverBlend.x, terrainGroundDistance));
       float phase = vAgricultureRows.x;
       float rowFade = 1.0 - smoothstep(0.18, 0.65, fwidth(phase));
       float band = 1.0 - smoothstep(0.15, 0.36, abs(fract(phase) - 0.5));
       float coverage = mix(0.6, band, rowFade) * vAgricultureRows.w * clamp(vAgricultureRows.y / 3.0, 0.0, 1.0);
       vec3 fieldColor = mix(vAgricultureSoil, diffuseColor.rgb, coverage);
       float strip = (fract(phase / 8.0) < 0.5 ? 0.97 : 1.03);
       strip = mix(1.0, strip, 1.0 - smoothstep(0.18, 0.65, fwidth(phase / 8.0)));
       diffuseColor.rgb = mix(diffuseColor.rgb, fieldColor * strip, vAgricultureRows.z);
       diffuseColor.rgb = terrainGroundDetail(diffuseColor.rgb, vLandcoverDetail, terrainGroundDistance,
         terrainGroundCrownHeight);
       float terrainRock = clamp(-vLandcoverDetail.x, 0.0, 1.0) * terrainGroundStrength;
       // Outside the branch: derivatives are undefined in divergent control flow.
       float terrainRockFootprint = max(max(length(dFdx(vViewPosition)), length(dFdy(vViewPosition))), 0.0001);
       if (terrainRock > 0.0) {
         float terrainRockHeight;
         diffuseColor.rgb *= terrainGroundRock(min(terrainRock, 1.0), terrainRockFootprint, terrainRockHeight);
         terrainGroundCrownHeight += terrainRockHeight;
       }`
           : ''
}
       float terrainGroundRelief = 0.0;
       float patchDensity;
       diffuseColor.rgb *= terrainGroundFactor(diffuseColor.rgb, terrainGroundDistance, terrainGroundRelief, patchDensity);
       terrainGroundRelief += terrainGroundCrownHeight;
       // Outside the branch: derivatives are undefined in divergent control flow.
       float terrainSnowFootprint =
         max(max(length(dFdx(vTerrainGround)), length(dFdy(vTerrainGround))), 0.0001);
       ${
         options.agriculture
           ? `
       float grassGreen=clamp((diffuseColor.g-max(diffuseColor.r,diffuseColor.b))*12.0,0.0,1.0);
       float brush=clamp(vLandcoverDetail.x*1.6,0.0,1.0);
       float grassShare = max(brush,vAgricultureRows.w+vAgricultureRows.y*grassGreen) *
         (1.0-vAgricultureRows.z) * terrainGroundStrength *
         (1.0-smoothstep(0.06,0.26,terrainSnowFootprint)) *
         (1.0-smoothstep(32.0,76.0,terrainGroundDistance));
       if(grassShare>0.0){
         vec2 uv = vTerrainGround / ${BLADE_MAP_METRES.toFixed(1)};
         float mip = log2(max(1.0,terrainSnowFootprint * ${(BLADE_MAP_SIZE / BLADE_MAP_METRES).toFixed(1)}));
         float strokes=textureLod(terrainGrass,uv,mip).r;
         float fans=textureLod(terrainGrass,vec2(uv.x-uv.y,uv.x+uv.y)*0.5+0.41,max(0.0,mip-0.5)).r;
         float tips=(mix(strokes,fans,0.18+0.58*brush)-0.502)*min(1.0,grassShare);
         float leaves=smoothstep(0.44,0.72,patchDensity+0.19*tips)*brush*min(1.0,grassShare);
         diffuseColor.rgb*= (1.0+vec3(1.34,1.16,0.73)*tips)*(1.0-vec3(0.51,0.29,0.46)*leaves);
         terrainGroundRelief+=tips*(0.016+0.012*brush)+0.025*leaves;
       }`
           : ''
}
       float terrainSnow = terrainGroundSnowCover(terrainGroundDistance);
       if (terrainSnow > 0.0) {
         float terrainSnowTone = terrainGroundNoise(vTerrainGround + vec2(7.0, 61.0), 32.0);
         float terrainSnowCrest;
         float terrainSnowDrift =
           terrainGroundSnowDrift(terrainSnowFootprint, terrainSnowTone, terrainSnowCrest);
         diffuseColor.rgb = mix(diffuseColor.rgb,
           terrainGroundSnowColor(terrainSnowTone, terrainSnowCrest), terrainSnow);
         terrainGroundRelief = terrainGroundRelief * (1.0 - ${SNOW_SMOOTH.toFixed(2)} * terrainSnow) +
           terrainSnowDrift * terrainSnow;
       }`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
       normal = terrainGroundBump(-vViewPosition, normal, terrainGroundRelief, faceDirection);`,
      )
      // Turf and soil shade themselves from a grazing sun, which a smooth sheet would mirror:
      // without this a lawn seen toward a low sun was white.
      .replace(
        '#include <lights_physical_fragment>',
        `#include <lights_physical_fragment>
       material.specularF90 = ${GROUND_SHEEN.toFixed(2)};`,
      );
  };
  material.customProgramCacheKey = (): string =>
    `terrain-ground@42:${options.agriculture === true}`;
  states.set(material, state);
  return material;
}

/**
 * Ground for an initialized renderer's backend. WebGPU does not run onBeforeCompile hooks, so
 * that path builds the same variation as TSL nodes; node modules load only when selected.
 */
export async function createTerrainGroundMaterialAsync(
  options: TerrainGroundMaterialOptions = {},
  backend: 'webgl' | 'webgpu' = 'webgl',
): Promise<TerrainGroundMaterial> {
  if (backend === 'webgl') return createTerrainGroundMaterial(options);
  return createTerrainGroundNodeMaterial(options, false);
}

/**
 * The WebGPU ground. `textured` draws it from the material's `map` rather than vertex colors:
 * see `createTerrainGroundTextureMaterialAsync`.
 */
async function createTerrainGroundNodeMaterial(
  options: TerrainGroundMaterialOptions,
  textured: boolean,
): Promise<MeshStandardNodeMaterial> {
  const [{ MeshStandardNodeMaterial }, tsl] = await Promise.all([
    import('three/webgpu'),
    import('three/tsl'),
  ]);
  const {
    clamp,
    dot,
    floor,
    Fn,
    fract,
    If,
    and,
    materialColor,
    max,
    min,
    mix,
    positionView,
    positionWorld,
    normalView,
    faceDirection,
    smoothstep,
    uniform,
    vec2,
    vec3,
    vec4,
    vertexColor,
    attribute,
    varying,
    fwidth,
    abs,
    step,
    dFdx,
    dFdy,
    cross,
    sign,
    sin,
    normalize,
    float,
    normalWorldGeometry,
  } = tsl;
  type F = Node<'float'>;
  type V2 = Node<'vec2'>;
  type V3 = Node<'vec3'>;
  const { hash, noise, cell } = tslNoise(tsl);
  const origin = uniform(new THREE.Vector2()).setName('terrainGroundOrigin');
  const amount = uniform(strength(options)).setName('terrainGroundStrength');
  const snow = uniform(noSnow()).setName('terrainGroundSnow');
  // Off (all zero, w included: a bare Vector4 has w = 1) until a host sets a reach.
  const crownReach = uniform(new THREE.Vector4(0, 0, 0, 0)).setName('terrainGroundCrownReach');
  const p = positionWorld.xz.add(origin).toVar() as unknown as V2;
  const distance = positionView.length().toVar();
  const footprint = max(max(dFdx(p).length(), dFdy(p).length()), 0.0001).toVar();
  const fade = (cell: number): F =>
    smoothstep(0.25, 0.6, footprint.div(cell)).oneMinus() as unknown as F;
  const reach = smoothstep(OCTAVE_REACH[0], OCTAVE_REACH[1], distance).oneMinus().toVar();
  const near = (cell: number): F => fade(cell).mul(reach).toVar() as unknown as F;
  const nano = near(NANO);
  const blade = fade(BLADE);
  const micro = near(MICRO);
  const grain = near(GRAIN);
  const fine = fade(FINE);
  const clump = near(CLUMP);
  const specks = near(SPECK);
  const mid = smoothstep(500, 2000, distance).oneMinus();
  const broad = smoothstep(5000, 15000, distance).oneMinus();
  const nFine = noise(p, FINE).toVar();
  // Tufts and speckle, on coordinates gently warped by a 2 m field so the noise lattice never
  // shows (the warp is periodic too, so rebases keep the pattern); strongest on vegetated
  // ground. The finest layers use a grid turned 45 degrees, (x + y, y - x), which stays
  // periodic and is sqrt(2) finer, so no two layers' lattices line up.
  // Each finer layer only where it still shows: past its fade every term it feeds is zero, so
  // most of a distant view skips these noise lookups (and the warp) entirely.
  const octaves = Fn(() => {
    const result = vec4(0.5).toVar();
    // Clumps between the 4 m patches and the 1 m grain, so mid-distance turf keeps texture
    // after the finer layers have faded.
    If(clump.greaterThan(0), () => {
      result.w.assign(noise(p.add(vec2(0.37, 1.13)) as unknown as V2, CLUMP));
    });
    If(grain.greaterThan(0), () => {
      const w = p
        .add(
          vec2(
            noise(p.add(vec2(17, 3)) as unknown as V2, 2),
            noise(p.add(vec2(5, 41)) as unknown as V2, 2),
          )
            .sub(0.5)
            .mul(WARP),
        )
        .toVar() as unknown as V2;
      const turned = vec2(w.x.add(w.y), w.y.sub(w.x)).toVar() as unknown as V2;
      result.x.assign(noise(w, GRAIN));
      If(micro.greaterThan(0), () => {
        result.y.assign(smoothstep(0.1, 0.9, noise(turned, MICRO * 2)));
        If(nano.greaterThan(0), () => {
          result.z.assign(
            smoothstep(0.15, 0.85, noise(turned.add(vec2(0.37, 0.71)) as unknown as V2, NANO * 2)),
          );
          If(blade.greaterThan(0), () => {
            result.z.addAssign(
              smoothstep(0.2, 0.8, noise(turned.add(vec2(0.71, 0.13)) as unknown as V2, BLADE * 2))
                .sub(0.5)
                .mul(0.8)
                .mul(blade),
            );
          });
        });
      });
    });
    return result;
  })().toVar() as unknown as Node<'vec4'>;
  const nGrain = octaves.x;
  const nMicro = octaves.y;
  const nNano = octaves.z;
  const nClump = octaves.w;
  // Ground drawn from a texture has no vertex colors: its color is the material's own, which
  // three has already multiplied by the `map` of the copy each tile draws with.
  const vertex = textured
    ? ((materialColor as unknown as Node<'vec4'>).rgb.toVar() as unknown as V3)
    : vertexColor().rgb;
  // The node renderer multiplies colorNode by the vertex color itself (vertexColors stays on),
  // so everything below is a factor over it; `base` is the color that factor is judged against.
  let base: V3 = vertex as unknown as V3;
  let factor: V3 = vec3(1) as unknown as V3;
  // Within the last few meters the tufts and specks grow to dozens of pixels and read as torn
  // paper, so there the land-class edge keeps only its broad wander.
  const underfoot = smoothstep(0.004, 0.016, footprint);
  const tuft = fade(TUFT).mul(underfoot) as unknown as F;
  const speckle = fade(BLADE * 2).mul(underfoot) as unknown as F;
  // A painted shrub crown's dome, meters (landcover only): added to the relief below.
  let crownHeight = float(0) as unknown as F;
  let grass: Node<'vec4'> | undefined;
  if (options.agriculture) {
    const blend = varying(attribute('landcoverBlend', 'vec4')) as unknown as Node<'vec4'>;
    // Up close, half-meter tufts and then blade-scale specks break the contour, so one class
    // thins into the other rather than ending on a smooth blob outline or in blob islands.
    // Inside a class (no neighbor in reach, so the weight is 0 or 1) there is no edge to draw:
    // most landcover skips all four lookups, and the finest two wherever they have faded.
    const cover = Fn(() => {
      const result = blend.x.toVar();
      If(and(blend.x.greaterThan(0), blend.x.lessThan(1)), () => {
        const fine = vec2(0.5, 0.5).toVar();
        If(tuft.greaterThan(0), () => {
          fine.x.assign(noise(p.add(vec2(31, 5)) as unknown as V2, TUFT));
        });
        If(speckle.greaterThan(0), () => {
          fine.y.assign(noise(p.add(vec2(19, 7)) as unknown as V2, BLADE * 2));
        });
        const n = clamp(
          noise(p.add(vec2(57, 211)) as unknown as V2, EDGE)
            .mul(0.66)
            .add(noise(p.add(vec2(13, 97)) as unknown as V2, FRINGE).mul(0.24))
            .add(mix(0.5, fine.x, tuft).mul(0.04))
            .add(mix(0.5, fine.y, speckle).mul(0.06))
            .sub(0.5)
            .mul(1.7)
            .add(0.5),
          0,
          1,
        );
        const edge = blend.x.mul(1.24).sub(0.12);
        const organic = smoothstep(edge.sub(0.16), edge.add(0.16), n).oneMinus();
        result.assign(mix(blend.x, organic, smoothstep(200, 700, distance).oneMinus()));
      });
      return result;
    })();
    const blended = mix(base, blend.yzw, cover).toVar() as unknown as V3;
    factor = factor.mul(blended.div(max(base, vec3(0.001)))) as unknown as V3;
    base = blended;
    const rows = varying(attribute('agricultureRows', 'vec4')) as unknown as Node<'vec4'>;
    const soil = varying(attribute('agricultureSoil', 'vec3')) as unknown as Node<'vec3'>;
    const phase = rows.x;
    const fade = smoothstep(0.18, 0.65, fwidth(phase)).oneMinus();
    const band = smoothstep(0.15, 0.36, abs(fract(phase).sub(0.5))).oneMinus();
    const coverage = mix(0.6, band, fade)
      .mul(rows.w)
      .mul(clamp(rows.y.div(3), 0, 1));
    const strip = mix(
      1,
      step(0.5, fract(phase.div(8)))
        .mul(0.06)
        .add(0.97),
      smoothstep(0.18, 0.65, fwidth(phase.div(8))).oneMinus(),
    );
    const field = mix(soil, base, coverage).mul(strip);
    const planted = mix(base, field, rows.z).toVar() as unknown as V3;
    factor = factor.mul(planted.div(max(base, vec3(0.001)))) as unknown as V3;
    base = planted;
    // Bare patches and shrub crowns, as terrainGroundDetail in the GLSL path.
    const detail = varying(attribute('landcoverDetail', 'vec2')) as unknown as Node<'vec2'>;
    // Hold the per-feature values outside the conditional texture reads.
    grass = vec4(rows.y, rows.z, rows.w, detail.x) as unknown as Node<'vec4'>;
    const resolved = smoothstep(BRUSH_RESOLVE[0], BRUSH_RESOLVE[1], footprint).oneMinus();
    const leafy = smoothstep(BRUSH_DETAIL_FADE[0], BRUSH_DETAIL_FADE[1], footprint).oneMinus();
    const domed = smoothstep(BRUSH_DOME_FADE[0], BRUSH_DOME_FADE[1], footprint).oneMinus();
    const groundBase = base;
    // The detailed color, and in w the crown's dome height for the relief.
    const detailedHeight = Fn(() => {
      const color = groundBase.toVar();
      const height = float(0).toVar();
      If(detail.y.greaterThan(0), () => {
        const edge = detail.y.mul(BARE_AT[1]).add(BARE_AT[0]);
        const fine = smoothstep(BARE_FADE[0], BARE_FADE[1], footprint).oneMinus();
        const broad = noise(p.add(vec2(97, 41)) as unknown as V2, BARE_CELL).sub(0.5);
        const finer = BARE_FINE.map(([cell, weight], i) =>
          noise(p.add(vec2(13 + 46 * i, 71 - 66 * i)) as unknown as V2, cell)
            .sub(0.5)
            .mul(weight),
        ).reduce((sum, part) => sum.add(part));
        const worn = broad
          .mul(1 - BARE_FINE.reduce((sum, [, weight]) => sum + weight, 0))
          .add(finer.mul(fine))
          .add(0.5);
        const patchShare = smoothstep(edge.sub(BARE_EDGE), edge.add(BARE_EDGE), worn);
        color.mulAssign(mix(vec3(1), vec3(...BARE), patchShare));
      });
      If(detail.y.lessThan(0), () => {
        const wood = min(detail.y.negate(), 1).toVar();
        const growth = wood
          .mul(mix(UNDERGROWTH_NEAR, 1, smoothstep(BRUSH_NEAR[0], BRUSH_NEAR[1], distance)))
          .toVar();
        const turned = vec2(p.x.add(p.y), p.y.sub(p.x));
        const layers = UNDERGROWTH.map((layer) =>
          noise((layer.turned ? turned : p).add(vec2(...layer.at)) as unknown as V2, layer.cell)
            .sub(0.5)
            .mul(
              smoothstep(
                0.25,
                0.6,
                footprint.div(layer.turned ? layer.cell * Math.SQRT1_2 : layer.cell),
              ).oneMinus(),
            )
            .toVar(),
        );
        const thick = layers
          .map((layer, i) => layer.mul((UNDERGROWTH[i] as { weight: number }).weight))
          .reduce((sum, part) => sum.add(part))
          .add(0.5);
        const leaf = smoothstep(0.5 - UNDERGROWTH_EDGE, 0.5 + UNDERGROWTH_EDGE, thick).toVar();
        color.mulAssign(
          mix(vec3(1), mix(vec3(...UNDERGROWTH_GAP), vec3(...UNDERGROWTH_LEAF), leaf), growth),
        );
        const floor = smoothstep(WOOD_FLOOR_FADE[0], WOOD_FLOOR_FADE[1], distance).oneMinus();
        const shaded = smoothstep(WOOD_SHADOWS[0], WOOD_SHADOWS[1], distance);
        color.mulAssign(
          mix(vec3(1), mix(vec3(...WOOD_LITTER), vec3(...WOOD_SHADE), shaded), wood.mul(floor)),
        );
        height.assign((layers[0] as (typeof layers)[number]).mul(growth).mul(UNDERGROWTH_RELIEF));
      });
      // A host's plant reach hands each crown to its plant (see the GLSL path): 1 when set.
      const handoff = step(0.5, crownReach.w).toVar();
      const brushShare = detail.x.mul(BRUSH_SHARE).toVar();
      const share = brushShare
        .mul(
          mix(
            smoothstep(BRUSH_NEAR[0], BRUSH_NEAR[1], distance),
            clamp(
              distance
                .sub(crownReach.x)
                .add(crownReach.z)
                .div(max(crownReach.y.sub(crownReach.x), 1)),
              0,
              1,
            ),
            handoff,
          ),
        )
        .toVar();
      If(share.greaterThan(0), () => {
        const far = mix(color, vec3(...BRUSH_MEAN), share).toVar();
        If(resolved.greaterThan(0), () => {
          const at = floor(p.div(BRUSH_CELL)).toVar() as unknown as V2;
          const radius = mix(
            BRUSH_RADIUS[0],
            BRUSH_RADIUS[1],
            cell(at.add(vec2(...BRUSH_AT.radius)) as unknown as V2),
          ).toVar();
          const jitter = vec2(
            cell(at),
            cell(at.add(vec2(...BRUSH_AT.jitterZ)) as unknown as V2),
          ).sub(0.5);
          const center = at
            .add(0.5)
            .mul(BRUSH_CELL)
            .add(jitter.mul(radius.mul(-2).add(BRUSH_CELL)));
          const outline = radius.toVar();
          const clumps = float(1).toVar();
          If(leafy.greaterThan(0), () => {
            outline.mulAssign(
              noise(p.add(vec2(43, 19)) as unknown as V2, BRUSH_LOBE[0])
                .sub(0.5)
                .mul(BRUSH_LOBE[1])
                .mul(leafy)
                .add(1),
            );
            clumps.addAssign(
              noise(p.add(vec2(7, 83)) as unknown as V2, BRUSH_CLUMP[0])
                .sub(0.5)
                .mul(BRUSH_CLUMP[1])
                .mul(leafy),
            );
          });
          const d = p.sub(center).length().toVar();
          const r = d.div(outline).toVar();
          const soft = max(footprint, 0.15);
          // This crown's plant stands to its own reach, shrinking over the last `z` meters.
          const plantReach = mix(
            crownReach.x,
            crownReach.y,
            cell(at.add(vec2(...BRUSH_AT.reach)) as unknown as V2),
          );
          const planted = clamp(plantReach.sub(distance).div(max(crownReach.z, 0.01)), 0, 1).mul(
            handoff,
          );
          const crown = step(
            cell(at.add(vec2(...BRUSH_AT.shown)) as unknown as V2),
            min(mix(share, brushShare, handoff).div(BRUSH_FULL), 1),
          )
            .mul(smoothstep(outline.sub(soft), outline.add(soft), d).oneMinus())
            .mul(planted.oneMinus())
            .toVar();
          const lit = mix(
            vec3(...BRUSH_GREEN),
            vec3(...BRUSH_OLIVE),
            cell(at.add(vec2(131, 17)) as unknown as V2),
          );
          const shaded = lit.mul(mix(1, BRUSH_RIM, smoothstep(0.2, 1, r))).mul(clumps);
          far.assign(mix(far, mix(color, shaded, crown), resolved));
          const dome = max(r.mul(r).oneMinus(), 0);
          height.addAssign(dome.mul(dome).mul(radius).mul(BRUSH_DOME).mul(crown).mul(domed));
        });
        color.assign(far);
      });
      return vec4(color, height);
    })().toVar() as unknown as Node<'vec4'>;
    const detailed = detailedHeight.xyz as unknown as V3;
    crownHeight = detailedHeight.w as unknown as F;
    factor = factor.mul(detailed.div(max(base, vec3(0.001)))) as unknown as V3;
    base = detailed;
    // Broken rock, as terrainGroundRock in the GLSL path: x its brightness, y its relief.
    const rockShare = clamp(detail.x.negate().mul(amount), 0, 1).toVar();
    const rockFootprint = max(
      max(dFdx(positionView).length(), dFdy(positionView).length()),
      0.0001,
    ).toVar();
    const level = positionWorld.y.toVar();
    const rockFaces = (plan: V2, size: number, rise: number): F => {
      const up = level.mul(rise);
      const q = vec3(
        plan.x.add(plan.y).add(up.mul(0.6)),
        plan.y.sub(plan.x).sub(up.mul(0.4)),
        up,
      ).div(size);
      const i = floor(q).toVar();
      const f = q.sub(i).toVar();
      const corner = (c: V3): F =>
        hash(c.xy.add(vec2(17, 59).mul(c.z)) as unknown as V2, PERIOD / size);
      const xy = step(f.y, f.x);
      const xz = step(f.z, f.x);
      const yz = step(f.z, f.y);
      const firstX = xy.mul(xz);
      const firstY = xy.oneMinus().mul(yz);
      const first = vec3(firstX, firstY, firstX.add(firstY).oneMinus());
      const lastX = xy.oneMinus().mul(xz.oneMinus());
      const lastY = xy.mul(yz.oneMinus());
      const last = vec3(lastX, lastY, lastX.add(lastY).oneMinus());
      const most = max(f.x, max(f.y, f.z)).toVar();
      const least = min(f.x, min(f.y, f.z)).toVar();
      const middle = f.x.add(f.y).add(f.z).sub(most).sub(least).toVar();
      return corner(i as unknown as V3)
        .mul(most.oneMinus())
        .add(corner(i.add(first) as unknown as V3).mul(most.sub(middle)))
        .add(corner(i.add(1).sub(last) as unknown as V3).mul(middle.sub(least)))
        .add(corner(i.add(1) as unknown as V3).mul(least)) as unknown as F;
    };
    const rock = Fn(() => {
      const result = vec2(1, 0).toVar();
      If(rockShare.greaterThan(0), () => {
        const tone = float(ROCK_MEAN).toVar();
        const crack = float(0).toVar();
        const height = float(0).toVar();
        for (const [size, rise, swing, relief] of ROCK_FACES) {
          const shown = smoothstep(0.12, 0.35, rockFootprint.div(size)).oneMinus().toVar();
          If(shown.greaterThan(0), () => {
            const face = rockFaces(p, size, rise).sub(0.5).mul(shown).toVar();
            tone.addAssign(face.mul(swing));
            height.addAssign(face.mul(relief));
          });
        }
        const [size, rise, width, shade] = ROCK_CRACK;
        const shown = smoothstep(0.02, 0.06, rockFootprint.div(size)).oneMinus().toVar();
        If(shown.greaterThan(0), () => {
          const face = rockFaces(p.add(vec2(311, 173)) as unknown as V2, size, rise);
          crack.assign(
            smoothstep(0, width, abs(face.sub(0.5)))
              .oneMinus()
              .mul(shown),
          );
        });
        result.x.assign(mix(1, tone.mul(crack.mul(-shade).add(1)), rockShare));
        result.y.assign(height.mul(rockShare));
      });
      return result;
    })().toVar() as unknown as V2;
    factor = factor.mul(rock.x) as unknown as V3;
    base = base.mul(rock.x) as unknown as V3;
    crownHeight = crownHeight.add(rock.y) as unknown as F;
  }
  const green = clamp(base.g.sub(max(base.r, base.b)).mul(10), 0, 1).toVar();
  const calm = green
    .mul(smoothstep(6, 18, distance))
    .mul(-TURF_CALM)
    .add(1)
    .toVar();
  const turf = green.mul(0.55).add(0.45).mul(calm);
  const mottle = noise(p, BROAD)
    .sub(0.5)
    .mul(0.55)
    .mul(broad)
    .add(noise(p, MID).sub(0.5).mul(green.mul(-0.4).add(1).mul(0.25)).mul(mid))
    .add(nFine.sub(0.5).mul(green.mul(-0.6).add(1).mul(0.22)).mul(fine).mul(calm))
    .add(nClump.sub(0.5).mul(green.mul(-CALM_CLUMP).add(1).mul(0.24)).mul(clump).mul(turf))
    .add(nGrain.sub(0.5).mul(green.mul(-CALM_GRAIN).add(1).mul(0.9)).mul(grain).mul(turf))
    .add(nMicro.sub(0.5).mul(green.mul(-CALM_MICRO).add(1).mul(0.8)).mul(micro).mul(turf))
    .add(nNano.sub(0.5).mul(green.mul(NANO_GAIN).add(1).mul(0.7)).mul(nano).mul(turf));
  // A lawn seen from 50–200 m reads as an even sward; full mottle there was a busy camouflage.
  const lum = mottle
    .mul(
      green
        .mul(smoothstep(40, 160, distance))
        .mul(-LAWN_DISTANCE_CALM)
        .add(1),
    )
    .mul(MOTTLE)
    .mul(amount)
    .add(1);
  // Darker turf is lusher and bluer, lighter turf drier and yellower: shade alone on a
  // yellow-green reads as olive camouflage.
  const shade = clamp(lum.sub(1).mul(SHADE_GAIN), -1, 1);
  const cast = mix(vec3(...SHADE_WARM), vec3(...SHADE_COOL), step(shade, 0));
  // Dry and lush patches, hue drift and bare specks only tint green ground: skip their lookups
  // elsewhere (paving, sand, rock), and the specks wherever they have faded.
  const greenNoise = Fn(() => {
    const result = vec3(0.5, 0.5, 0).toVar();
    // r184 emits shared nodes at their first use. Hoist the world coordinates,
    // derivatives and view distance before the branch, including on bare ground.
    const footprintShare = specks.toVar();
    If(green.greaterThan(0), () => {
      result.x.assign(noise(p.add(vec2(311, 173)) as unknown as V2, PATCH));
      result.y.assign(noise(p.add(vec2(71, 29)) as unknown as V2, HUE));
      If(footprintShare.greaterThan(0), () => {
        result.z.assign(smoothstep(0.68, 0.82, noise(p.add(vec2(5, 143)) as unknown as V2, SPECK)));
      });
    });
    return result;
  })().toVar() as unknown as V3;
  const area = greenNoise.x;
  const dry = clamp(smoothstep(0.5, 0.78, area).mul(green).mul(broad).mul(0.3).mul(amount), 0, 1);
  const lush = clamp(
    smoothstep(0.22, 0.45, area).oneMinus().mul(green).mul(broad).mul(0.35).mul(amount),
    0,
    1,
  );
  const hue = greenNoise.y;
  const drift = mix(
    vec3(1),
    mix(vec3(...WARM), vec3(...COOL), hue),
    clamp(green.mul(mid).mul(0.35).mul(amount), 0, 1),
  );
  const speck = clamp(
    greenNoise.z
      .mul(green)
      .mul(specks)
      .mul(SPECK_SHARE)
      .mul(amount)
      .mul(smoothstep(6, 18, distance).mul(-SPECK_CALM).add(1)),
    0,
    1,
  );
  const bare = mix(vec3(1), vec3(...SOIL).div(max(base, vec3(0.001))), speck);
  // Sunlit turf reads lime when a palette green is lit at full strength; mute it a little.
  const muted = mix(vec3(dot(base, vec3(0.2126, 0.7152, 0.0722))), base, 1 - MUTE)
    .div(max(base, vec3(0.001)))
    .mul(vec3(...TURF));
  const tint = mix(vec3(1), vec3(...DRY), dry)
    .mul(mix(vec3(1), vec3(...LUSH), lush))
    .mul(drift)
    .mul(bare)
    .mul(mix(vec3(1), cast, abs(shade).mul(green).mul(0.6).mul(amount)))
    .mul(mix(vec3(1), muted, clamp(green.mul(amount), 0, 1)));
  factor = factor.mul(tint.mul(lum)) as unknown as V3;
  // Lying snow, as terrainGroundSnowCover in the GLSL path: a factor too, so it divides the
  // vertex color back out.
  const snowCover = Fn(([lying]: [Node<'vec4'>]) => {
    const result = float(0).toVar();
    If(lying.z.greaterThan(0), () => {
      const line = snowLineNode(tsl, p, positionWorld.y as unknown as F, lying).toVar();
      If(line.greaterThan(0), () => {
        const n = snowPatchNoise(noise, p, vec2).toVar();
        const patches = smoothstep(
          -SNOW_PATCH_EDGE,
          SNOW_PATCH_EDGE,
          mix(-SNOW_PATCH_EDGE, 1 + SNOW_PATCH_EDGE, line).sub(n),
        );
        const even = max(
          smoothstep(SNOW_PATCH_FADE[0], SNOW_PATCH_FADE[1], distance),
          step(1, line),
        );
        const hold = smoothstep(
          SNOW_HOLD[0],
          SNOW_HOLD[1],
          (normalWorldGeometry.y as unknown as F).add(n.sub(0.5).mul(SNOW_HOLD_RAGGED)),
        );
        result.assign(mix(patches, line, even).mul(hold));
      });
    });
    return result;
  })(snow as unknown as Node<'vec4'>).toVar() as unknown as F;
  // Its surface, as terrainGroundSnowDrift and terrainGroundSnowColor: x the drifts' height, y
  // how far up the longest one this point sits, z the 32 m tone. Read only where snow lies.
  const snowSurface = Fn(([cover]: [F]) => {
    const result = vec3(0, 0.5, 0.5).toVar();
    If(cover.greaterThan(0), () => {
      const tone = noise(p.add(vec2(7, 61)) as unknown as V2, 32).toVar();
      const turns = p.mul((2 * Math.PI) / PERIOD);
      const bend = tone
        .sub(0.5)
        .mul(2 * Math.PI)
        .toVar();
      const waves = SNOW_WAVES.map(([x, z, , by]) =>
        sin(dot(turns, vec2(x, z)).add(bend.mul(by)))
          .mul(fade(snowWaveCell(x, z)))
          .toVar(),
      );
      let height = float(0) as unknown as F;
      waves.forEach((wave, i) => {
        height = height.add(
          wave.mul((SNOW_WAVES[i] as (typeof SNOW_WAVES)[number])[2]),
        ) as unknown as F;
      });
      result.assign(vec3(height, (waves[0] as unknown as F).mul(0.5).add(0.5), tone));
    });
    return result;
  })(snowCover).toVar();
  const snowColor = vec3(...SNOW_COVER_COLOR)
    .mul(mix(vec3(...SNOW_HOLLOW), vec3(1), snowSurface.y))
    .mul(snowSurface.z.mul(SNOW_DRIFT).add(1 - SNOW_DRIFT / 2));
  // Snow covers the grass strokes after they receive the same ground tint.
  let grassHeight = float(0) as unknown as F;
  if (grass) {
    const tint = vertex.mul(factor);
    const grassGreen = clamp(tint.g.sub(max(tint.r, tint.b)).mul(12), 0, 1);
    const brush = clamp(grass.w.mul(1.6), 0, 1).toVar();
    const share = max(brush, grass.z.add(grass.x.mul(grassGreen)))
      .mul(grass.y.oneMinus())
      .mul(amount)
      .mul(smoothstep(0.06, 0.26, footprint).oneMinus())
      .mul(smoothstep(32, 76, distance).oneMinus())
      .toVar();
    const tips = Fn(() => {
      const tip = float(0).toVar();
      If(share.greaterThan(0), () => {
        const uv = p.div(BLADE_MAP_METRES);
        const mip = tsl.log2(max(1, footprint.mul(BLADE_MAP_SIZE / BLADE_MAP_METRES)));
        const strokes = (tsl.texture(bladeMap(), uv).level(mip) as unknown as Node<'vec4'>).r;
        const fans = (
          tsl
            .texture(bladeMap(), vec2(uv.x.sub(uv.y), uv.x.add(uv.y)).mul(0.5).add(0.41))
            .level(max(0, mip.sub(0.5))) as unknown as Node<'vec4'>
        ).r;
        tip.assign(mix(strokes, fans, brush.mul(0.58).add(0.18)).sub(0.502).mul(min(1, share)));
      });
      return tip;
    })().toVar();
    const density = nGrain.mul(0.38).add(nMicro.mul(0.47)).add(nNano.mul(0.15));
    const leaves = smoothstep(0.44, 0.72, density.add(tips.mul(0.19)))
      .mul(brush)
      .mul(min(1, share))
      .toVar();
    grassHeight = tips.mul(brush.mul(0.012).add(0.016)).add(leaves.mul(0.025)) as unknown as F;
    factor = factor
      .mul(vec3(1.34, 1.16, 0.73).mul(tips).add(1))
      .mul(vec3(0.51, 0.29, 0.46).mul(leaves).oneMinus()) as unknown as V3;
  }
  factor = mix(factor, snowColor.div(max(vertex, vec3(0.001))), snowCover) as unknown as V3;
  const relief = nFine
    .sub(0.5)
    .mul(RELIEF[0])
    .mul(fine)
    .add(
      nClump
        .sub(0.5)
        .mul(RELIEF[1] * 0.75)
        .mul(clump),
    )
    .add(nGrain.sub(0.5).mul(RELIEF[1]).mul(grain))
    .add(nMicro.sub(0.5).mul(RELIEF[2]).mul(micro))
    .add(
      nNano
        .sub(0.5)
        .mul(RELIEF[2] * 0.5)
        .mul(nano),
    )
    .mul(amount)
    .mul(green.mul(0.6).add(0.4))
    .add(crownHeight)
    .add(grassHeight)
    .mul(snowCover.mul(-SNOW_SMOOTH).add(1))
    .add(snowSurface.x.mul(snowCover))
    .toVar() as unknown as F;
  const material = new MeshStandardNodeMaterial({
    ...parameters(options),
    ...(textured ? { vertexColors: false } : {}),
  });
  material.name = textured ? 'terrain-ground-texture' : 'terrain-ground';
  const color = materialColor as unknown as Node<'vec4'>;
  material.colorNode = vec4(color.rgb.mul(factor), color.a);
  // Unparametrized bump mapping (Mikkelsen) with metric, unnormalized screen derivatives.
  const sx = dFdx(positionView) as unknown as V3;
  const sy = dFdy(positionView) as unknown as V3;
  const r1 = cross(sy, normalView) as unknown as V3;
  const r2 = cross(normalView, sx) as unknown as V3;
  const det = dot(sx, r1).mul(faceDirection as unknown as F) as unknown as F;
  // The typings list vector overloads only; the derivative of a float node is a float.
  const dx = dFdx(relief as unknown as V3) as unknown as F;
  const dy = dFdy(relief as unknown as V3) as unknown as F;
  const slope = r1.mul(dx).add(r2.mul(dy)).mul(sign(det)) as unknown as V3;
  material.normalNode = normalize(normalView.mul(abs(det)).sub(slope));
  states.set(material, { origin, strength: amount, snow, crownReach });
  return material;
}

/** Options for the draped road, sidewalk, marking and lot material. */
export interface TerrainPavementMaterialOptions {
  roughness?: number;
  /** Detail amount: 0 is the flat vertex color, 1 the default, up to 2. */
  strength?: number;
}

/** Widest ragged margin where a paved band, or a loose one (dirt, gravel), meets the ground. */
const FRAY = 0.03;
const LOOSE_FRAY = 0.06;
/** Tint of the soil margin where paving meets the ground (a factor over the paving color). */
const VERGE: [number, number, number] = [0.63, 0.62, 0.5];
/** Footprint (meters per pixel) by which the soil margin is gone: past it, a third of a meter of
 * tan along every paved edge drew a ruled outline round each lawn from rooftop height. */
const VERGE_FADE = 0.12;
/** Asphalt aggregate: chip size in meters, and how much pale chips lighten and pits darken. */
const STONE = 0.03125;
const STONE_LIGHT = 0.28;
const STONE_DARK = 0.22;
/** Meters a pixel spans across a rail in 3D past which it drops out (its 72 mm head then under
 * about a pixel and a half), by default (`setTerrainPavementRailFootprint`), and a polished
 * head's finish. */
const RAIL_FOOTPRINT = 0.05;
const RAIL_SHEEN = { roughness: 0.3, metalness: 0.55 };
/** Dry paving's finish, a manhole cover's or a grate's, and how much smoother wear makes a road. */
const PAVEMENT_ROUGHNESS = 0.94;
const IRON = { roughness: 0.46, metalness: 0.5 };
const POLISH = { tracks: 0.16, oil: 0.3, repair: 0.14, paint: 0.26 };
/** `TERRAIN_PAINT_ON_PARKING` (linear-features.ts), kept here so the shaders stay standalone. */
const PAINT_ON_PARKING = 262_144;
/** How far tufts of lawn creep over cast paving, and the size of a tuft, meters. */
const CREEP = 0.1;
const CREEP_TUFT = 0.35;

/**
 * `surfaceDetail` kinds written by draped road bands and areas (see `TERRAIN_SURFACE_KIND`). The
 * attribute's z packs `kind * 128 + band width`, x is the distance along the band and y the
 * offset across it from its edge. For a road, w is its lane width (0 when unknown) plus 16 times
 * its condition (0 well kept to 3 poor, which sets how often it cracks and holes; only with a lane
 * width) plus 64 where it has no curb, and so no drains or sewers; for other kinds it marks the edges that fray into the ground (1: across 0, 2: across
 * the full width, 3: both).
 */
const PAVEMENT_GLSL = /* glsl */ `
  varying vec4 vSurfaceDetail;
  uniform float terrainRailFootprint;
  ${TERRAIN_TRACK_GLSL}

  // A periodic line across a band coordinate, antialiased and faded once it is sub-pixel.
  float terrainPavementLine(float coord, float spacing, float halfWidth) {
    float d = abs(fract(coord / spacing + 0.5) - 0.5) * spacing;
    float aa = max(fwidth(coord), 0.0001);
    return (1.0 - smoothstep(halfWidth, halfWidth + aa, d)) * (1.0 - smoothstep(0.03, 0.12, aa));
  }

  float terrainPavementBox(vec2 local, vec2 low, vec2 high, float aa) {
    vec2 inside = clamp((local - low) / aa + 0.5, 0.0, 1.0) * clamp((high - local) / aa + 0.5, 0.0, 1.0);
    return inside.x * inside.y;
  }

  // Set by terrainPavementFactor beside its color: how matt the dry surface is, how much of it is
  // bare iron, and how high it stands, meters, for the light to catch.
  float terrainMatt = ${PAVEMENT_ROUGHNESS.toFixed(2)};
  float terrainIron = 0.0;
  float terrainRelief = 0.0;

  // rgb: the detail factor; a: meters inside the band's frayed edge (negative is ground).
  vec4 terrainPavementFactor(vec3 base) {
    vec2 p = vTerrainGround;
    float code = vSurfaceDetail.z;
    float kind = floor(code / 128.0 + 0.001);
    float along = vSurfaceDetail.x;
    float across = vSurfaceDetail.y;
    // A road carries its condition on its lane width, w = lane + 16 * condition (0 well kept,
    // 1 fair, 2 worn, 3 poor), and 64 more without a curb; every other kind keeps its fray mask in
    // w (read further down).
    float condition = (1.0 - step(0.5, abs(kind - 1.0))) * floor(vSurfaceDetail.w / 16.0);
    float lane = vSurfaceDetail.w - 16.0 * condition;
    float curbed = 1.0 - step(4.0, condition);
    condition = mod(condition, 4.0);
    // Worn and poor roads crack and are patched more often; zero on well-kept and fair ones.
    float decay = clamp(condition - 1.0, 0.0, 2.0) * 0.5;
    float footprint = max(max(length(dFdx(p)), length(dFdy(p))), 0.0001);
    float close = 1.0 - smoothstep(0.25, 0.6, footprint / 0.25);
    float near = 1.0 - smoothstep(0.25, 0.6, footprint / 1.0);
    float mid = 1.0 - smoothstep(0.25, 0.6, footprint / 4.0);
    // Each layer only where it still shows: past its fade every term it feeds is zero, so a
    // distant view skips those noise lookups. Derivatives stay outside the branches, where
    // they are defined; a branch's boundary lies where its terms have already faded out.
    // Aggregate a few centimeters across at eye level, then quarter-meter and meter grain.
    float pebble = 1.0 - smoothstep(0.25, 0.6, footprint / 0.0625);
    float chip = 1.0 - smoothstep(0.25, 0.6, footprint / ${STONE.toFixed(5)});
    float grain = 0.0;
    float stones = 0.0;
    if (near > 0.0) {
      grain = (terrainGroundNoise(p, 1.0) - 0.5) * 0.7 * near;
      if (close > 0.0) {
        grain += (terrainGroundNoise(p, 0.25) - 0.5) * close;
        if (pebble > 0.0) {
          grain += (terrainGroundNoise(p, 0.0625) - 0.5) * 0.8 * pebble;
          // Stones in the binder: pale chips and dark pits, crisp rather than a soft grain.
          if (chip > 0.0) stones = (smoothstep(0.7, 0.78,
            terrainGroundNoise(p + vec2(0.37, 0.11), ${STONE.toFixed(5)})) * ${STONE_LIGHT.toFixed(2)} -
            smoothstep(0.72, 0.8, terrainGroundNoise(p + vec2(0.71, 0.53), ${STONE.toFixed(5)})) *
            ${STONE_DARK.toFixed(2)}) * chip;
        }
      }
    }
    float blotch = (terrainGroundNoise(p, 16.0) - 0.5) * 0.8;
    if (mid > 0.0) blotch += (terrainGroundNoise(p, 4.0) - 0.5) * mid;
    float isRoad = 1.0 - step(0.5, abs(kind - 1.0));
    float isSidewalk = 1.0 - step(0.5, abs(kind - 2.0));
    float isCurb = 1.0 - step(0.5, abs(kind - 3.0));
    float isPaint = 1.0 - step(0.5, abs(kind - 4.0));
    float isParking = 1.0 - step(0.5, abs(kind - 5.0));
    float isPlaza = 1.0 - step(0.5, abs(kind - 6.0));
    // Rails in 3D (kind 11) are steel, not loose stone.
    float isRail = 1.0 - step(0.5, abs(kind - 11.0));
    float isLoose = step(6.5, kind) * (1.0 - isRail);
    float isAsphalt = isRoad + isParking;
    float isConcrete = isSidewalk + isCurb;
    // Paint carries the surface it lies on (terrainPaintBeneath): that surface's color as 6-bit
    // sRGB channels, plus a flag (${PAINT_ON_PARKING}) over a parking lot.
    float paintCode = floor(vSurfaceDetail.w + 0.5) * isPaint;
    float onParking = step(${PAINT_ON_PARKING - 0.5}, paintCode);
    paintCode -= onParking * ${PAINT_ON_PARKING.toFixed(1)};
    vec3 beneathSrgb = vec3(floor(paintCode / 4096.0), mod(floor(paintCode / 64.0), 64.0),
      mod(paintCode, 64.0)) / 63.0;
    // The sRGB curve; its linear toe lies below any paving's color.
    vec3 beneath = pow((beneathSrgb + 0.055) / 1.055, vec3(2.4));
    float aa = max(fwidth(along), 0.0001);
    float aaAcross = max(fwidth(across), 0.0001);
    // How far a pixel reaches across a stroke of paint, for its fade below: lines drawn along a
    // band (lane, edge and centre lines, bay lines) carry their across coordinate, whose screen
    // gradient is that reach. Paint laid as polygons (arrows, symbols) carries none, and takes
    // the pixel's footprint.
    float acrossPixel = length(vec2(dFdx(across), dFdy(across)));
    float strokePixel = acrossPixel > 0.0 ? acrossPixel : footprint;
    // Asphalt: aggregate and patchy wear, polished wheel tracks, an oil line down each lane and
    // the odd darker repaired section, all fading to the plain swatch with distance.
    float wear = isRoad * step(0.5, lane) * mid;
    float polish = 0.0;
    if (wear > 0.0) {
      float q = fract(across / max(lane, 0.5));
      float tracks = exp(-pow((q - 0.27) / 0.075, 2.0)) + exp(-pow((q - 0.73) / 0.075, 2.0));
      float drip = exp(-pow((q - 0.5) / 0.06, 2.0)) *
        smoothstep(0.35, 0.75, terrainGroundNoise(p + vec2(41.0, 9.0), 2.0));
      vec2 patchCell = vec2(floor(along / 9.0), floor(across / max(lane, 0.5)));
      float patchPick = terrainGroundHash(patchCell + vec2(17.0, 5.0), 65536.0);
      vec2 patchLocal = vec2(along - patchCell.x * 9.0, across - patchCell.y * max(lane, 0.5));
      float repair = step(0.8 - 0.12 * decay, patchPick) * terrainPavementBox(patchLocal,
        vec2(1.0 + patchPick * 2.0, 0.3), vec2(6.5 + patchPick * 2.0, max(lane, 0.5) - 0.3), aa);
      // Tires polish the stone in their tracks; oil and the fresh binder of a repair shine more.
      polish = wear * (${POLISH.tracks.toFixed(2)} * tracks + ${POLISH.oil.toFixed(2)} * drip + ${POLISH.repair.toFixed(2)} * repair);
      wear *= 0.16 * tracks + 0.12 * drip + 0.06 * repair;
    }
    // Grit and oil collect along a road's edges, in the gutters.
    float width = code - kind * 128.0;
    float gutter = isRoad * mid * (1.0 - smoothstep(0.0, 0.6, min(across, width - across)));
    // A lot's oil stains; its paint takes them on only as it fades into the lot (below).
    float stains = (isParking + isPaint * onParking) * mid * 0.24;
    if (stains > 0.0) stains *= smoothstep(0.62, 0.86,
      terrainGroundNoise(p + vec2(31.0, 7.0), 2.0) * 0.6 + terrainGroundNoise(p + vec2(9.0, 47.0), 1.0) * 0.4);
    polish += stains * ${(POLISH.oil / 0.24).toFixed(3)};
    float asphalt = (1.0 + grain * 0.24 + blotch * 0.26) * (1.0 + stones) * (1.0 - wear) *
      (1.0 - stains) * (1.0 - 0.22 * gutter);
    // Concrete: slabs with saw-cut joints (1.5 m sidewalk, 3 m curb), each slab its own tone.
    float slab = isSidewalk * 1.5 + isCurb * 3.0 + (1.0 - isConcrete) * 1.5;
    float joint = terrainPavementLine(along, slab, 0.009);
    float slabTone = terrainGroundHash(vec2(floor(along / slab), 3.0 + isCurb), 65536.0);
    float concrete = (0.95 + slabTone * 0.09) * (1.0 + grain * 0.12 + blotch * 0.1) *
      (1.0 - 0.34 * joint);
    // Concrete weathers: darker water and grime stains a meter or two across from mid distance,
    // and close up the odd dark spot of gum or oil, so a sidewalk is not new-poured.
    float weather = isConcrete * mid;
    if (weather > 0.0) {
      weather *= smoothstep(0.45, 0.95, terrainGroundNoise(p + vec2(37.0, 19.0), 2.0) * 0.6 +
        terrainGroundNoise(p + vec2(13.0, 59.0), 0.5) * 0.4) * 0.11;
      if (pebble > 0.0) weather += isConcrete * pebble * 0.18 *
        smoothstep(0.84, 0.92, terrainGroundNoise(p + vec2(71.0, 3.0), 0.125));
    }
    // A worn pale arris on the kerb, dark seams at the edges of the walkway.
    // Stop before either becomes a subpixel stripe.
    float slabMargin = min(across, width - across);
    float lip = (1.0 - smoothstep(0.015, 0.095, slabMargin)) * (1.0 - smoothstep(0.025, 0.12, footprint));
    concrete *= (1.0 - weather) * (1.0 + lip * (0.18 * isCurb - 0.24 * isSidewalk));
    // Pavers: a half-meter grid in world space.
    float pavers = max(terrainPavementLine(p.x, 0.5, 0.006), terrainPavementLine(p.y, 0.5, 0.006));
    float paverTone = terrainGroundHash(floor(p / 0.5), 8192.0);
    float plaza = (0.94 + paverTone * 0.1) * (1.0 - 0.3 * pavers) * (1.0 + grain * 0.1);
    // Paint wears through to the asphalt beneath in patches.
    float worn = isPaint * near;
    if (worn > 0.0) worn = smoothstep(0.52, 0.8, terrainGroundNoise(p, 0.5) * 0.6 +
      terrainGroundNoise(p + vec2(3.0, 61.0), 0.25) * 0.4) * 0.6 * near;
    vec3 paint = mix(vec3(1.0), vec3(0.032, 0.036, 0.04) / max(base, vec3(0.001)), worn) *
      (0.97 + grain * 0.08);
    // A 12 cm line must not remain a bright pixel-wide stripe at airplane altitude. Narrower than
    // a pixel it fades into the surface it lies on, shaded as that asphalt is: rows of bays faded
    // to one darker grey broke into dashes that beat into moiré across a parking lot. Narrower
    // measured across the stroke: the footprint is the pixel's longest reach, which on a road
    // seen from a driver's seat runs along it, ten and more times the reach across. Measured by
    // it, the lane lines ahead of a car faded out 20 to 40 m away, while drawn some pixels wide.
    paint = mix(beneath / max(base, vec3(0.001)) * asphalt, paint,
      smoothstep(0.25, 1.25, width / max(strokePixel, 0.0001)));
    float loose = 1.0 + grain * 0.35 + blotch * 0.2;
    float plain = 1.0 + blotch * 0.08;
    float isPlain = 1.0 - clamp(isAsphalt + isConcrete + isPaint + isPlaza + isLoose, 0.0, 1.0);
    // Lived-in detail: hairline cracks in asphalt and concrete, a manhole cover in a lane on most
    // 45 m stretches of road, and storm-drain grates along the gutters.
    float crackField = 0.5;
    float crackMask = 0.0;
    if (near > 0.0) {
      crackField = terrainGroundNoise(p + vec2(23.0, 11.0), 2.0);
      crackMask = smoothstep(0.62 - 0.1 * decay, 0.8 - 0.06 * decay,
        terrainGroundNoise(p + vec2(5.0, 71.0), 8.0));
    }
    float crackWidth = max(fwidth(crackField) * 1.5, 0.002);
    float crack = (1.0 - smoothstep(0.0, crackWidth, abs(crackField - 0.5))) * crackMask * near *
      (isAsphalt + isConcrete);
    float laneMeters = max(lane, 0.5);
    float lanes = max(1.0, floor(width / laneMeters + 0.5));
    float coverCell = floor(along / 45.0);
    float coverPick = terrainGroundHash(vec2(coverCell, 41.0), 65536.0);
    vec2 coverCentre = vec2(coverCell * 45.0 + 8.0 + coverPick * 29.0,
      (floor(terrainGroundHash(vec2(coverCell, 43.0), 65536.0) * lanes) + 0.5) * laneMeters);
    float coverR = length(vec2(along, across) - coverCentre);
    float coverAa = max(fwidth(coverR), 0.004);
    float cover = isRoad * curbed * step(0.5, lane) * step(coverPick, 0.7) * near *
      (1.0 - smoothstep(0.34 - coverAa, 0.34 + coverAa, coverR));
    float coverRim = cover * smoothstep(0.27, 0.3, coverR);
    float drainCell = floor(along / 32.0);
    float drainPick = terrainGroundHash(vec2(drainCell, 57.0), 65536.0);
    float drainAlong = along - (drainCell * 32.0 + 6.0 + drainPick * 20.0);
    float drain = isRoad * curbed * step(0.5, lane) * step(drainPick, 0.8) * near *
      terrainPavementBox(vec2(drainAlong, min(across, width - across)), vec2(-0.45, 0.05),
        vec2(0.45, 0.42), aa);
    float slats = terrainPavementLine(along, 0.09, 0.022);
    // Potholes, now and then on fair roads and more often on worn and poor ones: in one wheel
    // track of a lane in some 13 m stretches, sometimes with a smaller twin just beyond, each a
    // ragged dark hollow of loose stone with a crumbled lip and a halo of alligator cracking.
    // Placed within their lane and stretch, so a lookup never needs the neighboring cells.
    float holeCell = floor(along / 13.0);
    float holeLane = floor(across / laneMeters);
    vec2 holeKey = vec2(holeCell, holeLane);
    float holePick = terrainGroundHash(holeKey + vec2(29.0, 13.0), 65536.0);
    float holeAlong = terrainGroundHash(holeKey + vec2(7.0, 53.0), 65536.0);
    float holeSide = terrainGroundHash(holeKey + vec2(47.0, 3.0), 65536.0);
    float holeSize = terrainGroundHash(holeKey + vec2(71.0, 37.0), 65536.0);
    vec2 holeCentre = vec2(holeCell * 13.0 + 1.6 + holeAlong * 8.6,
      (holeLane + 0.27 + 0.46 * step(0.5, holeSide) + (fract(holeSide * 7.0) - 0.5) * 0.12) *
      laneMeters);
    float holeR = 0.18 + holeSize * 0.37;
    vec2 twinCentre = holeCentre +
      vec2(holeR + 0.35 + holeAlong * 0.35, (fract(holeSize * 5.0) - 0.5) * 0.4);
    float twin = step(fract(holePick * 13.0), 0.3);
    // Meters outside the nearest hole's nominal outline (negative inside it).
    float holeEdge = min(length(vec2(along, across) - holeCentre) - holeR,
      mix(64.0, length(vec2(along, across) - twinCentre) - holeR * 0.6, twin));
    float holeAa = max(fwidth(holeEdge), 0.004);
    float holeOdds = condition * (0.012 + condition * 0.022);
    float holeOn = isRoad * step(0.5, lane) * step(holePick, holeOdds) * near;
    float hole = 1.0;
    float halo = 0.0;
    float gatorA = 0.5;
    float gatorB = 0.5;
    if (holeOn > 0.0 && holeEdge < 1.2) {
      float jag = (terrainGroundNoise(p + vec2(61.0, 23.0), 0.125) - 0.5) * 0.7 +
        (terrainGroundNoise(p + vec2(11.0, 83.0), 0.5) - 0.5) * 0.5;
      float edgeM = holeEdge + jag * holeR * 0.7;
      float inside = 1.0 - smoothstep(-holeAa, holeAa, edgeM);
      float deep = smoothstep(0.0, holeR * 0.8, -edgeM);
      // Exposed stone: coarse pale chips and dark voids, darkest and dampest at the bottom.
      float stone = smoothstep(0.6, 0.7, terrainGroundNoise(p + vec2(17.0, 29.0), 0.0625)) * 0.3 -
        smoothstep(0.66, 0.76, terrainGroundNoise(p + vec2(43.0, 5.0), 0.125)) * 0.2;
      float hollow = mix(0.54, 0.3, deep) * (1.0 + stone * close);
      // The wall just inside the edge, lit on one side and shaded on the other, reads as depth.
      vec2 spot = vec2(along, across);
      vec2 nearest = mix(holeCentre, twinCentre,
        twin * step(length(spot - twinCentre) - holeR * 0.6, length(spot - holeCentre) - holeR));
      float facing = dot(normalize(spot - nearest + vec2(0.0001, 0.0)), vec2(0.6, 0.8));
      float wall = inside * (1.0 - smoothstep(0.03, 0.09 + holeAa, -edgeM));
      hollow = mix(hollow, 0.5 + 0.2 * facing, wall);
      // A crumbled lip a few centimeters wide, lighter where the surface broke away.
      float lip = (1.0 - smoothstep(0.015, 0.05 + holeAa, abs(edgeM - 0.02))) * (1.0 - inside) *
        smoothstep(0.35, 0.6, terrainGroundNoise(p + vec2(5.0, 17.0), 0.0625));
      hole = mix(1.0, mix(1.0 + 0.16 * lip, hollow, inside), holeOn);
      // Alligator cracking round it, fading out before the lane's edges.
      halo = (1.0 - smoothstep(0.15, 0.6 + holeR * 0.5, edgeM)) * (1.0 - inside) * holeOn *
        smoothstep(0.0, 0.3, min(across - holeLane * laneMeters, (holeLane + 1.0) * laneMeters - across));
      gatorA = terrainGroundNoise(p + vec2(37.0, 7.0), 0.5);
      gatorB = terrainGroundNoise(p + vec2(3.0, 67.0), 0.25);
    }
    float gatorWidthA = max(fwidth(gatorA) * 1.2, 0.002);
    float gatorWidthB = max(fwidth(gatorB) * 1.2, 0.002);
    float gator = max(1.0 - smoothstep(0.0, gatorWidthA, abs(gatorA - 0.5)),
      1.0 - smoothstep(0.0, gatorWidthB, abs(gatorB - 0.5))) * halo * close;
    float lived = (1.0 - (0.2 + 0.1 * decay) * crack) * (1.0 - 0.32 * gator) * (1.0 - 0.08 * halo) * hole *
      mix(1.0, 0.58 + 0.12 * coverRim + 0.06 * grain, cover) * mix(1.0, 0.5 - 0.3 * slats, drain);
    float scalar = (isAsphalt * asphalt + isConcrete * concrete + isPlaza * plaza +
      isLoose * loose + isPlain * plain + isPaint) * lived;
    // Paint and cast paving are smoother than asphalt, each slab and paver by its own amount;
    // loose stone, cracks and broken edges are matt; covers and grates are worn iron.
    float broken = clamp(crack + gator + halo + (1.0 - hole) * 2.0, 0.0, 1.0);
    float smoothness = (isAsphalt * polish + isConcrete * (0.04 + 0.08 * slabTone) * mid +
      isPlaza * (0.08 + 0.12 * paverTone) * mid + isPaint * (1.0 - worn) * ${POLISH.paint.toFixed(2)} +
      grain * 0.06) * (1.0 - broken);
    terrainIron = max(cover, drain * (1.0 - slats)) * terrainGroundStrength;
    terrainMatt = mix(${PAVEMENT_ROUGHNESS.toFixed(2)} - smoothness * terrainGroundStrength, ${IRON.roughness.toFixed(2)}, terrainIron);
    // Joints, cracks and drains cut in. Not the chips: their edges are a step, whose slope between
    // neighboring pixels is noise, and a low sun picked it out.
    terrainRelief = (grain * 0.0016 * (1.0 - isPaint * 0.6) * close -
      isConcrete * joint * 0.004 * near - crack * 0.003 - gator * 0.003 +
      cover * (0.004 - 0.003 * coverRim) - drain * slats * 0.012 - (1.0 - hole) * 0.03) *
      terrainGroundStrength;
    // Track: sleepers and rails across a ballast band's middle (rail-material.ts).
    vec3 track = vec3(1.0);
    if (abs(kind - 10.0) < 0.5)
      track = terrainTrackFactor(base, along, across - width * 0.5,
        floor(floor(vSurfaceDetail.w + 0.5) / 4.0 + 0.01), aaAcross, aa, grain, stones, p);
    // Frayed edges: where a band meets the ground (a sidewalk's lawn side, a footpath, a shoulder
    // or a dirt track) the ground shows through a ragged margin and dirt collects inside it.
    // Loose surfaces break up in clumps; cast paving keeps its formed edge, and only grass
    // blades creep over it. The margin shrinks away as its noise falls below a pixel, leaving
    // the band's own antialiased edge. The edge mask is a whole number, rounded before its bits
    // are read: interpolation hands some pixels 2 as 1.9999999 (NVIDIA does), where mod(soft, 2)
    // is nearly 2 rather than 0, and a sidewalk's lawn side discarded half its pixels as ground.
    // Roads and paint never fray: their w packs other things.
    float soft = mod(floor(vSurfaceDetail.w + 0.5), 4.0) * (1.0 - isRoad - isPaint);
    float edge = min(mix(64.0, across, mod(soft, 2.0)), mix(64.0, width - across, step(1.5, soft)));
    float coarse = 1.0 - smoothstep(0.25, 0.6, footprint / 0.8);
    float fine = 1.0 - smoothstep(0.25, 0.6, footprint / 0.2);
    float blade = 1.0 - smoothstep(0.25, 0.6, footprint / 0.05);
    // Underfoot (the last few meters) the margin's cells grow to dozens of pixels and read as
    // torn paper, so it closes back to the band's formed edge there.
    float underfoot = smoothstep(0.004, 0.016, footprint);
    // Lawn grows over the one frayed edge of a street sidewalk or a parking lot (its lawn side) in
    // tufts a hand's width wide, read from mid distance down. Not over footpaths or plazas: those
    // often abut other paving, where tufts would cut a ragged seam between two slabs.
    float lawnSide = (isSidewalk + isParking) * step(0.5, soft) * (1.0 - step(2.5, soft));
    // The margin reaches under a meter into the band, so only fragments within 2 m of a frayed
    // edge pay for its noise.
    float fray = 0.0;
    float spill = 0.5;
    if (edge < 2.0) {
      spill = terrainGroundNoise(p + vec2(43.0, 17.0), 0.5);
      float ragged = mix(fine, coarse, isLoose);
      if (ragged > 0.0) {
        float clump = terrainGroundNoise(p + vec2(13.0, 2.0), 0.2) - 0.5;
        float blades = blade > 0.0 ? (terrainGroundNoise(p + vec2(3.0, 31.0), 0.05) - 0.5) * blade : 0.0;
        float tatter = 0.5 + clump * 0.3 + blades * 1.4;
        if (isLoose > 0.0) tatter = 0.5 +
          (terrainGroundNoise(p + vec2(7.0, 23.0), 0.8) - 0.5) * 0.35 + clump * 0.2 + blades * 1.3;
        fray = clamp(tatter, 0.0, 1.0) * mix(${FRAY.toFixed(2)}, ${LOOSE_FRAY.toFixed(2)}, isLoose) * ragged;
      }
      float creep = lawnSide * (1.0 - smoothstep(0.25, 0.6, footprint / 0.5));
      if (creep > 0.0) creep *= clamp(terrainGroundNoise(p + vec2(19.0, 7.0), ${CREEP_TUFT.toFixed(2)}) - 0.35, 0.0, 0.5) *
        2.0 * ${CREEP.toFixed(2)};
      fray = (fray + creep) * underfoot;
      // Farther off, a loose edge wanders over a few meters, by about three pixels (at most half
      // the band), so a dirt track or gravel shoulder never ends on a ruled line at any distance.
      float wander = isLoose * min(clamp(footprint * 2.5, 0.0, 0.6), width * 0.5) *
        (1.0 - smoothstep(0.25, 0.6, footprint / 3.0));
      if (wander > 0.0) fray += wander * terrainGroundNoise(p + vec2(29.0, 11.0), 3.0);
      fray *= min(terrainGroundStrength, 1.0);
    }
    // Soil washes and is tracked onto paving where it meets the ground: a patchy brown margin
    // about a third of a meter wide, so a lawn edge reads as worn rather than ruled, close up.
    float grime = (1.0 - smoothstep(0.0, 0.35, edge - fray)) * step(edge, 63.0) *
      (0.35 + 0.65 * smoothstep(0.3, 0.7, spill)) * 0.45 *
      (1.0 - smoothstep(0.25, 0.6, footprint / ${VERGE_FADE.toFixed(2)}));
    vec3 factor = mix(vec3(1.0), (isPaint > 0.5 ? paint : vec3(1.0)) * scalar * track *
      mix(vec3(1.0), ${glslVec3(VERGE)}, grime), terrainGroundStrength);
    // A rail in 3D drops out where its 72 mm head would be under about a pixel and a half, measured
    // across its face (its band coordinate): the track's drawn rails lie beneath it.
    return vec4(factor, mix(edge - fray, terrainRailFootprint - aaAcross, isRail));
  }

  // Share of a band that snow lying on it covers, by kind (see SNOW_ROAD): ploughed carriageways
  // and lots in worn patches, footways mostly, loose bands nearly all, steel rails not at all.
  float terrainPavementSnow(float kind) {
    float worn = smoothstep(0.3, 0.7, terrainGroundNoise(vTerrainGround + vec2(61.0, 17.0), 2.0));
    float carriageway = 1.0 - step(0.5, abs(kind - 1.0)) + 1.0 - step(0.5, abs(kind - 4.0)) +
      1.0 - step(0.5, abs(kind - 5.0));
    float rail = 1.0 - step(0.5, abs(kind - 11.0));
    float loose = step(6.5, kind) * (1.0 - rail);
    float walk = mix(${SNOW_WALK[0].toFixed(2)}, ${SNOW_WALK[1].toFixed(2)}, worn);
    float share = mix(walk, mix(${SNOW_ROAD[0].toFixed(2)}, ${SNOW_ROAD[1].toFixed(2)}, worn),
      clamp(carriageway, 0.0, 1.0));
    return mix(share, ${SNOW_LOOSE.toFixed(2)}, loose) * (1.0 - rail);
  }
`;

function pavementParameters(
  options: TerrainPavementMaterialOptions,
): THREE.MeshStandardMaterialParameters {
  return {
    vertexColors: true,
    roughness: options.roughness ?? PAVEMENT_ROUGHNESS,
    metalness: 0,
    side: THREE.DoubleSide,
    // The frayed edges' coverage (multisampled renders only; otherwise they are cut at half).
    alphaToCoverage: true,
  };
}

/** WebGL pavement: the standard draped-surface material with band-aware detail in its hooks. */
export function createTerrainPavementMaterial(
  options: TerrainPavementMaterialOptions = {},
): THREE.MeshStandardMaterial {
  const state: TerrainGroundState = {
    origin: { value: new THREE.Vector2() },
    strength: { value: strength(options) },
    snow: { value: noSnow() },
  };
  state.wetness = { value: 0 };
  state.railFootprint = { value: RAIL_FOOTPRINT };
  const material = new THREE.MeshStandardMaterial(pavementParameters(options));
  // Its alpha carries how much of its light is the sky's, for ambient occlusion to dim
  // (molen-client's ambient-share.ts). Alpha to coverage needs that alpha for itself: streets
  // drawn with it had no occlusion at the foot of a wall or under a car, which most of a street
  // view is. The margin that frays over a lawn is cut at the pixel instead.
  material.alphaToCoverage = false;
  material.name = 'terrain-pavement';
  // Wet, it reflects what stands on it, where the renderer has that on (molen-client's
  // screen-reflections.ts).
  material.userData.molenScreenReflections = { clear: 0.08 };
  material.onBeforeCompile = (shader, renderer): void => {
    // Renderer-wide hooks (a Molen renderer's cloud shadows) live on the prototype.
    THREE.Material.prototype.onBeforeCompile.call(material, shader, renderer);
    Object.assign(shader.uniforms, {
      terrainGroundOrigin: state.origin,
      terrainGroundStrength: state.strength,
      terrainGroundNoiseMap: { value: groundNoiseLattice() },
      terrainGroundSnow: state.snow,
      terrainWetness: state.wetness,
      terrainRailFootprint: state.railFootprint,
    });
    shader.vertexShader = `
      attribute vec4 surfaceDetail;
      ${SURFACE_DETAIL_GLSL}
      varying vec4 vSurfaceDetail;
      varying vec2 vTerrainGround;
      varying vec2 vTerrainSnow;
      uniform vec2 terrainGroundOrigin;
    ${shader.vertexShader}`.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
       vTerrainGround = (modelMatrix * vec4(transformed, 1.0)).xz + terrainGroundOrigin;
       vTerrainSnow = vec2((modelMatrix * vec4(transformed, 1.0)).y, 1.0);
       vSurfaceDetail = terrainReadSurfaceDetail(surfaceDetail);`,
    );
    shader.fragmentShader = `${GLSL}
      ${PAVEMENT_GLSL}
      uniform float terrainWetness;
    ${shader.fragmentShader}`
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
       vec4 terrainPavement = terrainPavementFactor(diffuseColor.rgb);
       if (terrainPavement.a < 0.0) discard;
       diffuseColor.rgb *= terrainPavement.rgb;
       float terrainSnow = molenSnowLine(vTerrainGround, vTerrainSnow.x, terrainGroundSnow);
       float surfaceKind = floor(vSurfaceDetail.z / 128.0 + 0.001);
       float film = 0.0;
       if (terrainWetness > 0.0 && surfaceKind >= 1.0 && surfaceKind <= 6.0) {
         // Dark wet binder, paler concrete and intact paint. Water gathers at the
         // road edge. Read the same rebased lattice as the dry material.
         float apron = min(vSurfaceDetail.y, vSurfaceDetail.z - surfaceKind * 128.0 - vSurfaceDetail.y);
         float gutter = surfaceKind == 1.0 ? 1.0 - smoothstep(0.04, 0.48, apron) : 0.0;
         float uptake = surfaceKind == 1.0 || surfaceKind == 5.0 ? 0.86 : (surfaceKind == 4.0 ? 0.15 : 0.48);
         float pooling = smoothstep(0.35, 0.7, terrainGroundNoise(vTerrainGround, 4.0));
         film = terrainWetness * min(1.0, uptake * (0.74 + 0.48 * pooling) + 0.38 * gutter);
         diffuseColor.rgb *= 1.0 - vec3(0.86, 0.81, 0.71) * film;
       }
       if (terrainSnow > 0.0) {
         float snowShare = terrainSnow * terrainPavementSnow(surfaceKind);
         diffuseColor.rgb = mix(diffuseColor.rgb, ${glslVec3(SNOW_PACKED)}, snowShare);
         film *= 1.0 - snowShare;
       }
       // A rail head's top is polished steel.
       float terrainRailSheen = (1.0 - step(0.5, abs(floor(vSurfaceDetail.z / 128.0 + 0.001) - 11.0))) *
         step(3.5, floor(vSurfaceDetail.w + 0.5));`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
       roughnessFactor *= terrainMatt * ${(1 / PAVEMENT_ROUGHNESS).toFixed(5)};
       // Wet road markings retain their pale pigment but catch passing lamps.
       float sheen = surfaceKind == 4.0 ? min(1.0, film * 5.0) : film;
       roughnessFactor = mix(roughnessFactor, 0.16, sheen * sheen);
       roughnessFactor = mix(roughnessFactor, ${RAIL_SHEEN.roughness.toFixed(2)}, terrainRailSheen);`,
      )
      .replace(
        '#include <metalnessmap_fragment>',
        `#include <metalnessmap_fragment>
       metalnessFactor = mix(mix(metalnessFactor, ${IRON.metalness.toFixed(2)}, terrainIron),
         ${RAIL_SHEEN.metalness.toFixed(2)}, terrainRailSheen);`,
      )
      // Under a film of water the surface is the water's, level.
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
       normal = terrainGroundBump(-vViewPosition, normal, terrainRelief * (1.0 - film), faceDirection);`,
      );
  };
  material.customProgramCacheKey = (): string => 'terrain-pavement@40';
  states.set(material, state);
  return material;
}

/** Pavement for an initialized renderer's backend; WebGPU builds the same detail as TSL nodes. */
export async function createTerrainPavementMaterialAsync(
  options: TerrainPavementMaterialOptions = {},
  backend: 'webgl' | 'webgpu' = 'webgl',
): Promise<TerrainGroundMaterial> {
  if (backend === 'webgl') return createTerrainPavementMaterial(options);
  const [{ MeshStandardNodeMaterial }, tsl] = await Promise.all([
    import('three/webgpu'),
    import('three/tsl'),
  ]);
  const {
    abs,
    attribute,
    clamp,
    exp,
    float,
    floor,
    fract,
    Fn,
    If,
    dFdx,
    dFdy,
    fwidth,
    materialColor,
    max,
    min,
    mix,
    positionWorld,
    pow,
    smoothstep,
    step,
    uniform,
    varying,
    vec2,
    vec3,
    vec4,
    vertexColor,
  } = tsl;
  type F = Node<'float'>;
  type V2 = Node<'vec2'>;
  const { hash, noise } = tslNoise(tsl);
  const origin = uniform(new THREE.Vector2()).setName('terrainGroundOrigin');
  const amount = uniform(strength(options)).setName('terrainGroundStrength');
  const snow = uniform(noSnow()).setName('terrainGroundSnow');
  const railFootprint = uniform(RAIL_FOOTPRINT).setName('terrainRailFootprint');
  // The twin of SURFACE_DETAIL_GLSL (compact-attributes.ts), read back at each vertex.
  const written = attribute('surfaceDetail', 'vec4') as unknown as Node<'vec4'>;
  const packing = SURFACE_DETAIL_PACKING;
  const whole = floor(written.mul(packing.half).add(0.5));
  const code = whole.z.negate().sub(1);
  const packedKind = floor(code.div(packing.widthSteps + 1));
  const share = code.sub(packedKind.mul(packing.widthSteps + 1)).div(packing.widthSteps);
  const unpacked = vec4(
    whole.x.add(packing.half).div(packing.along),
    whole.y.add(packing.half).div(packing.across),
    packedKind.mul(128).add(share.mul(share).mul(packing.widest)),
    whole.w.add(packing.half).div(packing.other),
  );
  const detail = varying(
    mix(unpacked, written, step(0, written.z)),
  ).toVar() as unknown as Node<'vec4'>;
  const p = positionWorld.xz.add(origin).toVar() as unknown as V2;
  const base = vertexColor().rgb;
  // rgb: the detail factor; a: the frayed edge's coverage in pixels (below -0.5 is ground).
  const pavement = Fn(() => {
    const kind = floor(detail.z.div(128).add(0.001)).toVar() as unknown as F;
    const along = detail.x.toVar() as unknown as F;
    const across = detail.y;
    // A road's condition rides on its lane width (see the GLSL above).
    const condition = step(0.5, abs(kind.sub(1)))
      .oneMinus()
      .mul(floor(detail.w.div(16)))
      .toVar() as unknown as F;
    const lane = detail.w.sub(condition.mul(16)).toVar() as unknown as F;
    const curbed = step(4, condition).oneMinus().toVar();
    condition.assign(condition.mod(4));
    const decay = clamp(condition.sub(1), 0, 2).mul(0.5).toVar() as unknown as F;
    // Derivatives first, in uniform control flow. Each layer below then runs only where it
    // still shows: past its fade every term it feeds is zero, so a distant view skips those
    // noise lookups, and a branch's boundary lies where its terms have already faded out.
    const footprint = max(max(dFdx(p).length(), dFdy(p).length()), 0.0001).toVar();
    const aa = max(fwidth(along), 0.0001).toVar() as unknown as F;
    const aaAcross = max(fwidth(across), 0.0001).toVar() as unknown as F;
    // How far a pixel reaches across a stroke of paint, for its fade (see the GLSL above).
    const bandCoordinates = detail.xy as unknown as V2;
    const acrossPixel = vec2(dFdx(bandCoordinates).y, dFdy(bandCoordinates).y)
      .length()
      .toVar() as unknown as F;
    const strokePixel = tsl
      .select(acrossPixel.greaterThan(0), acrossPixel, footprint)
      .toVar() as unknown as F;
    const close = smoothstep(0.25, 0.6, footprint.div(0.25)).oneMinus().toVar();
    const near = smoothstep(0.25, 0.6, footprint.div(1)).oneMinus().toVar();
    const mid = smoothstep(0.25, 0.6, footprint.div(4)).oneMinus().toVar();
    // Aggregate a few centimeters across at eye level, then quarter-meter and meter grain.
    const pebble = smoothstep(0.25, 0.6, footprint.div(0.0625)).oneMinus().toVar();
    const chip = smoothstep(0.25, 0.6, footprint.div(STONE)).oneMinus().toVar();
    const grain = float(0).toVar();
    const stones = float(0).toVar();
    If(near.greaterThan(0), () => {
      grain.assign(noise(p, 1).sub(0.5).mul(0.7).mul(near));
      If(close.greaterThan(0), () => {
        grain.addAssign(noise(p, 0.25).sub(0.5).mul(close));
        If(pebble.greaterThan(0), () => {
          grain.addAssign(noise(p, 0.0625).sub(0.5).mul(0.8).mul(pebble));
          // Stones in the binder: pale chips and dark pits, crisp rather than a soft grain.
          If(chip.greaterThan(0), () => {
            stones.assign(
              smoothstep(0.7, 0.78, noise(p.add(vec2(0.37, 0.11)) as unknown as V2, STONE))
                .mul(STONE_LIGHT)
                .sub(
                  smoothstep(0.72, 0.8, noise(p.add(vec2(0.71, 0.53)) as unknown as V2, STONE)).mul(
                    STONE_DARK,
                  ),
                )
                .mul(chip),
            );
          });
        });
      });
    });
    const blotch = noise(p, 16).sub(0.5).mul(0.8).toVar();
    If(mid.greaterThan(0), () => {
      blotch.addAssign(noise(p, 4).sub(0.5).mul(mid));
    });
    // Variables, not expressions: an expression used both inside a branch and after it would
    // be assigned only where it was first built.
    const is = (k: number): F =>
      step(0.5, abs(kind.sub(k)))
        .oneMinus()
        .toVar() as unknown as F;
    const isRoad = is(1);
    const isSidewalk = is(2);
    const isCurb = is(3);
    const isPaint = is(4);
    const isParking = is(5);
    const isPlaza = is(6);
    // Rails in 3D (kind 11) are steel, not loose stone (see the GLSL above).
    const isRail = is(11);
    const isLoose = step(6.5, kind).mul(isRail.oneMinus()).toVar() as unknown as F;
    const isTrack = is(10);
    const isAsphalt = isRoad.add(isParking);
    const isConcrete = isSidewalk.add(isCurb);
    // Paint carries the surface it lies on: its sRGB color in 6-bit channels and a flag over a
    // parking lot (see the GLSL above).
    const paintCode = detail.w.add(0.5).floor().mul(isPaint).toVar() as unknown as F;
    const onParking = step(PAINT_ON_PARKING - 0.5, paintCode).toVar() as unknown as F;
    const beneathCode = paintCode.sub(onParking.mul(PAINT_ON_PARKING)).toVar() as unknown as F;
    const beneathSrgb = vec3(
      floor(beneathCode.div(4096)),
      floor(beneathCode.div(64)).mod(64),
      beneathCode.mod(64),
    ).div(63);
    const beneath = beneathSrgb.add(0.055).div(1.055).pow(vec3(2.4)).toVar();
    const line = (coord: F, spacing: number | F, half: number): F => {
      const d = abs(fract(coord.div(spacing).add(0.5)).sub(0.5)).mul(spacing);
      const w = max(fwidth(coord), 0.0001);
      return smoothstep(half, w.add(half), d)
        .oneMinus()
        .mul(smoothstep(0.03, 0.12, w).oneMinus()) as unknown as F;
    };
    const laneWidth = max(lane, 0.5).toVar() as unknown as F;
    const width = detail.z.sub(kind.mul(128)).toVar() as unknown as F;
    // Derivative-based terms, still outside any branch: joints, pavers, grate slats, covers.
    const slab = isSidewalk.mul(1.5).add(isCurb.mul(3)).add(isConcrete.oneMinus().mul(1.5));
    const joint = line(along, slab as unknown as F, 0.009).toVar();
    const pavers = max(
      line(p.x as unknown as F, 0.5, 0.006),
      line(p.y as unknown as F, 0.5, 0.006),
    ).toVar();
    const slats = line(along, 0.09, 0.022).toVar();
    const lanes = max(1, floor(width.div(laneWidth).add(0.5)));
    const coverCell = floor(along.div(45));
    const coverPick = hash(vec2(coverCell, 41) as unknown as V2, 65536);
    const coverCentre = vec2(
      coverCell.mul(45).add(8).add(coverPick.mul(29)),
      floor(hash(vec2(coverCell, 43) as unknown as V2, 65536).mul(lanes))
        .add(0.5)
        .mul(laneWidth),
    );
    const coverR = vec2(along, across).sub(coverCentre).length().toVar() as unknown as F;
    const coverAa = max(fwidth(coverR), 0.004).toVar();
    const bump = (x: F, at: number, width: number): F =>
      exp(pow(x.sub(at).div(width), 2).negate()) as unknown as F;
    // Asphalt: polished wheel tracks, an oil line down each lane and the odd darker repaired
    // section, on lanes at mid distance and closer.
    const wear = isRoad.mul(step(0.5, lane)).mul(mid).toVar();
    If(wear.greaterThan(0), () => {
      const q = fract(across.div(laneWidth)) as unknown as F;
      const tracks = bump(q, 0.27, 0.075).add(bump(q, 0.73, 0.075));
      const drip = bump(q, 0.5, 0.06).mul(
        smoothstep(0.35, 0.75, noise(p.add(vec2(41, 9)) as unknown as V2, 2)),
      );
      const patchCell = vec2(floor(along.div(9)), floor(across.div(laneWidth)));
      const patchPick = hash(patchCell.add(vec2(17, 5)) as unknown as V2, 65536);
      const patchLocal = vec2(
        along.sub(patchCell.x.mul(9)),
        across.sub(patchCell.y.mul(laneWidth)),
      );
      const low = vec2(patchPick.mul(2).add(1), 0.3);
      const high = vec2(patchPick.mul(2).add(6.5), laneWidth.sub(0.3));
      const inside = clamp(patchLocal.sub(low).div(aa).add(0.5), 0, 1).mul(
        clamp(high.sub(patchLocal).div(aa).add(0.5), 0, 1),
      );
      const repair = step(decay.mul(-0.12).add(0.8), patchPick).mul(inside.x).mul(inside.y);
      wear.mulAssign(tracks.mul(0.16).add(drip.mul(0.12)).add(repair.mul(0.06)));
    });
    // Grit and oil collect along a road's edges, in the gutters.
    const gutter = isRoad
      .mul(mid)
      .mul(smoothstep(0, 0.6, min(across, width.sub(across))).oneMinus());
    // A lot's oil stains; its paint takes them on only as it fades into the lot (below).
    const stains = isParking.add(isPaint.mul(onParking)).mul(mid).mul(0.24).toVar();
    If(stains.greaterThan(0), () => {
      stains.mulAssign(
        smoothstep(
          0.62,
          0.86,
          noise(p.add(vec2(31, 7)) as unknown as V2, 2)
            .mul(0.6)
            .add(noise(p.add(vec2(9, 47)) as unknown as V2, 1).mul(0.4)),
        ),
      );
    });
    const asphalt = grain
      .mul(0.24)
      .add(blotch.mul(0.26))
      .add(1)
      .mul(stones.add(1))
      .mul(wear.oneMinus())
      .mul(stains.oneMinus())
      .mul(gutter.mul(0.22).oneMinus());
    const slabTone = hash(vec2(floor(along.div(slab)), isCurb.add(3)) as unknown as V2, 65536);
    // Concrete weathers: darker water and grime stains a meter or two across from mid distance,
    // and close up the odd dark spot of gum or oil, so a sidewalk is not new-poured.
    const weather = isConcrete.mul(mid).toVar();
    If(weather.greaterThan(0), () => {
      weather.mulAssign(
        smoothstep(
          0.45,
          0.95,
          noise(p.add(vec2(37, 19)) as unknown as V2, 2)
            .mul(0.6)
            .add(noise(p.add(vec2(13, 59)) as unknown as V2, 0.5).mul(0.4)),
        ).mul(0.11),
      );
      If(pebble.greaterThan(0), () => {
        weather.addAssign(
          isConcrete
            .mul(pebble)
            .mul(0.18)
            .mul(smoothstep(0.84, 0.92, noise(p.add(vec2(71, 3)) as unknown as V2, 0.125))),
        );
      });
    });
    const slabMargin = min(across, width.sub(across));
    const lip = smoothstep(0.015, 0.095, slabMargin)
      .oneMinus()
      .mul(smoothstep(0.025, 0.12, footprint).oneMinus());
    const concrete = slabTone
      .mul(0.09)
      .add(0.95)
      .mul(grain.mul(0.12).add(blotch.mul(0.1)).add(1))
      .mul(joint.mul(0.34).oneMinus())
      .mul(weather.oneMinus())
      .mul(lip.mul(isCurb.mul(0.18).sub(isSidewalk.mul(0.24))).add(1));
    const paverTone = hash(floor(p.div(0.5)) as unknown as V2, 8192);
    const plaza = paverTone
      .mul(0.1)
      .add(0.94)
      .mul(pavers.mul(0.3).oneMinus())
      .mul(grain.mul(0.1).add(1));
    // Paint wears through to the asphalt beneath in patches.
    const worn = isPaint.mul(near).toVar();
    If(worn.greaterThan(0), () => {
      worn.assign(
        smoothstep(
          0.52,
          0.8,
          noise(p, 0.5)
            .mul(0.6)
            .add(noise(p.add(vec2(3, 61)) as unknown as V2, 0.25).mul(0.4)),
        )
          .mul(0.6)
          .mul(near),
      );
    });
    const wornPaint = mix(vec3(1), vec3(0.032, 0.036, 0.04).div(max(base, vec3(0.001))), worn).mul(
      grain.mul(0.08).add(0.97),
    );
    // Narrower than a pixel across its stroke, paint fades into the surface it lies on (see the
    // GLSL above).
    const paint = mix(
      beneath.div(max(base, vec3(0.001))).mul(asphalt),
      wornPaint,
      smoothstep(0.25, 1.25, width.div(max(strokePixel, 0.0001))),
    );
    const loose = grain.mul(0.35).add(blotch.mul(0.2)).add(1);
    const plain = blotch.mul(0.08).add(1);
    const isPlain = clamp(
      isAsphalt.add(isConcrete).add(isPaint).add(isPlaza).add(isLoose),
      0,
      1,
    ).oneMinus();
    // Lived-in detail: hairline cracks in asphalt and concrete, a manhole cover in a lane on most
    // 45 m stretches of road, and storm-drain grates along the gutters.
    const crackField = float(0.5).toVar();
    const crackMask = float(0).toVar();
    If(near.greaterThan(0), () => {
      crackField.assign(noise(p.add(vec2(23, 11)) as unknown as V2, 2));
      crackMask.assign(
        smoothstep(
          decay.mul(-0.1).add(0.62),
          decay.mul(-0.06).add(0.8),
          noise(p.add(vec2(5, 71)) as unknown as V2, 8),
        ),
      );
    });
    const crackWidth = max(fwidth(crackField).mul(1.5), 0.002);
    const crack = smoothstep(0, crackWidth, abs(crackField.sub(0.5)))
      .oneMinus()
      .mul(crackMask)
      .mul(near)
      .mul(isAsphalt.add(isConcrete));
    const cover = isRoad
      .mul(curbed)
      .mul(step(0.5, lane))
      .mul(step(coverPick, 0.7))
      .mul(near)
      .mul(smoothstep(coverAa.negate().add(0.34), coverAa.add(0.34), coverR).oneMinus());
    const coverRim = cover.mul(smoothstep(0.27, 0.3, coverR));
    const drainCell = floor(along.div(32));
    const drainPick = hash(vec2(drainCell, 57) as unknown as V2, 65536);
    const drainLocal = vec2(
      along.sub(drainCell.mul(32).add(6).add(drainPick.mul(20))),
      min(across, width.sub(across)),
    );
    const drainInside = clamp(drainLocal.sub(vec2(-0.45, 0.05)).div(aa).add(0.5), 0, 1).mul(
      clamp(vec2(0.45, 0.42).sub(drainLocal).div(aa).add(0.5), 0, 1),
    );
    const drain = isRoad
      .mul(curbed)
      .mul(step(0.5, lane))
      .mul(step(drainPick, 0.8))
      .mul(near)
      .mul(drainInside.x)
      .mul(drainInside.y);
    // Potholes in a lane's wheel track, a twin beside some, alligator cracking round them (see
    // the GLSL above). The terms a branch reads and the derivatives come first, as variables.
    const holeCell = floor(along.div(13)).toVar() as unknown as F;
    const holeLane = floor(across.div(laneWidth)).toVar() as unknown as F;
    const holeKey = vec2(holeCell, holeLane);
    const holePick = hash(
      holeKey.add(vec2(29, 13)) as unknown as V2,
      65536,
    ).toVar() as unknown as F;
    const holeAlong = hash(
      holeKey.add(vec2(7, 53)) as unknown as V2,
      65536,
    ).toVar() as unknown as F;
    const holeSide = hash(holeKey.add(vec2(47, 3)) as unknown as V2, 65536);
    const holeSize = hash(
      holeKey.add(vec2(71, 37)) as unknown as V2,
      65536,
    ).toVar() as unknown as F;
    const holeCentre = vec2(
      holeCell.mul(13).add(1.6).add(holeAlong.mul(8.6)),
      holeLane
        .add(0.27)
        .add(step(0.5, holeSide).mul(0.46))
        .add(fract(holeSide.mul(7)).sub(0.5).mul(0.12))
        .mul(laneWidth),
    ).toVar();
    const holeR = holeSize.mul(0.37).add(0.18).toVar() as unknown as F;
    const twinCentre = holeCentre
      .add(vec2(holeR.add(0.35).add(holeAlong.mul(0.35)), fract(holeSize.mul(5)).sub(0.5).mul(0.4)))
      .toVar();
    const twin = step(fract(holePick.mul(13)), 0.3).toVar() as unknown as F;
    const spot = vec2(along, across).toVar();
    const holeEdge = min(
      spot.sub(holeCentre).length().sub(holeR),
      mix(64, spot.sub(twinCentre).length().sub(holeR.mul(0.6)), twin),
    ).toVar() as unknown as F;
    const holeAa = max(fwidth(holeEdge), 0.004).toVar() as unknown as F;
    const holeOdds = condition.mul(condition.mul(0.022).add(0.012));
    const holeOn = isRoad
      .mul(step(0.5, lane))
      .mul(step(holePick, holeOdds))
      .mul(near)
      .toVar() as unknown as F;
    const hole = float(1).toVar();
    const halo = float(0).toVar();
    const gatorA = float(0.5).toVar();
    const gatorB = float(0.5).toVar();
    If(holeOn.greaterThan(0).and(holeEdge.lessThan(1.2)), () => {
      const jag = noise(p.add(vec2(61, 23)) as unknown as V2, 0.125)
        .sub(0.5)
        .mul(0.7)
        .add(
          noise(p.add(vec2(11, 83)) as unknown as V2, 0.5)
            .sub(0.5)
            .mul(0.5),
        );
      const edgeM = holeEdge.add(jag.mul(holeR).mul(0.7)).toVar() as unknown as F;
      const inside = smoothstep(holeAa.negate(), holeAa, edgeM).oneMinus().toVar();
      const deep = smoothstep(0, holeR.mul(0.8), edgeM.negate());
      // Exposed stone: coarse pale chips and dark voids, darkest and dampest at the bottom.
      const stone = smoothstep(0.6, 0.7, noise(p.add(vec2(17, 29)) as unknown as V2, 0.0625))
        .mul(0.3)
        .sub(smoothstep(0.66, 0.76, noise(p.add(vec2(43, 5)) as unknown as V2, 0.125)).mul(0.2));
      // The wall just inside the edge, lit on one side and shaded on the other, reads as depth.
      const nearest = mix(
        holeCentre,
        twinCentre,
        twin.mul(
          step(
            spot.sub(twinCentre).length().sub(holeR.mul(0.6)),
            spot.sub(holeCentre).length().sub(holeR),
          ),
        ),
      );
      const facing = spot.sub(nearest).add(vec2(0.0001, 0)).normalize().dot(vec2(0.6, 0.8));
      const wall = inside.mul(smoothstep(0.03, holeAa.add(0.09), edgeM.negate()).oneMinus());
      const hollow = mix(
        mix(0.54, 0.3, deep).mul(stone.mul(close).add(1)),
        facing.mul(0.2).add(0.5),
        wall,
      );
      // A crumbled lip a few centimeters wide, lighter where the surface broke away.
      const lip = smoothstep(0.015, holeAa.add(0.05), abs(edgeM.sub(0.02)))
        .oneMinus()
        .mul(inside.oneMinus())
        .mul(smoothstep(0.35, 0.6, noise(p.add(vec2(5, 17)) as unknown as V2, 0.0625)));
      hole.assign(mix(1, mix(lip.mul(0.16).add(1), hollow, inside), holeOn));
      // Alligator cracking round it, fading out before the lane's edges.
      halo.assign(
        smoothstep(0.15, holeR.mul(0.5).add(0.6), edgeM)
          .oneMinus()
          .mul(inside.oneMinus())
          .mul(holeOn)
          .mul(
            smoothstep(
              0,
              0.3,
              min(across.sub(holeLane.mul(laneWidth)), holeLane.add(1).mul(laneWidth).sub(across)),
            ),
          ),
      );
      gatorA.assign(noise(p.add(vec2(37, 7)) as unknown as V2, 0.5));
      gatorB.assign(noise(p.add(vec2(3, 67)) as unknown as V2, 0.25));
    });
    const gator = max(
      smoothstep(0, max(fwidth(gatorA).mul(1.2), 0.002), abs(gatorA.sub(0.5))).oneMinus(),
      smoothstep(0, max(fwidth(gatorB).mul(1.2), 0.002), abs(gatorB.sub(0.5))).oneMinus(),
    )
      .mul(halo)
      .mul(close);
    const lived = crack
      .mul(decay.mul(0.1).add(0.2))
      .oneMinus()
      .mul(gator.mul(0.32).oneMinus())
      .mul(halo.mul(0.08).oneMinus())
      .mul(hole)
      .mul(mix(1, coverRim.mul(0.12).add(grain.mul(0.06)).add(0.58), cover))
      .mul(mix(1, slats.mul(-0.3).add(0.5), drain));
    const scalar = isAsphalt
      .mul(asphalt)
      .add(isConcrete.mul(concrete))
      .add(isPlaza.mul(plaza))
      .add(isLoose.mul(loose))
      .add(isPlain.mul(plain))
      .add(isPaint)
      .mul(lived);
    // Track: sleepers and rails across a ballast band's middle (rail-material.ts).
    const track = vec3(1).toVar();
    If(isTrack.greaterThan(0.5), () => {
      track.assign(
        terrainTrackNode(
          tsl,
          { hash, noise },
          {
            base,
            along,
            lateral: across.sub(width.mul(0.5)) as unknown as F,
            variant: floor(detail.w.add(0.5).floor().div(4).add(0.01)) as unknown as F,
            wa: aaAcross,
            wl: aa,
            grain: grain as unknown as F,
            stones: stones as unknown as F,
            p,
          },
        ),
      );
    });
    // Frayed edges: where a band meets the ground (a sidewalk's lawn side, a footpath, a shoulder
    // or a dirt track) the ground shows through a ragged margin and dirt collects inside it.
    // Loose surfaces break up in clumps; cast paving keeps its formed edge, and only grass
    // blades creep over it. The margin shrinks away as its noise falls below a pixel, leaving
    // the band's own antialiased edge. The edge mask is rounded before its bits are read (see
    // the GLSL above); its two bits sit under a track's variant (`TerrainLineBand.variant`).
    const soft = detail.w.add(0.5).floor().mod(4).mul(isRoad.add(isPaint).oneMinus());
    const edge = min(
      mix(64, across, soft.mod(2)),
      mix(64, width.sub(across), step(1.5, soft)),
    ).toVar() as unknown as F;
    const coarse = smoothstep(0.25, 0.6, footprint.div(0.8)).oneMinus();
    const fine = smoothstep(0.25, 0.6, footprint.div(0.2)).oneMinus();
    const blade = smoothstep(0.25, 0.6, footprint.div(0.05)).oneMinus();
    // Underfoot (the last few meters) the margin's cells grow to dozens of pixels and read as
    // torn paper, so it closes back to the band's formed edge there.
    // Lawn grows over the one frayed edge of a street sidewalk or a parking lot (its lawn side) in
    // tufts a hand's width wide, read from mid distance down. Not over footpaths or plazas: those
    // often abut other paving, where tufts would cut a ragged seam between two slabs.
    const lawnSide = isSidewalk.add(isParking).mul(step(0.5, soft)).mul(step(2.5, soft).oneMinus());
    // The margin reaches under a meter into the band, so only fragments within 2 m of a frayed
    // edge pay for its noise.
    const fray = float(0).toVar();
    const spill = float(0.5).toVar();
    If(edge.lessThan(2), () => {
      spill.assign(noise(p.add(vec2(43, 17)) as unknown as V2, 0.5));
      const ragged = mix(fine, coarse, isLoose).toVar();
      If(ragged.greaterThan(0), () => {
        const clump = noise(p.add(vec2(13, 2)) as unknown as V2, 0.2)
          .sub(0.5)
          .toVar();
        const blades = float(0).toVar();
        If(blade.greaterThan(0), () => {
          blades.assign(
            noise(p.add(vec2(3, 31)) as unknown as V2, 0.05)
              .sub(0.5)
              .mul(blade),
          );
        });
        const tatter = clump.mul(0.3).add(blades.mul(1.4)).add(0.5).toVar();
        If(isLoose.greaterThan(0), () => {
          tatter.assign(
            noise(p.add(vec2(7, 23)) as unknown as V2, 0.8)
              .sub(0.5)
              .mul(0.35)
              .add(clump.mul(0.2))
              .add(blades.mul(1.3))
              .add(0.5),
          );
        });
        fray.assign(
          clamp(tatter, 0, 1)
            .mul(mix(FRAY, LOOSE_FRAY, isLoose))
            .mul(ragged),
        );
      });
      const creep = lawnSide.mul(smoothstep(0.25, 0.6, footprint.div(0.5)).oneMinus()).toVar();
      If(creep.greaterThan(0), () => {
        creep.mulAssign(
          clamp(noise(p.add(vec2(19, 7)) as unknown as V2, CREEP_TUFT).sub(0.35), 0, 0.5).mul(
            2 * CREEP,
          ),
        );
      });
      fray.assign(fray.add(creep).mul(smoothstep(0.004, 0.016, footprint)));
      // Farther off, a loose edge wanders over a few meters, by about three pixels (at most half
      // the band), so a dirt track or gravel shoulder never ends on a ruled line at any distance.
      const wander = isLoose
        .mul(min(clamp(footprint.mul(2.5), 0, 0.6), width.mul(0.5)))
        .mul(smoothstep(0.25, 0.6, footprint.div(3)).oneMinus())
        .toVar();
      If(wander.greaterThan(0), () => {
        fray.addAssign(wander.mul(noise(p.add(vec2(29, 11)) as unknown as V2, 3)));
      });
      fray.mulAssign(min(amount, 1));
    });
    // Soil washes and is tracked onto paving where it meets the ground: a patchy brown margin
    // about a third of a meter wide, so a lawn edge reads as worn rather than ruled, close up.
    const grime = smoothstep(0, 0.35, edge.sub(fray))
      .oneMinus()
      .mul(step(edge, 63))
      .mul(smoothstep(0.3, 0.7, spill).mul(0.65).add(0.35))
      .mul(0.45)
      .mul(smoothstep(0.25, 0.6, footprint.div(VERGE_FADE)).oneMinus());
    const factor = mix(
      vec3(1),
      mix(vec3(1), paint, isPaint)
        .mul(scalar)
        .mul(track)
        .mul(mix(vec3(1), vec3(...VERGE), grime)),
      amount,
    );
    // Coverage ramps across about a pixel at the frayed edge, so with multisampling alpha to
    // coverage antialiases the ragged margin instead of stair-stepping it.
    // A rail in 3D drops out where it would be thinner than a pixel or two (see the GLSL).
    const margin = mix(
      edge.sub(fray),
      aaAcross.negate().add(railFootprint),
      isRail,
    ).toVar() as unknown as F;
    return vec4(factor, margin.div(max(fwidth(margin), 0.0001)));
  })().toVar() as unknown as Node<'vec4'>;
  const material = new MeshStandardNodeMaterial(pavementParameters(options));
  material.name = 'terrain-pavement';
  const color = materialColor as unknown as Node<'vec4'>;
  // Lying snow, as terrainPavementSnow in the GLSL path; a factor, so it divides the vertex
  // color back out.
  const snowShare = Fn(([lying]: [Node<'vec4'>]) => {
    const result = float(0).toVar();
    If(lying.z.greaterThan(0), () => {
      const line = snowLineNode(tsl, p, positionWorld.y as unknown as F, lying).toVar();
      If(line.greaterThan(0), () => {
        const kind = floor(detail.z.div(128).add(0.001)).toVar() as unknown as F;
        const isKind = (k: number): F => step(0.5, abs(kind.sub(k))).oneMinus() as unknown as F;
        const worn = smoothstep(0.3, 0.7, noise(p.add(vec2(61, 17)) as unknown as V2, 2)).toVar();
        const rail = isKind(11);
        const loose = step(6.5, kind).mul(rail.oneMinus());
        const share = mix(
          mix(SNOW_WALK[0], SNOW_WALK[1], worn),
          mix(SNOW_ROAD[0], SNOW_ROAD[1], worn),
          clamp(isKind(1).add(isKind(4)).add(isKind(5)), 0, 1),
        );
        result.assign(line.mul(mix(share, SNOW_LOOSE, loose)).mul(rail.oneMinus()));
      });
    });
    return result;
  })(snow as unknown as Node<'vec4'>).toVar() as unknown as F;
  const wetness = uniform(0).setName('terrainWetness');
  const film = Fn(([wet]: [F]) => {
    const result = float(0).toVar();
    const kind = floor(detail.z.div(128).add(0.001)).toVar() as unknown as F;
    If(wet.greaterThan(0).and(kind.greaterThanEqual(1)).and(kind.lessThanEqual(6)), () => {
      const apron = min(detail.y, detail.z.sub(kind.mul(128)).sub(detail.y));
      const gutter = tsl.select(kind.equal(1), smoothstep(0.04, 0.48, apron).oneMinus(), float(0));
      const uptake = tsl.select(
        kind.equal(1).or(kind.equal(5)),
        float(0.86),
        tsl.select(kind.equal(4), float(0.15), float(0.48)),
      );
      const pooling = smoothstep(0.35, 0.7, noise(p, 4));
      result.assign(wet.mul(min(1, uptake.mul(pooling.mul(0.48).add(0.74)).add(gutter.mul(0.38)))));
    });
    return result;
  })(wetness as unknown as F).toVar() as unknown as F;
  const damp = pavement.rgb.mul(vec3(0.86, 0.81, 0.71).mul(film).oneMinus());
  const snowed = mix(damp, vec3(...SNOW_PACKED).div(max(base, vec3(0.001))), snowShare);
  material.colorNode = vec4(color.rgb.mul(snowed), color.a);
  const coverage = pavement.a;
  material.maskNode = coverage.greaterThan(-0.5);
  material.opacityNode = clamp(coverage.add(0.5), 0, 1);
  // A rail head's top is polished steel.
  const sheen = step(0.5, abs(floor(detail.z.div(128).add(0.001)).sub(11)))
    .oneMinus()
    .mul(step(3.5, detail.w.add(0.5).floor()));
  const paintFilm = step(0.5, abs(floor(detail.z.div(128).add(0.001)).sub(4))).oneMinus();
  const uncovered = min(1, film.mul(snowShare.oneMinus()).mul(paintFilm.mul(4).add(1))).toVar();
  const rough = mix(float(material.roughness), 0.16, uncovered.mul(uncovered));
  material.roughnessNode = mix(rough, RAIL_SHEEN.roughness, sheen);
  material.metalnessNode = mix(float(material.metalness), RAIL_SHEEN.metalness, sheen);
  states.set(material, { origin, strength: amount, snow, wetness, railFootprint });
  return material;
}

/**
 * WebGL ground drawn from a texture instead of vertex colors (`map`, with texture coordinates
 * across the mesh): the shared material for land cover drawn as one texture a tile. Each tile
 * draws with its own copy, made with `cloneTerrainGroundMaterial`. Texels without alpha are cut.
 */
export function createTerrainGroundTextureMaterial(
  options: Pick<TerrainGroundMaterialOptions, 'roughness' | 'strength'> = {},
): THREE.MeshStandardMaterial {
  const material = createTerrainGroundMaterial(options);
  material.name = 'terrain-ground-texture';
  material.vertexColors = false;
  return material;
}

/**
 * Ground drawn from a texture for an initialized renderer's backend: on WebGPU the same variation
 * as nodes over the `map` of the copy each tile draws with. Without it a WebGPU host has no
 * material for land cover drawn as a texture and drapes every tile's as a mesh: about four times
 * the land-cover triangles and memory of a view from the air.
 */
export async function createTerrainGroundTextureMaterialAsync(
  options: Pick<TerrainGroundMaterialOptions, 'roughness' | 'strength'> = {},
  backend: 'webgl' | 'webgpu' = 'webgl',
): Promise<TerrainGroundMaterial> {
  if (backend === 'webgl') return createTerrainGroundTextureMaterial(options);
  return createTerrainGroundNodeMaterial(options, true);
}

/**
 * A copy of a ground material for one mesh's own texture or flags. It draws with the original's
 * shaders and follows its origin, strength and snow; on WebGL `clone()` alone drops the shader
 * hooks.
 */
export function cloneTerrainGroundMaterial<T extends THREE.Material>(material: T): T {
  const copy = material.clone();
  copy.onBeforeCompile = material.onBeforeCompile;
  copy.customProgramCacheKey = material.customProgramCacheKey;
  const state = states.get(material);
  if (state !== undefined) states.set(copy, state);
  return copy;
}

/**
 * Ground color with `brush` ground detail (see `landcoverDetail`) where crowns no longer resolve:
 * their mean color at their share, as the material settles to with distance. Changes `color`.
 */
export function terrainGroundFarDetail(color: THREE.Color, brush: number): THREE.Color {
  const share = Math.min(1, Math.max(0, brush)) * BRUSH_SHARE;
  if (share <= 0) return color;
  color.r += (BRUSH_MEAN[0] - color.r) * share;
  color.g += (BRUSH_MEAN[1] - color.g) * share;
  color.b += (BRUSH_MEAN[2] - color.b) * share;
  return color;
}

/**
 * Keep the pattern fixed to the ground across floating-origin rebases. Pass the renderer's world
 * origin [x, z] whenever it changes (every frame is fine).
 */
export function setTerrainGroundOrigin(
  material: THREE.Material,
  worldOrigin: readonly [number, number],
): void {
  const state = states.get(material);
  if (state === undefined)
    throw new Error('material was not created by a terrain ground material factory');
  const wrap = (value: number): number => ((value % PERIOD) + PERIOD) % PERIOD;
  state.origin.value.set(wrap(worldOrigin[0]), wrap(worldOrigin[1]));
}

/**
 * Lay snow on a ground or pavement material above a snow line (`weather.snowCover`), or clear it
 * with `undefined`; copies made with `cloneTerrainGroundMaterial` follow. Open ground whitens in
 * patches through the transition band and fully above it, steep faces stay bare, and roads keep
 * worn, greyer snow with the paving showing through. Changing it never rebuilds a shader.
 * `worldOriginY` is the renderer's floating-origin height, when it rebases Y (default 0).
 */
export function setTerrainGroundSnow(
  material: THREE.Material,
  cover: SnowCoverData | undefined,
  worldOriginY = 0,
): void {
  const state = states.get(material);
  if (state === undefined)
    throw new Error('material was not created by a terrain ground material factory');
  writeSnowCoverValue(state.snow.value, cover, worldOriginY);
}

/**
 * Rain intensity (0..1) on an existing pavement material, on the simulation clock.
 * Start in the specified weather. After a change the film collects in seconds and dries
 * more slowly. Clones share it. This has no effect on tyre grip or collision.
 */
export function setTerrainPavementRain(
  material: THREE.Material,
  rain: number,
  seconds: number,
): void {
  const state = states.get(material);
  if (!state?.wetness) throw new Error('expected a terrain pavement material');
  const target = Math.sqrt(Math.min(1, Math.max(0, rain)));
  const before = state.wetness.value;
  const elapsed = state.wetnessAt === undefined ? -1 : seconds - state.wetnessAt;
  state.wetnessAt = seconds;
  if (before === target) return;
  const remaining = elapsed < 0 ? 0 : Math.exp(-elapsed / (target > before ? 2 : 24));
  const next = target + (before - target) * remaining;
  state.wetness.value = Math.abs(next - target) < 0.001 ? target : next;
}

/**
 * Meters a pixel may span across a rail drawn in 3D (`TERRAIN_RAIL_MESHES.rails`) before it drops
 * out, leaving the rails the track's ballast band draws (default 0.05: the 72 mm head about a
 * pixel and a half wide). Larger keeps the 3D rails, with their polished heads, farther from the
 * camera: at 0.08 the head is drawn to about nine tenths of a pixel, which multisampling holds
 * steady. On a pavement material; clones share it. Changing it never rebuilds a shader.
 */
export function setTerrainPavementRailFootprint(material: THREE.Material, meters: number): void {
  const state = states.get(material);
  if (!state?.railFootprint) throw new Error('expected a terrain pavement material');
  if (!Number.isFinite(meters) || meters <= 0)
    throw new RangeError('Rail footprint must be finite and positive');
  state.railFootprint.value = meters;
}

/** How far from the camera a host draws the plants on the painted crowns; see below. */
export interface TerrainGroundCrownReach {
  /** Meters within which every crown's plant stands. */
  full: number;
  /** Meters past which none does; between, each crown's plant stands to its own reach. */
  radius: number;
  /** Meters over which a plant shrinks away before its reach. */
  shrink: number;
}

/**
 * Hand each painted shrub crown to the plant a host draws on it near the camera, or give them
 * back with `undefined` (the default: crowns then give way within 25 to 60 m and leave bare
 * ground). A crown's plant stands while the camera is within its reach, `full` plus the crown's
 * `TerrainGroundCrown.reach` share of the way to `radius`, shrinking over its last `shrink` meters;
 * the ground paints the crown exactly where the plant is not drawn, crossfading as it shrinks, so
 * a plant never stands on its own painted disc. A host's plants must thin by the same rule (the
 * worldgen near placements do, from `NearPlacements.reach`). Ground materials only; a pavement
 * material ignores it. Changing it never rebuilds a shader.
 */
export function setTerrainGroundCrownReach(
  material: THREE.Material,
  reach: TerrainGroundCrownReach | undefined,
): void {
  const state = states.get(material);
  if (state === undefined)
    throw new Error('material was not created by a terrain ground material factory');
  if (reach === undefined) state.crownReach?.value.set(0, 0, 0, 0);
  else state.crownReach?.value.set(reach.full, Math.max(reach.full, reach.radius), reach.shrink, 1);
}

/**
 * The color the ground material settles a land cover color to, changed in place and returned:
 * green ground is muted and tinted toward watered turf (`MUTE`, `TURF`), other ground is left as
 * it is. Its mottling, dry and lush patches and hue drift average out and are not in it. For
 * what a host stands on that ground in its color (tufts of grass); `strength` as the material's.
 */
export function terrainGroundTurfColor(color: THREE.Color, strength = 1): THREE.Color {
  const green = Math.min(1, Math.max(0, (color.g - Math.max(color.r, color.b)) * 10));
  const share = Math.min(1, Math.max(0, green * strength));
  if (share <= 0) return color;
  const luma = color.r * 0.2126 + color.g * 0.7152 + color.b * 0.0722;
  const muted = (channel: number, tint: number): number =>
    channel + ((luma + (channel - luma) * (1 - MUTE)) * tint - channel) * share;
  return color.setRGB(
    muted(color.r, TURF[0]),
    muted(color.g, TURF[1]),
    muted(color.b, TURF[2]),
    THREE.LinearSRGBColorSpace,
  );
}

/** Whether a material carries the ground variation (and accepts setTerrainGroundOrigin). */
export function isTerrainGroundMaterial(material: THREE.Material): boolean {
  return states.has(material);
}
