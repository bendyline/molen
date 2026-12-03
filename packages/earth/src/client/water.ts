import type { WaterSample } from '@bendyline/molen-kernel/boats';
import type { WaterSettings } from '@bendyline/molen-schema';
import {
  TERRAIN_WATER_SHORE_REACH,
  type TerrainWaterShores,
  taggedTerrainObjects,
  terrainWaterShoreDepth,
  terrainWaterShores,
} from '@bendyline/molen-terrain/client';
import * as THREE from 'three';

/** Water a walker finds at a point (see `EarthWater.sampleWalker`). */
export interface EarthWalkerWater {
  /** The surface, world meters. */
  height: number;
  /**
   * How deep the bed is under the surface, meters, for map water, whose ground is cut away: it
   * shelves from the shore, so narrow water is waded and wide water swum (the terrain's
   * `terrainWaterShoreDepth`); Infinity in open water. Undefined where the bed is real geometry:
   * a model's pool, or the ground under a stream drawn as a ribbon.
   */
  depth?: number;
  /** A body of water, or a stream drawn as a ribbon (waded on the ground beneath it). */
  kind: 'area' | 'waterway';
}

interface WaterMesh {
  mesh: THREE.Mesh;
  bounds: THREE.Box3;
  /** Its tile's shores (map water only), and the root frame to the tile's metres. */
  shores?: TerrainWaterShores;
  toTile?: THREE.Matrix4;
}

/** Whether `object` is attached under `root` with it and every object between them visible. */
export function shownUnder(object: THREE.Object3D, root: THREE.Object3D): boolean {
  for (let cursor: THREE.Object3D | null = object; cursor !== null; cursor = cursor.parent) {
    if (!cursor.visible) return false;
    if (cursor === root) return true;
  }
  return false;
}

/** Mild coastal chop; hosts can supply calm water, different swells, and currents. */
export const EARTH_WATER_CONDITIONS: WaterSettings = {
  waves: [
    { amplitude: 0.18, wavelength: 24, direction: 0.7, speed: 4.5 },
    { amplitude: 0.07, wavelength: 11, direction: -0.4, speed: 2.8 },
  ],
  current: [0, 0],
};
/**
 * Water coverage and datum from the very meshes the terrain draws, including lakes at altitude.
 * Render transforms may use a floating origin; input/output remain absolute metric coordinates.
 * DEM height is not bathymetry, so no depth is taken from it: boats get none, and a walker gets
 * a bed made up from the distance to the shore (`sampleWalker`).
 */
export class EarthWater {
  private meshes: WaterMesh[] = [];
  /** Streams drawn as ribbons: water to a walker (who wades them), never to a boat. */
  private ribbons: WaterMesh[] = [];
  private readonly ray = new THREE.Raycaster();
  private readonly point = new THREE.Vector3();
  private readonly inverse = new THREE.Matrix4();
  /** The mesh the last `surface` call's height came from. */
  private source: WaterMesh | undefined;
  constructor(
    private readonly root: THREE.Object3D,
    private readonly ground: (x: number, z: number) => number | undefined,
  ) {}
  sync(): void {
    this.meshes = [];
    this.ribbons = [];
    // Each water mesh's own chain only: refreshing the whole tree recomposed every resident
    // tile's matrices, hidden ones too, five times a second.
    this.root.updateWorldMatrix(true, false);
    const inverse = new THREE.Matrix4().copy(this.root.matrixWorld).invert();
    // The water surfaces the terrain tagged, shown under this root: walking the whole visible
    // scene for them, five times a second, was milliseconds a pass over a town.
    for (const [tag, list] of [
      ['water', this.meshes],
      ['waterway', this.ribbons],
    ] as const)
      for (const object of taggedTerrainObjects(tag)) {
        if (!(object as THREE.Mesh).isMesh || !shownUnder(object, this.root)) continue;
        const mesh = object as THREE.Mesh;
        mesh.updateWorldMatrix(true, false);
        // Water geometry does not change once built; a replaced geometry brings its own box.
        if (mesh.geometry.boundingBox === null) mesh.geometry.computeBoundingBox();
        const placement = new THREE.Matrix4().multiplyMatrices(inverse, mesh.matrixWorld);
        const bounds = mesh.geometry.boundingBox?.clone().applyMatrix4(placement);
        if (!bounds) continue;
        const shores = terrainWaterShores(mesh);
        list.push(
          shores === undefined
            ? { mesh, bounds }
            : { mesh, bounds, shores, toTile: placement.clone().invert() },
        );
      }
  }
  sample(x: number, z: number): WaterSample | null | undefined {
    const height = this.surface(this.meshes, x, z);
    return height !== undefined ? { height } : this.ground(x, z) === undefined ? undefined : null;
  }
  /**
   * Water as a walker finds it: map and model water with the depth of map water's made-up bed
   * (see `EarthWalkerWater`), and where there is none, a stream's ribbon. Boats keep to `sample`,
   * which has no depth (they would ground on a shelving shore) and no streams.
   */
  sampleWalker(x: number, z: number): EarthWalkerWater | null | undefined {
    const height = this.surface(this.meshes, x, z);
    if (height !== undefined) {
      // A model's pool has a real floor; map water's bed is made up from its shores, the nearest of
      // which can lie in the next tile.
      if (this.source?.shores === undefined) return { height, kind: 'area' };
      let depth = Number.POSITIVE_INFINITY;
      const reach = TERRAIN_WATER_SHORE_REACH;
      for (const { mesh, bounds, shores, toTile } of this.meshes) {
        if (
          shores === undefined ||
          toTile === undefined ||
          x < bounds.min.x - reach ||
          x > bounds.max.x + reach ||
          z < bounds.min.z - reach ||
          z > bounds.max.z + reach ||
          !this.attached(mesh)
        )
          continue;
        const local = this.point.set(x, 0, z).applyMatrix4(toTile);
        depth = Math.min(depth, terrainWaterShoreDepth(shores, local.x, local.z));
      }
      return { height, depth, kind: 'area' };
    }
    const ribbon = this.surface(this.ribbons, x, z);
    if (ribbon !== undefined) return { height: ribbon, kind: 'waterway' };
    return this.ground(x, z) === undefined ? undefined : null;
  }
  /** Whether a listed mesh is still attached and shown under the root (tiles can be evicted). */
  private attached(mesh: THREE.Object3D): boolean {
    let ancestor: THREE.Object3D | null = mesh;
    while (ancestor && ancestor !== this.root && ancestor.visible) ancestor = ancestor.parent;
    return ancestor === this.root;
  }
  /** The lowest surface of `list` straight down at (x, z), and the mesh it came from. */
  private surface(list: readonly WaterMesh[], x: number, z: number): number | undefined {
    this.root.updateWorldMatrix(true, false);
    this.ray.ray.origin.set(x, 100_000, z).applyMatrix4(this.root.matrixWorld);
    this.ray.ray.direction.set(0, -1, 0).transformDirection(this.root.matrixWorld);
    this.inverse.copy(this.root.matrixWorld).invert();
    let height: number | undefined;
    this.source = undefined;
    for (const entry of list) {
      const { mesh, bounds } = entry;
      if (x < bounds.min.x || x > bounds.max.x || z < bounds.min.z || z > bounds.max.z) continue;
      // Detached tiles can be evicted between sync calls.
      if (!this.attached(mesh)) continue;
      mesh.updateWorldMatrix(true, false);
      const hit = this.ray.intersectObject(mesh, false)[0];
      if (hit) {
        const y = this.point.copy(hit.point).applyMatrix4(this.inverse).y;
        if (height === undefined || y < height) {
          height = y;
          this.source = entry;
        }
      }
    }
    return height;
  }
}
