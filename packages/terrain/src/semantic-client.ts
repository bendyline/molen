import type { WaterWave } from '@bendyline/molen-schema';
/** Format-neutral semantic-tile loading and default three.js mesh adapters. */

import { InstanceBatch, markRecoverable, markUploadOnly } from '@bendyline/molen-client/instancing';
import * as THREE from 'three';
import type { MeshPhysicalNodeMaterial, Node } from 'three/webgpu';
import { agricultureRasterColor, appendAgricultureAttributes } from './agriculture-surface';
import {
  TERRAIN_AIRFIELD_GROUND_CLASSES,
  type TerrainAirfieldPaving,
  type TerrainAirfieldPavingOptions,
  terrainAirfieldPaving,
} from './airfield-ground';
import {
  sampleTerrainBuildingCoverage,
  TERRAIN_SHADED_GROUND,
  TERRAIN_URBAN_GROUND_CLASSES,
  TERRAIN_URBAN_GROUND_CLASSIFIED_CLASSES,
  TERRAIN_WORKING_GROUND,
  TERRAIN_YARD_GROUND,
  type TerrainBuildingCoverage,
  type TerrainUrbanGroundRamp,
  terrainUrbanGroundCoverage,
  terrainUrbanGroundRamp,
  terrainWorkingGround,
} from './building-coverage';
import { sampleTerrainBuiltUp } from './built-up-grid';
import { interpolateTerrainCanopy, sampleTerrainCanopy } from './canopy-grid';
import { TERRAIN_CLIFF_GROUND, type TerrainCliffField, terrainCliffField } from './cliff-lines';
import {
  markTerrainGroundSurface,
  markTerrainWaterSurface,
  setTerrainShorelineCutouts,
  type TerrainGroundOutline,
} from './ground-cutout';
import {
  createTerrainGroundMaterial,
  createTerrainGroundTextureMaterial,
  terrainGroundFarDetail,
} from './ground-material';
import {
  sampleTerrainGroundTone,
  TERRAIN_FIELD_TONE_SHARE,
  terrainGroundToneShare,
} from './ground-tone-grid';
import { hypot2 } from './hypot';
import { landcoverAppearance, landcoverColorLabel, orderLandcover } from './landcover-appearance';
import { applyLandcoverBlend, type LandcoverBlendRange } from './landcover-blend';
import {
  createLandcoverRasterMesh,
  landcoverCanopyTint,
  landcoverRasterGrid,
  landcoverRasterSize,
  paintLandcoverFeatures,
  paintLandcoverRaster,
  rasterCover,
  type TerrainLandcoverRasterData,
  type TerrainLandcoverRasterOptions,
} from './landcover-raster';
import { visibleLandcoverPolygons } from './landcover-surface';
import { appendTerrainSurfaceArea, TerrainSurfaceMeshBuilder } from './linear-features';
import { terrainBareShare, terrainPavedAreaTone, terrainPavedShare } from './paving-tone';
import {
  clampBounds,
  convexTrianglePieces,
  isDegenerateRing,
  pointInPolygon,
  polygonArea,
  polygonBounds,
  polygonPointTest,
  type TerrainSemanticBounds,
} from './polygon';
import type { TerrainPyramidTileLayer, TerrainPyramidTileLayerContext } from './pyramid-stream';
import { TERRAIN_RAILWAY_GROUND } from './rail-features';
import { retireTerrainObjects } from './retire';
import { releaseScratch, takeScratch } from './scratch';
import {
  assertTerrainSemanticTile,
  type TerrainBuildingFeature,
  type TerrainGroundTone,
  type TerrainLandcoverFeature,
  type TerrainLandcoverPaletteArea,
  type TerrainSemanticLine,
  type TerrainSemanticPoint,
  type TerrainSemanticPolygon,
  type TerrainSemanticTile,
  type TerrainWaterFeature,
} from './semantic-types';
import { waterwayWidth } from './semantic-widths';
import type { TerrainTileLayerCategory } from './stream';
import {
  createTerrainSurfaceObject,
  disposeTerrainSurfaceObject,
  type TerrainSurfaceRenderer,
} from './surface-client';
import type { TerrainSurfaceOptions } from './surface-styles';
import { tagTerrainObject } from './tagged-objects';
import { type TerrainDrapeEmit, terrainSurfaceDraper } from './terrain-drape';
import { WATERWAY_SURFACE_LIFT } from './transport-features';
import { setTerrainWaterShores } from './water-depth';
import { TERRAIN_SEA_BAND, TERRAIN_SEA_MARGIN } from './water-flow';
import {
  WATER_NORMAL_VARIANCE,
  WATER_RIPPLE_AREA,
  WATER_RIPPLE_FADE,
  WATER_RIPPLE_LAYERS,
  WATER_RIPPLE_SLOPE_VARIANCE,
  WATER_RIPPLES_GLSL,
  waterRippleOffsets,
  waterRippleTexture,
} from './water-ripples';
import {
  openWaterShoreAttribute,
  WATER_CALM_ATTRIBUTE,
  WATER_CALM_LINE,
  WATER_SHORE_ATTRIBUTE,
  WaterShore,
  type WaterShoreBody,
  WaterShoreSurfaceBuilder,
  waterCalmAttribute,
} from './water-shore';
import {
  buildTerrainWaterBanks,
  type TerrainBankColor,
  type TerrainBankKind,
} from './water-shoreline';
import { terrainReefInSea, terrainWaterStageOf } from './water-stages';
import {
  updateWaterSurf,
  WATER_SURF_GLSL,
  WATER_SURF_VERTEX_GLSL,
  WATER_SURF_VERTEX_MAIN_GLSL,
  type WaterSurfState,
  waterReefNode,
  waterSurfNodes,
  waterwayPositionNode,
} from './water-surf';
import type { WaterWakeField } from './water-wakes';
import { weldVertices } from './weld-vertices';

export interface TerrainSemanticTileSource {
  load(
    address: TerrainPyramidTileLayerContext['address'],
    signal: AbortSignal,
  ): Promise<TerrainSemanticTile | undefined>;
  dispose?(): void;
}

export interface TerrainSemanticTileRenderer {
  createTile(
    tile: TerrainSemanticTile,
    context: TerrainPyramidTileLayerContext,
  ): THREE.Object3D | undefined | Promise<THREE.Object3D | undefined>;
  /** Optional supplemental content outside the basemap's coverage (for example airports). */
  createEmptyTile?(
    context: TerrainPyramidTileLayerContext,
  ): THREE.Object3D | undefined | Promise<THREE.Object3D | undefined>;
  disposeTile?(object: THREE.Object3D): void;
}

export interface TerrainSemanticPyramidLayerOptions {
  id: string;
  category: TerrainTileLayerCategory;
  source: TerrainSemanticTileSource;
  renderer: TerrainSemanticTileRenderer;
  visible?: boolean;
  minLevel?: number;
  maxLevel?: number;
}

export interface TerrainWaterMaterialOptions {
  /** Optional view-owned field of local surface disturbances. */
  wakes?: WaterWakeField;
  color?: THREE.ColorRepresentation;
  /**
   * The color of still water (a river, canal, dock or basin, and water narrower than 25 m bank to
   * bank: the `waterCalm` attribute), where it is not `color`'s: a river carries its silt past
   * a clear lake. The object is read live, so a host may change it between frames.
   */
  stillColor?: THREE.Color;
  /**
   * The color of ponds (`waterPond`: standing water up to 500 m across), where it is neither
   * `color`'s nor `stillColor`'s: a village tank is dark green beside a brown river. Read live.
   */
  pondColor?: THREE.Color;
  /**
   * Sky the water shows at a slant, beside what it reflects of the scene's environment: radiance
   * at the horizon and overhead (scene-linear), read live. Water seen from above is `color`, which
   * is measured from above and holds the sky it reflects there; seen across, a lake is mostly sky
   * and stands lighter and bluer than its own color (23 aerial photographs of lakes, bays and
   * coasts in sun: a median L* of 38 and b* of -15, where near-black lakes were drawn at 13 and
   * -1). An environment map made to light surfaces does not carry that: its blue is held back so
   * that shade is not navy, and a tone curve presses the little it adds down again. Weighted by
   * the water's own Fresnel reflectance and nothing seen from above. While a WebGL renderer's screen
   * reflections are on, the water reflects the sky as the frame draws it and this is not added.
   */
  sky?: { readonly horizon: THREE.Color; readonly zenith: THREE.Color };
  roughness?: number;
  clearcoat?: number;
  clearcoatRoughness?: number;
  opacity?: number;
  /** World-space ripple frequency. Smaller values make broader ripples. Default 0.035. */
  waveScale?: number;
  /** Analytic swell slopes matching kernel sampleWaves. Polygon shorelines remain at their datum. */
  swells?: WaterWave[];
  /** Ripple slope and surface variation. Zero leaves only authored swells. Default 0.035. */
  waveStrength?: number;
  /** Speed of the independently drifting ripple layers. Zero freezes ripples, not swells. */
  waveSpeed?: number;
}

/**
 * The water's own reflection of the sky (`TerrainWaterMaterialOptions.sky`): Schlick's Fresnel
 * term from water's 2% head-on, held at grazing angles to what a rippled surface reaches; drawn in
 * full where the view is this far from vertical (`1 - cos`), and graded from horizon to overhead
 * by the power molen's sky is.
 */
const WATER_SKY = { headOn: 0.02, grazing: 0.58, slant: 0.4, gradient: 0.45 } as const;

/** Physical water for either the legacy WebGL renderer or the WebGPU node renderer. */
export type TerrainWaterMaterial = THREE.MeshPhysicalMaterial | MeshPhysicalNodeMaterial;

/**
 * What the water shaders read. Time and the floating world origin never reach the GPU: each
 * frame folds them, in double precision, into ripple texture offsets and swell phases wrapped
 * to one period, so shaders only ever add them to small camera-relative positions.
 */
interface TerrainWaterShaderState {
  waveScale: THREE.IUniform<number>;
  waveStrength: THREE.IUniform<number>;
  dryStrength: number;
  waveSpeed: number;
  swells: readonly WaterWave[];
  areaOffset: THREE.IUniform<THREE.Vector2>;
  layerOffsets: ReadonlyArray<THREE.IUniform<THREE.Vector2>>;
  swellPhases: ReadonlyArray<THREE.IUniform<number>>;
  /** Shallows, foam and surf along shores (see water-surf.ts). */
  surf: WaterSurfState;
}

const terrainWaterShaderStates = new WeakMap<THREE.Material, TerrainWaterShaderState>();

/** Swell phase at the origin and time, `k (origin · direction - speed t)`, wrapped to a turn. */
function swellPhase(wave: WaterWave, origin: readonly [number, number], seconds: number): number {
  const k = (2 * Math.PI) / wave.wavelength;
  const along = origin[0] * Math.sin(wave.direction) + origin[1] * Math.cos(wave.direction);
  const phase = (k * (along - wave.speed * seconds)) % (2 * Math.PI);
  return phase < 0 ? phase + 2 * Math.PI : phase;
}

function updateTerrainWaterState(
  state: TerrainWaterShaderState,
  seconds: number,
  origin: readonly [number, number],
): void {
  waterRippleOffsets(
    origin,
    state.waveScale.value,
    seconds * state.waveSpeed,
    state.areaOffset.value,
    state.layerOffsets,
  );
  state.swells.forEach((wave, index) => {
    const uniform = state.swellPhases[index];
    if (uniform) uniform.value = swellPhase(wave, origin, seconds);
  });
  updateWaterSurf(state.surf, seconds, origin);
}

function terrainWaterParameters(
  options: TerrainWaterMaterialOptions,
): THREE.MeshPhysicalMaterialParameters {
  const opacity = options.opacity ?? 1;
  return {
    color: options.color ?? '#356b78',
    roughness: options.roughness ?? 0.42,
    metalness: 0,
    // Water reflects less head-on than the default glass IOR. Keep the extra clearcoat
    // lobe weak and broad so sun-facing ponds retain their color instead of turning white.
    ior: 1.333,
    clearcoat: options.clearcoat ?? 0.08,
    clearcoatRoughness: options.clearcoatRoughness ?? 0.34,
    transparent: opacity < 1,
    opacity,
    depthWrite: true,
    // Geometry already includes the water height offset. A slope-based depth bias can
    // pull distant water in front of bridge decks several meters above its surface.
  };
}

/**
 * The shore, the boats and the sky in the water, as the last frame shows them. Water is given a
 * broad gloss, so that the sun glitters over much of it; what stands beside it is seen in the
 * water itself, which between its ripples is all but smooth.
 */
const WATER_MIRROR_GLSL = /* glsl */ `
  #ifdef MOLEN_SEEN
  if (molenSeenLimits.x > 0.0) {
    vec3 level = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
    // Ripples bend the picture by less than their slopes would: it is their mean that is seen.
    vec3 surface = normalize(mix(level, normal, 0.35));
    vec3 way = reflect(-geometryViewDir, surface);
    // Never down into the water: a face that tips so far is hidden behind the wave before it.
    float rise = dot(way, level);
    way = normalize(way + level * (sqrt(rise * rise + 0.0004) - rise));
    float gloss = terrainWaterRoughness(0.12, terrainWaterVariance * 0.25);
    vec4 seen = molenSeenAlong(way, level, gloss, 0.3, true);
    vec3 toward = inverseTransformDirection(way, viewMatrix);
    vec3 sky = textureCubeUV(envMap, envMapRotation * toward, gloss).rgb * envMapIntensity;
    vec3 light = mix(molenSeenSky(toward, sky), seen.rgb, seen.a);
    // From far along the water its waves' faces turn to the eye, and it is no full mirror.
    float share = 0.02 + 0.98 * pow(1.0 - min(1.0, saturate(dot(surface, geometryViewDir)) + 0.08), 5.0);
    share *= 1.0 - terrainWaterShoreSurf.x;
    reflectedLight.directDiffuse *= 1.0 - share;
    reflectedLight.indirectDiffuse *= 1.0 - share;
    reflectedLight.indirectSpecular = light * share;
    #ifdef USE_CLEARCOAT
      clearcoatSpecularIndirect = vec3(0.0);
    #endif
  }
  #endif
`;

/**
 * Create opaque physical water with irregular, animated ripple normals and sky reflections.
 *
 * Opaque water is intentional: tiled/LOD water polygons can overlap while coverage refines, and
 * alpha blending would reveal those overlaps as dark crosses or tile seams.
 */
export function createTerrainWaterMaterial(
  options: TerrainWaterMaterialOptions = {},
): THREE.MeshPhysicalMaterial {
  const swells = options.swells ?? [];
  const state = terrainWaterState(
    options,
    swells,
    () => ({ value: new THREE.Vector2() }),
    (_, value) => ({ value }),
    () => ({ value: new THREE.Vector4() }),
  );
  const literal = (n: number): string => Number(n).toFixed(9);
  const slopes = swells
    .map((w, index) => {
      const k = (2 * Math.PI) / w.wavelength;
      const direction = `vec2(${literal(Math.sin(w.direction))}, ${literal(Math.cos(w.direction))})`;
      return `float swellPhase${index} = ${literal(k)} * dot(vTerrainWaterPosition, ${direction}) + terrainWaterSwellPhase${index};
        swellSlope += ${direction} * ${literal(w.amplitude * k)} * cos(swellPhase${index}) * (1.0 - smoothstep(0.5, 2.5, fwidth(swellPhase${index})));`;
    })
    .join('\n');
  const material = new THREE.MeshPhysicalMaterial(terrainWaterParameters(options));
  material.name = 'terrain-water';
  material.userData.terrainWaterMaterial = true;
  // Where the renderer has them on, the frame's own reflections (molen-client's
  // screen-reflections.ts) in place of the sky's: WATER_MIRROR_GLSL puts them to use.
  material.userData.molenScreenReflections = { own: true };
  material.onBeforeCompile = (shader, renderer): void => {
    // Renderer-wide hooks (a Molen renderer's cloud shadows) live on the prototype.
    THREE.Material.prototype.onBeforeCompile.call(material, shader, renderer);
    Object.assign(shader.uniforms, {
      ...(options.wakes
        ? {
            terrainWake: { value: options.wakes.texture },
            terrainWakeFrame: { value: options.wakes.frame },
          }
        : {}),
      ...(options.stillColor ? { terrainWaterStillColor: { value: options.stillColor } } : {}),
      ...(options.pondColor ? { terrainWaterPondColor: { value: options.pondColor } } : {}),
      ...(options.sky
        ? {
            terrainWaterSkyHorizon: { value: options.sky.horizon },
            terrainWaterSkyZenith: { value: options.sky.zenith },
          }
        : {}),
      terrainWaterWaveScale: state.waveScale,
      terrainWaterWaveStrength: state.waveStrength,
      terrainWaterAreaOffset: state.areaOffset,
      terrainWaterRipples: { value: waterRippleTexture() },
      terrainWaterSurfTime: state.surf.time,
      terrainWaterFoamOffset: state.surf.foam,
      terrainWaterReefOffset: state.surf.reef,
      ...Object.fromEntries(
        state.layerOffsets.map((offset, index) => [`terrainWaterLayerOffset${index}`, offset]),
      ),
      ...Object.fromEntries(
        state.swellPhases.map((phase, index) => [`terrainWaterSwellPhase${index}`, phase]),
      ),
    });
    // Camera-relative: the floating origin keeps model matrices small, and the origin itself
    // arrives folded into the ripple offsets and swell phases.
    shader.vertexShader = `
      varying vec2 vTerrainWaterPosition;
      ${WATER_SURF_VERTEX_GLSL}
    ${shader.vertexShader}`.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
       vTerrainWaterPosition = (modelMatrix * vec4(transformed, 1.0)).xz;
       ${WATER_SURF_VERTEX_MAIN_GLSL}`,
    );
    // Evaluate distance per fragment: a large water polygon can pass under the camera
    // even when all its corners are beyond the ripple fade distance.
    shader.fragmentShader = `
      varying vec2 vTerrainWaterPosition;
      ${options.wakes ? 'uniform sampler2D terrainWake; uniform vec4 terrainWakeFrame;' : ''}
      ${options.stillColor ? 'uniform vec3 terrainWaterStillColor;' : ''}
      ${options.pondColor ? 'uniform vec3 terrainWaterPondColor;' : ''}
      ${options.sky ? 'uniform vec3 terrainWaterSkyHorizon; uniform vec3 terrainWaterSkyZenith;' : ''}
      uniform float terrainWaterWaveScale;
      uniform float terrainWaterWaveStrength;
      ${swells.map((_, index) => `uniform float terrainWaterSwellPhase${index};`).join('\n')}

      ${WATER_RIPPLES_GLSL}
      ${WATER_SURF_GLSL}
    ${shader.fragmentShader}`
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
         // Foam smooths the ripples it covers; surf rolls its swell in toward the shore. Still
         // water (a canal, a river, a narrow channel) carries no swell and gentler ripples.
         float terrainWaterRippleKept = terrainWaterRippleShare();
         vec2 slope = terrainWaterSurface.xy * terrainWaterRippleKept *
           (1.0 - 0.75 * terrainWaterShoreSurf.x);
         vec2 swellSlope = vec2(0.0);
         ${slopes}
         slope += swellSlope * terrainWaterSwell();
         slope += terrainWaterShoreSurf.zw;
         ${
           options.wakes
             ? `if(terrainWakeFrame.w > 0.0) {
           vec2 uv=(vTerrainWaterPosition-terrainWakeFrame.xy)*terrainWakeFrame.z;
           slope += (textureLod(terrainWake,uv,0.0).rg*255.0-128.0)/254.0;
         }`
             : ''
}
         slope *= terrainWaterDistanceFade;
         vec3 terrainWaterNormal = normalize(vec3(-slope.x, 1.0, -slope.y));
         normal = normalize(mat3(viewMatrix) * terrainWaterNormal);
         // Ripples are faded by distance twice, so their variance by its fourth power; scaled
         // ripples' variance goes by the square of their share.
         float terrainWaterVariance = terrainWaterNormalVariance(terrainWaterNormal) +
           terrainWaterSurface.w * pow(terrainWaterDistanceFade, 4.0) *
           terrainWaterRippleKept * terrainWaterRippleKept;
         roughnessFactor = terrainWaterRoughness(roughnessFactor, terrainWaterVariance);
         roughnessFactor = mix(roughnessFactor, 0.9, terrainWaterShoreSurf.x);`,
      )
      .replace(
        '#include <clearcoat_normal_fragment_maps>',
        `#include <clearcoat_normal_fragment_maps>
         #ifdef USE_CLEARCOAT
           clearcoatNormal = normal;
         #endif`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
         ${
           options.sky
             ? `// Where the frame's reflections are on, WATER_MIRROR_GLSL shows the sky in full itself.
           #ifdef MOLEN_SEEN
           if (molenSeenLimits.x <= 0.0)
           #endif
           {
           vec3 terrainWaterToView = normalize(vViewPosition);
           float terrainWaterFacing = clamp(dot(normal, terrainWaterToView), 0.0, 1.0);
           float terrainWaterFresnel = ${literal(WATER_SKY.headOn)} +
             ${literal(WATER_SKY.grazing - WATER_SKY.headOn)} * pow(1.0 - terrainWaterFacing, 5.0);
           float terrainWaterRise = dot(
             reflect(-terrainWaterToView, normal), (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
           totalEmissiveRadiance +=
             mix(terrainWaterSkyHorizon, terrainWaterSkyZenith,
               pow(clamp(terrainWaterRise, 0.0, 1.0), ${literal(WATER_SKY.gradient)})) *
             terrainWaterFresnel *
             smoothstep(0.0, ${literal(WATER_SKY.slant)}, 1.0 - terrainWaterFacing) *
             (1.0 - terrainWaterShoreSurf.x);
         }`
             : ''
}`,
      )
      .replace(
        '#include <lights_physical_fragment>',
        `#include <lights_physical_fragment>
         #ifdef USE_CLEARCOAT
           material.clearcoatRoughness =
             terrainWaterRoughness(
               material.clearcoatRoughness * terrainWaterRoughShare(), terrainWaterVariance);
           material.clearcoat *= 1.0 - terrainWaterShoreSurf.x;
         #endif`,
      )
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>${WATER_MIRROR_GLSL}`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
         ${
           options.stillColor
             ? 'diffuseColor.rgb = mix(diffuseColor.rgb, terrainWaterStillColor, clamp(vTerrainWaterCalm, 0.0, 1.0));'
             : ''
}
         ${
           options.pondColor
             ? 'diffuseColor.rgb = mix(diffuseColor.rgb, terrainWaterPondColor, clamp(-vTerrainWaterCalm, 0.0, 1.0));'
             : ''
}
         vec4 terrainWaterSurface = terrainWaterDetail(vTerrainWaterPosition);
         float terrainWaterDistanceFade = 1.0 - smoothstep(120.0, 1600.0, length(vViewPosition));
         terrainWaterSurface.xyz *= terrainWaterDistanceFade;
         diffuseColor.rgb *= 1.0 + terrainWaterSurface.z * 0.35;
         vec4 terrainWaterShoreSurf = terrainWaterSurf(vTerrainWaterPosition, terrainWaterDistanceFade);
         diffuseColor.rgb = terrainWaterReefColor(diffuseColor.rgb, vTerrainWaterPosition);
         diffuseColor.rgb = terrainWaterShoreColor(diffuseColor.rgb, terrainWaterShoreSurf);`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
         roughnessFactor = clamp(
           roughnessFactor * terrainWaterRoughShare() + terrainWaterSurface.z * 1.5,
           0.08,
           1.0
         );`,
      );
  };
  material.customProgramCacheKey = (): string =>
    `terrain-water@13:${options.wakes ? 'wakes:' : ''}${options.sky ? 'sky:' : ''}${options.stillColor ? 'still:' : ''}${options.pondColor ? 'pond:' : ''}${JSON.stringify(swells)}`;
  terrainWaterShaderStates.set(material, state);
  return material;
}

/** One state shape for both backends: plain uniform objects for GLSL, uniform nodes for TSL. */
function terrainWaterState(
  options: TerrainWaterMaterialOptions,
  swells: readonly WaterWave[],
  vector: (name: string) => THREE.IUniform<THREE.Vector2>,
  scalar: (name: string, value: number) => THREE.IUniform<number>,
  vector4: (name: string) => THREE.IUniform<THREE.Vector4>,
): TerrainWaterShaderState {
  const state: TerrainWaterShaderState = {
    waveScale: scalar('terrainWaterWaveScale', options.waveScale ?? 0.035),
    waveStrength: scalar('terrainWaterWaveStrength', options.waveStrength ?? 0.035),
    dryStrength: options.waveStrength ?? 0.035,
    waveSpeed: options.waveSpeed ?? 0.55,
    swells,
    areaOffset: vector('terrainWaterAreaOffset'),
    layerOffsets: WATER_RIPPLE_LAYERS.map((_, index) => vector(`terrainWaterLayerOffset${index}`)),
    swellPhases: swells.map((_, index) => scalar(`terrainWaterSwellPhase${index}`, 0)),
    surf: {
      time: scalar('terrainWaterSurfTime', 0),
      foam: vector4('terrainWaterFoamOffset'),
      reef: vector4('terrainWaterReefOffset'),
    },
  };
  updateTerrainWaterState(state, 0, [0, 0]);
  return state;
}

/**
 * Create water for an initialized renderer's selected backend. The WebGPU path uses TSL,
 * since WebGPURenderer does not execute the legacy material's onBeforeCompile shader hooks.
 * Node materials are loaded only when selected; existing WebGL callers retain their shaders.
 */
export async function createTerrainWaterMaterialAsync(
  options: TerrainWaterMaterialOptions = {},
  backend: 'webgl' | 'webgpu' = 'webgl',
): Promise<TerrainWaterMaterial> {
  if (backend === 'webgl') return createTerrainWaterMaterial(options);
  const [{ MeshPhysicalNodeMaterial }, tsl] = await Promise.all([
    import('three/webgpu'),
    import('three/tsl'),
  ]);
  const {
    materialColor,
    materialRoughness,
    positionWorld,
    positionView,
    uniform,
    texture,
    vec2,
    vec4,
    vec3,
    float,
    fwidth,
    smoothstep,
    cameraViewMatrix,
    dFdx,
    dFdy,
    materialClearcoatRoughness,
    materialClearcoat,
    mix,
  } = tsl;
  const swells = options.swells ?? [];
  // The same uniform shapes the GLSL path uses, as nodes; see TerrainWaterShaderState.
  const state = terrainWaterState(
    options,
    swells,
    (name) => uniform(new THREE.Vector2()).setName(name),
    (name, value) => uniform(value).setName(name),
    (name) => uniform(new THREE.Vector4()).setName(name),
  );
  // The state holds the uniform nodes created above under the shared IUniform shape.
  const scalarNode = (value: THREE.IUniform<number>): Node<'float'> =>
    value as unknown as Node<'float'>;
  const vectorNode = (value: THREE.IUniform<THREE.Vector2>): Node<'vec2'> =>
    value as unknown as Node<'vec2'>;
  const waveScale = scalarNode(state.waveScale);
  const waveStrength = scalarNode(state.waveStrength);
  // Camera-relative: the origin arrives folded into the offsets and phases.
  const position = positionWorld.xz.toVar();
  const p = position.mul(waveScale).toVar();
  // One pixel's extent along its longer axis: across the view at grazing angles.
  const footprint = fwidth(p).length().toVar();
  const keep = (scale: number): Node<'float'> =>
    smoothstep(WATER_RIPPLE_FADE[0], WATER_RIPPLE_FADE[1], footprint.mul(scale)).oneMinus();
  const ripples = waterRippleTexture();
  const patch = texture(ripples, p.mul(WATER_RIPPLE_AREA.scale).add(vectorNode(state.areaOffset)))
    .rgb.mul(2)
    .sub(1)
    .toVar();
  const warp = patch.rg.mul(0.025).toVar();
  const gain = patch.b.mul(0.7).add(1).mul(waveStrength).mul(14).toVar();
  let detail: Node<'vec2'> = vec2(0);
  let lost: Node<'float'> = float(0);
  WATER_RIPPLE_LAYERS.forEach(({ scale, direction: [x, y], weight }, index) => {
    const kept = keep(scale).toVar();
    const offset = state.layerOffsets[index];
    if (offset === undefined) throw new Error('missing ripple layer offset');
    const uv = vec2(p.dot(vec2(x, y)), p.dot(vec2(-y, x)))
      .mul(vec2(1, 0.65))
      .mul(scale)
      .add(warp)
      .add(vectorNode(offset));
    const n = texture(ripples, uv).rg.mul(2).sub(1).toVar();
    detail = detail.add(
      vec2(x, y).mul(n.x).add(vec2(-y, x).mul(n.y).mul(0.65)).mul(kept.mul(weight)),
    );
    lost = lost.add(
      kept
        .mul(kept)
        .oneMinus()
        .mul(weight * weight),
    );
  });
  const distanceFade = smoothstep(120, 1600, positionView.length()).oneMinus().toVar();
  // Ripples fade with distance twice, as in the GLSL path (once with the surface detail, once
  // with the whole slope); swells and the color variation once. Faded once here, water between
  // 120 m and 1.6 km carried up to twice the ripple slope it does on WebGL.
  const rippleFade = distanceFade.mul(distanceFade).toVar();
  const shore = waterSurfNodes(tsl, state.surf, ripples, position, distanceFade);
  // Foam smooths the ripples it covers; still water keeps a share of them (see the GLSL path).
  const rippleSlope = detail
    .mul(gain)
    .mul(rippleFade)
    .mul(shore.rippleShare)
    .mul(shore.foam.mul(-0.75).add(1))
    .toVar();
  const variation = patch.b
    .mul(waveStrength)
    .mul(keep(WATER_RIPPLE_AREA.scale))
    .mul(distanceFade)
    .toVar();
  const material = new MeshPhysicalNodeMaterial(terrainWaterParameters(options));
  material.name = 'terrain-water';
  material.userData.terrainWaterMaterial = true;
  material.positionNode = waterwayPositionNode(tsl);
  // r184 declares these TSL accessors as bare MaterialNodes rather than their shader value
  // types. Their implementations are already proxied nodes; this adds only the missing types.
  const baseColor = materialColor as unknown as Node<'vec4'>;
  const flowing = options.stillColor
    ? mix(baseColor.rgb, uniform(options.stillColor).rgb, shore.swell.oneMinus().sub(shore.pond))
    : baseColor.rgb;
  const waterColor = options.pondColor
    ? mix(flowing, uniform(options.pondColor).rgb, shore.pond)
    : flowing;
  const baseRoughness = materialRoughness as unknown as Node<'float'>;
  const baseClearcoatRoughness = materialClearcoatRoughness as unknown as Node<'float'>;
  // Affect only RGB, preserving authored opacity and any subsequently attached color map alpha.
  material.colorNode = vec4(
    shore.color(
      waterReefNode(
        tsl,
        state.surf,
        ripples,
        position,
      )(waterColor.mul(variation.mul(0.35).add(1)) as unknown as Node<'vec3'>),
    ),
    baseColor.a,
  );
  // Surf rolls its swell in toward the shore, faded like the swells.
  const surfSlope = shore.slope.mul(distanceFade);
  let slopeX: Node<'float'> = float(rippleSlope.x).add(surfSlope.x),
    slopeZ: Node<'float'> = float(rippleSlope.y).add(surfSlope.y);
  swells.forEach((wave, index) => {
    const k = (2 * Math.PI) / wave.wavelength;
    const dx = Math.sin(wave.direction),
      dz = Math.cos(wave.direction);
    const start = state.swellPhases[index];
    if (start === undefined) throw new Error('missing swell phase');
    const phase = position.x.mul(dx).add(position.y.mul(dz)).mul(k).add(scalarNode(start));
    // Still water carries no swell (see the GLSL path).
    const slope = phase
      .cos()
      .mul(wave.amplitude * k)
      .mul(distanceFade)
      .mul(shore.swell)
      .mul(smoothstep(0.5, 2.5, fwidth(phase)).oneMinus());
    slopeX = slopeX.add(slope.mul(dx));
    slopeZ = slopeZ.add(slope.mul(dz));
  });
  if (options.wakes) {
    const frame = uniform(options.wakes.frame);
    const uv = position.sub(frame.xy).mul(frame.z);
    const wake = (texture(options.wakes.texture, uv).level(float(0)) as unknown as Node<'vec4'>).rg
      .mul(255)
      .sub(128)
      .div(254)
      .mul(distanceFade)
      .mul(frame.w)
      .toVar();
    slopeX = slopeX.add(wake.x);
    slopeZ = slopeZ.add(wake.y);
  }
  const normal = vec3(slopeX.negate(), 1, slopeZ.negate()).normalize().toVar();
  const dx = dFdx(normal);
  const dy = dFdy(normal);
  // Specular anti-aliasing; ripples are faded by distance twice, so their variance by its
  // fourth power.
  const variance = dx
    .dot(dx)
    .add(dy.dot(dy))
    .mul(WATER_NORMAL_VARIANCE.gain)
    .min(WATER_NORMAL_VARIANCE.max)
    .add(
      lost
        .mul(gain.mul(gain))
        .mul(WATER_RIPPLE_SLOPE_VARIANCE)
        .mul(rippleFade.mul(rippleFade))
        .mul(shore.rippleShare.mul(shore.rippleShare)),
    )
    .toVar();
  const widen = (roughness: Node<'float'>): Node<'float'> =>
    roughness.pow(4).add(variance).clamp(0, 1).pow(0.25);
  material.normalNode = cameraViewMatrix.mul(vec4(normal, 0)).xyz.normalize();
  material.clearcoatNormalNode = material.normalNode;
  material.roughnessNode = mix(
    widen(baseRoughness.mul(shore.roughShare).add(variation.mul(1.5)).clamp(0.08, 1)),
    0.9,
    shore.foam,
  );
  material.clearcoatRoughnessNode = widen(baseClearcoatRoughness.mul(shore.roughShare));
  // Foam is matte: no varnish of clearcoat over it.
  material.clearcoatNode = (materialClearcoat as unknown as Node<'float'>).mul(
    shore.foam.oneMinus(),
  );
  if (options.sky) {
    // The GLSL path's own reflection of the sky, in the same terms.
    const view = positionView.negate().normalize().toVar();
    const surface = cameraViewMatrix.mul(vec4(normal, 0)).xyz.normalize().toVar();
    const facing = surface.dot(view).clamp(0, 1).toVar();
    const across = facing.oneMinus().toVar();
    const rise = view
      .negate()
      .reflect(surface)
      .dot(cameraViewMatrix.mul(vec4(0, 1, 0, 0)).xyz)
      .clamp(0, 1);
    material.emissiveNode = mix(
      uniform(options.sky.horizon).rgb,
      uniform(options.sky.zenith).rgb,
      rise.pow(WATER_SKY.gradient),
    )
      .mul(
        across
          .pow(5)
          .mul(WATER_SKY.grazing - WATER_SKY.headOn)
          .add(WATER_SKY.headOn),
      )
      .mul(smoothstep(0, WATER_SKY.slant, across))
      .mul(shore.foam.oneMinus());
  }
  terrainWaterShaderStates.set(material, state);
  return material;
}

/**
 * Advance a terrain water material and preserve wave continuity across floating-origin shifts.
 * `worldOrigin` is the renderer's floating origin (X, Z): any size works, since it is folded in
 * double precision into wrapped offsets rather than added on the GPU.
 */
export function setTerrainWaterTime(
  material: THREE.Material,
  seconds: number,
  worldOrigin: readonly [number, number] = [0, 0],
  rain = 0,
): void {
  const state = terrainWaterShaderStates.get(material);
  if (state === undefined)
    throw new Error('material was not created by a terrain water material factory');
  // Disturb only the existing capillary ripples, including their filtered
  // roughness. Swell and surf keep their phases when a shower starts or stops.
  state.waveStrength.value = state.dryStrength * (1 + 0.55 * Math.min(1, Math.max(0, rain)));
  updateTerrainWaterState(state, seconds, worldOrigin);
}

/** Connect any normalized semantic source/renderer pair to adaptive terrain residency. */
export function createTerrainSemanticPyramidLayer(
  options: TerrainSemanticPyramidLayerOptions,
): TerrainPyramidTileLayer {
  return {
    id: options.id,
    category: options.category,
    ...(options.visible !== undefined ? { visible: options.visible } : {}),
    ...(options.minLevel !== undefined ? { minLevel: options.minLevel } : {}),
    ...(options.maxLevel !== undefined ? { maxLevel: options.maxLevel } : {}),
    async createTile(context): Promise<THREE.Object3D | undefined> {
      const tile = await options.source.load(context.address, context.signal);
      if (context.signal.aborted) return undefined;
      if (tile === undefined) return options.renderer.createEmptyTile?.(context);
      assertTerrainSemanticTile(tile);
      return options.renderer.createTile(tile, context);
    },
    ...(options.renderer.disposeTile !== undefined
      ? { disposeTile: (object: THREE.Object3D): void => options.renderer.disposeTile?.(object) }
      : {}),
  };
}

const DEFAULT_TREE_TRUNK_GEOMETRY = new THREE.CylinderGeometry(0.04, 0.07, 0.45, 6);
const DEFAULT_TREE_CANOPY_GEOMETRY = new THREE.ConeGeometry(0.32, 0.75, 7);
const DEFAULT_TREE_TRUNK_MATERIAL = new THREE.MeshStandardMaterial({
  color: '#604832',
  roughness: 1,
});
const DEFAULT_TREE_CANOPY_MATERIAL = new THREE.MeshStandardMaterial({
  color: '#2f633d',
  roughness: 0.96,
});
const DEFAULT_LANDCOVER_MATERIAL = createTerrainGroundMaterial({ agriculture: true, strength: 0 });
const DEFAULT_LANDCOVER_RASTER_MATERIAL = createTerrainGroundTextureMaterial({ strength: 0 });
const DEFAULT_BUILDING_MATERIAL = new THREE.MeshStandardMaterial({
  color: '#b9ab96',
  roughness: 0.84,
});
/** Plain extrusions painted per building (see `buildingColors`). */
const PAINTED_BUILDING_MATERIAL = new THREE.MeshStandardMaterial({
  color: '#ffffff',
  roughness: 0.84,
  vertexColors: true,
});
const DEFAULT_WATER_MATERIAL = createTerrainWaterMaterial();
/** Bank colors are per vertex: earth, or a beach's sand (see buildTerrainWaterBanks). */
const DEFAULT_WATER_BANK_MATERIAL = new THREE.MeshStandardMaterial({
  color: '#ffffff',
  vertexColors: true,
  roughness: 1,
  side: THREE.DoubleSide,
});
/** Darkening over beach sand at the waterline, fading up the beach (see WaterShore.wetSand). */
const DEFAULT_WET_SAND_MATERIAL = new THREE.MeshStandardMaterial({
  color: '#ffffff',
  vertexColors: true,
  transparent: true,
  depthWrite: false,
  // Wet sand has a sheen dry sand lacks.
  roughness: 0.4,
  side: THREE.DoubleSide,
  // A draped strip: one pass (three's two-pass draw re-checks the program twice a draw).
  forceSinglePass: true,
});
/** Rock, shingle and silt over the ground of a natural shore (see WaterShore.bareShore). */
const DEFAULT_BARE_SHORE_MATERIAL = new THREE.MeshStandardMaterial({
  color: '#ffffff',
  vertexColors: true,
  transparent: true,
  depthWrite: false,
  roughness: 0.95,
  side: THREE.DoubleSide,
  forceSinglePass: true,
});
const DEFAULT_FOREST_CLASSES = ['forest', 'wood', 'trees'];
const DEFAULT_LANDCOVER_COLORS: Readonly<Record<string, string>> = {
  forest: '#42684a',
  wood: '#3d6245',
  grassland: '#7d9562',
  grass: '#79915e',
  farmland: '#999866',
  crop: '#9d9b64',
  scrub: '#6e8060',
  barren: '#8a806c',
  sand: '#b6a777',
  beach: '#c0ae7d',
  glacier: '#d7e3e5',
  snow: '#e4eaeb',
  park: '#64845c',
  garden: '#6b8059',
  residential: '#929985',
  commercial: '#aaa59a',
  retail: '#aaa59a',
  gravel: '#b6b0a2',
  pedestrian: '#aaa79e',
  pavement: '#aaa79e',
  parking: '#747575',
  urban_area: '#85857d',
  industrial: '#827c72',
};

export interface TerrainSemanticMeshMaterials {
  landcover?: THREE.Material;
  /**
   * The shared material for land cover drawn as a texture (`landcoverRaster`), from
   * `createTerrainGroundTextureMaterialAsync` for the renderer's backend. Default: a WebGL one
   * without ground variation.
   */
  landcoverRaster?: THREE.Material;
  treeTrunk?: THREE.Material;
  treeCanopy?: THREE.Material;
  road?: THREE.Material;
  building?: THREE.Material;
  water?: THREE.Material;
}

export interface TerrainUrbanGround {
  color?: string;
  /**
   * Land-cover appearances that pave over; default unmapped ground and broad urban uses.
   * Classified woodland (`evidence: 'classified'`, `TERRAIN_URBAN_GROUND_CLASSIFIED_CLASSES`)
   * paves over too, whatever this list says: it names ground nothing mapped names, from a
   * kilometre-scale raster that calls a whole city forest when the woods around it outweigh it
   * (the Protomaps zoom-7 cover over Seattle), and the tile's own footprints are the finer
   * evidence there.
   */
  classes?: readonly string[];
  /**
   * Where the default ramp starts and ends (default `TERRAIN_URBAN_GROUND_COVERAGE`), for
   * classes without a ramp of their own in `ramps`.
   */
  from?: number;
  full?: number;
  /**
   * Ramps of particular appearances, in place of `from`/`full` (default
   * `TERRAIN_URBAN_GROUND_RAMPS`: residential land paves from 27% to 45% coverage, so streets of
   * detached houses keep their yards). `{}` puts every class on the one ramp.
   */
  ramps?: Readonly<Record<string, TerrainUrbanGroundRamp>>;
  /**
   * The worn ground round houses (`TERRAIN_YARD_GROUND`): the palette label its color stands under
   * (default `yard`), in place of the lawn that residential and unmapped ground is. A palette that
   * names no such label keeps its own colors, so a host's palette is drawn as it always was. False
   * leaves it out.
   */
  yards?: string | false;
  /**
   * The appearance whose color shows on works, shopping centers, campuses and bases where little is
   * built (`TERRAIN_WORKING_GROUND`), in place of the paving their own colors are; default
   * `residential`, a town's mown and trodden ground. A class the palette paints as grown ground
   * keeps its color. False leaves it out.
   */
  working?: string | false;
  /**
   * The appearance whose color ground takes in place of paving where the tile's canopy evidence
   * (`canopy`) sees it under trees (`TERRAIN_SHADED_GROUND`); default `park`. A temple's wood or a
   * hotel's garden in a Japanese city, where unmapped ground is grey, stood on a plaza. False
   * leaves the evidence out.
   */
  shaded?: string | false;
  /**
   * Precomputed coverage, for a tile whose buildings are not at hand (a landcover worker).
   * Default `terrainUrbanGroundCoverage`: the footprints' coverage, raised to the tile's
   * built-up evidence (`builtUp`) where that says more of the ground is built.
   */
  coverage?: TerrainBuildingCoverage;
}

/**
 * Airfield ground (`TerrainSemanticMeshOptions.airfieldGround`): an airport's outline class is
 * painted as paving where aircraft park and taxi and as grass elsewhere, by the paved share
 * `terrainAirfieldPaving` decides (runway strips grass; mapped aprons, their margins, built
 * ground and, beyond a runway's infield, the ground along taxiways paved; the rest grass). The paved part takes the class's own color where the palette
 * names it (else the palette's `pavement`), the rest the color of `grass`.
 */
export interface TerrainAirfieldGround extends TerrainAirfieldPavingOptions {
  /** Appearance whose color (and ground detail) the unpaved part takes; default `grass`. */
  grass?: string;
  /**
   * Precomputed paved share, for a tile whose ways and buildings are not at hand (a land cover
   * worker). Default `terrainAirfieldPaving` of the tile being painted.
   */
  paving?: TerrainAirfieldPaving;
}

/**
 * Rock on ground too steep to hold soil (`TerrainSemanticMeshOptions.steepGround`): the color of
 * `class` shows through every other land cover as the slope passes `from` degrees, and is all
 * there is by `full` (defaults `TERRAIN_STEEP_GROUND`; under woods both start 8 degrees later,
 * where the trees are the evidence of soil). A map draws a cliff as a line, if at all, and gives
 * its face to the meadow or the beach on either side.
 */
export interface TerrainSteepGround {
  /** Appearance whose color the rock takes; default `bare_rock`. */
  class?: string;
  from?: number;
  full?: number;
}

/**
 * Slopes, in degrees, between which ground turns to rock. Low for real cliffs because elevation
 * data rounds them off: over 15 to 25 m posts a sheer 40 m sea cliff reads 40 to 45 degrees.
 */
export const TERRAIN_STEEP_GROUND: Readonly<{ from: number; full: number }> = {
  from: 34,
  full: 48,
};

export interface TerrainWaterFeatureStyle {
  /** Absolute rendered water elevation in the terrain frame. Used for polygon surfaces. */
  elevation?: number;
  /** Omit a centerline ribbon when the mapped polygon already represents this reach. */
  hideLines?: boolean;
  /** Omit mapped areas that describe hydraulic works instead of standing water. */
  hidePolygons?: boolean;
}

/**
 * One footprint's walls in a tile's plain building mesh (`TerrainSemanticMeshOptions.onBuildingWalls`):
 * the mesh's vertices from `start`, `count` of them, three a triangle and unindexed. Their UVs
 * are meters along the footprint's rings (continuing round each corner) and up from its floor.
 */
export interface TerrainBuildingWalls {
  feature: TerrainBuildingFeature;
  polygonIndex: number;
  start: number;
  count: number;
}

export interface TerrainSemanticMeshOptions {
  /** Shared controller for live style changes across resident tiles. */
  surfaceRenderer?: TerrainSurfaceRenderer;
  /** Static styles when no shared controller is supplied. */
  surfaces?: TerrainSurfaceOptions;
  materials?: TerrainSemanticMeshMaterials;
  treeTrunkGeometry?: THREE.BufferGeometry;
  treeCanopyGeometry?: THREE.BufferGeometry;
  forestClasses?: readonly string[];
  landcoverColors?: Readonly<Record<string, string>>;
  /** Optional world-space palettes, sampled per vertex. Half-open bounds meet across tiles. */
  landcoverPaletteAreas?: readonly TerrainLandcoverPaletteArea[];
  /**
   * Exact land-cover appearance to [brush, bare] ground detail, each 0..1, carried per vertex
   * as `landcoverDetail` for the ground material: dark shrub speckle, and lighter bare-soil
   * patches. A `bare` below zero is undergrowth instead, leafy masses over darker gaps: minus how
   * thick it stands, -1 where a wood (`forestClasses`) is given nothing here. Paved urban ground
   * (see `urbanGround`) shows none of them.
   */
  landcoverDetail?: Readonly<Record<string, readonly [number, number]>>;
  landcoverOffset?: number;
  /**
   * Draw land cover on distant tiles as one texture a tile instead of the draped mesh: see
   * `TerrainLandcoverRasterOptions`, and pass `materials.landcoverRaster` on WebGPU, where the
   * default material has no shader. Omitted, every tile drapes.
   */
  landcoverRaster?: TerrainLandcoverRasterOptions;
  /**
   * Built-up ground. Unmapped ground and broad land-use classes blend toward `color` (default:
   * the `urban_ground` land-cover color, else `pavement`) as the share of nearby ground under
   * building footprints rises from `from` to `full` (defaults 0.15 and 0.45), so a downtown
   * block between its buildings reads as paving while suburban lawns stay green.
   */
  urbanGround?: TerrainUrbanGround;
  /**
   * Airfield ground (see `TerrainAirfieldGround`): an `aerodrome` outline painted as grass in its
   * runway strips and wherever nothing paved is evidenced, and as paving round mapped aprons and
   * built ground. Omitted, an airfield class takes one color, like any other.
   */
  airfieldGround?: TerrainAirfieldGround;
  /**
   * Rock where the ground is too steep to hold soil (see `TerrainSteepGround`). Omitted, land
   * cover keeps its class's color up a cliff.
   */
  steepGround?: TerrainSteepGround;
  treesPerSquareKilometer?: number;
  maxTreesPerTile?: number;
  maxTreeSlope?: number;
  treeHeight?: number;
  defaultBuildingHeight?: number;
  defaultLevelHeight?: number;
  /**
   * Weighted roof and wall colors for plain building extrusions, chosen per building from a
   * stable hash of its id or outline, so a distant city is not one color. Without it every
   * building takes the building material's own color.
   */
  buildingColors?: {
    roofs: ReadonlyArray<readonly [string, number]>;
    walls: ReadonlyArray<readonly [string, number]>;
    /**
     * A building's own colors, sRGB-encoded red, green and blue in 0..1, when the host knows how
     * it is drawn up close (its style, glass and textures); the weighted picks above otherwise.
     */
    pick?: (
      feature: TerrainBuildingFeature,
      polygonIndex: number,
    ) =>
      | { roof: readonly [number, number, number]; wall: readonly [number, number, number] }
      | undefined;
  };
  /**
   * Told of every footprint's walls once the plain building extrusions are built: the
   * `semantic:buildings` mesh, before it joins the tile, and where in it each footprint's walls
   * are (`TerrainBuildingWalls`). A host lays faces of its own over them: worldgen-earth lights
   * the windows of distant shells at night.
   */
  onBuildingWalls?: (mesh: THREE.Mesh, walls: readonly TerrainBuildingWalls[]) => void;
  /** Lift of water mapped as an area over its level, meters. Lines take `waterwayOffset`. */
  waterOffset?: number;
  /**
   * Lift of water mapped as a line (streams, ditches, narrow canals) over the rendered ground,
   * meters; `WATERWAY_SURFACE_LIFT` without it.
   */
  waterwayOffset?: number;
  /** Supply consistent water levels across tiles and control duplicate waterway ribbons. */
  waterFeatureStyle?: (
    feature: TerrainWaterFeature,
    surface?: { polygon: TerrainSemanticPolygon; context: TerrainPyramidTileLayerContext },
  ) => TerrainWaterFeatureStyle | undefined;
  /** Bank upper-edge lift; defaults to landcoverOffset or 0.18m, even in a separate water layer.
   * Set 0 for bare elevation without a raised landcover surface. */
  shorelineGroundOffset?: number;
  /**
   * What covers the shores at a world point: for a `bank` the region's grass, usually, so a river
   * valley is green to its water; for a `beach` its sand or shingle; for a `cliff` (a face from
   * about 4 m over the sea, 12 m inland) its rock; for `woods` (an inland shore under trees, seen in
   * the tile's `canopy` or mapped) what grows on a forest's floor. A built bank (`builtUp` evidence) is not asked
   * for: it stays earth and stone. Without it, or where it says nothing, banks and cliffs are bare
   * earth and beaches pale sand.
   */
  bankColor?: (
    x: number,
    z: number,
    kind: TerrainBankKind,
  ) => THREE.ColorRepresentation | undefined;
  /**
   * Height of the sea, for projected-Earth terrain. Mapped ocean and sea use this datum directly.
   * Other water whose floor reaches within 2 m also uses it, to cover tidal rivers and harbors.
   * The rendered surface sits 1.5 m plus waterOffset above the datum in every tile.
   * Omit for invented worlds without a sea.
   */
  seaLevel?: number;
  renderLandcover?: boolean;
  renderLandcoverSurface?: boolean;
  renderWater?: boolean;
  renderTransportation?: boolean;
  renderBuildings?: boolean;
}

const URBAN_CLASSIFIED = new Set(TERRAIN_URBAN_GROUND_CLASSIFIED_CLASSES);

function hash01(seed: number): number {
  let value = seed | 0;
  value = Math.imul(value ^ (value >>> 16), 0x45d9f3b);
  value = Math.imul(value ^ (value >>> 16), 0x45d9f3b);
  return ((value ^ (value >>> 16)) >>> 0) / 4_294_967_296;
}

function weightedColor(entries: ReadonlyArray<readonly [string, number]>, t: number): THREE.Color {
  const total = entries.reduce((sum, [, weight]) => sum + weight, 0);
  let pick = t * total;
  for (const [color, weight] of entries) {
    pick -= weight;
    if (pick < 0) return new THREE.Color(color);
  }
  return new THREE.Color(entries.at(-1)?.[0] ?? '#ffffff');
}

/** Stable per-building seed: its id when the source has one, else its outline's world position. */
function buildingSeed(
  id: string | number | undefined,
  polygon: TerrainSemanticPolygon,
  context: TerrainPyramidTileLayerContext,
): number {
  if (typeof id === 'number' && Number.isFinite(id))
    return Math.floor(id) ^ Math.floor(id / 2 ** 32);
  let seed = 0;
  if (typeof id === 'string')
    for (let i = 0; i < id.length; i++) seed = Math.imul(seed, 31) + id.charCodeAt(i);
  else {
    const [u, v] = polygon.outer[0] ?? [0, 0];
    seed = Math.imul(Math.round(context.origin[0] + u * context.tileSize), 73856093);
    seed ^= Math.imul(Math.round(context.origin[1] + v * context.tileSize), 19349663);
  }
  return seed;
}

function normalizedClass(value: string): string {
  return value.trim().toLowerCase().replaceAll('_', ' ');
}

function landcoverColor(value: string, options: TerrainSemanticMeshOptions): THREE.Color {
  const colors = options.landcoverColors ?? DEFAULT_LANDCOVER_COLORS;
  const normalized = normalizedClass(value);
  const exact =
    colors[value] ?? colors[value.toLowerCase()] ?? colors[normalized.replaceAll(' ', '_')];
  if (exact !== undefined) return new THREE.Color(exact);
  for (const [candidate, color] of Object.entries(colors)) {
    if (normalized.includes(normalizedClass(candidate))) return new THREE.Color(color);
  }
  // Rock is the palette's bare ground where it names no rock.
  if (normalized === 'bare rock' && colors.barren !== undefined)
    return new THREE.Color(colors.barren);
  // Railway land (yards and corridors) is ballast and cinders, not the generic lawn green, even
  // where a host palette does not name it.
  if (normalized === 'railway') return new THREE.Color(TERRAIN_RAILWAY_GROUND);
  return new THREE.Color('#78836b');
}

/**
 * The color the land cover is painted with for an appearance (`landcoverAppearance`) under a
 * palette (`TerrainSemanticMeshOptions.landcoverColors`; default the built-in one): the class's
 * own, the first palette class its name contains, or the generic ground green. For what a host
 * draws on that ground in its color (tufts of grass, say).
 */
export function terrainLandcoverColor(
  appearance: string,
  colors?: Readonly<Record<string, string>>,
): THREE.Color {
  return landcoverColor(appearance, colors !== undefined ? { landcoverColors: colors } : {});
}

function classMatches(value: string, candidates: readonly string[]): boolean {
  const normalized = normalizedClass(value);
  return candidates.some((candidate) => normalized.includes(normalizedClass(candidate)));
}

interface TreePlacement {
  x: number;
  y: number;
  z: number;
  scale: number;
  color: THREE.Color;
}

function collectTrees(
  tile: TerrainSemanticTile,
  context: TerrainPyramidTileLayerContext,
  options: TerrainSemanticMeshOptions,
): TreePlacement[] {
  const classes = options.forestClasses ?? DEFAULT_FOREST_CLASSES;
  const density = options.treesPerSquareKilometer ?? 70;
  const maximum = options.maxTreesPerTile ?? 320;
  const maximumSlope = options.maxTreeSlope ?? 0.42;
  const placements: TreePlacement[] = [];
  for (let featureIndex = 0; featureIndex < tile.landcover.length; featureIndex++) {
    const feature = tile.landcover[featureIndex];
    if (feature === undefined || !classMatches(feature.class, classes)) continue;
    for (let polygonIndex = 0; polygonIndex < feature.polygons.length; polygonIndex++) {
      const polygon = feature.polygons[polygonIndex];
      if (polygon === undefined || placements.length >= maximum) break;
      const target = Math.min(
        maximum - placements.length,
        Math.round(
          (polygonArea(polygon) *
            context.tileSize *
            context.tileSize *
            density *
            (feature.density ?? 1)) /
            1_000_000,
        ),
      );
      const [minU, minV, maxU, maxV] = clampBounds(polygonBounds(polygon));
      if (minU >= maxU || minV >= maxV || target <= 0) continue;
      const maximumAttempts = Math.max(target * 8, 24);
      let accepted = 0;
      for (let attempt = 0; attempt < maximumAttempts && accepted < target; attempt++) {
        const seed =
          (context.address.level * 73_856_093) ^
          (context.address.x * 19_349_663) ^
          (context.address.z * 83_492_791) ^
          (featureIndex * 91_273) ^
          (polygonIndex * 130_363) ^
          (attempt * 17_389);
        const u = minU + hash01(seed) * (maxU - minU);
        const v = minV + hash01(seed ^ 0x9e3779b9) * (maxV - minV);
        if (!pointInPolygon([u, v], polygon)) continue;
        const x = u * context.tileSize;
        const z = v * context.tileSize;
        const worldX = context.origin[0] + x;
        const worldZ = context.origin[1] + z;
        if (context.heightfield.slopeAt(worldX, worldZ) > maximumSlope) continue;
        const scale = 0.72 + hash01(seed ^ 0x632be59b) * 0.62;
        placements.push({
          x,
          y: context.heightfield.sampleHeight(worldX, worldZ),
          z,
          scale,
          color: new THREE.Color().setHSL(
            0.31 + hash01(seed ^ 0xc2b2ae35) * 0.055,
            0.38,
            0.25 + scale * 0.035,
          ),
        });
        accepted++;
      }
    }
  }
  return placements;
}

function addTrees(
  group: THREE.Group,
  placements: TreePlacement[],
  options: TerrainSemanticMeshOptions,
): void {
  if (placements.length === 0) return;
  const trunk = new InstanceBatch(
    options.treeTrunkGeometry ?? DEFAULT_TREE_TRUNK_GEOMETRY,
    options.materials?.treeTrunk ?? DEFAULT_TREE_TRUNK_MATERIAL,
    placements.length,
  );
  const canopy = new InstanceBatch(
    options.treeCanopyGeometry ?? DEFAULT_TREE_CANOPY_GEOMETRY,
    options.materials?.treeCanopy ?? DEFAULT_TREE_CANOPY_MATERIAL,
    placements.length,
  );
  const matrix = new THREE.Matrix4();
  const treeHeight = options.treeHeight ?? 24;
  for (let index = 0; index < placements.length; index++) {
    const placement = placements[index] as TreePlacement;
    const scale = treeHeight * placement.scale;
    matrix.compose(
      new THREE.Vector3(placement.x, placement.y + scale * 0.225, placement.z),
      new THREE.Quaternion(),
      new THREE.Vector3(scale, scale, scale),
    );
    trunk.setMatrixAt(index, matrix);
    matrix.compose(
      new THREE.Vector3(placement.x, placement.y + scale * 0.625, placement.z),
      new THREE.Quaternion(),
      new THREE.Vector3(scale, scale, scale),
    );
    canopy.setMatrixAt(index, matrix);
    canopy.setColorAt(index, placement.color);
  }
  trunk.instanceMatrix.needsUpdate = true;
  canopy.instanceMatrix.needsUpdate = true;
  if (canopy.instanceColor !== null) canopy.instanceColor.needsUpdate = true;
  // Released with the tile (see disposeTerrainSurfaceObject); the tree models stay shared.
  trunk.userData.terrainOwnedInstances = true;
  canopy.userData.terrainOwnedInstances = true;
  group.add(trunk, canopy);
}

/** Whether four corners in order turn one way all round. */
function isConvexQuad(quad: readonly TerrainSemanticPoint[]): boolean {
  let turns = 0;
  for (let i = 0; i < 4; i++) {
    const a = quad[i] as TerrainSemanticPoint;
    const b = quad[(i + 1) % 4] as TerrainSemanticPoint;
    const c = quad[(i + 2) % 4] as TerrainSemanticPoint;
    turns += Math.sign((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]));
  }
  return Math.abs(turns) === 4;
}

/**
 * A waterway's ribbon laid on the ground the tile draws, cut along its grid like a road's bands
 * (terrain-drape.ts), so it follows every dip and crest. Placed only at its own samples, 24 m or
 * more apart, it hung over the dips between them and went under the crests. `covered`: points
 * whose water is drawn by an area; a stretch between two of them is left out.
 */
function appendRibbonLine(
  line: TerrainSemanticLine,
  width: number,
  lift: number,
  context: TerrainPyramidTileLayerContext,
  positions: number[],
  normals: number[],
  covered: (point: TerrainSemanticPoint) => boolean,
): void {
  if (line.length < 2) return;
  const sampled: TerrainSemanticPoint[] = [line[0] as TerrainSemanticPoint];
  // Fine enough to tell where the line enters an area; the draping follows the ground by itself.
  // No finer than the ground's own grid: a coarse tile's rivers were sampled every 24 m, many
  // times its grid, at 10-15 ms a tile.
  const spacing =
    context.tileSize / Math.max(1, (context.surfaceResolution ?? context.heightfield.cols) - 1);
  const maxSegmentLength = Math.max(24, width * 2.5, spacing);
  for (let index = 1; index < line.length; index++) {
    const from = line[index - 1] as TerrainSemanticPoint;
    const to = line[index] as TerrainSemanticPoint;
    const distance = hypot2(to[0] - from[0], to[1] - from[1]) * context.tileSize;
    const steps = Math.min(48, Math.max(1, Math.ceil(distance / maxSegmentLength)));
    for (let step = 1; step <= steps; step++) {
      const t = step / steps;
      sampled.push([from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t]);
    }
  }
  const under = sampled.map(covered);
  // The ribbon's two edges at a sample, square to the course through it.
  const edges = (index: number): [TerrainSemanticPoint, TerrainSemanticPoint] => {
    const previous = sampled[Math.max(0, index - 1)] as TerrainSemanticPoint;
    const next = sampled[Math.min(sampled.length - 1, index + 1)] as TerrainSemanticPoint;
    const point = sampled[index] as TerrainSemanticPoint;
    const dx = next[0] - previous[0];
    const dz = next[1] - previous[1];
    const length = hypot2(dx, dz) || 1;
    const sideX = (-dz / length) * (width / 2);
    const sideZ = (dx / length) * (width / 2);
    const x = point[0] * context.tileSize;
    const z = point[1] * context.tileSize;
    return [
      [x + sideX, z + sideZ],
      [x - sideX, z - sideZ],
    ];
  };
  const draper = terrainSurfaceDraper(context);
  const emit: TerrainDrapeEmit = (vertices, a, b, c) => {
    for (const at of [a, b, c]) {
      positions.push(
        vertices[at] as number,
        (vertices[at + 1] as number) + lift,
        vertices[at + 2] as number,
      );
      normals.push(
        vertices[at + 3] as number,
        vertices[at + 4] as number,
        vertices[at + 5] as number,
      );
    }
  };
  for (let index = 0; index + 1 < sampled.length; index++) {
    if (under[index] && under[index + 1]) continue;
    const [left, right] = edges(index);
    const [nextLeft, nextRight] = edges(index + 1);
    const quad = [left, nextLeft, nextRight, right];
    if (isConvexQuad(quad)) draper.polygon(quad, emit);
    else {
      // Past a hairpin bend the edges cross, and the draper takes convex pieces only.
      draper.polygon([left, nextLeft, right], emit);
      draper.polygon([right, nextLeft, nextRight], emit);
    }
  }
}

/**
 * Whether a point lies in water some feature draws as an area. A river's course goes on through the
 * lakes, estuaries and reservoirs it feeds: drawn there too, its ribbon was a second sheet on the
 * first, and a stripe of river color down the middle of open water.
 */
function waterAreaTest(
  tile: TerrainSemanticTile,
  options: TerrainSemanticMeshOptions,
): (point: TerrainSemanticPoint) => boolean {
  const areas = tile.water.flatMap((feature) =>
    feature.polygons?.length && !options.waterFeatureStyle?.(feature)?.hidePolygons
      ? feature.polygons.map((polygon) => ({
          bounds: polygonBounds(polygon),
          inside: polygonPointTest(polygon),
        }))
      : [],
  );
  return (point) =>
    areas.some(
      ({ bounds: [minU, minV, maxU, maxV], inside }) =>
        point[0] >= minU &&
        point[0] <= maxU &&
        point[1] >= minV &&
        point[1] <= maxV &&
        inside(point),
    );
}

/**
 * A tile's streams, ditches and canals mapped as lines, as ribbons on its ground; pauses between
 * lines when a slice is up (see SliceClock).
 */
function* waterwayMeshSteps(
  tile: TerrainSemanticTile,
  context: TerrainPyramidTileLayerContext,
  options: TerrainSemanticMeshOptions,
  clock: SliceClock,
): Generator<void, THREE.Mesh | undefined> {
  const positions: number[] = [];
  const normals: number[] = [];
  let covered: ((point: TerrainSemanticPoint) => boolean) | undefined;
  for (const feature of tile.water) {
    if (!feature.lines?.length || options.waterFeatureStyle?.(feature)?.hideLines) continue;
    covered ??= waterAreaTest(tile, options);
    for (const line of feature.lines) {
      yield* pauseWhenDue(clock);
      appendRibbonLine(
        line,
        waterwayWidth(feature.class, feature.width),
        options.waterwayOffset ?? WATERWAY_SURFACE_LIFT,
        context,
        positions,
        normals,
        covered,
      );
    }
  }
  if (positions.length === 0) return undefined;
  yield* pauseWhenDue(clock);
  const loose = new THREE.BufferGeometry();
  loose.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  loose.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  // The draper gives every triangle corners of its own; its neighbours share most of them.
  const geometry = weldVertices(loose, 1e-4);
  loose.dispose();
  const count = geometry.getAttribute('position').count;
  // Open water to the shaders: ribbons carry no shores of their own. Streams, ditches and canals
  // drawn as lines are still: no swell.
  geometry.setAttribute(WATER_SHORE_ATTRIBUTE, openWaterShoreAttribute(count));
  geometry.setAttribute(WATER_CALM_ATTRIBUTE, waterCalmAttribute(count, WATER_CALM_LINE));
  const mesh = new THREE.Mesh(geometry, options.materials?.water ?? DEFAULT_WATER_MATERIAL);
  mesh.name = 'semantic:waterways';
  markTerrainWaterSurface(mesh);
  mesh.userData.shadowCaster = false;
  mesh.userData.shadowReceiver = false;
  mesh.renderOrder = 1;
  mesh.userData.terrainOwnedGeometry = true;
  // Not 'water': the ground under a ribbon is not cut, so a walker wades it on the ground, and a
  // boat (which floats only on 'water') never finds a creek to sail.
  tagTerrainObject('waterway', mesh);
  return mesh;
}

/**
 * Undefined when the outer ring bounds nothing; degenerate holes are dropped. Validated sources
 * never reach either branch, but earcut faults instead of ignoring a zero-area ring, so the mesh
 * adapters stay defensive against decoders that skip assertTerrainSemanticTile.
 */
function shapeFromPolygon(
  polygon: TerrainSemanticPolygon,
  tileSize: number,
): THREE.Shape | undefined {
  if (isDegenerateRing(polygon.outer)) return undefined;
  const shape = new THREE.Shape(
    polygon.outer.map((point) => new THREE.Vector2(point[0] * tileSize, -point[1] * tileSize)),
  );
  for (const hole of polygon.holes ?? []) {
    if (isDegenerateRing(hole)) continue;
    shape.holes.push(
      new THREE.Path(
        hole.map((point) => new THREE.Vector2(point[0] * tileSize, -point[1] * tileSize)),
      ),
    );
  }
  return shape;
}

/** A land cover feature's ground color and detail, at tile-local meters. */
interface LandcoverPaint {
  /** One color, or the color at a point (a scratch value: copy it before the next call). */
  colorAt: THREE.Color | ((x: number, z: number) => THREE.Color);
  /**
   * [brush, bare] ground detail (see `landcoverDetail`), none over paving: a scratch pair, read it
   * before the next call for this feature.
   */
  detailAt(x: number, z: number): [number, number];
}

/** Classes that are rock wherever they lie: the ground material beds them (`landcoverDetail`). */
const ROCK_CLASSES = new Set(['bare_rock', 'rock', 'cliff']);
const ROCK_DETAIL: readonly [number, number] = [-0.8, 0];

/** The floor of a wood where nothing names its detail: undergrowth, which the material draws. */
const WOODS_DETAIL: readonly [number, number] = [0, -1];

/** Classes a slope says nothing about: bare or frozen already. */
const STEEP_KEEPS = new Set(['glacier', 'ice', 'snow', 'barren', 'bare_rock', 'rock', 'cliff']);

/** Degrees steeper that ground under mapped or seen woods holds: the trees are standing in soil. */
const STEEP_WOODS = 8;

/**
 * `paint` with rock showing through as the ground steepens (see `TerrainSteepGround`), sooner
 * beside a mapped cliff (`cliffs`: see `TERRAIN_CLIFF_GROUND`), and `paint` itself for crops, for bare and frozen ground, and wherever nothing in the tile is steep.
 */
function steepened(
  paint: LandcoverPaint,
  feature: TerrainLandcoverFeature,
  context: Pick<TerrainPyramidTileLayerContext, 'origin' | 'heightfield'>,
  options: TerrainSemanticMeshOptions,
  cliffs: TerrainCliffField | undefined,
  rockAt: (x: number, z: number) => THREE.Color,
  /** Ground detail of the rock where a palette area names it; broken rock where none does. */
  rockDetailAt: (x: number, z: number) => readonly [number, number] | undefined,
): LandcoverPaint {
  const steep = options.steepGround;
  const appearance = landcoverAppearance(feature);
  if (steep === undefined || feature.cultivation !== undefined || STEEP_KEEPS.has(appearance))
    return paint;
  const later = classMatches(appearance, options.forestClasses ?? DEFAULT_FOREST_CLASSES)
    ? STEEP_WOODS
    : 0;
  const from = (steep.from ?? TERRAIN_STEEP_GROUND.from) + later;
  const full = Math.max(from + 0.1, (steep.full ?? TERRAIN_STEEP_GROUND.full) + later);
  const field = context.heightfield;
  const near = Math.min(from, TERRAIN_CLIFF_GROUND.from + later);
  const least = cliffs === undefined ? from : near;
  if (field.steepestGrade() <= Math.tan(THREE.MathUtils.degToRad(least))) return paint;
  // The upright share of the ground's normal is the cosine of its slope: less is steeper.
  const upright = (degrees: number): number =>
    Math.cos(THREE.MathUtils.degToRad(Math.min(90, degrees)));
  const gentle = upright(from);
  const sheer = upright(full);
  const gentleNear = upright(near);
  const sheerNear = upright(Math.min(full, TERRAIN_CLIFF_GROUND.full + later));
  const rocky = (x: number, z: number): number => {
    const up = field.normalAt(context.origin[0] + x, context.origin[1] + z)[1];
    const share = up >= gentle ? 0 : THREE.MathUtils.smoothstep(gentle - up, 0, gentle - sheer);
    if (cliffs === undefined || share >= 1 || up >= gentleNear) return share;
    const face = THREE.MathUtils.smoothstep(gentleNear - up, 0, gentleNear - sheerNear);
    return Math.max(share, face * cliffs.nearness(x, z));
  };
  const { colorAt, detailAt } = paint;
  const out = new THREE.Color();
  const pair: [number, number] = [0, 0];
  return {
    colorAt(x, z) {
      const base = typeof colorAt === 'function' ? colorAt(x, z) : colorAt;
      const share = rocky(x, z);
      return share <= 0 ? base : out.copy(base).lerp(rockAt(x, z), share);
    },
    detailAt(x, z) {
      const detail = detailAt(x, z);
      const share = rocky(x, z);
      if (share <= 0) return detail;
      // Below zero is rock, which the ground material beds (`landcoverDetail`).
      const rock = rockDetailAt(x, z);
      pair[0] = detail[0] * (1 - share) + (rock?.[0] ?? -1) * share;
      pair[1] = detail[1] * (1 - share) + (rock?.[1] ?? 0) * share;
      return pair;
    },
  };
}

/**
 * `color` under a mapped area's paving tone (`terrainPavedAreaTone`), as much as its chroma lets
 * it (`terrainPavedShare`): `color` itself when it takes none, else `out`.
 */
function pavedAreaColor(color: THREE.Color, tone: number, out: THREE.Color): THREE.Color {
  if (tone === 1) return color;
  const share = terrainPavedShare(color.r, color.g, color.b);
  return share > 0 ? out.copy(color).multiplyScalar(tone ** share) : color;
}

/**
 * Open ground's palette color moved toward the color seen there (`TerrainSemanticTile.groundTone`),
 * by its class, and a field's crop half way: `color` itself where there is no evidence and for what
 * is not open ground. A mapped golf course or a pitch is watered, whatever the country round it.
 */
function measuredGround(
  color: LandcoverPaint['colorAt'],
  seen: TerrainGroundTone | undefined,
  feature: TerrainLandcoverFeature,
  appearance: string,
  tileSize: number,
): LandcoverPaint['colorAt'] {
  const share =
    feature.cultivation !== undefined
      ? TERRAIN_FIELD_TONE_SHARE
      : terrainGroundToneShare(appearance, feature.subclass || feature.class);
  if (seen === undefined || share <= 0) return color;
  const measured = new THREE.Color();
  const rgb: [number, number, number] = [0, 0, 0];
  return (x, z) => {
    const base = typeof color === 'function' ? color(x, z) : color;
    const weight = share * sampleTerrainGroundTone(seen, x / tileSize, z / tileSize, rgb);
    if (weight <= 0) return base;
    return measured.setRGB(
      base.r + (rgb[0] - base.r) * weight,
      base.g + (rgb[1] - base.g) * weight,
      base.b + (rgb[2] - base.b) * weight,
      THREE.LinearSRGBColorSpace,
    );
  };
}

/** The palette label of worn ground round houses (`TerrainUrbanGround.yards`). */
const TERRAIN_YARD = 'yard';

/**
 * How each feature of `tile` is colored: its class or crop color, a world-space palette area's in
 * its place, open ground's measured tone, one tone per mapped paved area, and built-up ground
 * blended toward paving. Shared by the draped mesh and the raster.
 */
function landcoverPainter(
  tile: TerrainSemanticTile,
  context: Pick<TerrainPyramidTileLayerContext, 'origin' | 'tileSize' | 'heightfield'>,
  options: TerrainSemanticMeshOptions,
): (feature: TerrainLandcoverFeature) => LandcoverPaint {
  const urban = options.urbanGround;
  const coverage = urban ? (urban.coverage ?? terrainUrbanGroundCoverage(tile)) : undefined;
  const urbanClasses = new Set(urban?.classes ?? TERRAIN_URBAN_GROUND_CLASSES);
  const urbanColor = new THREE.Color(
    urban?.color ??
      options.landcoverColors?.urban_ground ??
      options.landcoverColors?.pavement ??
      DEFAULT_LANDCOVER_COLORS.pavement,
  );
  const airfield = options.airfieldGround;
  const airfieldClasses = new Set(airfield?.classes ?? TERRAIN_AIRFIELD_GROUND_CLASSES);
  // Made on first use: most tiles hold no airfield.
  let airfieldPaving: TerrainAirfieldPaving | undefined | null = airfield?.paving;
  const pavingOf = (): TerrainAirfieldPaving | undefined => {
    if (airfieldPaving === undefined)
      airfieldPaving =
        (airfield && terrainAirfieldPaving(tile, context.tileSize, airfield)) ?? null;
    return airfieldPaving ?? undefined;
  };
  const cliffs = options.steepGround && terrainCliffField(tile.cliffs, context.tileSize);
  return (feature) => {
    const appearance = landcoverAppearance(feature);
    const color = feature.cultivation
      ? new THREE.Color(feature.cultivation.color)
      : landcoverColor(landcoverColorLabel(feature, options.landcoverColors), options);
    const paint = (
      areas: readonly TerrainLandcoverPaletteArea[] | undefined,
      defaultDetail?: TerrainSemanticMeshOptions['landcoverDetail'],
      as?: string,
    ) =>
      areas?.map((area) => {
        const landcoverColors = { ...options.landcoverColors, ...area.colors };
        return {
          bounds: area.bounds,
          color: landcoverColor(as ?? landcoverColorLabel(feature, landcoverColors), {
            landcoverColors,
          }),
          detail: feature.cultivation
            ? undefined
            : (area.detail ?? defaultDetail)?.[as ?? appearance],
        };
      });
    const palettes = paint(options.landcoverPaletteAreas, options.landcoverDetail);
    const nativePalettes = paint(feature.landcoverPaletteAreas);
    // Asked for every vertex: a loop, where `find` made a closure each time.
    const areaAt = (areas: ReturnType<typeof paint>, x: number, z: number) => {
      if (areas === undefined) return undefined;
      const worldX = context.origin[0] + x;
      const worldZ = context.origin[1] + z;
      for (let i = 0; i < areas.length; i++) {
        const area = areas[i] as NonNullable<ReturnType<typeof paint>>[number];
        const b = area.bounds;
        if (worldX >= b[0] && worldX < b[2] && worldZ >= b[1] && worldZ < b[3]) return area;
      }
      return undefined;
    };
    const ownDetail = feature.cultivation
      ? undefined
      : (options.landcoverDetail?.[appearance] ??
        (options.steepGround !== undefined && ROCK_CLASSES.has(appearance)
          ? ROCK_DETAIL
          : classMatches(appearance, options.forestClasses ?? DEFAULT_FOREST_CLASSES)
            ? WOODS_DETAIL
            : undefined));
    const rock = options.steepGround?.class ?? 'bare_rock';
    const rockColor = landcoverColor(rock, options);
    const rockAreas = options.steepGround && paint(options.landcoverPaletteAreas, undefined, rock);
    const rockNative = options.steepGround && paint(feature.landcoverPaletteAreas, undefined, rock);
    const steep = (painted: LandcoverPaint): LandcoverPaint =>
      steepened(
        painted,
        feature,
        context,
        options,
        cliffs,
        (x, z) => areaAt(rockNative, x, z)?.color ?? areaAt(rockAreas, x, z)?.color ?? rockColor,
        (x, z) => (areaAt(rockNative, x, z) ?? areaAt(rockAreas, x, z))?.detail,
      );
    // One paving tone for the whole mapped area, from its map id; near-neutral colors take it.
    // Crops and classified cover keep their color, and unmapped ground (no id) stays even.
    const tone =
      feature.cultivation !== undefined || feature.evidence === 'classified'
        ? 1
        : terrainPavedAreaTone(feature.id);
    const toned = new THREE.Color();
    const palettedColor =
      (palettes === undefined && nativePalettes === undefined) || feature.cultivation !== undefined
        ? pavedAreaColor(color, tone, new THREE.Color())
        : (x: number, z: number): THREE.Color =>
            pavedAreaColor(
              areaAt(nativePalettes, x, z)?.color ?? areaAt(palettes, x, z)?.color ?? color,
              tone,
              toned,
            );
    const natural = measuredGround(
      palettedColor,
      tile.groundTone,
      feature,
      appearance,
      context.tileSize,
    );
    // Airfield ground: grass, paved by `terrainAirfieldPaving` (see `TerrainAirfieldGround`).
    const airfieldPaint =
      airfield !== undefined && feature.cultivation === undefined && airfieldClasses.has(appearance)
        ? pavingOf()
        : undefined;
    if (airfieldPaint !== undefined) {
      const grass = airfield?.grass ?? 'grass';
      const grassColor = landcoverColor(grass, options);
      const grassAreas = paint(options.landcoverPaletteAreas, options.landcoverDetail, grass);
      const grassNative = paint(feature.landcoverPaletteAreas, undefined, grass);
      const names = (colors: Readonly<Record<string, string>> | undefined) =>
        colors !== undefined && Object.hasOwn(colors, appearance);
      // The paved part is the class's own color where a palette names it, else paving.
      // Either way it takes the airfield's own tone (`natural` already does).
      const pavedColor =
        names(options.landcoverColors) ||
        options.landcoverPaletteAreas?.some((area) => names(area.colors)) === true ||
        feature.landcoverPaletteAreas?.some((area) => names(area.colors)) === true
          ? undefined
          : pavedAreaColor(
              new THREE.Color(
                options.landcoverColors?.pavement ?? DEFAULT_LANDCOVER_COLORS.pavement,
              ),
              tone,
              new THREE.Color(),
            );
      const out = new THREE.Color();
      const grassDetail: [number, number] = [0, 0];
      const pavedShare = (x: number, z: number): number =>
        sampleTerrainBuildingCoverage(airfieldPaint, x / context.tileSize, z / context.tileSize);
      return steep({
        colorAt: (x, z) => {
          const t = pavedShare(x, z);
          out.copy(
            areaAt(grassNative, x, z)?.color ?? areaAt(grassAreas, x, z)?.color ?? grassColor,
          );
          if (t <= 0) return out;
          const paved = pavedColor ?? (typeof natural === 'function' ? natural(x, z) : natural);
          return out.lerp(paved, t);
        },
        detailAt(x, z) {
          const detail =
            areaAt(grassNative, x, z)?.detail ??
            areaAt(grassAreas, x, z)?.detail ??
            options.landcoverDetail?.[grass];
          const open = 1 - pavedShare(x, z);
          grassDetail[0] = (detail?.[0] ?? 0) * open;
          grassDetail[1] = (detail?.[1] ?? 0) * open;
          return grassDetail;
        },
      });
    }
    // Each feature paints into its own scratch color: both consumers copy it before the next
    // call for this feature, and the boundary blend reads two different features' colors.
    const paved = new THREE.Color();
    // Classified woodland stands in for unmapped ground (see `TerrainUrbanGround.classes`):
    // drawn unpaved, a downtown under a forest classification kept a forest-green margin
    // between every sidewalk and building line, and green blocks wherever nothing was built
    // or mapped.
    const urbanEligible =
      urbanClasses.has(appearance) ||
      (feature.evidence === 'classified' && URBAN_CLASSIFIED.has(appearance));
    // Each class on its own ramp (`TerrainUrbanGround.ramps`): residential land paves later.
    const ramp = urbanEligible ? terrainUrbanGroundRamp(appearance, urban) : undefined;
    const pavedAt =
      coverage === undefined || feature.cultivation !== undefined || ramp === undefined
        ? undefined
        : (x: number, z: number): number =>
            THREE.MathUtils.smoothstep(
              sampleTerrainBuildingCoverage(coverage, x / context.tileSize, z / context.tileSize),
              ramp.from,
              Math.max(ramp.from + 0.01, ramp.full),
            );
    // A mapped area's built-up paving is part of the area and takes its tone; unmapped ground's
    // (no id) stays the even urban color.
    const areaUrban =
      pavedAt === undefined ? urbanColor : pavedAreaColor(urbanColor, tone, new THREE.Color());
    const shade = pavedAt === undefined || urban?.shaded === false ? undefined : tile.canopy;
    const shadedAt = (x: number, z: number): number =>
      shade === undefined
        ? 0
        : THREE.MathUtils.smoothstep(
            interpolateTerrainCanopy(shade, x / context.tileSize, z / context.tileSize),
            TERRAIN_SHADED_GROUND.from,
            TERRAIN_SHADED_GROUND.full,
          );
    const garden = shade === undefined ? '' : urban?.shaded || 'park';
    const gardenColor = shade === undefined ? color : landcoverColor(garden, options);
    const gardenAreas =
      shade === undefined
        ? undefined
        : paint(options.landcoverPaletteAreas, options.landcoverDetail, garden);
    const gardenNative =
      shade === undefined ? undefined : paint(feature.landcoverPaletteAreas, undefined, garden);
    const yard = urban?.yards ?? TERRAIN_YARD;
    const names = (colors: Readonly<Record<string, string>> | undefined): boolean =>
      yard !== false && colors !== undefined && Object.hasOwn(colors, yard);
    const yardRamp = Object.hasOwn(TERRAIN_YARD_GROUND.ramps, appearance)
      ? TERRAIN_YARD_GROUND.ramps[appearance]
      : undefined;
    const yards =
      pavedAt !== undefined &&
      yard !== false &&
      yardRamp !== undefined &&
      (names(options.landcoverColors) ||
        options.landcoverPaletteAreas?.some((area) => names(area.colors)) === true ||
        feature.landcoverPaletteAreas?.some((area) => names(area.colors)) === true);
    // Only the areas that name the label: another's residential ground is what it says it is.
    const yardAreas = yards
      ? paint(
          options.landcoverPaletteAreas?.filter((area) => names(area.colors)),
          undefined,
          yard,
        )
      : undefined;
    const yardNative = yards
      ? paint(
          feature.landcoverPaletteAreas?.filter((area) => names(area.colors)),
          undefined,
          yard,
        )
      : undefined;
    const yardOwn =
      yards && names(options.landcoverColors) ? landcoverColor(yard, options) : undefined;
    const yardAt = (x: number, z: number): THREE.Color | undefined =>
      areaAt(yardNative, x, z)?.color ?? areaAt(yardAreas, x, z)?.color ?? yardOwn;
    const wornAt = (x: number, z: number): number =>
      coverage === undefined || yardRamp === undefined
        ? 0
        : TERRAIN_YARD_GROUND.share *
          THREE.MathUtils.smoothstep(
            sampleTerrainBuildingCoverage(coverage, x / context.tileSize, z / context.tileSize),
            yardRamp.from,
            yardRamp.full,
          );
    // Working land's open ground: what lies between a town's buildings there, or as a satellite saw it.
    const openLabel = urban?.working ?? 'residential';
    const works =
      urban !== undefined &&
      openLabel !== false &&
      feature.cultivation === undefined &&
      Object.hasOwn(TERRAIN_WORKING_GROUND, appearance);
    const openColor = works ? landcoverColor(openLabel, options) : color;
    const openAreas = works
      ? paint(options.landcoverPaletteAreas, undefined, openLabel)
      : undefined;
    const openNative = works
      ? paint(feature.landcoverPaletteAreas, undefined, openLabel)
      : undefined;
    const openAt = works
      ? measuredGround(
          (x, z) => areaAt(openNative, x, z)?.color ?? areaAt(openAreas, x, z)?.color ?? openColor,
          tile.groundTone,
          { ...feature, class: openLabel, subclass: undefined },
          openLabel,
          context.tileSize,
        )
      : undefined;
    const grownAt = (x: number, z: number): number =>
      1 -
      terrainWorkingGround(
        appearance,
        coverage === undefined
          ? 0
          : sampleTerrainBuildingCoverage(coverage, x / context.tileSize, z / context.tileSize),
      );
    const colorAt =
      pavedAt === undefined && !works
        ? natural
        : (x: number, z: number): THREE.Color => {
            const base = typeof natural === 'function' ? natural(x, z) : natural;
            const shaded = shadedAt(x, z);
            const t = pavedAt === undefined ? 0 : pavedAt(x, z) * (1 - shaded);
            // Ground the palette already grows on (a lawn, a meadow) keeps its own color.
            const grey = shaded > 0 ? shaded * terrainPavedShare(base.r, base.g, base.b) : 0;
            const worn = yards && t < 1 ? wornAt(x, z) * (1 - shaded) : 0;
            const grown =
              works && t < 1 ? grownAt(x, z) * terrainBareShare(base.r, base.g, base.b) : 0;
            if (t <= 0 && grey <= 0 && worn <= 0 && grown <= 0) return base;
            paved.copy(base);
            if (grown > 0 && openAt !== undefined)
              paved.lerp(typeof openAt === 'function' ? openAt(x, z) : openAt, grown);
            if (worn > 0) {
              const ground = yardAt(x, z);
              if (ground !== undefined) paved.lerp(ground, worn);
            }
            if (grey > 0)
              paved.lerp(
                areaAt(gardenNative, x, z)?.color ??
                  areaAt(gardenAreas, x, z)?.color ??
                  gardenColor,
                grey,
              );
            return t > 0 ? paved.lerp(areaUrban, t) : paved;
          };
    // The feature's one detail pair, refilled on each call (see LandcoverPaint.detailAt).
    const pair: [number, number] = [0, 0];
    return steep({
      colorAt,
      detailAt(x, z) {
        const detail =
          areaAt(nativePalettes, x, z)?.detail ?? areaAt(palettes, x, z)?.detail ?? ownDetail;
        if (detail === undefined) {
          pair[0] = 0;
          pair[1] = 0;
          return pair;
        }
        const open = pavedAt === undefined ? 1 : 1 - pavedAt(x, z) * (1 - shadedAt(x, z));
        pair[0] = detail[0] * open;
        pair[1] = detail[1] * open;
        return pair;
      },
    });
  };
}

/**
 * A distant tile's land cover as a texture and the grid it is drawn on (see
 * `TerrainLandcoverRasterOptions`): every array is new, so a worker can transfer them. Each class
 * takes the color the draped mesh settles to with distance: crop rows and shrub crowns at their
 * mean, class boundaries at the polygon edge.
 */
export function createLandcoverRasterData(
  tile: TerrainSemanticTile,
  context: Pick<
    TerrainPyramidTileLayerContext,
    'address' | 'pyramid' | 'origin' | 'tileSize' | 'heightfield' | 'surfaceResolution'
  >,
  options: TerrainSemanticMeshOptions,
  size: number,
): TerrainLandcoverRasterData | undefined {
  const landcover = orderLandcover(tile.landcover);
  if (landcover.length === 0) return undefined;
  const painter = landcoverPainter({ ...tile, landcover }, context, options);
  const scratch = new THREE.Color();
  const canopy = landcoverCanopyTint(
    options.landcoverRaster,
    context.pyramid.maxLevel - context.address.level,
    context.tileSize / size,
  );
  const woods = options.forestClasses ?? DEFAULT_FOREST_CLASSES;
  // Carry the mean of unmodelled roofs and trees across the loss of geometry.
  // A tile with real footprints paints those separately, never count them twice.
  const built =
    options.landcoverRaster?.features !== false && tile.buildings.length === 0
      ? tile.builtUp
      : undefined;
  const roof = new THREE.Color(options.landcoverRaster?.roofColor ?? '#75736c');
  const colors = landcover.map((feature) => {
    const paint = painter(feature);
    const cultivation = feature.cultivation;
    if (cultivation !== undefined)
      return agricultureRasterColor(
        cultivation,
        context.origin,
        context.tileSize,
        context.tileSize / size,
      );
    const { colorAt, detailAt } = paint;
    const appearance = landcoverAppearance(feature);
    const wooded = canopy !== undefined && classMatches(appearance, woods);
    const settled =
      TERRAIN_URBAN_GROUND_CLASSES.includes(appearance) ||
      (feature.evidence === 'classified' && URBAN_CLASSIFIED.has(appearance));
    const crowns = (wooded || settled) && canopy ? tile.canopy : undefined;
    const roofs = settled ? built : undefined;
    // A class without detail, a palette or a canopy keeps one color: resolved once, not per texel.
    if (
      typeof colorAt !== 'function' &&
      detailAt(0, 0)[0] === 0 &&
      !options.landcoverPaletteAreas &&
      !wooded &&
      !crowns &&
      !roofs
    )
      return colorAt;
    return (u: number, v: number): THREE.Color => {
      const x = u * context.tileSize,
        z = v * context.tileSize;
      scratch.copy(typeof colorAt === 'function' ? colorAt(x, z) : colorAt);
      terrainGroundFarDetail(scratch, detailAt(x, z)[0]);
      const structures = roofs ? rasterCover(roofs, u, v) : 0;
      if (structures > 0) scratch.lerp(roof, structures * 0.8);
      if (canopy && (wooded || crowns)) {
        const share = crowns ? rasterCover(crowns, u, v) : undefined;
        canopy(scratch, context.origin[0] + x, context.origin[1] + z, share);
      }
      return scratch;
    };
  });
  const { pixels, opaque } = paintLandcoverRaster(landcover, size, colors, context);
  if (options.landcoverRaster?.features !== false)
    paintLandcoverFeatures(
      pixels,
      size,
      context.tileSize,
      tile.transportation,
      tile.buildings,
      options.landcoverRaster,
    );
  return {
    size,
    pixels,
    opaque,
    ...landcoverRasterGrid(
      context.heightfield,
      context.origin,
      context.tileSize,
      context.surfaceResolution ?? context.heightfield.cols,
      options.landcoverOffset ?? 0.18,
    ),
  };
}

/** Land cover for one tile: the texture on distant tiles when asked for, else the draped mesh. */
export function createLandcoverSurface(
  tile: TerrainSemanticTile,
  context: TerrainPyramidTileLayerContext,
  options: TerrainSemanticMeshOptions,
): THREE.Mesh | undefined {
  const size = landcoverRasterSize(
    options.landcoverRaster,
    context.address.level,
    context.pyramid.maxLevel,
  );
  if (size === undefined) return createLandcoverMesh(tile, context, options);
  const data = createLandcoverRasterData(tile, context, options, size);
  return data === undefined ? undefined : landcoverRasterMesh(data, context, options);
}

/** The mesh for raster data, marked as ground that openings and shorelines cut. */
export function landcoverRasterMesh(
  data: TerrainLandcoverRasterData,
  context: Pick<TerrainPyramidTileLayerContext, 'tileSize'>,
  options: Pick<TerrainSemanticMeshOptions, 'materials'>,
): THREE.Mesh {
  const mesh = createLandcoverRasterMesh(
    data,
    context.tileSize,
    options.materials?.landcoverRaster ?? DEFAULT_LANDCOVER_RASTER_MATERIAL,
  );
  markTerrainGroundSurface(mesh);
  return mesh;
}

export function createLandcoverMesh(
  tile: TerrainSemanticTile,
  context: TerrainPyramidTileLayerContext,
  options: TerrainSemanticMeshOptions,
): THREE.Mesh | undefined {
  const builder = new TerrainSurfaceMeshBuilder(context);
  tile = { ...tile, landcover: orderLandcover(tile.landcover) };
  const visible = visibleLandcoverPolygons(tile.landcover);
  const ranges: LandcoverBlendRange[] = [];
  const colorsAt: ((x: number, z: number) => THREE.Color)[] = [];
  const detailsAt: LandcoverPaint['detailAt'][] = [];
  const painter = landcoverPainter(tile, context, options);
  for (let featureIndex = 0; featureIndex < tile.landcover.length; featureIndex++) {
    const feature = tile.landcover[featureIndex];
    if (feature === undefined) continue;
    const { colorAt, detailAt } = painter(feature);
    // One height for every class: covered faces were removed above, so neighbors meet edge to
    // edge. Staggered layers left a sliver at each boundary that a grazing view saw through
    // once the covered terrain beneath stopped drawing.
    const offset = options.landcoverOffset ?? 0.18;
    const start = builder.vertexCount;
    for (const polygon of visible[featureIndex] ?? [])
      appendTerrainSurfaceArea(builder, polygon, colorAt, offset);
    appendAgricultureAttributes(builder, start, feature);
    builder.attributeSince('landcoverDetail', 2, start, detailAt);
    colorsAt[featureIndex] = typeof colorAt === 'function' ? colorAt : () => colorAt;
    detailsAt[featureIndex] = detailAt;
    if (builder.vertexCount > start)
      ranges.push({ start, end: builder.vertexCount, feature: featureIndex });
  }
  // Blended and welded from the builder's own storage: an exact-size copy of every unwelded
  // attribute would be made only for the weld to discard it.
  const mesh = builder.meshThrough(
    'semantic:landcover',
    options.materials?.landcover ?? DEFAULT_LANDCOVER_MATERIAL,
    true,
    true,
    (scratch) => {
      applyLandcoverBlend(
        scratch,
        tile.landcover,
        ranges,
        context.tileSize,
        (feature, x, z) => (colorsAt[feature] as (x: number, z: number) => THREE.Color)(x, z),
        (array, size) => new THREE.BufferAttribute(array, size),
        (feature, x, z) => (detailsAt[feature] as LandcoverPaint['detailAt'])(x, z),
      );
      // Grid interiors share vertices; retain indexed buffers for broad land-cover footprints.
      return weldVertices(scratch, 0.00001);
    },
  );
  if (mesh) {
    mesh.userData.shadowCaster = false;
    mesh.renderOrder = 1;
  }
  return mesh;
}

function averageGroundHeight(
  polygon: TerrainSemanticPolygon,
  context: TerrainPyramidTileLayerContext,
): number {
  let sum = 0;
  for (const point of polygon.outer) {
    sum += context.heightfield.sampleHeight(
      context.origin[0] + point[0] * context.tileSize,
      context.origin[1] + point[1] * context.tileSize,
    );
  }
  return sum / polygon.outer.length;
}

/**
 * Shared rendered water datum for water-bound ambient objects and the surface mesh: an authored
 * `elevation`, else the sea's datum for the sea, else the level staged for the polygon's whole
 * body (`terrainWaterStageOf`, water-stages.ts), else a level read from the tile's own piece.
 * A river falls along its course: `at`, a point of the tile (0-1), is where its height is wanted,
 * the middle of the polygon without it.
 */
export function terrainWaterSurfaceHeight(
  polygon: TerrainSemanticPolygon,
  context: TerrainPyramidTileLayerContext,
  offset: number,
  seaLevel?: number,
  elevation?: number,
  waterClass?: TerrainWaterFeature['class'],
  at?: TerrainSemanticPoint,
): number {
  if (elevation !== undefined && Number.isFinite(elevation)) return elevation;
  // A body staged whole (water-stages.ts): one level in every tile that draws it.
  const stage = terrainWaterStageOf(polygon);
  // Coastal DEM artifacts can raise the entire floor of a mapped ocean tile above the sea band.
  // An inland sea's polygons carry its own level.
  if (seaLevel !== undefined && (waterClass === 'ocean' || waterClass === 'sea'))
    return (stage?.sea ? stage.level : seaLevel) + SEA_MARGIN + offset;
  if (stage?.surface !== undefined) return stage.surface;
  if (stage?.flow !== undefined && at !== undefined) return stage.flow(...at) + offset;
  if (stage !== undefined)
    return stage.sea && seaLevel !== undefined
      ? stage.level + SEA_MARGIN + offset
      : stage.level + offset;
  // Shoreline vertices often sample the bank, especially on coarse DEM tiles. Taking
  // their median can lift a whole lake above its bridges. Prefer interior water samples;
  // a lower quartile rejects bridge/shore contamination without trusting one low outlier.
  const height = (u: number, v: number): number =>
    context.heightfield.sampleHeight(
      context.origin[0] + u * context.tileSize,
      context.origin[1] + v * context.tileSize,
    );
  const bounds = clampBounds(polygonBounds(polygon), 0, 1);
  const samples: number[] = [];
  for (let y = 0; y < 9; y++)
    for (let x = 0; x < 9; x++) {
      const p: TerrainSemanticPoint = [
        bounds[0] + ((bounds[2] - bounds[0]) * (x + 0.5)) / 9,
        bounds[1] + ((bounds[3] - bounds[1]) * (y + 0.5)) / 9,
      ];
      if (pointInPolygon(p, polygon)) samples.push(height(...p));
    }
  if (!samples.length) for (const p of polygon.outer) samples.push(height(...p));
  samples.sort((left, right) => left - right);
  const low = samples[Math.floor((samples.length - 1) * 0.25)] ?? 0;
  // At or below sea level it is the sea: one flat surface in every tile, clear of shoreline and
  // shallow-water noise, rather than a level sampled from bathymetry that differs tile to tile.
  if (seaLevel !== undefined && low < seaLevel + SEA_BAND) return seaLevel + SEA_MARGIN + offset;
  return low + offset;
}

/** Untyped water whose lower quartile is within this of sea level also uses the sea datum. */
const SEA_BAND = TERRAIN_SEA_BAND;
/** The sea's surface above the datum, clearing coastal elevation noise. */
const SEA_MARGIN = TERRAIN_SEA_MARGIN;

/**
 * Every footprint as a flat-roofed prism written straight into one buffer: roof (earcut), walls,
 * and a floor only under a raised part (`minHeight`), where it can be seen. A THREE.ExtrudeGeometry
 * per building, its normals recomputed and all of them merged, held a streaming frame 10-30 ms
 * for a dense town's distant tile. Positions match the extrusion's: x = u, z = v tile metres.
 */
/** A slice of main-thread work: when it began, and how long it may run before yielding. */
interface SliceClock {
  start: number;
  readonly ms: number;
}

/** Yield (and start a new slice) once the current slice has run its time. */
function* pauseWhenDue(clock: SliceClock): Generator<void, void> {
  if (performance.now() - clock.start <= clock.ms) return;
  yield;
  clock.start = performance.now();
}

/** Run steps to completion with no pauses. */
function finish<T>(steps: Generator<void, T>): T {
  for (;;) {
    const step = steps.next();
    if (step.done) return step.value;
  }
}

/**
 * The tile's buildings as one mesh, a slice at a time: pauses between footprints (see
 * SliceClock), and returns the mesh when every footprint is built.
 */
function* buildingMeshSteps(
  tile: TerrainSemanticTile,
  context: TerrainPyramidTileLayerContext,
  options: TerrainSemanticMeshOptions,
  clock: SliceClock,
): Generator<void, THREE.Mesh | undefined> {
  const palette = options.buildingColors;
  const size = context.tileSize;
  const walls: TerrainBuildingWalls[] | undefined = options.onBuildingWalls ? [] : undefined;
  // Written straight into typed arrays, grown by doubling: number arrays, and their copies into
  // attributes, were most of the garbage a coarse tile's shells made. The working arrays are
  // scratch (scratch.ts), given back once the exact-size attributes are copied out: this runs on
  // the page, where a dropped array stands as memory until WebKit's collector sweeps.
  let capacity = 1024;
  let count = 0;
  let colored = 0;
  let positions = takeScratch(Float32Array, capacity * 3);
  let normals = takeScratch(Float32Array, capacity * 3);
  let uvs = takeScratch(Float32Array, capacity * 2);
  let colors: Float32Array<ArrayBuffer> = palette
    ? takeScratch(Float32Array, capacity * 3)
    : new Float32Array(0);
  // `used` values are live in `array`: scratch arrays are longer than asked for.
  const grown = (
    array: Float32Array<ArrayBuffer>,
    itemSize: number,
    used: number,
  ): Float32Array<ArrayBuffer> => {
    if (array.length >= capacity * itemSize) return array;
    const next = takeScratch(Float32Array, capacity * itemSize);
    next.set(array.subarray(0, used));
    releaseScratch(array);
    return next;
  };
  const vertex = (
    x: number,
    y: number,
    z: number,
    nx: number,
    ny: number,
    nz: number,
    u: number,
    v: number,
    color: THREE.Color | undefined,
  ): void => {
    if (count === capacity || (color && colored === capacity)) {
      capacity *= 2;
      positions = grown(positions, 3, count * 3);
      normals = grown(normals, 3, count * 3);
      uvs = grown(uvs, 2, count * 2);
      if (palette) colors = grown(colors, 3, colored * 3);
    }
    positions[count * 3] = x;
    positions[count * 3 + 1] = y;
    positions[count * 3 + 2] = z;
    normals[count * 3] = nx;
    normals[count * 3 + 1] = ny;
    normals[count * 3 + 2] = nz;
    uvs[count * 2] = u;
    uvs[count * 2 + 1] = v;
    count++;
    if (color) {
      colors[colored * 3] = color.r;
      colors[colored * 3 + 1] = color.g;
      colors[colored * 3 + 2] = color.b;
      colored++;
    }
  };
  for (const feature of tile.buildings) {
    if ((feature.layer ?? 0) < 0) continue;
    yield* pauseWhenDue(clock);
    // A mapped height is the top's, from the ground, as for a raised part's base: One World
    // Trade Center's crown (OSM 417 to 420 m) once stood 420 m on its base, a shaft to 841 m.
    // A height not above the base measures nothing, as worldgen-earth reads it too.
    const base = feature.minHeight ?? 0;
    const height = Math.max(
      0.5,
      feature.height !== undefined && feature.height > base
        ? feature.height - base
        : feature.levels !== undefined
          ? feature.levels * (options.defaultLevelHeight ?? 3.1)
          : (options.defaultBuildingHeight ?? 9),
    );
    for (const [polygonIndex, polygon] of feature.polygons.entries()) {
      // Between footprints too: a coarse tile merges hundreds of buildings into one feature,
      // whose footprints in one slice held a frame for up to 200 ms.
      if (polygonIndex > 0) yield* pauseWhenDue(clock);
      if (isDegenerateRing(polygon.outer)) continue;
      const rings = [polygon.outer, ...(polygon.holes ?? []).filter((h) => !isDegenerateRing(h))];
      const plan = rings.map((ring) => {
        const points = ring.map((p) => new THREE.Vector2(p[0] * size, p[1] * size));
        const last = points[points.length - 1] as THREE.Vector2;
        // A closed ring repeats its first point; the cap and walls want it once.
        if (points.length > 3 && last.equals(points[0] as THREE.Vector2)) points.pop();
        return points;
      });
      const outer = plan[0] as THREE.Vector2[];
      const holes = plan.slice(1);
      const floor = averageGroundHeight(polygon, context) + base;
      const top = floor + height;
      let roof: THREE.Color | undefined;
      let wall: THREE.Color | undefined;
      if (palette) {
        const own = palette.pick?.(feature, polygonIndex);
        if (own !== undefined) {
          roof = new THREE.Color().setRGB(...own.roof, THREE.SRGBColorSpace);
          wall = new THREE.Color().setRGB(...own.wall, THREE.SRGBColorSpace);
        } else {
          const seed = buildingSeed(feature.id, polygon, context);
          roof = weightedColor(palette.roofs, hash01(seed));
          wall = weightedColor(palette.walls, hash01(seed ^ 0x5bd1e995));
        }
      }
      // triangulateShape drops a repeated end point in place: index the rings after it.
      const triangles = THREE.ShapeUtils.triangulateShape(outer, holes);
      const all = plan.flat();
      const caps = base > 0 ? [top, floor] : [top];
      for (const y of caps) {
        const up = y === top;
        for (const [a = 0, b = 0, c = 0] of triangles) {
          const pa = all[a] as THREE.Vector2;
          let pb = all[b] as THREE.Vector2;
          let pc = all[c] as THREE.Vector2;
          // Wound to face up (the roof) or down (a raised part's floor).
          const facing = (pb.y - pa.y) * (pc.x - pa.x) - (pb.x - pa.x) * (pc.y - pa.y);
          if (facing < 0 === up) [pb, pc] = [pc, pb];
          for (const q of [pa, pb, pc]) vertex(q.x, y, q.y, 0, up ? 1 : -1, 0, q.x, -q.y, roof);
        }
      }
      const wallStart = count;
      for (const [index, ring] of plan.entries()) {
        let area = 0;
        for (let i = 0; i < ring.length; i++) {
          const a = ring[i] as THREE.Vector2;
          const b = ring[(i + 1) % ring.length] as THREE.Vector2;
          area += a.x * b.y - b.x * a.y;
        }
        // Outward from the solid: away from the outer ring's inside, into each hole.
        const sign = (index === 0 ? 1 : -1) * (area > 0 ? 1 : -1);
        let along = 0;
        for (let i = 0; i < ring.length; i++) {
          const a = ring[i] as THREE.Vector2;
          const b = ring[(i + 1) % ring.length] as THREE.Vector2;
          const dx = b.x - a.x;
          const dz = b.y - a.y;
          const length = hypot2(dx, dz);
          if (length === 0) continue;
          const nx = (sign * dz) / length;
          const nz = (sign * -dx) / length;
          const corners: [THREE.Vector2, number, number][] = [
            [a, floor, along],
            [b, floor, along + length],
            [b, top, along + length],
            [a, top, along],
          ];
          // (a, b, b-top) faces -(dz, -dx): reverse it when the wall faces +(dz, -dx).
          const order = sign > 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3];
          for (const k of order) {
            const [q, y, u] = corners[k] as [THREE.Vector2, number, number];
            vertex(q.x, y, q.y, nx, 0, nz, u, y - floor, wall);
          }
          along += length;
        }
      }
      if (walls !== undefined && count > wallStart)
        walls.push({ feature, polygonIndex, start: wallStart, count: count - wallStart });
    }
  }
  const release = (): void => {
    releaseScratch(positions);
    releaseScratch(normals);
    releaseScratch(uvs);
    releaseScratch(colors);
  };
  if (count === 0) {
    release();
    return undefined;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions.slice(0, count * 3), 3));
  geometry.setAttribute('normal', new THREE.BufferAttribute(normals.slice(0, count * 3), 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs.slice(0, count * 2), 2));
  if (palette)
    geometry.setAttribute('color', new THREE.BufferAttribute(colors.slice(0, colored * 3), 3));
  release();
  // A shell is drawn and collided with as built: only a shader reads its shading again.
  markUploadOnly(geometry, ['normal', 'uv', 'color']);
  markRecoverable(geometry);
  const mesh = new THREE.Mesh(
    geometry,
    options.materials?.building ??
      (palette ? PAINTED_BUILDING_MATERIAL : DEFAULT_BUILDING_MATERIAL),
  );
  mesh.name = 'semantic:buildings';
  mesh.userData.terrainOwnedGeometry = true;
  if (walls !== undefined && walls.length > 0) options.onBuildingWalls?.(mesh, walls);
  return mesh;
}

/** Built share of the ground from which a shore is a quay or a wall, not a grown bank. */
const BUILT_SHORE = 0.3;

/** Share of the ground under trees, as seen from above, from which a shore is a wood's. */
const WOODED_SHORE = 0.35;
/** Cells a side of a tile that mapped woods are looked up on for its shores, tens of meters each. */
const WOODED_CELLS = 24;

/**
 * Whether a tile-local point of a shore is a wood's: by the trees observed there, else by the woods
 * mapped in or beside its cell (the shore is their edge, so a point on it is as often off them).
 */
function woodedShore(
  tile: TerrainSemanticTile,
  tileSize: number,
): ((x: number, z: number) => boolean) | undefined {
  const { builtUp, canopy } = tile;
  const built = (x: number, z: number): boolean =>
    builtUp !== undefined &&
    sampleTerrainBuiltUp(builtUp, x / tileSize, z / tileSize) >= BUILT_SHORE;
  if (canopy !== undefined)
    return (x, z) =>
      sampleTerrainCanopy(canopy, x / tileSize, z / tileSize) >= WOODED_SHORE && !built(x, z);
  let woods: Array<{ bounds: TerrainSemanticBounds; has: ReturnType<typeof polygonPointTest> }>;
  const cells = new Map<number, boolean>();
  const inWoods = (column: number, row: number): boolean => {
    const key = (row + 1) * (WOODED_CELLS + 2) + column + 1;
    let known = cells.get(key);
    if (known === undefined) {
      woods ??= tile.landcover
        .filter((feature) => ['wood', 'forest'].includes(landcoverAppearance(feature)))
        .flatMap((feature) => feature.polygons)
        .map((polygon) => ({ bounds: polygonBounds(polygon), has: polygonPointTest(polygon) }));
      const u = (column + 0.5) / WOODED_CELLS;
      const v = (row + 0.5) / WOODED_CELLS;
      known = woods.some(
        ({ bounds: [u0, v0, u1, v1], has }) =>
          u >= u0 && u <= u1 && v >= v0 && v <= v1 && has([u, v]),
      );
      cells.set(key, known);
    }
    return known;
  };
  return (x, z) => {
    const column = Math.floor((x / tileSize) * WOODED_CELLS);
    const row = Math.floor((z / tileSize) * WOODED_CELLS);
    let found = 0;
    for (let dz = -1; dz <= 1; dz++)
      for (let dx = -1; dx <= 1; dx++) if (inWoods(column + dx, row + dz)) found++;
    return found >= 3 && !built(x, z);
  };
}

/**
 * What a bank at a tile-local point is covered with (see `TerrainSemanticMeshOptions.bankColor`),
 * and nothing on a built shore, whose bank is a quay or a wall of earth and stone.
 */
function grownBankColor(
  tile: TerrainSemanticTile,
  context: TerrainPyramidTileLayerContext,
  options: TerrainSemanticMeshOptions,
): TerrainBankColor | undefined {
  const { builtUp } = tile;
  const { bankColor } = options;
  if (bankColor === undefined) return undefined;
  const color = new THREE.Color();
  return (x, z, kind) => {
    const { origin, tileSize } = context;
    if (
      (kind === 'bank' || kind === 'woods') &&
      builtUp &&
      sampleTerrainBuiltUp(builtUp, x / tileSize, z / tileSize) >= BUILT_SHORE
    )
      return undefined;
    const grown = bankColor(origin[0] + x, origin[1] + z, kind);
    return grown === undefined ? undefined : color.set(grown);
  };
}

/**
 * The tile's water as one mesh with its banks, a slice at a time: pauses between polygons and
 * before the merge and the banks (see SliceClock). A harbor's polygons, triangulated in one go,
 * held a frame 11 ms.
 */
function* waterMeshSteps(
  tile: TerrainSemanticTile,
  context: TerrainPyramidTileLayerContext,
  options: TerrainSemanticMeshOptions,
  clock: SliceClock,
): Generator<void, THREE.Mesh | undefined> {
  const shoreline: TerrainGroundOutline[] = [];
  // The body each ground opening belongs to: it opens the ground down to that body's lowest
  // surface, which is below its level where its edge drops to meet low ground.
  const shorelineBodies: number[] = [];
  const waters: WaterShoreBody[] = [];
  const reefs: TerrainSemanticPolygon[] = [];
  const offset = options.waterOffset ?? 0.65;
  for (const feature of tile.water) {
    if (!feature.polygons?.length || options.waterFeatureStyle?.(feature)?.hidePolygons) continue;
    for (const polygon of feature.polygons ?? []) {
      yield* pauseWhenDue(clock);
      // Under the sea, which shows it (water-reef.ts).
      if (terrainReefInSea(polygon)) {
        reefs.push(polygon);
        continue;
      }
      const shape = shapeFromPolygon(polygon, context.tileSize);
      if (shape === undefined) continue;
      const geometry = new THREE.ShapeGeometry(shape);
      geometry.rotateX(-Math.PI / 2);
      const positions = geometry.getAttribute('position');
      const elevation = options.waterFeatureStyle?.(feature, { polygon, context })?.elevation;
      const fixedStage = elevation !== undefined && Number.isFinite(elevation);
      const height = terrainWaterSurfaceHeight(
        polygon,
        context,
        offset,
        options.seaLevel,
        elevation,
        feature.class,
      );
      const body = waters.length;
      const stage = terrainWaterStageOf(polygon);
      const span = stage?.span;
      const flow = fixedStage ? undefined : stage?.flow;
      const { tileSize } = context;
      waters.push({
        polygon,
        height,
        ...(flow !== undefined
          ? { heightAt: (x: number, z: number) => flow(x / tileSize, z / tileSize) + offset }
          : {}),
        fixedStage,
        ...(span !== undefined ? { span } : {}),
        sea:
          !fixedStage &&
          flow === undefined &&
          options.seaLevel !== undefined &&
          (stage?.sea === true || height === options.seaLevel + SEA_MARGIN + offset),
        ...(feature.class !== undefined ? { class: feature.class } : {}),
        ...(feature.subclass !== undefined ? { subclass: feature.subclass } : {}),
      });
      yield* pauseWhenDue(clock);
      // The water's ground openings, as its triangles merged into convex pieces: ground is cut
      // one convex opening at a time, and a river's 1,400 triangles held a tile's cut for 180 ms
      // of main thread. A river's merge is a slice of its own, after its triangulation. The
      // surface is laid on the same pieces (see WaterShoreSurfaceBuilder).
      const indices = geometry.index;
      const corners: [number, number][] = [];
      for (let v = 0; v < positions.count; v++)
        corners.push([positions.getX(v), positions.getZ(v)]);
      const triangles: [number, number, number][] = [];
      for (let i = 0; i + 2 < (indices?.count ?? positions.count); i += 3)
        triangles.push([
          indices?.getX(i) ?? i,
          indices?.getX(i + 1) ?? i + 1,
          indices?.getX(i + 2) ?? i + 2,
        ]);
      geometry.dispose();
      for (const piece of convexTrianglePieces(corners, triangles)) {
        shorelineBodies.push(body);
        shoreline.push(piece.map((v) => corners[v] as [number, number]));
      }
    }
  }
  if (waters.length === 0) return undefined;
  yield* pauseWhenDue(clock);
  const groundOffset = options.shorelineGroundOffset ?? options.landcoverOffset ?? 0.18;
  const { builtUp } = tile;
  const shore = new WaterShore(
    waters,
    context,
    groundOffset,
    tile.landcover,
    builtUp && ((u, v) => sampleTerrainBuiltUp(builtUp, u, v)),
    reefs,
  );
  const surface = new WaterShoreSurfaceBuilder(shore);
  for (const [index, piece] of shoreline.entries()) {
    yield* pauseWhenDue(clock);
    surface.addPiece(piece, shorelineBodies[index] as number);
  }
  const geometry = surface.geometry();
  if (geometry === undefined) return undefined;
  const shorelineLevels = shorelineBodies.map(
    (body, piece) =>
      (waters[body]?.heightAt === undefined
        ? surface.lowest[body]
        : surface.lowestOfPiece[piece]) as number,
  );
  const mesh = new THREE.Mesh(geometry, options.materials?.water ?? DEFAULT_WATER_MATERIAL);
  mesh.name = 'semantic:water';
  markTerrainWaterSurface(mesh);
  mesh.userData.shadowCaster = false;
  mesh.userData.shadowReceiver = false;
  mesh.renderOrder = 2;
  mesh.userData.terrainOwnedGeometry = true;
  mesh.userData.terrainWaterSurface = true;
  tagTerrainObject('water', mesh);
  setTerrainShorelineCutouts(mesh, shoreline, shorelineLevels);
  yield* pauseWhenDue(clock);
  // Its shores, for how deep a walker finds it (water-depth.ts).
  setTerrainWaterShores(mesh, shore.shores());
  yield* pauseWhenDue(clock);
  // Only where a host paints its banks: bare earth and stone stand as they stood.
  const wooded = options.bankColor === undefined ? undefined : woodedShore(tile, context.tileSize);
  const bankGeometry = buildTerrainWaterBanks(
    waters,
    context,
    groundOffset,
    shore,
    grownBankColor(tile, context, options),
    wooded,
  );
  if (bankGeometry) {
    const bank = new THREE.Mesh(bankGeometry, DEFAULT_WATER_BANK_MATERIAL);
    bank.name = 'semantic:water-banks';
    bank.userData.terrainOwnedGeometry = true;
    bank.userData.shadowCaster = false;
    bank.receiveShadow = true;
    // An authored bridge/landing may open the coarse bank without removing native water.
    // Ignore the water's own shoreline cutout so the bank still closes ordinary shores.
    markTerrainGroundSurface(bank, false);
    mesh.add(bank);
  }
  const wetSandGeometry = shore.wetSand();
  if (wetSandGeometry) {
    const wetSand = new THREE.Mesh(wetSandGeometry, DEFAULT_WET_SAND_MATERIAL);
    wetSand.name = 'semantic:wet-sand';
    wetSand.userData.terrainOwnedGeometry = true;
    wetSand.userData.shadowCaster = false;
    wetSand.receiveShadow = true;
    // Over the ground, the land cover and a beach's face, under the water.
    wetSand.renderOrder = 3;
    mesh.add(wetSand);
  }
  const bareShoreGeometry = shore.bareShore(undefined, wooded);
  if (bareShoreGeometry) {
    const bareShore = new THREE.Mesh(bareShoreGeometry, DEFAULT_BARE_SHORE_MATERIAL);
    bareShore.name = 'semantic:bare-shore';
    bareShore.userData.terrainOwnedGeometry = true;
    bareShore.userData.shadowCaster = false;
    bareShore.receiveShadow = true;
    bareShore.renderOrder = 3;
    mesh.add(bareShore);
  }
  return mesh;
}

/** Dispose only tile-owned generated geometry; shared style assets remain reusable. */
export function disposeTerrainSemanticObject(root: THREE.Object3D): void {
  root.traverse((object) => {
    const dispose = object.userData.disposeTerrainSurfaces as (() => void) | undefined;
    dispose?.();
  });
  disposeTerrainSurfaceObject(root);
  retireTerrainObjects(root);
}

/**
 * Default scalable semantic mesh adapter: instanced forest decorators, one combined road ribbon,
 * combined building extrusions, and a draped water mesh. Custom games can replace this renderer.
 */
export function createTerrainSemanticObject(
  tile: TerrainSemanticTile,
  context: TerrainPyramidTileLayerContext,
  options: TerrainSemanticMeshOptions = {},
): THREE.Group {
  assertTerrainSemanticTile(tile);
  const group = semanticGroup(context);
  finish(
    semanticObjectSteps(tile, context, options, group, {
      start: 0,
      ms: Number.POSITIVE_INFINITY,
    }),
  );
  return group;
}

function semanticGroup(context: TerrainPyramidTileLayerContext): THREE.Group {
  const group = new THREE.Group();
  group.name = `terrain-semantics:${context.address.level}/${context.address.x}/${context.address.z}`;
  return group;
}

/** createTerrainSemanticObject's parts, added to `group` in order, pausing between slices. */
function* semanticObjectSteps(
  tile: TerrainSemanticTile,
  context: TerrainPyramidTileLayerContext,
  options: TerrainSemanticMeshOptions,
  group: THREE.Group,
  clock: SliceClock,
): Generator<void, void> {
  if ((options.renderLandcover ?? true) && (options.renderLandcoverSurface ?? true)) {
    const landcover = createLandcoverSurface(tile, context, options);
    if (landcover !== undefined) group.add(landcover);
    yield* pauseWhenDue(clock);
  }
  if (options.renderLandcover ?? true) {
    addTrees(group, collectTrees(tile, context, options), options);
    yield* pauseWhenDue(clock);
  }
  if (options.renderWater ?? true) {
    const water = yield* waterMeshSteps(tile, context, options, clock);
    if (water !== undefined) group.add(water);
    const waterways = yield* waterwayMeshSteps(tile, context, options, clock);
    if (waterways !== undefined) group.add(waterways);
    yield* pauseWhenDue(clock);
  }
  if (options.renderTransportation ?? true) {
    group.add(
      options.surfaceRenderer?.createTile(tile, context) ??
        createTerrainSurfaceObject(tile, context, options.surfaces, options.materials?.road),
    );
    yield* pauseWhenDue(clock);
  }
  if (options.renderBuildings ?? true) {
    const buildings = yield* buildingMeshSteps(tile, context, options, clock);
    if (buildings !== undefined) group.add(buildings);
  }
}

/**
 * createTerrainSemanticObject a few milliseconds at a time: each slice runs through `run` (a
 * frame's admission, say), pausing between water polygons, footprints and the object's parts. A
 * harbor's water or a coarse tile's thousands of footprints, built in one go, held a frame
 * 11-19 ms. The same group as createTerrainSemanticObject's, or undefined once `context.signal`
 * aborts (with anything built so far disposed).
 */
export async function createTerrainSemanticObjectSliced(
  tile: TerrainSemanticTile,
  context: TerrainPyramidTileLayerContext,
  options: TerrainSemanticMeshOptions,
  run: <T>(slice: () => T) => Promise<T>,
  sliceMs = 2,
): Promise<THREE.Group | undefined> {
  assertTerrainSemanticTile(tile);
  const group = semanticGroup(context);
  const clock: SliceClock = { start: 0, ms: sliceMs };
  const steps = semanticObjectSteps(tile, context, options, group, clock);
  try {
    for (;;) {
      if (context.signal.aborted) {
        steps.return();
        disposeTerrainSemanticObject(group);
        return undefined;
      }
      const step = await run(() => {
        clock.start = performance.now();
        return steps.next();
      });
      if (step.done) return group;
    }
  } catch (error) {
    disposeTerrainSemanticObject(group);
    throw error;
  }
}

export interface DefaultTerrainSemanticRendererOptions extends TerrainSemanticMeshOptions {}

/** Reusable default renderer for createTerrainSemanticPyramidLayer. */
export function createDefaultTerrainSemanticRenderer(
  options: DefaultTerrainSemanticRendererOptions = {},
): TerrainSemanticTileRenderer {
  // With an admission queue, the object is built a slice per admitted job (see
  // createTerrainSemanticObjectSliced); without one, in one go.
  const build = (
    tile: TerrainSemanticTile,
    context: TerrainPyramidTileLayerContext,
    meshOptions: TerrainSemanticMeshOptions,
  ): Promise<THREE.Group | undefined> => {
    const admission = context.admission;
    if (admission === undefined)
      return Promise.resolve(createTerrainSemanticObject(tile, context, meshOptions));
    return createTerrainSemanticObjectSliced(tile, context, meshOptions, (slice) =>
      admission.run(slice, { signal: context.signal, label: 'semantic-object' }),
    );
  };
  return {
    async createTile(tile, context): Promise<THREE.Group | undefined> {
      if (!options.surfaceRenderer || options.renderTransportation === false)
        return build(tile, context, options);
      // Await surfaces before publishing the tile, preserving streaming backpressure and idle
      // semantics. Cancellation cannot leave an untracked placeholder in the scene.
      const surfaces = await options.surfaceRenderer.createTileAsync(tile, context);
      if (!surfaces) return undefined;
      try {
        const group = await build(tile, context, { ...options, renderTransportation: false });
        if (group === undefined) {
          options.surfaceRenderer.disposeTile(surfaces);
          return undefined;
        }
        group.add(surfaces);
        return group;
      } catch (error) {
        options.surfaceRenderer.disposeTile(surfaces);
        throw error;
      }
    },
    disposeTile: disposeTerrainSemanticObject,
  };
}
