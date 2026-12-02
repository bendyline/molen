/** Mapped underground corridors, portal cuts and height-aware navigation queries. */
import * as THREE from 'three';
import { setTerrainGroundCutouts } from './ground-cutout';
import { joinTerrainLines, sampleTerrainLine, terrainLinePath } from './line-path';
import { TerrainSurfaceMeshBuilder } from './linear-features';
import type { TerrainPyramidHeightSource, TerrainPyramidTileLayerContext } from './pyramid-stream';
import { type TerrainPyramidTileAddress, terrainPyramidTileKey } from './pyramid-types';
import type { TerrainRoadGroundCorrection } from './road-grading';
import type { TerrainSemanticTileRenderer, TerrainSemanticTileSource } from './semantic-client';
import { clipTerrainSemanticLine } from './semantic-overzoom';
import {
  createEmptyTerrainSemanticTile,
  type TerrainSemanticLine,
  type TerrainSemanticPoint,
  type TerrainSemanticTile,
  type TerrainTransportationFeature,
} from './semantic-types';
import { knownTerrainRootOffset, terrainRootOffset } from './tagged-objects';
import { clipTerrainSurfacePolygon } from './terrain-drape';
import { transportKind, transportSurfaceLift, transportWidth } from './transport-features';
import { fitTerrainTunnelPortal, type TerrainTunnelPortalResolver } from './tunnel-portal';

export interface TerrainTunnelClearance {
  floor: number;
  ceiling: number;
}
interface TunnelSection {
  width: number;
  spring: number;
  rise: number;
}
interface TunnelSegment {
  a: TerrainSemanticPoint;
  b: TerrainSemanticPoint;
  floor: number;
  endFloor: number;
  section: TunnelSection;
  endSection?: TunnelSection;
}

function headroomAt(section: TunnelSection, distance: number): number {
  if (section.rise === 0) return section.spring;
  const offset = (2 * distance) / section.width;
  return section.spring + section.rise * Math.sqrt(Math.max(0, 1 - offset * offset));
}
const segments = new WeakMap<THREE.Object3D, TunnelSegment[]>();
const tileSizes = new WeakMap<THREE.Object3D, number>();
const objects = new Set<WeakRef<THREE.Object3D>>();
/** Each registered bore's own entry in that set, for `forgetTerrainTunnel`. */
const objectRefs = new WeakMap<THREE.Object3D, WeakRef<THREE.Object3D>>();

/**
 * A bore that is being disposed leaves the list now, rather than when it is collected: each new
 * bore has the list gathered again, which dereferences every entry (see
 * `forgetTerrainGroundCutout` for what that keeps).
 * @internal
 */
export function forgetTerrainTunnel(object: THREE.Object3D): void {
  const ref = objectRefs.get(object);
  if (ref === undefined) return;
  objects.delete(ref);
  objectRefs.delete(object);
  objectsVersion++;
}
/** Changes whenever a bore is registered, so each root's list of them is gathered again. */
let objectsVersion = 0;
const surfacePassageIds = new WeakMap<THREE.Object3D, ReadonlySet<number>>();
const material = new THREE.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.95,
  side: THREE.DoubleSide,
});

const scratchLocal = new THREE.Vector3();

/** A registered bore as one root sees it; `offset` once its place under that root is known. */
interface PlacedBore {
  ref: WeakRef<THREE.Object3D>;
  tileSize: number;
  offset: THREE.Vector3 | undefined;
}
// An aircraft asks for the ground under each of its sixty-odd contact points on every collision
// substep, and at speed a tick is thirty substeps: over two thousand questions a frame for one
// P-51 in cruise. Each one dereferenced every registered bore and looked its tile and place up
// again to find it was elsewhere, a third of the aircraft's whole step. A bore's place under a
// root does not change (see terrainRootOffset), so each root keeps the list with those answers
// beside it, in registration order.
const boreLists = new WeakMap<THREE.Object3D, { version: number; bores: PlacedBore[] }>();

function boresUnder(root: THREE.Object3D): PlacedBore[] {
  let list = boreLists.get(root);
  if (list === undefined || list.version !== objectsVersion) {
    const bores: PlacedBore[] = [];
    for (const ref of objects) {
      const object = ref.deref();
      if (!object) {
        objects.delete(ref);
        continue;
      }
      bores.push({
        ref,
        tileSize: tileSizes.get(object) ?? Infinity,
        offset: knownTerrainRootOffset(object, root) ?? undefined,
      });
    }
    list = { version: objectsVersion, bores };
    boreLists.set(root, list);
  }
  return list.bores;
}

/** Query a visible bore in `root`'s coordinate frame. Above-ground observers retain DEM support. */
export function sampleTerrainTunnel(
  root: THREE.Object3D,
  x: number,
  y: number,
  z: number,
): TerrainTunnelClearance | undefined {
  // Only a bore placed by more than a translation needs world space. The root's chain was refreshed
  // and a point allocated for every query: each of an aircraft's ground probes, every tick.
  let worldPoint: THREE.Vector3 | undefined;
  let result: TerrainTunnelClearance | undefined;
  const bores = boresUnder(root);
  for (let i = 0; i < bores.length; i++) {
    const bore = bores[i] as PlacedBore;
    // Outside a bore's tile, found before: no need to look at the bore at all, nor to walk its
    // parents for visibility. A city's bores are tiles at every level, asked about for each probe.
    const known = bore.offset;
    if (known !== undefined) {
      const tileSize = bore.tileSize;
      const lx = x - known.x,
        lz = z - known.z;
      if (lx < -1e-8 || lx > tileSize + 1e-8 || lz < -1e-8 || lz > tileSize + 1e-8) continue;
    }
    // A collected bore leaves the list when it is next gathered.
    const object = bore.ref.deref();
    if (!object) continue;
    let visible = false;
    for (let p: THREE.Object3D | null = object; p; p = p.parent) {
      if (!p.visible) break;
      if (p === root) {
        visible = true;
        break;
      }
    }
    if (!visible) continue;
    // Tile layers sit at a fixed translation in the root's frame: subtracting it replaces
    // refreshing the object's matrix chain and inverting it, for every bore in view on each of
    // an aircraft's ground probes, several times a frame.
    const offset = known ?? terrainRootOffset(object, root);
    let local: THREE.Vector3;
    if (offset !== null) {
      bore.offset = offset;
      local = scratchLocal.set(x - offset.x, y - offset.y, z - offset.z);
    } else {
      if (worldPoint === undefined) {
        root.updateWorldMatrix(true, false);
        worldPoint = new THREE.Vector3(x, y, z).applyMatrix4(root.matrixWorld);
      }
      object.updateWorldMatrix(true, false);
      local = object.worldToLocal(worldPoint.clone());
    }
    const tileSize = bore.tileSize;
    if (
      local.x < -1e-8 ||
      local.x > tileSize + 1e-8 ||
      local.z < -1e-8 ||
      local.z > tileSize + 1e-8
    )
      continue;
    for (const s of segments.get(object) ?? []) {
      const dx = s.b[0] - s.a[0],
        dz = s.b[1] - s.a[1];
      const t = ((local.x - s.a[0]) * dx + (local.z - s.a[1]) * dz) / (dx * dx + dz * dz);
      if (t < 0 || t > 1) continue;
      const distance = Math.hypot(local.x - s.a[0] - dx * t, local.z - s.a[1] - dz * t);
      const floor = s.floor + (s.endFloor - s.floor) * t;
      const { section, endSection } = s;
      const width = endSection ? Math.min(section.width, endSection.width) : section.width;
      if (distance > width / 2 || local.y < floor - 1) continue;
      const headroom = headroomAt(section, distance);
      const ceiling =
        floor + (endSection ? Math.min(headroom, headroomAt(endSection, distance)) : headroom);
      if (local.y > ceiling) continue;
      let floorY: number, ceilingY: number;
      if (offset !== null) {
        floorY = floor + offset.y;
        ceilingY = ceiling + offset.y;
      } else {
        // Report heights in the root frame, including rebasing.
        const toRoot = new THREE.Matrix4()
          .copy(root.matrixWorld)
          .invert()
          .multiply(object.matrixWorld);
        floorY = new THREE.Vector3(local.x, floor, local.z).applyMatrix4(toRoot).y;
        ceilingY = new THREE.Vector3(local.x, ceiling, local.z).applyMatrix4(toRoot).y;
      }
      if (!result || floorY < result.floor) result = { floor: floorY, ceiling: ceilingY };
    }
  }
  return result;
}

/** Create open-ended bores. Full route endpoints and their ground heights must be available.
 * `groundAt` uses tile-local metres and may sample neighboring heightfields for complete routes.
 * The inference is a straight grade between portal ground heights, not surveyed engineering. */
export function createTerrainTunnelObject(
  tile: TerrainSemanticTile,
  context: TerrainPyramidTileLayerContext,
  groundAt: (x: number, z: number) => number | undefined = (x, z) =>
    context.heightfield.sampleHeight(context.origin[0] + x, context.origin[1] + z),
  portalAt?: TerrainTunnelPortalResolver,
  liningIsVisible?: (placementId: string) => boolean,
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'terrain:tunnels';
  const builder = new TerrainSurfaceMeshBuilder(context);
  const records: TunnelSegment[] = [];
  const openings: [number, number][][] = [];
  const ceilings: number[] = [];
  const concrete = new THREE.Color('#8b8e88'),
    asphalt = new THREE.Color('#3d4448');
  for (const feature of tile.transportation) {
    if (!feature.tunnel) continue;
    const kind = transportKind(feature);
    const width = transportWidth(feature, kind);
    const height = feature.tunnelClearance ?? (kind === 'path' ? 3.5 : kind === 'rail' ? 6 : 6.5);
    for (const line of feature.lines) {
      const native = terrainLinePath(line, context.tileSize);
      if (!native.length) continue;
      const a = native.points[0] as TerrainSemanticPoint,
        b = native.points.at(-1) as TerrainSemanticPoint;
      const startGround = groundAt(...a),
        endGround = groundAt(...b);
      if (
        feature.tunnelFloorElevation === undefined &&
        (startGround === undefined || endGround === undefined)
      )
        continue;
      const startY =
        feature.tunnelFloorElevation ?? (startGround as number) + transportSurfaceLift(kind);
      const endY =
        feature.tunnelFloorElevation ?? (endGround as number) + transportSurfaceLift(kind);
      const [ox, oz] = context.origin;
      const portal = portalAt?.(context.pyramid, [ox + a[0], oz + a[1]], [ox + b[0], oz + b[1]]);
      const fit = portal
        ? fitTerrainTunnelPortal(
            native,
            context.origin,
            context.tileSize,
            portal,
            width,
            height,
            portal.end === 0 ? endY : startY,
          )
        : undefined;
      const path = fit?.path ?? native;
      const floorAt = fit?.floor ?? ((d: number) => startY + ((endY - startY) * d) / path.length);
      const stockSection = { width, spring: height, rise: 0 };
      const lining =
        fit && portal?.liningPlacement && liningIsVisible?.(portal.liningPlacement)
          ? portal
          : undefined;
      for (let i = 1; i < path.distances.length; i++) {
        const end = path.distances[i] as number;
        for (let d = path.distances[i - 1] as number; d < end; d += 6) {
          const next = Math.min(end, d + 6);
          const section0 = fit?.section(d) ?? stockSection;
          const section1 = fit?.section(next) ?? stockSection;
          const left0 = sampleTerrainLine(path, d, -section0.width / 2),
            right0 = sampleTerrainLine(path, d, section0.width / 2);
          const left1 = sampleTerrainLine(path, next, -section1.width / 2),
            right1 = sampleTerrainLine(path, next, section1.width / 2);
          if (
            Math.max(left0.x, right0.x, left1.x, right1.x) < 0 ||
            Math.min(left0.x, right0.x, left1.x, right1.x) > context.tileSize ||
            Math.max(left0.z, right0.z, left1.z, right1.z) < 0 ||
            Math.min(left0.z, right0.z, left1.z, right1.z) > context.tileSize
          )
            continue;
          const y0 = floorAt(d),
            y1 = floorAt(next);
          const l0: [number, number, number] = [left0.x, y0, left0.z],
            r0: [number, number, number] = [right0.x, y0, right0.z];
          const l1: [number, number, number] = [left1.x, y1, left1.z],
            r1: [number, number, number] = [right1.x, y1, right1.z];
          // Face normals point into the bore: collision raycasts cull back faces,
          // and capsule contacts must push walkers away from walls and onto the floor.
          const covered = lining !== undefined && next <= lining.liningLength + 1e-6;
          const halfFloor = covered ? (lining.liningFloorWidth ?? 0) / 2 : 0;
          if (halfFloor > 0) {
            const edge = (station: number, offset: number, y: number): [number, number, number] => {
              const p = sampleTerrainLine(path, station, offset);
              return [p.x, y, p.z];
            };
            builder.face([l0, edge(d, -halfFloor, y0), edge(next, -halfFloor, y1), l1], asphalt);
            builder.face([edge(d, halfFloor, y0), r0, r1, edge(next, halfFloor, y1)], asphalt);
          } else {
            builder.face([l0, r0, r1, l1], asphalt);
          }
          if (!covered) {
            const lTop0: [number, number, number] = [l0[0], y0 + section0.spring, l0[2]],
              rTop0: [number, number, number] = [r0[0], y0 + section0.spring, r0[2]],
              lTop1: [number, number, number] = [l1[0], y1 + section1.spring, l1[2]],
              rTop1: [number, number, number] = [r1[0], y1 + section1.spring, r1[2]];
            builder.face([l0, l1, lTop1, lTop0], concrete);
            builder.face([r0, rTop0, rTop1, r1], concrete);
            if (section0.rise === 0 && section1.rise === 0) {
              builder.face([lTop0, lTop1, rTop1, rTop0], concrete);
            } else {
              const arch = (
                station: number,
                u: number,
                y: number,
                section: typeof stockSection,
              ): [number, number, number] => {
                const p = sampleTerrainLine(path, station, (u * section.width) / 2);
                return [p.x, y + section.spring + section.rise * Math.sqrt(1 - u * u), p.z];
              };
              for (let band = 0; band < 12; band++) {
                const u = band / 6 - 1,
                  v = (band + 1) / 6 - 1;
                builder.face(
                  [
                    arch(d, u, y0, section0),
                    arch(next, u, y1, section1),
                    arch(next, v, y1, section1),
                    arch(d, v, y0, section0),
                  ],
                  concrete,
                );
              }
            }
          }
          // The roof retains ground above it. Only portal/cut-and-cover terrain below it opens.
          const outline = clipTerrainSurfacePolygon(
            [
              [l0[0], l0[2]],
              [l1[0], l1[2]],
              [r1[0], r1[2]],
              [r0[0], r0[2]],
            ],
            context.tileSize,
          );
          if (outline.length >= 3) {
            openings.push(outline);
            ceilings.push(
              Math.min(y0 + section0.spring + section0.rise, y1 + section1.spring + section1.rise),
            );
          }
          const p0 = sampleTerrainLine(path, d),
            p1 = sampleTerrainLine(path, next);
          records.push({
            a: [p0.x, p0.z],
            b: [p1.x, p1.z],
            floor: y0,
            endFloor: y1,
            section: section0,
            ...(section1 !== section0 ? { endSection: section1 } : {}),
          });
        }
      }
    }
  }
  // Bore openings go in owners of up to 64 (the cutout limit), each with its own ceilings, and
  // clipped to this tile they open only its ground (withinScope). An owner per 6 m segment made
  // a city's tunnels thousands of owners for every cutout pass to walk.
  for (let start = 0; start < openings.length; start += 64) {
    const cutter = new THREE.Object3D();
    cutter.matrixAutoUpdate = false;
    setTerrainGroundCutouts(cutter, openings.slice(start, start + 64), undefined, {
      withinScope: true,
      ceilings: ceilings.slice(start, start + 64),
    });
    group.add(cutter);
  }
  const mesh = builder.mesh('semantic:tunnels', material, false);
  if (mesh) {
    // Tunnel linings are solid, but never ground overlays that their own portal cuts can remove.
    mesh.userData.terrainTunnelSurface = true;
    group.add(mesh);
    segments.set(group, records);
    tileSizes.set(group, context.tileSize);
    const ref = new WeakRef<THREE.Object3D>(group);
    objects.add(ref);
    objectRefs.set(group, ref);
    objectsVersion++;
  }
  return group;
}

/** A resident model supplies the walls and roof. The road renderer supplies the surface. */
export function setTerrainSurfacePassages(object: THREE.Object3D, ids: ReadonlySet<number>): void {
  surfacePassageIds.set(object, ids);
}

function isBoredTunnel(
  feature: TerrainTransportationFeature,
  surfacePassages: ReadonlySet<number> | undefined,
): boolean {
  return (
    feature.tunnel === true && (typeof feature.id !== 'number' || !surfacePassages?.has(feature.id))
  );
}

/** Join clipped vector fragments before inferring a grade, so tile edges cannot become portals.
 * Only completed, unbranched routes are inferred. Bounded searches omit unresolved long routes. */
export function withTerrainTunnels(
  renderer: TerrainSemanticTileRenderer,
  source: TerrainSemanticTileSource,
  heights: TerrainPyramidHeightSource,
  minLevel: number,
  correctReferenceGround?: TerrainRoadGroundCorrection,
  portalAt?: TerrainTunnelPortalResolver,
): TerrainSemanticTileRenderer {
  const owned = new WeakMap<THREE.Object3D, THREE.Object3D>();
  return {
    createEmptyTile: (context) => renderer.createEmptyTile?.(context),
    async createTile(tile, context) {
      if (context.address.level < minLevel || !tile.transportation.some((f) => f.tunnel))
        return renderer.createTile(tile, context);
      const inner = await renderer.createTile(tile, context);
      try {
        const passages = inner && surfacePassageIds.get(inner);
        if (!tile.transportation.some((f) => isBoredTunnel(f, passages))) return inner;
        const routes = await completeRoutes(tile, context, source, passages);
        const currentKey = terrainPyramidTileKey(context.address);
        const referenceFields = new Map<string, typeof context.heightfield>();
        const addresses = new Map<string, TerrainPyramidTileAddress>();
        const correctedPortals = new Map<string, ReturnType<TerrainRoadGroundCorrection>>();
        const portalKey = (x: number, z: number): string => `${x}/${z}`;
        const [originX, originZ] = context.origin;
        const { tileSize } = context;
        for (const f of routes.transportation)
          for (const line of f.lines) {
            const ends = [line[0], line.at(-1)] as [TerrainSemanticPoint, TerrainSemanticPoint];
            // If one portal uses a repaired provider surface, grade both ends from the same
            // source on every tile. The locally rendered mesh can be coarser or road-graded.
            const corrections = correctReferenceGround
              ? ends.map(([x, z]) => {
                  const wx = originX + x * tileSize;
                  const wz = originZ + z * tileSize;
                  return correctReferenceGround(context.pyramid, [wx, wz, wx, wz]);
                })
              : undefined;
            const useReference = corrections?.some(Boolean);
            for (const [index, p] of ends.entries()) {
              const address = {
                level: context.address.level,
                x: context.address.x + Math.floor(p[0]),
                z: context.address.z + Math.floor(p[1]),
              };
              const key = terrainPyramidTileKey(address);
              if (key !== currentKey || useReference) addresses.set(key, address);
              if (useReference) {
                correctedPortals.set(
                  portalKey(p[0] * tileSize, p[1] * tileSize),
                  corrections?.[index],
                );
              }
            }
          }
        await Promise.all(
          [...addresses].map(async ([key, address]) => {
            const field = await heights.load(address, context.signal);
            if (field) referenceFields.set(key, field);
          }),
        );
        context.signal.throwIfAborted();
        const groundAt = (x: number, z: number): number | undefined => {
          const address = {
            level: context.address.level,
            x: context.address.x + Math.floor(x / context.tileSize),
            z: context.address.z + Math.floor(z / context.tileSize),
          };
          const key = terrainPyramidTileKey(address);
          const wx = originX + x;
          const wz = originZ + z;
          const portal = portalKey(x, z);
          const field =
            key === currentKey && !correctedPortals.has(portal)
              ? context.heightfield
              : referenceFields.get(key);
          const raw = field?.sampleHeight(wx, wz);
          const correct = correctedPortals.get(portal);
          return raw !== undefined && correct ? correct(wx, wz, raw) : raw;
        };
        const tunnels = createTerrainTunnelObject(
          routes,
          context,
          groundAt,
          portalAt,
          (id) => inner?.getObjectByName(`structure:${id}`) !== undefined,
        );
        const group = new THREE.Group();
        if (inner) {
          group.add(inner);
          owned.set(group, inner);
        }
        group.add(tunnels);
        return group;
      } catch (error) {
        if (inner) renderer.disposeTile?.(inner);
        throw error;
      }
    },
    disposeTile(object) {
      if (object.getObjectByName('terrain:tunnels')) object.visible = false;
      const inner = owned.get(object);
      if (inner) {
        inner.removeFromParent();
        renderer.disposeTile?.(inner);
      } else if (!object.getObjectByName('terrain:tunnels')) {
        renderer.disposeTile?.(object);
        return;
      }
      object.traverse((o) => {
        if (o instanceof THREE.Mesh) o.geometry.dispose();
      });
    },
  };
}

/** Main-thread time (ms) route completion runs before letting a frame through. */
const ROUTE_SLICE_MS = 4;

/** Numeric key of an integer pixel cell; cells stay well within +-2^20 of the tile. */
function pixelKey(i: number, j: number): number {
  return (i + 2 ** 20) * 2 ** 21 + (j + 2 ** 20);
}

/** Points by pixel cell, answering the earliest added point within `tolerance` of a query. */
class PixelIndex {
  private readonly cells = new Map<number, { point: TerrainSemanticPoint; order: number }[]>();
  private count = 0;
  constructor(private readonly tolerance: number) {}
  add(point: TerrainSemanticPoint): void {
    const key = pixelKey(Math.floor(point[0] * 4096), Math.floor(point[1] * 4096));
    const cell = this.cells.get(key);
    const entry = { point, order: this.count++ };
    if (cell) cell.push(entry);
    else this.cells.set(key, [entry]);
  }
  first(p: TerrainSemanticPoint): TerrainSemanticPoint | undefined {
    const i = Math.floor(p[0] * 4096),
      j = Math.floor(p[1] * 4096);
    let best: { point: TerrainSemanticPoint; order: number } | undefined;
    for (let di = -1; di <= 1; di++)
      for (let dj = -1; dj <= 1; dj++)
        for (const entry of this.cells.get(pixelKey(i + di, j + dj)) ?? [])
          if (
            (best === undefined || entry.order < best.order) &&
            Math.hypot(p[0] - entry.point[0], p[1] - entry.point[1]) < this.tolerance
          )
            best = entry;
    return best?.point;
  }
}

async function completeRoutes(
  tile: TerrainSemanticTile,
  context: TerrainPyramidTileLayerContext,
  source: TerrainSemanticTileSource,
  surfacePassages?: ReadonlySet<number>,
): Promise<TerrainSemanticTile> {
  const loaded = new Map<
    string,
    { address: TerrainPyramidTileAddress; tile: TerrainSemanticTile }
  >();
  const pending = [{ address: context.address, tile }];
  const requested = new Set([terrainPyramidTileKey(context.address)]);
  const count = 2 ** context.address.level;
  while (pending.length && loaded.size < 16) {
    const current = pending.shift();
    if (!current) break;
    loaded.set(terrainPyramidTileKey(current.address), current);
    const neighbors = new Map<string, TerrainPyramidTileAddress>();
    for (const feature of current.tile.transportation)
      if (isBoredTunnel(feature, surfacePassages))
        for (const line of feature.lines) {
          for (const p of line)
            for (const [dx, dz] of [
              [p[0] <= 0 ? -1 : p[0] >= 1 ? 1 : 0, 0],
              [0, p[1] <= 0 ? -1 : p[1] >= 1 ? 1 : 0],
            ]) {
              if (!dx && !dz) continue;
              const address = {
                level: current.address.level,
                x: current.address.x + (dx ?? 0),
                z: current.address.z + (dz ?? 0),
              };
              const key = terrainPyramidTileKey(address);
              if (
                address.x < 0 ||
                address.z < 0 ||
                address.x >= count ||
                address.z >= count ||
                requested.has(key) ||
                requested.size >= 16
              )
                continue;
              requested.add(key);
              neighbors.set(key, address);
            }
        }
    const more = await Promise.all(
      [...neighbors.values()].map(async (address) => ({
        address,
        tile: await source.load(address, context.signal),
      })),
    );
    for (const entry of more)
      if (entry.tile) pending.push({ address: entry.address, tile: entry.tile });
  }
  const groups = new Map<
    string,
    {
      feature: TerrainTransportationFeature;
      lines: TerrainSemanticLine[];
      endpoints: TerrainSemanticPoint[];
    }
  >();
  // Where routes surface: endpoints of the ordinary (non-tunnel) lines, on a one-source-pixel
  // grid. A tunnel end with no such continuation is a gap between fragments of a longer buried
  // line (a city's subway splits into thousands), not a portal: grading the bore to the ground
  // there would lay it at street level and open the ground along its whole length.
  // Numeric pixel keys: a string per road end, across sixteen tiles, was most of this pass.
  const surfaced = new Set<number>();
  // Sixteen tiles of a city's roads and subway fragments are 10-20 ms of work: frames go
  // through between its parts.
  let slice = performance.now();
  const breathe = async (): Promise<void> => {
    if (performance.now() - slice < ROUTE_SLICE_MS) return;
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    slice = performance.now();
  };
  const surfaces = (p: TerrainSemanticPoint): boolean => {
    const i = Math.round(p[0] * 4096),
      j = Math.round(p[1] * 4096);
    for (let di = -1; di <= 1; di++)
      for (let dj = -1; dj <= 1; dj++) if (surfaced.has(pixelKey(i + di, j + dj))) return true;
    return false;
  };
  for (const { address, tile: part } of loaded.values()) {
    await breathe();
    for (const f of part.transportation) {
      const map = (p: TerrainSemanticPoint): TerrainSemanticPoint => [
        p[0] + address.x - context.address.x,
        p[1] + address.z - context.address.z,
      ];
      if (!isBoredTunnel(f, surfacePassages)) {
        for (const line of f.lines)
          for (const p of [line[0], line.at(-1)] as TerrainSemanticPoint[]) {
            const q = map(p);
            surfaced.add(pixelKey(Math.round(q[0] * 4096), Math.round(q[1] * 4096)));
          }
        continue;
      }
      const key = JSON.stringify([
        transportKind(f),
        f.layer ?? 0,
        f.tunnelFloorElevation,
        f.tunnelClearance,
      ]);
      let group = groups.get(key);
      if (!group) {
        group = { feature: f, lines: [], endpoints: [] };
        groups.set(key, group);
      }
      for (const line of f.lines) {
        for (const p of [line[0], line.at(-1)] as TerrainSemanticPoint[])
          if (p[0] > 0 && p[0] < 1 && p[1] > 0 && p[1] < 1) group.endpoints.push(map(p));
        group.lines.push(...clipTerrainSemanticLine(line, [0, 0, 1, 1]).map((l) => l.map(map)));
      }
    }
  }
  const result = createEmptyTerrainSemanticTile();
  for (const { feature, lines, endpoints } of groups.values()) {
    await breathe();
    // Adjacent MVT tiles independently quantize their buffered geometry. Snap seam endpoints
    // within one source pixel, preserving distinct parallel bores and the authored interior bends.
    const tolerance = 1 / 4096;
    // Ends and endpoints by pixel cell, checked in the 3 x 3 cells around a point: scanning every
    // earlier end for each end of a city's thousands of subway fragments was quadratic.
    const ends = new PixelIndex(tolerance);
    for (const line of lines)
      for (const index of [0, line.length - 1]) {
        const p = line[index] as TerrainSemanticPoint;
        const match = ends.first(p);
        if (match) line[index] = match;
        else ends.add(p);
      }
    const known = new PixelIndex(tolerance);
    for (const q of endpoints) known.add(q);
    // How many line ends each (snapped) point is, as the reduce over every line counted them.
    const endCounts = new Map<TerrainSemanticPoint, number>();
    for (const l of lines)
      for (const p of [l[0], l.at(-1)] as TerrainSemanticPoint[])
        endCounts.set(p, (endCounts.get(p) ?? 0) + 1);
    const complete = joinTerrainLines(lines).filter((line) => {
      const realEnd = (p: TerrainSemanticPoint) =>
        known.first(p) !== undefined && endCounts.get(p) === 1 && surfaces(p);
      const intersects = clipTerrainSemanticLine(line, [0, 0, 1, 1]).length > 0;
      return (
        intersects &&
        realEnd(line[0] as TerrainSemanticPoint) &&
        realEnd(line.at(-1) as TerrainSemanticPoint)
      );
    });
    if (complete.length) result.transportation.push({ ...feature, lines: complete });
  }
  return result;
}
