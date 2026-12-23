/**
 * Building surfaces that share a few materials. The set's textures are layers of two arrays
 * (color with roughness, and relief), and what tells one surface from another is a row of a small
 * table: its layers, its color factor, its gloss. So one material draws all the walls, roofs and
 * trim of a building cell and another its glass, whatever they are made of; a cell's vertices
 * carry their row's number. Authored models keep a material per surface, each naming its row.
 *
 * A texture that finishes baking fills a layer and rewrites its rows: no material changes, so no
 * shader is ever built for it.
 *
 * WebGL only, where the context reads the compressed formats (`createMaterialLayers`); elsewhere
 * `createResolvedMaterialSet` makes a material for each surface. It also makes the few surfaces a
 * layer cannot hold: cutout screens, pixel art.
 *
 * Related: surface-grain.ts (what is finer than any of the textures), building-cells.ts (the
 * numbers' place in a cell), building-lod.ts (binds them),
 * materials.ts (the per-surface set, whose colors these rows match).
 */

import type { MaterialResolver } from '@bendyline/molen-client';
import { enableSnowCover } from '@bendyline/molen-client/snow';
import * as THREE from 'three';
import { surfaceMeanFactor, TEXTURED_SURFACE_MEAN } from '../kernel/distant-look';
import type { MaterialSlot } from '../kernel/types';
import {
  createResolvedMaterialSet,
  GLASS_IOR,
  GLASS_TINT_SCALE,
  type ResolvedMaterialSet,
  type ResolvedMaterialSetOptions,
  SLOT_ROUGHNESS,
} from './materials';
import { afterInclude, GRAIN, GRAIN_REPEATS, grainModel, grainShare } from './surface-grain';
import type { NumberedSurfaces } from './upload';

/** One growing texture array (the client's `TextureLayers`). */
export interface SurfaceTextureArray {
  readonly texture: THREE.Texture;
  readonly bytes: number;
  bytesWith(count: number): number;
  add(data: Uint8Array): Promise<number>;
  dispose(): void;
}

/** The arrays a layered set draws from, as the client's `createMaterialLayers` makes them. */
export interface SurfaceTextureLayers {
  /** Pixels along each side of a layer. */
  readonly size: number;
  readonly color: SurfaceTextureArray;
  readonly normal: SurfaceTextureArray;
}

/** Numbers vertices carry in one byte; rows above them belong to materials that name their own. */
const NUMBERED = 256;
const ROWS = 1024;
/** Texels per row: color factor and layer; roughness, metalness, relief layer, grain. */
const COLUMNS = 2;

/** In place of a row's grain: draw the texture untinted (an authored pane). */
const UNTINTED = -1;

/**
 * Every numbered surface, across all sets: a cell's vertices are numbered once, and the cell may
 * be drawn again later by another view's set.
 */
const numbers = new Map<string, number>();

function numberFor(slot: MaterialSlot, ref: string): number | undefined {
  const key = `${slot}\n${ref}`;
  let number = numbers.get(key);
  if (number === undefined && numbers.size < NUMBERED) {
    number = numbers.size;
    numbers.set(key, number);
  }
  return number;
}

/** A surface's textures, once baked. */
interface BakedSurface {
  color: number;
  normal: number;
  roughness: number;
  metalness: number;
}

/**
 * How a row colors its surface. `cell`: vertices carry the surface's mean, which its texture is
 * divided by. `model`: vertices tint the texture. `glass`: an authored pane, whose vertex colors
 * mean something else. `tinted`: a generated pane, its tone over `WINDOW_GLASS`.
 */
type RowKind = 'cell' | 'model' | 'glass' | 'tinted';

interface Row {
  index: number;
  kind: RowKind;
  slot: MaterialSlot;
  ref: string;
}

interface OwnedMaterial extends Row {
  material: THREE.MeshStandardMaterial;
}

const VERTEX = /* glsl */ `
  attribute float surface;
  uniform highp sampler2D surfaceTable;
  uniform float surfaceRow;
  flat varying highp vec4 vSurfaceColor;
  flat varying highp vec4 vSurfaceGloss;
  varying highp vec2 vSurfaceUv;
`;

// The numbers travel as signed bytes, 128 below themselves.
const VERTEX_MAIN = /* glsl */ `
  {
    int row = int((surfaceRow < 0.0 ? surface + 128.0 : surfaceRow) + 0.5);
    vSurfaceColor = texelFetch(surfaceTable, ivec2(0, row), 0);
    vSurfaceGloss = texelFetch(surfaceTable, ivec2(1, row), 0);
    vSurfaceUv = uv;
    #if defined(USE_COLOR) || defined(USE_COLOR_ALPHA)
      if (vSurfaceGloss.w < 0.0) vColor.rgb = vec3(1.0);
    #endif
  }
`;

const FRAGMENT = /* glsl */ `
  uniform sampler2DArray surfaceColors;
  uniform sampler2DArray surfaceNormals;
  // The grain's color and relief layers (-1 before they are in), and one over its mean.
  uniform vec3 surfaceGrain;
  flat varying highp vec4 vSurfaceColor;
  flat varying highp vec4 vSurfaceGloss;
  varying highp vec2 vSurfaceUv;

  // Three's getTangentFrame, which it defines only for a material with a normal map of its own.
  mat3 surfaceFrame(vec3 eye, vec3 up, vec2 at) {
    vec3 q0 = dFdx(eye);
    vec3 q1 = dFdy(eye);
    vec2 st0 = dFdx(at);
    vec2 st1 = dFdy(at);
    vec3 q1perp = cross(q1, up);
    vec3 q0perp = cross(up, q0);
    vec3 t = q1perp * st0.x + q0perp * st1.x;
    vec3 b = q1perp * st0.y + q0perp * st1.y;
    float det = max(dot(t, t), dot(b, b));
    float scale = det == 0.0 ? 0.0 : inversesqrt(det);
    return mat3(t * scale, b * scale, up);
  }
`;

// The layer is the same across a triangle, so the derivatives a texture takes are defined.
const FRAGMENT_COLOR = /* glsl */ `
  vec4 surfaceTexel = vec4(1.0);
  if (vSurfaceColor.w >= 0.0)
    surfaceTexel = texture(surfaceColors, vec3(vSurfaceUv, vSurfaceColor.w));
  diffuseColor.rgb *= surfaceTexel.rgb * vSurfaceColor.rgb;
  // Grain, where its texels are not far under a pixel. It averages 1: a wall keeps its color.
  vec2 grainUv = vSurfaceUv * ${GRAIN_REPEATS.toFixed(1)};
  vec2 grainSpan = fwidth(grainUv) * float(textureSize(surfaceColors, 0).x);
  float grain = surfaceGrain.x < 0.0
    ? 0.0 : vSurfaceGloss.w * (1.0 - smoothstep(2.0, 7.0, max(grainSpan.x, grainSpan.y)));
  if (grain > 0.0)
    diffuseColor.rgb *= mix(
      1.0, texture(surfaceColors, vec3(grainUv, surfaceGrain.x)).r * surfaceGrain.z, grain);
`;

const FRAGMENT_NORMAL = /* glsl */ `
  if (vSurfaceGloss.z >= 0.0 || grain > 0.0) {
    vec3 relief = vec3(0.0);
    if (vSurfaceGloss.z >= 0.0)
      relief.xy = texture(surfaceNormals, vec3(vSurfaceUv, vSurfaceGloss.z)).xy * 2.0 - 1.0;
    if (grain > 0.0)
      relief.xy += (texture(surfaceNormals, vec3(grainUv, surfaceGrain.y)).xy * 2.0 - 1.0) * grain;
    relief.z = sqrt(saturate(1.0 - dot(relief.xy, relief.xy)));
    mat3 frame = surfaceFrame(-vViewPosition, normal, vSurfaceUv);
    #ifdef DOUBLE_SIDED
      frame[0] *= faceDirection;
      frame[1] *= faceDirection;
    #endif
    normal = normalize(frame * relief);
  }
`;

export interface LayeredMaterialSet extends ResolvedMaterialSet {
  numbered: NumberedSurfaces;
  /**
   * Give an opaque material of an authored model the fine grain this set's walls have close by
   * (surface-grain.ts). Smooth, metal and relief-mapped ones are left as they are. The material
   * must not outlive the set.
   */
  grainModel(material: THREE.MeshStandardMaterial): void;
}

/**
 * A material set (see `createResolvedMaterialSet`) whose surfaces are layers of `layers`, which
 * it owns from here on. Always progressive: a surface shows its flat color until its layer is in.
 */
export function createLayeredMaterialSet(
  resolver: MaterialResolver,
  layers: SurfaceTextureLayers,
  options: Omit<ResolvedMaterialSetOptions, 'progressive'> = {},
): LayeredMaterialSet {
  const limit = options.concurrency ?? Infinity;
  if (!(limit > 0) || (limit !== Infinity && !Number.isInteger(limit)))
    throw new Error('Material concurrency must be positive');
  const budget = options.maxTextureBytes ?? Infinity;
  if (!(budget > 0)) throw new Error('Material texture budget must be positive');
  const layerBytes = (): number => layers.color.bytes + layers.normal.bytes;
  // What a layer cannot hold, and flat colors. Its textures come out of the same budget.
  const own = createResolvedMaterialSet(resolver, {
    ...options,
    progressive: true,
    prepareOnUse: false,
    get maxTextureBytes() {
      return Math.max(1, budget - layerBytes());
    },
  });

  const table = new THREE.DataTexture(
    new Float32Array(COLUMNS * ROWS * 4),
    COLUMNS,
    ROWS,
    THREE.RGBAFormat,
    THREE.FloatType,
  );
  table.name = 'worldgen:surfaces';
  const uniforms = {
    surfaceTable: { value: table },
    surfaceColors: { value: layers.color.texture },
    surfaceNormals: { value: layers.normal.texture },
    surfaceGrain: { value: new THREE.Vector3(-1, -1, 1) },
  };

  const baked = new Map<string, BakedSurface>();
  const failures = new Map<string, string>();
  /** Baked, or left flat for good: over the budget. */
  const settled = new Set<string>();
  /** Refs that no layer can hold: `own` draws them. */
  const separate = new Set<string>();
  const pending = new Map<string, Promise<void>>();
  const rowsOf = new Map<string, Row[]>();
  const numberedRows = new Set<number>();
  const models = new Map<string, OwnedMaterial>();
  let ownRows = NUMBERED;
  let disposed = false;

  const grainOf = ({ kind, slot }: Row, { roughness, metalness }: BakedSurface): number => {
    // An authored pane shows its texture untinted; its flat stand-in was its vertex color.
    if (slot === 'window') return kind === 'glass' ? UNTINTED : 0;
    return grainShare(roughness, metalness);
  };
  const write = (row: Row): void => {
    const surface = baked.get(row.ref);
    const { slot, kind } = row;
    let color: readonly [number, number, number] = [1, 1, 1];
    if (surface === undefined) {
      // As bright as the texture to come. A cell's vertices are already.
      if (kind !== 'cell')
        color = [TEXTURED_SURFACE_MEAN, TEXTURED_SURFACE_MEAN, TEXTURED_SURFACE_MEAN];
    } else {
      if (kind === 'tinted' || (kind === 'cell' && slot === 'window')) color = GLASS_TINT_SCALE;
      if (kind === 'cell') {
        const mean = surfaceMeanFactor(slot, row.ref);
        color = [color[0] / mean[0], color[1] / mean[1], color[2] / mean[2]];
      }
    }
    table.image.data?.set(
      [
        ...color,
        surface?.color ?? -1,
        surface?.roughness ?? SLOT_ROUGHNESS[slot],
        surface?.metalness ?? (slot === 'window' ? 0.1 : 0),
        surface?.normal ?? -1,
        surface === undefined ? 0 : grainOf(row, surface),
      ],
      row.index * COLUMNS * 4,
    );
    table.needsUpdate = true;
  };
  const addRow = <T extends Row>(row: T): T => {
    const rows = rowsOf.get(row.ref);
    if (rows === undefined) rowsOf.set(row.ref, [row]);
    else rows.push(row);
    write(row);
    return row;
  };

  /** Have `material` read its color, gloss and relief from the table and arrays. */
  const layered = <T extends THREE.MeshStandardMaterial>(material: T, row: number): T => {
    const previous = material.onBeforeCompile.bind(material);
    const previousKey = material.customProgramCacheKey.bind(material);
    material.onBeforeCompile = (shader, renderer): void => {
      previous(shader, renderer);
      Object.assign(shader.uniforms, uniforms, { surfaceRow: { value: row } });
      shader.vertexShader = `${VERTEX}\n${afterInclude(shader.vertexShader, 'color_vertex', VERTEX_MAIN)}`;
      let fragment = afterInclude(shader.fragmentShader, 'map_fragment', FRAGMENT_COLOR);
      fragment = afterInclude(
        fragment,
        'roughnessmap_fragment',
        'roughnessFactor = vSurfaceGloss.x * surfaceTexel.a;',
      );
      fragment = afterInclude(
        fragment,
        'metalnessmap_fragment',
        'metalnessFactor = vSurfaceGloss.y;',
      );
      fragment = afterInclude(fragment, 'normal_fragment_maps', FRAGMENT_NORMAL);
      shader.fragmentShader = `${FRAGMENT}\n${fragment}`;
    };
    material.customProgramCacheKey = (): string => `${previousKey()}|worldgen-surface@1`;
    return material;
  };
  const opaque = (row: number, slot: MaterialSlot): THREE.MeshStandardMaterial => {
    const material = layered(new THREE.MeshStandardMaterial({ vertexColors: true }), row);
    options.decorate?.(material, slot);
    return enableSnowCover(material);
  };
  const glazed = (row: number): THREE.MeshPhysicalMaterial => {
    const material = new THREE.MeshPhysicalMaterial({ vertexColors: true, ior: GLASS_IOR });
    // Panes reflect the street in view, where the renderer has that on (molen-client's
    // screen-reflections.ts).
    material.userData.molenScreenReflections = { clear: 0.3, within: 80 };
    return layered(material, row);
  };

  let sharedOpaque: THREE.MeshStandardMaterial | undefined;
  let sharedGlass: THREE.MeshPhysicalMaterial | undefined;
  const numbered: NumberedSurfaces = {
    numberOf(slot, ref) {
      // A flat pane has no reflection of its own to speak of: the flat set's material draws it.
      if (disposed || (slot === 'window' && ref.startsWith('palette:'))) return undefined;
      const index = numberFor(slot, ref);
      if (index === undefined || numberedRows.has(index)) return index;
      numberedRows.add(index);
      addRow({ index, kind: 'cell', slot, ref });
      if (options.prepareOnUse) void prepare([ref]);
      return index;
    },
    materialFor(slot) {
      if (slot === 'window') {
        if (sharedGlass === undefined) {
          sharedGlass = glazed(-1);
          sharedGlass.name = 'worldgen:surfaces:glass';
        }
        return sharedGlass;
      }
      if (sharedOpaque === undefined) {
        sharedOpaque = opaque(-1, 'wall');
        sharedOpaque.name = 'worldgen:surfaces';
      }
      return sharedOpaque;
    },
  };

  /** A material of one surface's own, for meshes whose vertices carry no numbers. */
  const ownMaterial = (kind: RowKind, slot: MaterialSlot, ref: string): THREE.Material => {
    if (disposed || ref.startsWith('palette:'))
      return kind === 'cell' ? own.meanColoredMaterialFor(slot, ref) : own.materialFor(slot, ref);
    // Slots differ only in the flat color shown before the bake, or in their mean.
    const key = `${kind}\n${kind === 'cell' ? slot : ''}\n${ref}`;
    let entry = models.get(key);
    if (entry === undefined) {
      if (ownRows >= ROWS) return own.materialFor(slot, ref);
      const index = ownRows++;
      const material = slot === 'window' ? glazed(index) : opaque(index, slot);
      material.name = `worldgen:${ref}${kind === 'model' ? '' : `:${kind}`}`;
      entry = addRow({ index, kind, slot, ref, material });
      models.set(key, entry);
      if (separate.has(ref)) void separateMaterial(entry);
    }
    if (options.prepareOnUse) void prepare([ref]);
    return entry.material;
  };

  /** Turn a material handed out already into the one `own` made for a surface with no layer. */
  async function separateMaterial({ material, slot, ref }: OwnedMaterial): Promise<void> {
    const source = own.materialFor(slot, ref) as THREE.MeshStandardMaterial;
    await options.prepareChange?.(material, source);
    if (disposed) return;
    const { name } = material;
    material.copy(source);
    material.name = name;
    material.onBeforeCompile = source.onBeforeCompile;
    material.customProgramCacheKey = source.customProgramCacheKey;
    material.needsUpdate = true;
  }

  async function prepareOne(ref: string): Promise<void> {
    if (layerBytes() + (own.textureBytes ?? 0) > budget) {
      settled.add(ref);
      return;
    }
    const surface = await resolver.bakeSurface(ref, layers.size);
    if (disposed) return;
    if (surface === undefined) {
      separate.add(ref);
      await own.prepare([ref]);
      const reason = own.failures.get(ref);
      if (reason !== undefined) throw new Error(reason);
      await Promise.all([...models.values()].filter((e) => e.ref === ref).map(separateMaterial));
      settled.add(ref);
      return;
    }
    const added = surface.normal === undefined ? 0 : 1;
    const bytes =
      layers.color.bytesWith(1) + layers.normal.bytesWith(added) + (own.textureBytes ?? 0);
    settled.add(ref);
    if (bytes > budget) return;
    const [color, normal] = await Promise.all([
      layers.color.add(surface.color),
      surface.normal === undefined ? -1 : layers.normal.add(surface.normal),
    ]);
    if (disposed) return;
    const { roughness, metalness } = surface;
    baked.set(ref, { color, normal, roughness, metalness });
    for (const row of rowsOf.get(ref) ?? []) write(row);
    void addGrain();
  }

  let grainAsked = false;
  /** The grain comes with the first texture, or the first model: before, nothing wants it. */
  async function addGrain(): Promise<void> {
    if (grainAsked) return;
    grainAsked = true;
    try {
      const surface = await resolver.bakeSurface(GRAIN, layers.size);
      if (disposed || surface?.normal === undefined) return;
      const bytes = layers.color.bytesWith(1) + layers.normal.bytesWith(1);
      if (bytes + (own.textureBytes ?? 0) > budget) return;
      const [color, normal] = await Promise.all([
        layers.color.add(surface.color),
        layers.normal.add(surface.normal),
      ]);
      if (!disposed) uniforms.surfaceGrain.value.set(color, normal, 1 / surface.mean[0]);
    } catch (error) {
      // Walls only go without it.
      if (!disposed) console.warn(`[molen] surface grain: ${(error as Error).message}`);
    }
  }

  let baking = 0;
  const waiters: Array<() => void> = [];
  async function inTurn(ref: string): Promise<void> {
    if (baking >= limit) await new Promise<void>((resolve) => waiters.push(resolve));
    else baking++;
    try {
      if (!disposed) await prepareOne(ref);
    } catch (error) {
      if (!disposed) failures.set(ref, (error as Error).message);
    } finally {
      const next = waiters.shift();
      if (next) next();
      else baking--;
    }
  }

  function prepare(refs: readonly string[]): Promise<void> {
    if (disposed) return Promise.resolve();
    const waits: Promise<void>[] = refs.length > 0 ? [] : [...pending.values()];
    for (const ref of refs) {
      if (ref.startsWith('palette:') || settled.has(ref) || failures.has(ref)) continue;
      let wait = pending.get(ref);
      if (wait === undefined) {
        wait = inTurn(ref).finally(() => pending.delete(ref));
        pending.set(ref, wait);
      }
      waits.push(wait);
    }
    return Promise.all(waits).then(() => undefined);
  }

  return {
    numbered,
    failures,
    get textureBytes() {
      return disposed ? 0 : layerBytes() + (own.textureBytes ?? 0);
    },
    prepare,
    materialFor: (slot, ref) => ownMaterial(slot === 'window' ? 'glass' : 'model', slot, ref),
    generatedMaterialFor: (slot, ref) =>
      ownMaterial(slot === 'window' ? 'tinted' : 'model', slot, ref),
    meanColoredMaterialFor: (slot, ref) => ownMaterial('cell', slot, ref),
    grainModel(material) {
      if (disposed || !grainModel(material, uniforms)) return;
      void addGrain();
    },
    dispose(): void {
      if (disposed) return;
      disposed = true;
      for (const { material } of models.values()) material.dispose();
      models.clear();
      sharedOpaque?.dispose();
      sharedGlass?.dispose();
      table.dispose();
      layers.color.dispose();
      layers.normal.dispose();
      rowsOf.clear();
      baked.clear();
      own.dispose();
    },
  };
}
