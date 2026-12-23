/**
 * Street and land cover meshes in parts, each with coarser versions for a view from farther off,
 * made off the main thread where the mesh is built (molen-client's `RENDER_PARTS`).
 *
 * A finest tile's sidewalks and curbs are about 100,000 triangles, its roads 40,000 and its land
 * cover 60,000: bands cut along the ground grid and every few meters of their length, all drawn
 * from a kilometer up as from the curb. The renderer draws the parts in sight, each at the coarsest
 * version that strays from the mesh as built by less than a pixel. Over central Osaka the first
 * version holds half the sidewalks' triangles and under a third of the land cover's; the second
 * starts at about 800 m (2026-12-22).
 *
 * Every version is made of the mesh's own vertices, so it costs index memory and no more. Heights
 * are held closer than the rest: paint lies 2.5 cm over the road, a road 14 cm over land cover, and
 * a version that sank under what it lies on would show through in patches however far off.
 *
 * A raised road's structure also casts, and has versions for shadow maps alone. They keep its shape
 * and none of its shading, so its hard edges, which hold a version to look at, come down with the
 * rest: a city tile's 54,000 triangles are 9,000 in a flying view's map and 1,700 in the far one.
 *
 * The simplifier is meshoptimizer's, handed in by the worker's entry (`TerrainMeshSimplifier`):
 * without one, meshes are drawn as built.
 *
 * Related: surface-worker.ts, landcover-worker.ts and elevation-worker.ts (openings cut into these
 * meshes) call this; molen-client's three/hidden-culling.ts chooses what to draw.
 */
import {
  partitionIndex,
  RENDER_PARTS,
  type RenderLevel,
  type RenderParts,
  type ShadowLevel,
} from '@bendyline/molen-client/instancing';
import * as THREE from 'three';
import { compactScale, isCompactAttribute } from './compact-attributes';

type SimplifierFlag = 'ErrorAbsolute' | 'Sparse' | 'Prune';

/** What this uses of meshoptimizer's `MeshoptSimplifier`: a worker's entry passes that. */
export interface TerrainMeshSimplifier {
  readonly supported: boolean;
  readonly ready: Promise<void>;
  simplifyWithAttributes(
    indices: Uint32Array,
    positions: Float32Array,
    positionStride: number,
    attributes: Float32Array,
    attributeStride: number,
    weights: number[],
    lock: Uint8Array | null,
    targetIndexCount: number,
    targetError: number,
    flags?: SimplifierFlag[],
  ): [indices: Uint32Array, error: number];
  /** With both of these, meshes that cast get versions for shadow maps alone. */
  simplify?(
    indices: Uint32Array,
    positions: Float32Array,
    positionStride: number,
    targetIndexCount: number,
    targetError: number,
    flags?: SimplifierFlag[],
  ): [indices: Uint32Array, error: number];
  generatePositionRemap?(positions: Float32Array, positionStride: number): Uint32Array;
}

/** How far a version may stray: across the ground, and in height, meters. */
interface Tolerance {
  error: number;
  height: number;
}

const LEVELS: readonly Tolerance[] = [
  { error: 0.1, height: 0.012 },
  { error: 0.4, height: 0.03 },
];
/** What the mesh as built may lose: faces of the ground grid that lie in one plane. */
const LOSSLESS: Tolerance = { error: 0.01, height: 0.004 };
/**
 * How far a shadow map's versions may stray, meters: for the texels of a flying view's map, and for
 * the far map's (2 to 4.5 m). A street's map (8 to 14 cm) draws the parts of the mesh it can see: a
 * version for its texels kept two thirds of the triangles or more.
 */
const SHADOW_LEVELS: readonly number[] = [0.25, 1.5];
/** A version is worth its index when it holds less than this share of the triangles before it. */
const WORTHWHILE = 0.85;

/**
 * What a unit of each attribute counts as, in meters of error: a normal turned by a radian as
 * much as 5 cm. `surfaceDetail` is a band's coordinates in meters, its kind and its stroke, which
 * are read for joints and wear too fine to see from where a coarser version is drawn.
 */
const WEIGHTS: Readonly<Record<string, readonly number[]>> = {
  normal: [0.05, 0.05, 0.05],
  color: [0.3, 0.3, 0.3],
  surfaceDetail: [0.001, 0.005, 0.02, 0.01],
  landcoverBlend: [0.1, 0.1, 0.1, 0.1],
  landcoverDetail: [0.1, 0.1],
  agricultureSoil: [0.1, 0.1, 0.1],
  agricultureRows: [0.05, 0.05, 0.05, 0.05],
};

const simplifiers = new WeakMap<TerrainMeshSimplifier, 'ready' | 'failed'>();

/**
 * Call `use` with the simplifier once it can be used, or with undefined when it cannot be (no
 * WebAssembly, or not allowed to compile it): at once when that is known, else when it is.
 */
export function withTerrainMeshSimplifier(
  simplifier: TerrainMeshSimplifier | undefined,
  use: (simplifier: TerrainMeshSimplifier | undefined) => void,
): void {
  if (simplifier === undefined || !simplifier.supported) {
    use(undefined);
    return;
  }
  const known = simplifiers.get(simplifier);
  if (known !== undefined) {
    use(known === 'ready' ? simplifier : undefined);
    return;
  }
  simplifier.ready.then(
    () => {
      simplifiers.set(simplifier, 'ready');
      use(simplifier);
    },
    () => {
      simplifiers.set(simplifier, 'failed');
      use(undefined);
    },
  );
}

/** Every weighted attribute of `geometry`, side by side, as the shader reads them. */
function weighted(geometry: THREE.BufferGeometry): {
  values: Float32Array;
  weights: number[];
} {
  const read = Object.entries(geometry.attributes).flatMap(([name, attribute]) => {
    const weights = WEIGHTS[name];
    if (weights === undefined || !(attribute instanceof THREE.BufferAttribute)) return [];
    if (attribute.normalized && !isCompactAttribute(attribute)) return [];
    const scale = attribute.normalized ? 1 / compactScale(attribute.array) : 1;
    return [{ array: attribute.array, size: attribute.itemSize, weights, scale }];
  });
  const weights = read.flatMap((attribute) => attribute.weights);
  const stride = weights.length;
  const count = (geometry.getAttribute('position') as THREE.BufferAttribute).count;
  const values = new Float32Array(count * stride);
  let offset = 0;
  for (const { array, size, weights: own, scale } of read) {
    const used = Math.min(size, own.length);
    for (let v = 0; v < count; v++)
      for (let c = 0; c < used; c++)
        values[v * stride + offset + c] = (array[v * size + c] as number) * scale;
    offset += own.length;
  }
  return { values, weights };
}

/** Keep only the vertices `index` uses, in the order it first uses them; `index` is rewritten. */
function dropUnusedVertices(geometry: THREE.BufferGeometry, index: Uint32Array): void {
  const count = (geometry.getAttribute('position') as THREE.BufferAttribute).count;
  const moved = new Int32Array(count).fill(-1);
  let used = 0;
  for (let i = 0; i < index.length; i++) {
    const vertex = index[i] as number;
    if (moved[vertex] === -1) moved[vertex] = used++;
    index[i] = moved[vertex] as number;
  }
  if (used === count) {
    // The new order is as good as the old, but not worth a copy: put the old numbers back.
    const old = new Uint32Array(count);
    for (let v = 0; v < count; v++) old[moved[v] as number] = v;
    for (let i = 0; i < index.length; i++) index[i] = old[index[i] as number] as number;
    return;
  }
  for (const [name, attribute] of Object.entries(geometry.attributes)) {
    const { array, itemSize, normalized } = attribute as THREE.BufferAttribute;
    const ArrayType = array.constructor as new (length: number) => THREE.TypedArray;
    const kept = new ArrayType(used * itemSize);
    for (let v = 0; v < count; v++) {
      const to = moved[v] as number;
      if (to < 0) continue;
      for (let c = 0; c < itemSize; c++)
        kept[to * itemSize + c] = array[v * itemSize + c] as number;
    }
    geometry.setAttribute(name, new THREE.BufferAttribute(kept, itemSize, normalized));
  }
}

export interface TerrainMeshLevelOptions {
  /**
   * Also draw the mesh as built with fewer triangles where that changes nothing to see (a
   * centimeter at most), and drop the vertices that leaves unused: for land cover, whose
   * areas are cut along every line of a ground grid that is flat over most of a city.
   */
  lossless?: boolean;
  /** Add versions for shadow maps alone: for a raised road's structure, which casts. */
  shadow?: boolean;
}

/**
 * Runs of whole triangles that keep the shape of `built` to within each of SHADOW_LEVELS. A box has
 * three vertices at a corner, one for each face's normal, and the simplifier moves none of them;
 * depth needs one, and with one the box comes down with the rest of the deck.
 */
function shadowVersions(
  built: Uint32Array,
  positions: Float32Array,
  simplifier: TerrainMeshSimplifier,
): { error: number; index: Uint32Array }[] {
  if (simplifier.simplify === undefined || simplifier.generatePositionRemap === undefined)
    return [];
  const first = simplifier.generatePositionRemap(positions, 3);
  let source = built.map((vertex) => first[vertex] as number);
  const versions: { error: number; index: Uint32Array }[] = [];
  let strayed = 0;
  for (const error of SHADOW_LEVELS) {
    // Each from the one before, which is less work, with what is left of its error.
    const [index] = simplifier.simplify(source, positions, 3, 0, error - strayed, [
      'ErrorAbsolute',
      // Leaves the vertices `source` does not use out of account: they would hold the others.
      'Sparse',
      'Prune',
    ]);
    if (index.length > source.length * WORTHWHILE) continue;
    versions.push({ error, index });
    source = index as Uint32Array<ArrayBuffer>;
    strayed = error;
  }
  return versions;
}

/**
 * Put an indexed mesh in parts and give them their coarser versions, in place: its index holds the
 * mesh as built, then each version, and its draw range the first alone. Undefined for a mesh too
 * small to part, which is left as it was.
 */
export function levelTerrainMesh(
  geometry: THREE.BufferGeometry,
  simplifier: TerrainMeshSimplifier,
  options: TerrainMeshLevelOptions = {},
): RenderParts | undefined {
  const position = geometry.getAttribute('position');
  if (
    geometry.index === null ||
    geometry.groups.length > 0 ||
    !(position instanceof THREE.BufferAttribute) ||
    !(position.array instanceof Float32Array) ||
    position.itemSize !== 3 ||
    Object.values(geometry.attributes).some((a) => !(a instanceof THREE.BufferAttribute))
  )
    return undefined;
  let built = Uint32Array.from(geometry.index.array);
  const cut = partitionIndex(built, position.array, 3);
  if (cut === undefined) return undefined;
  let starts = cut.starts;
  let source = weighted(geometry);
  /** Every part simplified on its own, and where each lands. */
  const simplified = ({
    error,
    height,
  }: Tolerance): { index: Uint32Array; starts: Uint32Array } => {
    // Heights are stretched, so that one bound holds both.
    const positions = new Float32Array(
      (geometry.getAttribute('position') as THREE.BufferAttribute).array,
    );
    for (let i = 1; i < positions.length; i += 3)
      positions[i] = (positions[i] as number) * (error / height);
    const runs: Uint32Array[] = [];
    const at = new Uint32Array(starts.length);
    for (let part = 0; part + 1 < starts.length; part++) {
      const [run] = simplifier.simplifyWithAttributes(
        built.slice(starts[part], starts[part + 1]),
        positions,
        3,
        source.values,
        source.weights.length,
        source.weights,
        null,
        0,
        error,
        ['ErrorAbsolute', 'Sparse', 'Prune'],
      );
      runs.push(run);
      at[part + 1] = (at[part] as number) + run.length;
    }
    const index = new Uint32Array(at[runs.length] as number);
    runs.forEach((run, part) => {
      index.set(run, at[part]);
    });
    return { index, starts: at };
  };
  if (options.lossless === true) {
    const flat = simplified(LOSSLESS);
    built = flat.index as Uint32Array<ArrayBuffer>;
    starts = flat.starts;
    dropUnusedVertices(geometry, built);
    source = weighted(geometry);
  }
  const versions = [built];
  const levels: RenderLevel[] = [];
  let length = built.length;
  for (const tolerance of LEVELS) {
    const version = simplified(tolerance);
    if (version.index.length > (versions.at(-1) as Uint32Array).length * WORTHWHILE) continue;
    versions.push(version.index as Uint32Array<ArrayBuffer>);
    const from = length;
    levels.push({ error: tolerance.error, starts: version.starts.map((start) => start + from) });
    length += version.index.length;
  }
  const { array, count } = geometry.getAttribute('position') as THREE.BufferAttribute;
  const shadow: ShadowLevel[] = [];
  if (options.shadow === true)
    for (const { error, index } of shadowVersions(built, array as Float32Array, simplifier)) {
      versions.push(index as Uint32Array<ArrayBuffer>);
      shadow.push({ error, start: length, count: index.length });
      length += index.length;
    }
  const index = count > 65535 ? new Uint32Array(length) : new Uint16Array(length);
  let at = 0;
  for (const version of versions) {
    index.set(version, at);
    at += version.length;
  }
  geometry.setIndex(new THREE.BufferAttribute(index, 1));
  const parts: RenderParts = {
    boxes: cut.boxes,
    starts,
    ...(levels.length > 0 ? { levels } : {}),
    ...(shadow.length > 0 ? { shadow } : {}),
  };
  setTerrainMeshParts(geometry, parts);
  return parts;
}

/** State a mesh's parts on it (they cross from a worker beside its arrays). */
export function setTerrainMeshParts(geometry: THREE.BufferGeometry, parts: RenderParts): void {
  geometry.userData[RENDER_PARTS] = parts;
  geometry.setDrawRange(0, parts.starts[parts.starts.length - 1] as number);
}
