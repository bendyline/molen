/**
 * Mapped underground corridors, portal cuts and height-aware navigation queries.
 *
 * A way the map calls a tunnel becomes a bore: a floor, walls and a roof the clear height over
 * it, with the ground opened only where it lies below the roof. Its floor starts at each portal
 * where its road comes down (the floor of the cutting a road grading dug for the approach, see
 * tunnel-portals.ts, or the ground there) and keeps the clear height and some cover under the
 * ground between them, no steeper than its class climbs (`terrainTunnelBoreProfile`). Under a hill
 * that is the straight grade between its portals; under level ground the bore goes down and back.
 *
 * Where it cannot get under (an approach cut short by a junction at the portal, no grading at
 * all, a hillside that only closes over it some way in), the bore is an open cutting: retaining
 * walls up to the ground and a parapet, and no roof. Where a road crosses such a stretch at grade,
 * the roof is kept as a lid just under the road, at whatever clear height that leaves, so the road
 * is not broken. Neither ever stands over the ground: that was the box on the road this replaces.
 * A face closes the gap between a roof and the ground above it at each portal.
 *
 * The floor is fitted to the ground the map has, read alike by every tile a bore passes. What
 * stands over the floor is fitted to the ground the tile draws, which road grading has moved: a
 * stretch is roofed only where that ground lies over the roof, a lid lies under the road as it
 * is drawn, and an open stretch's walls stand a parapet over the ground beside each of them. A
 * bore is cut into pieces at its tile's edges for this, so that each tile reads its own ground.
 *
 * The last of an approach that was cut down to a portal is a bore as well, handed over as a
 * piece of the tunnel that is open to the sky (`tunnelOpen`, tunnel-portals.ts): a trough, never
 * roofed, that meets its tunnel end to end at the portal, so the roof still begins where the
 * map's tunnel does.
 *
 * A tunnel may fork inside the hill. Its pieces then end at the fork as well as at portals. The
 * floor there is where a straight bore between the two portals that run most nearly through the
 * fork would have it, raised no higher than the clear height and cover under the ground allow,
 * and within reach of the portals at the fork's grade. A pedestrian fork served by steps can
 * descend at stair grade. Every piece meeting there works it out alike, so
 * their floors meet, and no portal's face stands over a fork.
 *
 * Bores that run into each other are one space. A double-track railway is two ways a few meters
 * apart, each mapped as a tunnel, and a bore of its own for each stood the inner wall of either
 * in the middle of the other. So wherever two bores overlap at the same depth, each keeps the
 * part of its cross-section that lies deeper inside it than inside the other (the half up to the
 * line midway between twin tracks), and no wall stands along that line: only a step where their
 * floors or roofs differ. Bores that pass within two meters of touching are built out to that
 * line as well, rather than leave a sliver of wall between them, and where the two end a few
 * meters apart the one that ends farther in is built out to the other's end, so both open in
 * one mouth. The same rule opens a doorway where a cross-passage meets a bore, and a chamber
 * where two bores cross.
 *
 * A railway bore widens over a platform the map has beside its track (an underground station's,
 * or one in the trough to its portal), out to the platform's far edge, and draws the platform at
 * the height over its floor that the surface layer gives platforms by their track; the surface
 * layer leaves such platforms out. Drawn on the ground, a station's platforms stood on the street
 * eight meters over the trains that stop at them. Where two bores widen toward one platform, each
 * takes the side of it nearer its own track.
 *
 * What a bore carries is laid in it by tunnel-fittings.ts: track, lane lines, walkways, lamps.
 *
 * A complete mapped bore may have a modeled entrance (`portalAt`, tunnel-portal.ts): its mouth
 * is then fitted to that entrance's place, direction and grade, and where the entrance's lining
 * model is drawn (`liningIsVisible`) the bore leaves out its own walls, roof, face and wall
 * fittings along the lining, and the floor the lining lays. The bore keeps its own cross-section
 * there: an entrance's arch and width are left to its model.
 *
 * Related: tunnel-portals.ts (portals, cuttings, the floor profile), road-grading.ts (cuts the
 * approaches), tunnel-portal.ts (modeled entrances), underpasses.ts (tunnel ways that are only
 * streets under bridges), ground-cutout.ts.
 */
import { markRenderBoundsChanged } from '@bendyline/molen-client/instancing';
import * as THREE from 'three';
import { setTerrainGroundCutouts } from './ground-cutout';
import {
  joinTerrainLines,
  sampleTerrainLine,
  type TerrainLinePath,
  terrainLineMiter,
  terrainLinePath,
} from './line-path';
import { TerrainSurfaceMeshBuilder } from './linear-features';
import { pointInPolygon, ringSignedArea } from './polygon';
import type {
  TerrainPyramidHeightSource,
  TerrainPyramidStream,
  TerrainPyramidTileLayerContext,
} from './pyramid-stream';
import { type TerrainPyramidTileAddress, terrainPyramidTileKey } from './pyramid-types';
import { terrainRailTrack } from './rail-features';
import type { TerrainRoadGroundCorrection } from './road-grading';
import type { TerrainSemanticTileRenderer, TerrainSemanticTileSource } from './semantic-client';
import { clipTerrainSemanticLine } from './semantic-overzoom';
import {
  createEmptyTerrainSemanticTile,
  type TerrainSemanticLine,
  type TerrainSemanticPoint,
  type TerrainSemanticPolygon,
  type TerrainSemanticTile,
  type TerrainTransportationFeature,
} from './semantic-types';
import { knownTerrainRootOffset, terrainRootOffset } from './tagged-objects';
import { clipTerrainSurfacePolygon } from './terrain-drape';
import {
  isAeroway,
  transportKind,
  transportSurfaceLift,
  transportWidth,
} from './transport-features';
import {
  appendTerrainTunnelFittings,
  prepareTunnelFittings,
  TERRAIN_TUNNEL_LINING,
  type TerrainTunnelFittingBore,
  type TerrainTunnelSection,
  terrainTunnelLiningMaterial,
} from './tunnel-fittings';
import { fitTerrainTunnelPortal, type TerrainTunnelPortalResolver } from './tunnel-portal';
import {
  TERRAIN_TUNNEL_COVER,
  TERRAIN_TUNNEL_GRADE,
  type TerrainTunnelBoreProfile,
  type TerrainTunnelFamily,
  type TerrainTunnelPortalSource,
  terrainTunnelBoreProfile,
  terrainTunnelClearance,
  terrainTunnelFamily,
} from './tunnel-portals';

/** Meters of ground a roof needs over it to count as under cover rather than open to the sky. */
const MIN_COVER = 0.3;
/** A flight of steps can drop a meter in two, starting at the entrance itself. */
const STAIR_GRADE = 0.5;
function stairway(feature: TerrainTransportationFeature): boolean {
  return !feature.tunnelOpen && (feature.subclass ?? feature.class) === 'steps';
}
/** Meters a retaining wall stands above the ground beside an open stretch: its parapet. */
const PARAPET = 0.9;
/** Meters below the ground a lid's top lies where a road crosses an open stretch at grade. */
const LID_DEPTH = 0.4;
/**
 * Meters a lid keeps over the floor at the least. Nothing else holds it up: a lid that kept a
 * clear height stood over the road it carries, the box this was written to take away.
 */
const LID_THICKNESS = 0.3;
/** Meters an open stretch's walls stand over its floor at the least: a curb. */
const CURB = 0.3;
/** Meters two bores' clear spaces share in height before they count as one space. */
const SHARED_HEIGHT = 0.5;
/**
 * Meters a bore widens toward another that runs beside it: bores whose walls would stand closer
 * than twice this are one space too, each built out to the line midway. A double track's two ways
 * are often just far enough apart that their bores do not touch, and what stood between them was
 * a wall a hand thick.
 */
const MERGE_REACH = 1;
/**
 * Meters apart along the way within which two such bores' ends are one mouth. The map ends each
 * track's tunnel where its own surveyor did, a few meters from the next track's, and that much of
 * one bore's wall stood alone beside the other track. The bore that ends farther in is built out
 * to the other's end instead.
 */
const MOUTH_STAGGER = 12;
/** Meters between the places across a bore where it asks whose a point is. */
const CLAIM_STEP = 0.25;
/** Meters past either end of a piece of bore that still count as it, closing the gaps at bends. */
const CLAIM_OVERREACH = 0.5;
/** Meters a shared edge may stray from a straight line between two stations before another is cut. */
const SECTION_TOLERANCE = 0.12;
/** Side of the cells bore pieces are kept in for those questions, meters. */
const CLAIM_CELL = 24;
/** Cell size (meters) of the railway pieces `nearerBore` looks among. */
const RAIL_CELL = 32;
/** Meters past its own wall a railway bore looks for a platform beside its track. */
const PLATFORM_REACH = 8;
/** Meters across the tactile strip along a platform's edge beside a track. */
const TACTILE_WIDTH = 0.55;
/** Meters between a platform's far edge and the wall the bore is widened out to. */
const PLATFORM_CLEARANCE = 0.3;
/** Meters between the places across a bore where a platform is looked for. */
const PLATFORM_STEP = 0.2;
/** Meters a roof may stand out of the ground the tile draws and still be a roof. */
const ROOF_PROUD = 0.5;
/** Meters outside a wall at which the ground it holds back is read. */
const WALL_SETBACK = 0.75;
/** Meters behind a headwall at which the ground it holds back is read. */
const HEADWALL_SETBACK = 2;
/** Meters a headwall stands over the roof's edge at the least. */
const HEADWALL_CURB = 0.4;

export interface TerrainTunnelClearance {
  floor: number;
  ceiling: number;
}
interface TunnelSegment extends TerrainTunnelClearance {
  a: TerrainSemanticPoint;
  b: TerrainSemanticPoint;
  endFloor: number;
  width: number;
}
/** How a stretch of bore is closed over: by its roof under cover, by a lid, or not at all. */
type Over = 'covered' | 'lid' | 'open';
/** One piece of a bore between two stations along it, as the builder keeps it. */
/** A railway bore's piece as `nearerBore` finds it by cell; `seen` marks the last ask that did. */
interface RailCandidate {
  order: number;
  bore: Bore;
  piece: BorePiece;
  seen: number;
}

interface BorePiece {
  bore: number;
  /** Meters along the bore at each end. */
  d0: number;
  d1: number;
  /** The centerline at each end, tile-local. */
  ax: number;
  az: number;
  bx: number;
  bz: number;
  /** The centerline's length across the piece, ends to end (what `claimAt` divides by). */
  span: number;
  /** Floor and top (roof, lid or the higher wall's top) at each end. */
  y0: number;
  y1: number;
  c0: number;
  c1: number;
  /** The top of the wall on each side at each end: an open stretch's differ, else the top. */
  l0: number;
  l1: number;
  r0: number;
  r1: number;
  over: Over;
  /** Whether another bore comes near enough to share its space. */
  near: boolean;
  /** The bore's first piece, or its last: nothing of the bore lies past that end. */
  first?: boolean;
  last?: boolean;
}
/** A bore the builder is laying: one tunnel line and what was worked out for it. */
interface Bore {
  index: number;
  /** The bores that go on from this one's ends (a trough and its tunnel): never beside it. */
  joined: ReadonlySet<Bore>;
  /** Which of two bores a point exactly between them is: the same in every tile that draws both. */
  order: readonly [number, number, number];
  feature: TerrainTransportationFeature;
  family: TerrainTunnelFamily;
  path: TerrainLinePath;
  half: number;
  height: number;
  profile: TerrainTunnelBoreProfile;
  pieces: BorePiece[];
  /** The tunnel line it was made from. */
  line: TerrainSemanticLine;
  /** The platforms (indices into the builder's list) it may widen over: a railway bore's only. */
  platforms: number[];
  /**
   * Where a modeled entrance's lining is drawn instead (meters along `path`), and half the floor
   * width that lining lays itself.
   */
  lined?: { from: number; to: number; floorHalf: number };
}
/** The bore a point across another was given to, as it is there. */
interface Claim {
  floor: number;
  top: number;
  open: boolean;
}
/** A cross-section of a bore at a station: what of it is its own. */
interface Cut extends TerrainTunnelSection {
  /** The bore beyond each edge that was cut back, where one was. */
  left: Claim | undefined;
  right: Claim | undefined;
}
const segments = new WeakMap<THREE.Object3D, TunnelSegment[]>();
/**
 * Where a bore's segments can hold a point, tile-local: their plan bounds widened by half their
 * width, from a meter under their lowest floor to their highest ceiling (see `sampleTerrainTunnel`).
 */
interface BoreExtent {
  minX: number;
  minZ: number;
  maxX: number;
  maxZ: number;
  minY: number;
  maxY: number;
}
const extents = new WeakMap<THREE.Object3D, BoreExtent>();
function boreExtent(records: readonly TunnelSegment[]): BoreExtent {
  const extent = {
    minX: Infinity,
    minZ: Infinity,
    maxX: -Infinity,
    maxZ: -Infinity,
    minY: Infinity,
    maxY: -Infinity,
  };
  // A millimeter's slack: what the segments' own sums round to stays inside.
  const slack = 1e-3;
  for (const s of records) {
    const half = s.width / 2 + slack;
    extent.minX = Math.min(extent.minX, s.a[0] - half, s.b[0] - half);
    extent.maxX = Math.max(extent.maxX, s.a[0] + half, s.b[0] + half);
    extent.minZ = Math.min(extent.minZ, s.a[1] - half, s.b[1] - half);
    extent.maxZ = Math.max(extent.maxZ, s.a[1] + half, s.b[1] + half);
    extent.minY = Math.min(extent.minY, Math.min(s.floor, s.endFloor) - 1 - slack);
    extent.maxY = Math.max(
      extent.maxY,
      Math.max(s.floor, s.endFloor) + Math.max(0, s.ceiling - s.floor) + slack,
    );
  }
  return extent;
}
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
  deferred.delete(object);
  objectsVersion++;
}
/** Changes whenever a bore is registered, so each root's list of them is gathered again. */
let objectsVersion = 0;
const surfacePassageIds = new WeakMap<THREE.Object3D, ReadonlySet<number>>();

const scratchLocal = new THREE.Vector3();

/** A registered bore as one root sees it; `offset` once its place under that root is known. */
interface PlacedBore {
  ref: WeakRef<THREE.Object3D>;
  tileSize: number;
  offset: THREE.Vector3 | undefined;
  extent: BoreExtent | undefined;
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
        extent: extents.get(object),
      });
    }
    list = { version: objectsVersion, bores };
    boreLists.set(root, list);
  }
  return list.bores;
}

type DeferredCells = ReturnType<typeof prepareTunnelFittings>;
const deferred = new WeakMap<
  THREE.Object3D,
  { context: TerrainPyramidTileLayerContext; cells: DeferredCells }
>();

/**
 * Stream non-solid fittings in root coordinates, independent of the always-present lining,
 * portals and collision. Fit one nearby cell per update, closest first, with extra lead at
 * driving speeds. A street above a deep bore should not keep the track beneath it resident.
 */
export function updateTerrainTunnelFittings(
  stream: Pick<TerrainPyramidStream, 'object' | 'trackObjects' | 'refreshMemoryUsage'>,
  position: readonly number[],
  speed = 0,
): void {
  const reach = 65 + Math.min(95, Math.abs(speed) * 2);
  const root = stream.object;
  let nearest:
    | {
        owner: THREE.Object3D;
        context: TerrainPyramidTileLayerContext;
        cell: DeferredCells[number];
      }
    | undefined;
  let best = Infinity;
  let recount = false;
  for (const bore of boresUnder(root)) {
    const owner = bore.ref.deref();
    if (!owner) continue;
    const detail = deferred.get(owner);
    if (!detail) continue;
    let visible = true;
    let p: THREE.Object3D | null = owner;
    while (p && p !== root) {
      if (!p.visible) visible = false;
      p = p.parent;
    }
    if (p !== root) continue;
    const offset = bore.offset ?? terrainRootOffset(owner, root);
    const local = scratchLocal.fromArray(position);
    if (offset) {
      bore.offset = offset;
      local.sub(offset);
    } else owner.worldToLocal(root.localToWorld(local));
    for (const cell of detail.cells) {
      const box = cell.bounds;
      const vertical = Math.max(box.min.y - local.y, local.y - box.max.y);
      const distance = visible ? box.distanceToPoint(local) : Infinity;
      if (cell.meshes) {
        if (distance <= reach + 35 && vertical <= 16) continue;
        if (!stream.trackObjects(owner, { detached: cell.meshes })) recount = true;
        for (const mesh of cell.meshes) {
          owner.remove(mesh);
          mesh.geometry.dispose();
        }
        cell.meshes = undefined;
        markRenderBoundsChanged(owner);
      } else if (distance <= reach && vertical <= 8 && distance < best) {
        best = distance;
        nearest = { owner, context: detail.context, cell };
      }
    }
  }
  if (nearest) {
    const { owner, context, cell } = nearest;
    cell.meshes = appendTerrainTunnelFittings(context, cell.bores);
    for (const mesh of cell.meshes) owner.add(mesh);
    if (!stream.trackObjects(owner, { attached: cell.meshes })) recount = true;
    markRenderBoundsChanged(owner);
  }
  if (recount) stream.refreshMemoryUsage();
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
      // Beside every segment of the bore, or above or below them all: none of them holds the
      // point. An aircraft over a tile with a tunnel asked each of its segments for every probe.
      const extent = bore.extent;
      if (extent !== undefined) {
        const ly = y - known.y;
        if (
          lx < extent.minX ||
          lx > extent.maxX ||
          lz < extent.minZ ||
          lz > extent.maxZ ||
          ly < extent.minY ||
          ly > extent.maxY
        )
          continue;
      }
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
      const ceiling = floor + s.ceiling - s.floor;
      if (distance > s.width / 2 || local.y < floor - 1 || local.y > ceiling) continue;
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

/**
 * The highest floor `sampleTerrainTunnel` can answer anywhere over a rectangle in `root`'s frame,
 * whatever height it is asked from: -Infinity where no bore reaches the rectangle, and undefined
 * where one placed by more than a translation might (it is not bounded here). For a host's
 * `groundCeiling` (an aircraft's contacts).
 */
export function terrainTunnelCeiling(
  root: THREE.Object3D,
  minX: number,
  minZ: number,
  maxX: number,
  maxZ: number,
): number | undefined {
  let top = Number.NEGATIVE_INFINITY;
  for (const bore of boresUnder(root)) {
    let offset = bore.offset;
    if (offset === undefined) {
      // Not yet placed: as `sampleTerrainTunnel` finds it, a bore not shown under the root now
      // answers nothing.
      const object = bore.ref.deref();
      if (!object) continue;
      let shown = false;
      for (let p: THREE.Object3D | null = object; p; p = p.parent) {
        if (!p.visible) break;
        if (p === root) {
          shown = true;
          break;
        }
      }
      if (!shown) continue;
      const found = terrainRootOffset(object, root);
      if (found === null) return undefined;
      bore.offset = found;
      offset = found;
    }
    const extent = bore.extent;
    if (extent === undefined) return undefined;
    if (
      maxX < extent.minX + offset.x ||
      minX > extent.maxX + offset.x ||
      maxZ < extent.minZ + offset.z ||
      minZ > extent.maxZ + offset.z
    )
      continue;
    top = Math.max(top, extent.maxY + offset.y);
  }
  return top;
}

/**
 * The floor of the visible bore whose centerline passes nearest `x`, `z` (in `root`'s frame), in
 * `root`'s frame; undefined where no bore is drawn. For what follows a tunnel way and has no
 * height of its own to ask with (traffic on the map's line): where two bores share their space,
 * a point on one's centerline gets that one's floor. `sampleTerrainTunnel` answers for a point in
 * space instead.
 */
export function sampleTerrainTunnelFloor(
  root: THREE.Object3D,
  x: number,
  z: number,
): number | undefined {
  let nearest = Number.POSITIVE_INFINITY;
  let result: number | undefined;
  const bores = boresUnder(root);
  for (let i = 0; i < bores.length; i++) {
    const bore = bores[i] as PlacedBore;
    const known = bore.offset;
    if (known !== undefined) {
      const lx = x - known.x,
        lz = z - known.z;
      if (lx < -1e-8 || lx > bore.tileSize + 1e-8 || lz < -1e-8 || lz > bore.tileSize + 1e-8)
        continue;
    }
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
    // Only tile layers at a fixed translation under the root are asked: every stream's are.
    const offset = known ?? terrainRootOffset(object, root);
    if (offset === null) continue;
    bore.offset = offset;
    const lx = x - offset.x,
      lz = z - offset.z;
    if (lx < -1e-8 || lx > bore.tileSize + 1e-8 || lz < -1e-8 || lz > bore.tileSize + 1e-8)
      continue;
    for (const s of segments.get(object) ?? []) {
      const dx = s.b[0] - s.a[0],
        dz = s.b[1] - s.a[1];
      const span = dx * dx + dz * dz;
      if (span < 1e-12) continue;
      const t = ((lx - s.a[0]) * dx + (lz - s.a[1]) * dz) / span;
      // A little past either end: a way's vertex at a bend lies on two pieces' ends.
      if (t < -0.05 || t > 1.05) continue;
      const clamped = Math.max(0, Math.min(1, t));
      const distance = Math.hypot(lx - s.a[0] - dx * clamped, lz - s.a[1] - dz * clamped);
      if (distance > s.width / 2 || distance >= nearest) continue;
      nearest = distance;
      result = s.floor + (s.endFloor - s.floor) * clamped + offset.y;
    }
  }
  return result;
}

/** What `createTerrainTunnelObject` needs beyond the routes and the ground. */
export interface TerrainTunnelObjectOptions {
  /**
   * The ground (tile-local meters in, world Y out) at which a bore's road reaches a portal, where
   * a road grading cut the approach down to it (`TerrainTunnelPortalSource`); undefined there,
   * the bore starts on the ground at the portal.
   */
  portalGround?: (x: number, z: number) => number | undefined;
  /** The tile's other ways: one that crosses an open stretch of bore at grade keeps a lid over it. */
  crossings?: readonly TerrainTransportationFeature[];
  /** Lay track, lane lines, walkways and lamps in the bores (default true); false for bare bores. */
  fittings?: boolean;
  /** Build decoration near the camera with updateTerrainTunnelFittings. */
  deferFittings?: boolean;
  /**
   * The tile's platforms (normalized tile coordinates, as `TerrainSemanticTile.landcover` has
   * them): a railway bore widens over one beside its track and draws it at track level.
   */
  platforms?: readonly TerrainSemanticPolygon[];
  /**
   * The modeled entrance of a complete mapped bore, by its two ends in world coordinates: the
   * bore's mouth is fitted to it (`fitTerrainTunnelPortal`).
   */
  portalAt?: TerrainTunnelPortalResolver;
  /** Whether an entrance's lining model (`liningPlacement`) is drawn: the bore leaves it room. */
  liningIsVisible?: (placementId: string) => boolean;
}

/** Whether a land cover feature is a railway platform. */
export function isTerrainPlatform(feature: { class?: string; subclass?: string }): boolean {
  return /platform/.test(`${feature.class ?? ''} ${feature.subclass ?? ''}`);
}

/**
 * Height of a platform's deck over the rails' ballast, by its track: 0.36 m for light rail and
 * trams, 1 m for a metro, 0.9 m for a main line (the surface layer's, outside North America).
 */
function platformHeight(feature: TerrainTransportationFeature): number {
  const mode = terrainRailTrack(feature)?.mode;
  return mode === 'light' || mode === 'tram' ? 0.36 : mode === 'subway' ? 1 : 0.9;
}

/**
 * The stretches of a bore (meters along `path`) that ways cross at grade, each as long as the
 * crossing way's width takes along the bore, and a meter and a half either side.
 */
type LineBounds = readonly [number, number, number, number];
const lineBoundsKept = new WeakMap<readonly TerrainSemanticPoint[], LineBounds>();
/** A road line's bounds in tile units (`crossedStretches`): every bore in a tile reads them. */
function lineBounds(line: readonly TerrainSemanticPoint[]): LineBounds {
  let bounds = lineBoundsKept.get(line);
  if (bounds) return bounds;
  let lowU = Number.POSITIVE_INFINITY,
    lowV = Number.POSITIVE_INFINITY,
    highU = Number.NEGATIVE_INFINITY,
    highV = Number.NEGATIVE_INFINITY;
  for (const [u, v] of line) {
    lowU = Math.min(lowU, u);
    highU = Math.max(highU, u);
    lowV = Math.min(lowV, v);
    highV = Math.max(highV, v);
  }
  bounds = [lowU, lowV, highU, highV];
  lineBoundsKept.set(line, bounds);
  return bounds;
}

function crossedStretches(
  path: TerrainLinePath,
  crossings: readonly TerrainTransportationFeature[] | undefined,
  tileSize: number,
): [number, number][] {
  const found: [number, number][] = [];
  if (!crossings?.length || path.points.length < 2) return found;
  let minX = Number.POSITIVE_INFINITY,
    minZ = Number.POSITIVE_INFINITY,
    maxX = Number.NEGATIVE_INFINITY,
    maxZ = Number.NEGATIVE_INFINITY;
  for (const [x, z] of path.points) {
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minZ = Math.min(minZ, z);
    maxZ = Math.max(maxZ, z);
  }
  for (const feature of crossings) {
    if (
      feature.tunnel ||
      feature.bridge ||
      isAeroway(feature) ||
      feature.class === 'ferry' ||
      feature.subclass === 'ferry'
    )
      continue;
    // Worked out for a way that crosses, of the tile's hundreds each bore is tried against.
    let width: number | undefined;
    for (const line of feature.lines) {
      const [lowU, lowV, highU, highV] = lineBounds(line);
      if (
        lowU * tileSize > maxX ||
        highU * tileSize < minX ||
        lowV * tileSize > maxZ ||
        highV * tileSize < minZ
      )
        continue;
      for (let j = 1; j < line.length; j++) {
        const [cu, cv] = line[j - 1] as TerrainSemanticPoint,
          [du, dv] = line[j] as TerrainSemanticPoint;
        const cx = cu * tileSize,
          cz = cv * tileSize,
          qx = du * tileSize - cx,
          qz = dv * tileSize - cz;
        for (let i = 1; i < path.points.length; i++) {
          const [ax, az] = path.points[i - 1] as TerrainSemanticPoint,
            [bx, bz] = path.points[i] as TerrainSemanticPoint;
          const rx = bx - ax,
            rz = bz - az;
          const denominator = rx * qz - rz * qx;
          if (Math.abs(denominator) < 1e-12) continue;
          const t = ((cx - ax) * qz - (cz - az) * qx) / denominator,
            u = ((cx - ax) * rz - (cz - az) * rx) / denominator;
          if (t < 0 || t > 1 || u <= 1e-9 || u >= 1 - 1e-9) continue;
          const from = path.distances[i - 1] as number,
            to = path.distances[i] as number;
          const at = from + (to - from) * t;
          if (at < 0.5 || at > path.length - 0.5) continue;
          const sine = Math.abs(denominator) / (Math.hypot(rx, rz) * Math.hypot(qx, qz));
          width ??= transportWidth(feature);
          const half = width / 2 / Math.max(0.3, sine) + 1.5;
          found.push([at - half, at + half]);
        }
      }
    }
  }
  return found;
}

/** Numeric key of a claim cell; cells stay well within +-2^20 of the tile. */
function claimKey(i: number, j: number): number {
  return (i + 2 ** 20) * 2 ** 21 + (j + 2 ** 20);
}

/** Distance from a point to a segment, meters. */
function segmentDistance(
  x: number,
  z: number,
  ax: number,
  az: number,
  bx: number,
  bz: number,
): number {
  const dx = bx - ax,
    dz = bz - az;
  const span = dx * dx + dz * dz;
  const t = span > 0 ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / span)) : 0;
  return Math.hypot(x - ax - dx * t, z - az - dz * t);
}

/**
 * Create bores for complete routes (both portals, and the ground at them, known). `groundAt`
 * takes tile-local meters and may sample neighboring heightfields: the bore reads the ground at
 * its portals and all along it. With `options.portalGround` a bore begins at the floor of the
 * cuttings its portals' approaches were cut down to. The inference is a buildable profile (see
 * `terrainTunnelBoreProfile`), not surveyed engineering.
 *
 * The group holds the lining (`semantic:tunnels`, solid), the cutters that open the ground over
 * it, and what the bores carry (`TERRAIN_TUNNEL_MESHES`, see tunnel-fittings.ts).
 */
export function createTerrainTunnelObject(
  tile: TerrainSemanticTile,
  context: TerrainPyramidTileLayerContext,
  groundAt: (x: number, z: number) => number | undefined = (x, z) =>
    context.heightfield.sampleHeight(context.origin[0] + x, context.origin[1] + z),
  options: TerrainTunnelObjectOptions = {},
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'terrain:tunnels';
  const builder = new TerrainSurfaceMeshBuilder(context);
  const records: TunnelSegment[] = [];
  const openings: [number, number][][] = [];
  const ceilings: number[] = [];
  const concrete = new THREE.Color(TERRAIN_TUNNEL_LINING.concrete),
    soffit = new THREE.Color(TERRAIN_TUNNEL_LINING.soffit),
    deckColor = new THREE.Color(TERRAIN_TUNNEL_LINING.platform),
    tactile = new THREE.Color(TERRAIN_TUNNEL_LINING.tactile);
  const floors: Record<TerrainTunnelFamily, THREE.Color> = {
    road: new THREE.Color(TERRAIN_TUNNEL_LINING.asphalt),
    rail: new THREE.Color(TERRAIN_TUNNEL_LINING.ballast),
    path: new THREE.Color(TERRAIN_TUNNEL_LINING.paving),
  };
  const size = context.tileSize;

  // The tile's platforms in tile-local meters, with their bounds.
  const platforms = (options.platforms ?? []).flatMap((polygon) => {
    const scale = (ring: readonly TerrainSemanticPoint[]): TerrainSemanticPoint[] =>
      ring.map(([u, v]): TerrainSemanticPoint => [u * size, v * size]);
    const outer = scale(polygon.outer);
    if (outer.length < 3) return [];
    let minX = Number.POSITIVE_INFINITY,
      minZ = Number.POSITIVE_INFINITY,
      maxX = Number.NEGATIVE_INFINITY,
      maxZ = Number.NEGATIVE_INFINITY;
    for (const [x, z] of outer) {
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minZ = Math.min(minZ, z);
      maxZ = Math.max(maxZ, z);
    }
    return [
      {
        polygon: { outer, holes: (polygon.holes ?? []).map(scale) } as TerrainSemanticPolygon,
        bounds: [minX, minZ, maxX, maxZ] as const,
        /** The bores that widened over it, and the floor and height to draw it at. */
        used: new Set<number>(),
      },
    ];
  });
  // Every bore's floor and roof along it first: what one bore gives up to another depends on both.
  interface Draft {
    feature: TerrainTransportationFeature;
    family: TerrainTunnelFamily;
    width: number;
    height: number;
    path: TerrainLinePath;
    profile: TerrainTunnelBoreProfile;
    /** A trough: a stretch of approach, never roofed. */
    open: boolean;
    /** The tunnel line it was made from. */
    line: TerrainSemanticLine;
    /** A modeled entrance's drawn lining, from the start of `path` (its mouth). */
    lining?: { length: number; floorHalf: number };
  }
  const drafts: Draft[] = [];
  /**
   * Where a bore's line meets another bore's line end to end, other than a trough: a fork, or
   * where a branch the route left out leaves (completeRoutes keeps a piece's fork only where
   * another piece goes on). Inside the hill, not a portal.
   */
  const lineEnds: {
    x: number;
    z: number;
    trough: boolean;
    line: TerrainSemanticLine;
    stairs: boolean;
  }[] = [];
  for (const feature of tile.transportation) {
    if (!feature.tunnel) continue;
    for (const line of feature.lines)
      for (const p of [line[0], line.at(-1)] as TerrainSemanticPoint[])
        if (p)
          lineEnds.push({
            x: p[0] * size,
            z: p[1] * size,
            trough: feature.tunnelOpen === true,
            stairs: stairway(feature),
            line,
          });
  }
  const inside = (x: number, z: number, line: TerrainSemanticLine): boolean =>
    lineEnds.some(
      (end) => end.line !== line && !end.trough && Math.hypot(end.x - x, end.z - z) < 0.5,
    );
  /** A portal's floor: the pavement on its cutting's floor, or on the ground. */
  const portalFloor = (x: number, z: number, lift: number): number | undefined => {
    const ground = options.portalGround?.(x, z) ?? groundAt(x, z);
    return ground === undefined ? undefined : ground + lift;
  };
  /** The floor at a fork (see the header), once per fork, for every piece that meets there. */
  const forkFloors: { x: number; z: number; floor: number | undefined }[] = [];
  const forkFloor = (
    x: number,
    z: number,
    height: number,
    lift: number,
    grade: number,
  ): number | undefined => {
    const known = forkFloors.find((fork) => Math.hypot(fork.x - x, fork.z - z) < 0.5);
    if (known) return known.floor;
    const ground = groundAt(x, z);
    let floor: number | undefined;
    if (ground !== undefined) {
      // As high as the clear height and cover under the ground there allow, at most.
      const envelope = ground - height - TERRAIN_TUNNEL_COVER;
      // The pieces that meet here and run to a portal: their floor there, length and direction.
      const arms: { floor: number; length: number; dx: number; dz: number }[] = [];
      let forkGrade = grade;
      for (const end of lineEnds) {
        if (end.trough || Math.hypot(end.x - x, end.z - z) >= 0.5) continue;
        const line = end.line;
        const start = line[0] as TerrainSemanticPoint;
        const atStart = Math.hypot(start[0] * size - x, start[1] * size - z) < 0.5;
        const far = (atStart ? line.at(-1) : line[0]) as TerrainSemanticPoint;
        const next = (atStart ? line[1] : line.at(-2)) as TerrainSemanticPoint | undefined;
        if (!next || inside(far[0] * size, far[1] * size, line)) continue;
        const floorThere = portalFloor(far[0] * size, far[1] * size, lift);
        if (floorThere === undefined) continue;
        // All branches meet at the landing. A ramp's preferred grade would lift the
        // landing through the street, but even stairs need enough room to descend.
        if (end.stairs) forkGrade = STAIR_GRADE;
        const dx = next[0] * size - x,
          dz = next[1] * size - z,
          span = Math.hypot(dx, dz) || 1;
        arms.push({
          floor: floorThere,
          length: terrainLinePath(line, size).length,
          dx: dx / span,
          dz: dz / span,
        });
      }
      // The two that run most nearly through it: the straight bore between their portals.
      let straight: number | undefined;
      let through = 0;
      for (let i = 0; i < arms.length; i++)
        for (let j = i + 1; j < arms.length; j++) {
          const a = arms[i] as (typeof arms)[number],
            b = arms[j] as (typeof arms)[number];
          const dot = a.dx * b.dx + a.dz * b.dz;
          if (dot >= through) continue;
          through = dot;
          straight = (a.floor * b.length + b.floor * a.length) / (a.length + b.length);
        }
      if (straight === undefined && arms.length === 1)
        straight = (arms[0] as (typeof arms)[number]).floor;
      floor = Math.min(envelope, straight ?? envelope);
      // And within each piece's grade of its portal, where they allow one floor.
      let low = Number.NEGATIVE_INFINITY,
        high = Number.POSITIVE_INFINITY;
      for (const arm of arms) {
        low = Math.max(low, arm.floor - forkGrade * arm.length);
        high = Math.min(high, arm.floor + forkGrade * arm.length);
      }
      if (low <= high) floor = Math.max(low, Math.min(high, floor));
    }
    forkFloors.push({ x, z, floor });
    return floor;
  };
  /** The ground this tile draws at a tile-local point; undefined beyond the tile. */
  const drawnAt = (x: number, z: number): number | undefined =>
    x < -1e-6 || x > size + 1e-6 || z < -1e-6 || z > size + 1e-6
      ? undefined
      : builder.groundHeight(Math.max(0, Math.min(size, x)), Math.max(0, Math.min(size, z)));
  for (const feature of tile.transportation) {
    if (!feature.tunnel) continue;
    const kind = transportKind(feature);
    const width = transportWidth(feature, kind);
    const height = terrainTunnelClearance(feature, kind);
    const lift = transportSurfaceLift(kind);
    const family = terrainTunnelFamily(kind);
    const grade = TERRAIN_TUNNEL_GRADE[family];
    const authored = feature.tunnelFloorElevation;
    for (const line of feature.lines) {
      let path = terrainLinePath(line, size);
      if (!path.length) continue;
      const along =
        (route: TerrainLinePath) =>
        (d: number): number | undefined => {
          const p = sampleTerrainLine(route, d);
          return groundAt(p.x, p.z);
        };
      const groundAlong = along(path);
      const a = path.points[0] as TerrainSemanticPoint,
        b = path.points.at(-1) as TerrainSemanticPoint;
      let profile: TerrainTunnelBoreProfile;
      let startFloor: number, endFloor: number;
      if (authored !== undefined) {
        profile = { floorAt: () => authored, groundAt: (d) => groundAlong(d) ?? Number.NaN };
        startFloor = endFloor = authored;
      } else {
        // A portal's floor is the pavement on its cutting's floor (or the ground); a fork's is
        // where every bore meeting there puts it.
        const floorAtEnd = (point: TerrainSemanticPoint): number | undefined =>
          !feature.tunnelOpen && inside(point[0], point[1], line)
            ? forkFloor(point[0], point[1], height, lift, grade)
            : portalFloor(point[0], point[1], lift);
        const start = floorAtEnd(a),
          end = floorAtEnd(b);
        if (start === undefined || end === undefined) continue;
        startFloor = start;
        endFloor = end;
        profile = terrainTunnelBoreProfile(path.length, groundAlong, startFloor, endFloor, {
          clearance: height,
          ...(stairway(feature) ? { grade: STAIR_GRADE, zone: 0 } : { grade }),
        });
      }
      // A modeled entrance: the mouth is where the model has it, and the bore runs from there
      // (its path now starts at the mouth) at the model's grade until it joins its own.
      const [ox, oz] = context.origin;
      const portal = feature.tunnelOpen
        ? undefined
        : options.portalAt?.(context.pyramid, [ox + a[0], oz + a[1]], [ox + b[0], oz + b[1]]);
      const fit =
        portal &&
        fitTerrainTunnelPortal(
          path,
          context.origin,
          size,
          portal,
          width,
          height,
          portal.end === 0 ? endFloor : startFloor,
        );
      let lining: Draft['lining'];
      if (portal && fit) {
        path = fit.path;
        const fitted = along(path);
        profile = { floorAt: fit.floor, groundAt: (d) => fitted(d) ?? Number.NaN };
        if (portal.liningPlacement && options.liningIsVisible?.(portal.liningPlacement))
          lining = { length: portal.liningLength, floorHalf: (portal.liningFloorWidth ?? 0) / 2 };
      }
      drafts.push({
        feature,
        family,
        width,
        height,
        path,
        profile,
        open: feature.tunnelOpen === true,
        line,
        ...(lining ? { lining } : {}),
      });
    }
  }
  // Each end of each bore: where it is, the way out of the bore there, and its floor.
  const mouths = drafts.flatMap((draft, index) => {
    const { points, length } = draft.path;
    return ([0, 1] as const).flatMap((end) => {
      const at = (end === 0 ? points[0] : points.at(-1)) as TerrainSemanticPoint,
        inward = (end === 0 ? points[1] : points.at(-2)) as TerrainSemanticPoint | undefined;
      if (!inward) return [];
      const span = Math.hypot(at[0] - inward[0], at[1] - inward[1]);
      if (span < 1e-9) return [];
      return [
        {
          draft: index,
          end,
          x: at[0],
          z: at[1],
          outX: (at[0] - inward[0]) / span,
          outZ: (at[1] - inward[1]) / span,
          floor: draft.profile.floorAt(end === 0 ? 0 : length),
        },
      ];
    });
  });
  /** The end of another bore that goes on from this one: the same place, the other way out. */
  /**
   * The end of another bore that goes on from this one: the same place, the other way out; at a
   * fork, the one that goes on straightest.
   */
  const onward = (own: (typeof mouths)[number]): (typeof mouths)[number] | undefined => {
    let best: (typeof mouths)[number] | undefined;
    let straightest = 0;
    for (const other of mouths) {
      if (other.draft === own.draft || Math.hypot(other.x - own.x, other.z - own.z) >= 0.5)
        continue;
      const dot = own.outX * other.outX + own.outZ * other.outZ;
      if (dot < straightest) {
        straightest = dot;
        best = other;
      }
    }
    return best;
  };
  const bores: Bore[] = [];
  /** Each draft's bore, and the drafts that go on from its ends. */
  const built = new Map<number, Bore>();
  const continues = new Map<number, number[]>();
  drafts.forEach((draft, index) => {
    const { feature, family, width, height } = draft;
    // How far each end is built out to the end of a bore beside it, and the floor it comes to.
    const out = ([0, 1] as const).map((end) => {
      const own = mouths.find((mouth) => mouth.draft === index && mouth.end === end);
      let reach = 0,
        floor = 0;
      // Not an end that another bore goes on from: a trough meets its tunnel there, and built
      // out, each lay along the first of the other.
      if (own && !onward(own))
        for (const other of mouths) {
          if (other.draft === index) continue;
          const beside = drafts[other.draft] as Draft;
          const dx = other.x - own.x,
            dz = other.z - own.z;
          const along = dx * own.outX + dz * own.outZ;
          if (along <= Math.max(reach, 0.3) || along > MOUTH_STAGGER) continue;
          if (own.outX * other.outX + own.outZ * other.outZ < 0.9) continue;
          if (
            Math.abs(dx * own.outZ - dz * own.outX) >=
            (width + beside.width) / 2 + 2 * MERGE_REACH
          )
            continue;
          if (Math.abs(other.floor - own.floor) > 1.5) continue;
          reach = along;
          floor = other.floor;
        }
      return own && reach > 0
        ? { reach, floor, x: own.x + own.outX * reach, z: own.z + own.outZ * reach }
        : undefined;
    });
    let path = draft.path,
      profile = draft.profile;
    if (out[0] || out[1]) {
      const inner = draft.profile,
        innerLength = draft.path.length;
      const before = out[0]?.reach ?? 0,
        after = out[1]?.reach ?? 0;
      path = terrainLinePath(
        [
          ...(out[0] ? [[out[0].x / size, out[0].z / size] as TerrainSemanticPoint] : []),
          ...draft.path.points.map(([x, z]) => [x / size, z / size] as TerrainSemanticPoint),
          ...(out[1] ? [[out[1].x / size, out[1].z / size] as TerrainSemanticPoint] : []),
        ],
        size,
      );
      const extended = path;
      const startFloor = inner.floorAt(0),
        endFloor = inner.floorAt(innerLength);
      profile = {
        floorAt: (d) =>
          d < before
            ? (out[0]?.floor ?? startFloor) +
              (startFloor - (out[0]?.floor ?? startFloor)) * (d / before)
            : d > before + innerLength && after > 0
              ? endFloor +
                ((out[1]?.floor ?? endFloor) - endFloor) *
                  Math.min(1, (d - before - innerLength) / after)
              : inner.floorAt(d - before),
        groundAt: (d) => {
          if (d >= before && d <= before + innerLength) return inner.groundAt(d - before);
          const p = sampleTerrainLine(extended, d);
          return groundAt(p.x, p.z) ?? Number.NaN;
        },
      };
    }
    // Where another bore goes on from an end, the two share that cross-section: the one a single
    // line would have at the bend between them. Each end square to its own bore left a wedge
    // open on the outside of the bend, and had the two overlap on the inside.
    const joins = ([0, 1] as const).map((end) => {
      const own = mouths.find((mouth) => mouth.draft === index && mouth.end === end);
      const other = own && onward(own);
      if (!own || !other) return undefined;
      const list = continues.get(index);
      if (list) list.push(other.draft);
      else continues.set(index, [other.draft]);
      // Along this bore's own direction: into the bend, and out of it.
      return end === 1
        ? terrainLineMiter([own.outX, own.outZ], [-other.outX, -other.outZ])
        : terrainLineMiter([other.outX, other.outZ], [-own.outX, -own.outZ]);
    });
    if (joins[0] || joins[1])
      path = {
        ...path,
        ...(joins[0] ? { startJoin: joins[0] } : {}),
        ...(joins[1] ? { endJoin: joins[1] } : {}),
      };
    const lids = crossedStretches(path, options.crossings, size);
    const half = width / 2;
    /** The lowest ground the tile draws across the bore at `d`; undefined where part is beyond it. */
    const drawnOver = (d: number): number | undefined => {
      const center = sampleTerrainLine(path, d),
        across = sampleTerrainLine(path, d, 1);
      let lowest = Number.POSITIVE_INFINITY;
      for (const o of [-half, 0, half]) {
        const ground = drawnAt(
          center.x + (across.x - center.x) * o,
          center.z + (across.z - center.z) * o,
        );
        if (ground === undefined) return undefined;
        lowest = Math.min(lowest, ground);
      }
      return lowest;
    };
    const covered = (d: number, y: number): boolean => {
      const ground = profile.groundAt(d);
      if (!(Number.isNaN(ground) || y + height + MIN_COVER <= ground)) return false;
      // And under the ground that is drawn. Where grading has taken that away (the end of a
      // cutting, a road bench beside the bore) a roof would stand in the open as a box.
      const drawn = drawnOver(d);
      return drawn === undefined || y + height - ROOF_PROUD <= drawn;
    };
    // Neither a lid nor a wall stands over the ground: a lid lies under the road it carries as
    // that road is drawn, however low that leaves it, and an open stretch's walls end in a
    // parapet over the ground beside them.
    const lidTop = (d: number, y: number): number => {
      const ground = profile.groundAt(d);
      const drawn = drawnOver(d);
      const under = Number.isNaN(ground)
        ? drawn
        : drawn === undefined
          ? ground
          : Math.min(ground, drawn);
      return under === undefined
        ? y + height
        : Math.max(y + LID_THICKNESS, Math.min(y + height, under - LID_DEPTH));
    };
    const wallTop = (d: number, y: number, sign: number): number => {
      const beside = sampleTerrainLine(path, d, sign * (half + WALL_SETBACK));
      const ground = drawnAt(beside.x, beside.z) ?? profile.groundAt(d);
      return Number.isNaN(ground) ? y + height : Math.max(ground + PARAPET, y + CURB);
    };
    // The end of the line that sorts first, where the world has it: two tiles drawing the same
    // two bores must agree which of them a point midway between is.
    const first = path.points[0] as TerrainSemanticPoint,
      last = path.points.at(-1) as TerrainSemanticPoint;
    const [ex, ez] =
      first[0] < last[0] || (first[0] === last[0] && first[1] <= last[1]) ? first : last;
    const bore: Bore = {
      index: bores.length,
      joined: new Set(),
      order: [
        Math.round((context.origin[0] + ex) * 100),
        Math.round((context.origin[1] + ez) * 100),
        Math.round(path.length * 100),
      ],
      feature,
      family,
      path,
      half: width / 2,
      height,
      profile,
      pieces: [],
      line: draft.line,
      platforms: [],
    };
    if (draft.lining) {
      // Measured from the mouth, past anything the start was built out by.
      const from = out[0]?.reach ?? 0;
      bore.lined = {
        from,
        to: from + draft.lining.length,
        floorHalf: draft.lining.floorHalf,
      };
    }
    // Pieces between the line's vertices, and between the places it crosses the tile's edge:
    // each piece then lies in one tile, which reads the ground it draws for it. A drawn lining
    // ends on a piece's end.
    const breaks = new Set<number>(path.distances);
    if (bore.lined && bore.lined.to < path.length) breaks.add(bore.lined.to);
    for (let i = 1; i < path.points.length; i++) {
      const a = path.points[i - 1] as TerrainSemanticPoint,
        b = path.points[i] as TerrainSemanticPoint;
      const from = path.distances[i - 1] as number,
        span = (path.distances[i] as number) - from;
      for (const axis of [0, 1] as const)
        for (const edge of [0, size]) {
          if ((a[axis] - edge) * (b[axis] - edge) >= 0) continue;
          breaks.add(from + (span * (edge - a[axis])) / (b[axis] - a[axis]));
        }
    }
    const stations = [...breaks].sort((x, y) => x - y);
    for (let i = 1; i < stations.length; i++) {
      const start = stations[i - 1] as number,
        end = stations[i] as number;
      if (end - start < 1e-6) continue;
      for (let d = start; d < end; d += 6) {
        const next = Math.min(end, d + 6);
        const y0 = profile.floorAt(d),
          y1 = profile.floorAt(next);
        // A trough is never roofed: the map has it open to the sky.
        const over: Over =
          !draft.open && covered(d, y0) && covered(next, y1)
            ? 'covered'
            : lids.some(([from, to]) => from < next && to > d)
              ? 'lid'
              : 'open';
        const p0 = sampleTerrainLine(path, d),
          p1 = sampleTerrainLine(path, next);
        const tops =
          over === 'open'
            ? [wallTop(d, y0, -1), wallTop(next, y1, -1), wallTop(d, y0, 1), wallTop(next, y1, 1)]
            : over === 'covered'
              ? [y0 + height, y1 + height, y0 + height, y1 + height]
              : [lidTop(d, y0), lidTop(next, y1), lidTop(d, y0), lidTop(next, y1)];
        const [l0, l1, r0, r1] = tops as [number, number, number, number];
        bore.pieces.push({
          bore: bore.index,
          d0: d,
          d1: next,
          ax: p0.x,
          az: p0.z,
          bx: p1.x,
          bz: p1.z,
          span: Math.hypot(p1.x - p0.x, p1.z - p0.z),
          y0,
          y1,
          c0: Math.max(l0, r0),
          c1: Math.max(l1, r1),
          l0,
          l1,
          r0,
          r1,
          over,
          near: false,
        });
      }
    }
    if (bore.pieces.length) {
      (bore.pieces[0] as BorePiece).first = true;
      (bore.pieces.at(-1) as BorePiece).last = true;
      bores.push(bore);
      built.set(index, bore);
    }
  });
  for (const [index, others] of continues) {
    const bore = built.get(index);
    if (!bore) continue;
    bore.joined = new Set(others.flatMap((other) => built.get(other) ?? []));
  }

  // Pieces by cell, and which of them have another bore within reach. A lone bore asks nothing.
  const cells = new Map<number, BorePiece[]>();
  if (bores.length > 1) {
    for (const bore of bores)
      for (const piece of bore.pieces) {
        const reach = bore.half + MERGE_REACH + CLAIM_OVERREACH;
        const i0 = Math.floor((Math.min(piece.ax, piece.bx) - reach) / CLAIM_CELL),
          i1 = Math.floor((Math.max(piece.ax, piece.bx) + reach) / CLAIM_CELL),
          j0 = Math.floor((Math.min(piece.az, piece.bz) - reach) / CLAIM_CELL),
          j1 = Math.floor((Math.max(piece.az, piece.bz) + reach) / CLAIM_CELL);
        for (let i = i0; i <= i1; i++)
          for (let j = j0; j <= j1; j++) {
            const key = claimKey(i, j);
            const list = cells.get(key);
            if (list) list.push(piece);
            else cells.set(key, [piece]);
          }
      }
    for (const list of cells.values())
      for (let i = 0; i < list.length; i++)
        for (let j = i + 1; j < list.length; j++) {
          const p = list[i] as BorePiece,
            q = list[j] as BorePiece;
          if (p.bore === q.bore || (p.near && q.near)) continue;
          const reach =
            (bores[p.bore] as Bore).half +
            (bores[q.bore] as Bore).half +
            2 * MERGE_REACH +
            CLAIM_OVERREACH;
          const apart = Math.min(
            segmentDistance(p.ax, p.az, q.ax, q.az, q.bx, q.bz),
            segmentDistance(p.bx, p.bz, q.ax, q.az, q.bx, q.bz),
            segmentDistance((p.ax + p.bx) / 2, (p.az + p.bz) / 2, q.ax, q.az, q.bx, q.bz),
            segmentDistance(q.ax, q.az, p.ax, p.az, p.bx, p.bz),
            segmentDistance(q.bx, q.bz, p.ax, p.az, p.bx, p.bz),
            segmentDistance((q.ax + q.bx) / 2, (q.az + q.bz) / 2, p.ax, p.az, p.bx, p.bz),
          );
          if (apart < reach) p.near = q.near = true;
        }
  }
  // A railway bore's pieces that a platform lies beside are worked out in detail, like those
  // another bore comes near: the platform may begin and end along them.
  if (platforms.length)
    for (const bore of bores) {
      if (bore.family !== 'rail') continue;
      const reach = bore.half + PLATFORM_REACH;
      for (const piece of bore.pieces) {
        const minX = Math.min(piece.ax, piece.bx) - reach,
          maxX = Math.max(piece.ax, piece.bx) + reach,
          minZ = Math.min(piece.az, piece.bz) - reach,
          maxZ = Math.max(piece.az, piece.bz) + reach;
        platforms.forEach((platform, index) => {
          const [x0, z0, x1, z1] = platform.bounds;
          if (x1 < minX || x0 > maxX || z1 < minZ || z0 > maxZ) return;
          piece.near = true;
          if (!bore.platforms.includes(index)) bore.platforms.push(index);
        });
      }
    }
  // Railway bore pieces by cell, for `nearerBore`, numbered in the order the bores list them.
  // Asked at every step across every platform section, a scan of every railway piece was most
  // of a tile's build under a city's underground stations (190 ms in one frame over Sydney).
  let railCells: Map<number, RailCandidate[]> | undefined;
  const railCellsOf = (): Map<number, RailCandidate[]> => {
    if (railCells) return railCells;
    railCells = new Map();
    let order = 0;
    for (const bore of bores) {
      if (bore.family !== 'rail') continue;
      for (const piece of bore.pieces) {
        const candidate: RailCandidate = { order: order++, bore, piece, seen: -1 };
        const i0 = Math.floor(Math.min(piece.ax, piece.bx) / RAIL_CELL),
          i1 = Math.floor(Math.max(piece.ax, piece.bx) / RAIL_CELL),
          j0 = Math.floor(Math.min(piece.az, piece.bz) / RAIL_CELL),
          j1 = Math.floor(Math.max(piece.az, piece.bz) / RAIL_CELL);
        for (let i = i0; i <= i1; i++)
          for (let j = j0; j <= j1; j++) {
            const key = claimKey(i, j);
            const list = railCells.get(key);
            if (list) list.push(candidate);
            else railCells.set(key, [candidate]);
          }
      }
    }
    return railCells;
  };
  const railFound: RailCandidate[] = [];
  let railAsk = 0;
  /** The railway bore other than `self` whose centerline is nearer the point than `own`, there. */
  const nearerBore = (self: Bore, x: number, z: number, own: number): Claim | undefined => {
    let best: Claim | undefined;
    let nearest = own;
    // Every piece whose bounds come within `own` of the point shares a cell with the square
    // `own` round it; taken in the bores' order, a tie keeps the piece a full scan kept.
    const index = railCellsOf();
    const ask = railAsk++;
    railFound.length = 0;
    for (let i = Math.floor((x - own) / RAIL_CELL); i <= Math.floor((x + own) / RAIL_CELL); i++)
      for (let j = Math.floor((z - own) / RAIL_CELL); j <= Math.floor((z + own) / RAIL_CELL); j++)
        for (const candidate of index.get(claimKey(i, j)) ?? []) {
          if (candidate.seen === ask || candidate.bore === self) continue;
          candidate.seen = ask;
          railFound.push(candidate);
        }
    if (railFound.length > 1) railFound.sort((a, b) => a.order - b.order);
    for (const { piece } of railFound) {
      if (
        x < Math.min(piece.ax, piece.bx) - nearest ||
        x > Math.max(piece.ax, piece.bx) + nearest ||
        z < Math.min(piece.az, piece.bz) - nearest ||
        z > Math.max(piece.az, piece.bz) + nearest
      )
        continue;
      const distance = segmentDistance(x, z, piece.ax, piece.az, piece.bx, piece.bz);
      if (distance >= nearest) continue;
      const dx = piece.bx - piece.ax,
        dz = piece.bz - piece.az;
      const span = dx * dx + dz * dz;
      const t =
        span > 0 ? Math.max(0, Math.min(1, ((x - piece.ax) * dx + (z - piece.az) * dz) / span)) : 0;
      nearest = distance;
      best = {
        floor: piece.y0 + (piece.y1 - piece.y0) * t,
        top: piece.c0 + (piece.c1 - piece.c0) * t,
        open: piece.over === 'open',
      };
    }
    return best;
  };

  /**
   * The bore other than `self` that the point is deeper inside than `depth` (how far it lies
   * inside `self`), where their clear spaces share height: the one it is deepest inside. Both
   * depths are measured from `MERGE_REACH` beyond the bore's wall, so a point just outside two
   * bores that nearly touch is still one's or the other's.
   */
  const claimAt = (
    self: Bore,
    x: number,
    z: number,
    floor: number,
    top: number,
    depth: number,
  ): Claim | undefined => {
    const list = cells.get(claimKey(Math.floor(x / CLAIM_CELL), Math.floor(z / CLAIM_CELL)));
    if (!list) return undefined;
    let best: Claim | undefined;
    let deepest = depth;
    for (const piece of list) {
      if (piece.bore === self.index) continue;
      const other = bores[piece.bore] as Bore;
      if (self.joined.has(other)) continue;
      const span = piece.span;
      if (span < 1e-9) continue;
      const dx = piece.bx - piece.ax,
        dz = piece.bz - piece.az;
      const along = ((x - piece.ax) * dx + (z - piece.az) * dz) / span;
      // A little past either end of a piece, which closes the gaps between pieces at a bend;
      // but not past an end of the bore. A trough and its tunnel meet end to end, and each
      // took the other's last cross-section for its own.
      if (
        along < (piece.first ? 1e-6 : -CLAIM_OVERREACH) ||
        along > (piece.last ? span - 1e-6 : span + CLAIM_OVERREACH)
      )
        continue;
      const t = Math.max(0, Math.min(1, along / span));
      const inside =
        other.half + MERGE_REACH - Math.abs(((x - piece.ax) * dz - (z - piece.az) * dx) / span);
      if (inside <= 1e-6) continue;
      const otherFloor = piece.y0 + (piece.y1 - piece.y0) * t,
        otherTop = piece.c0 + (piece.c1 - piece.c0) * t;
      // A lid or a curb-high open stretch has less height than that to share: half of it, then.
      const share = Math.min(SHARED_HEIGHT, (top - floor) / 2, (otherTop - otherFloor) / 2);
      if (Math.min(top, otherTop) - Math.max(floor, otherFloor) < share) continue;
      const tie = Math.abs(inside - deepest) <= 1e-6;
      if (tie) {
        // Exactly between two bores (the point where they join): the one that sorts first.
        if (best !== undefined) continue;
        const a = other.order,
          b = self.order;
        const before =
          a[0] !== b[0]
            ? a[0] < b[0]
            : a[1] !== b[1]
              ? a[1] < b[1]
              : a[2] !== b[2]
                ? a[2] < b[2]
                : other.index < self.index;
        if (!before) continue;
      } else if (inside < deepest) continue;
      deepest = Math.max(deepest, inside);
      best = { floor: otherFloor, top: otherTop, open: piece.over === 'open' };
    }
    return best;
  };

  /**
   * Cross-sections worked out, by piece and station: the lining and the fittings along it ask for
   * the same piece ends, each dozens of `claimAt` calls beside another bore. Never changed once
   * made.
   */
  const cuts = new Map<BorePiece, Map<number, Cut>>();
  /** The bore's cross-section at `d`, a station of `piece`: what of it is the bore's own. */
  const cut = (bore: Bore, piece: BorePiece, d: number): Cut => {
    let known = cuts.get(piece);
    const kept = known?.get(d);
    if (kept) return kept;
    const section = cutAt(bore, piece, d);
    if (!known) {
      known = new Map();
      cuts.set(piece, known);
    }
    known.set(d, section);
    return section;
  };
  const cutAt = (bore: Bore, piece: BorePiece, d: number): Cut => {
    const center = sampleTerrainLine(bore.path, d),
      across = sampleTerrainLine(bore.path, d, 1);
    const span = piece.d1 - piece.d0;
    const t = span > 0 ? Math.max(0, Math.min(1, (d - piece.d0) / span)) : 0;
    const section: Cut = {
      d,
      y: piece.y0 + (piece.y1 - piece.y0) * t,
      top: piece.c0 + (piece.c1 - piece.c0) * t,
      leftTop: piece.l0 + (piece.l1 - piece.l0) * t,
      rightTop: piece.r0 + (piece.r1 - piece.r0) * t,
      over: piece.over,
      lo: -bore.half,
      hi: bore.half,
      gone: false,
      x: center.x,
      z: center.z,
      nx: across.x - center.x,
      nz: across.z - center.z,
      tx: center.dx,
      tz: center.dz,
      left: undefined,
      right: undefined,
    };
    if (!piece.near) return section;
    const ask = (o: number): Claim | undefined =>
      claimAt(
        bore,
        section.x + section.nx * o,
        section.z + section.nz * o,
        section.y,
        section.top,
        bore.half + MERGE_REACH - Math.abs(o),
      );
    for (const sign of [-1, 1]) {
      let claim = ask(sign * bore.half);
      if (!claim) {
        // Its own edge. Another bore just beyond it: out to the line between them, and no wall.
        const far = sign * (bore.half + MERGE_REACH);
        claim = ask(far);
        if (!claim) continue;
        let own = sign * bore.half,
          beyond = far;
        for (let k = 0; k < 6; k++) {
          const middle = (own + beyond) / 2;
          const next = ask(middle);
          if (next) {
            beyond = middle;
            claim = next;
          } else own = middle;
        }
        if (sign < 0) {
          section.lo = own;
          section.left = claim;
        } else {
          section.hi = own;
          section.right = claim;
        }
        continue;
      }
      // Inward from the edge to the first place that is the bore's own, then between the two.
      let outer = sign * bore.half;
      let inner: number | undefined;
      for (
        let reach = bore.half - CLAIM_STEP;
        reach > -bore.half - CLAIM_STEP;
        reach -= CLAIM_STEP
      ) {
        const o = sign * Math.max(reach, -bore.half);
        const next = ask(o);
        if (!next) {
          inner = o;
          break;
        }
        outer = o;
        claim = next;
      }
      if (inner === undefined) {
        section.gone = true;
        return section;
      }
      let own: number = inner;
      for (let k = 0; k < 6; k++) {
        const middle: number = (outer + own) / 2;
        const next = ask(middle);
        if (next) {
          outer = middle;
          claim = next;
        } else own = middle;
      }
      if (sign < 0) {
        section.lo = own;
        section.left = claim;
      } else {
        section.hi = own;
        section.right = claim;
      }
    }
    if (section.lo >= section.hi) section.gone = true;
    if (bore.platforms.length && !section.gone) widenOverPlatforms(bore, section);
    return section;
  };
  /**
   * Widen a railway bore's own side out over a platform beside its track: one that begins within
   * the bore, or within a meter past its wall, out to its far edge and a little more. Not past
   * the line midway to another railway bore's track: there the two share the platform's space.
   */
  const widenOverPlatforms = (bore: Bore, section: Cut): void => {
    for (const sign of [-1, 1]) {
      if ((sign < 0 ? section.left : section.right) !== undefined) continue;
      const edge = Math.abs(sign < 0 ? section.lo : section.hi);
      const at = (o: number): TerrainSemanticPoint => [
        section.x + section.nx * sign * o,
        section.z + section.nz * sign * o,
      ];
      const on = (o: number): number | undefined => {
        const [x, z] = at(o);
        for (const index of bore.platforms) {
          const platform = platforms[index] as (typeof platforms)[number];
          const [x0, z0, x1, z1] = platform.bounds;
          if (x < x0 || x > x1 || z < z0 || z > z1) continue;
          if (pointInPolygon([x, z], platform.polygon)) return index;
        }
        return undefined;
      };
      let reach: number | undefined;
      let used: number | undefined;
      for (let o = Math.max(0.5, edge - 2); o <= edge + PLATFORM_REACH; o += PLATFORM_STEP) {
        const index = on(o);
        if (index !== undefined) {
          reach = o;
          used = index;
        } else if (reach !== undefined || o > edge + 1) break;
      }
      if (reach === undefined || used === undefined) continue;
      // The platform's far edge, between the last place on it and the next step off it.
      let last: number = reach,
        off: number = reach + PLATFORM_STEP;
      for (let k = 0; k < 6; k++) {
        const middle: number = (last + off) / 2;
        if (on(middle) !== undefined) last = middle;
        else off = middle;
      }
      reach = last;
      if (reach + PLATFORM_CLEARANCE <= edge) continue;
      let far = reach + PLATFORM_CLEARANCE;
      let claim: Claim | undefined;
      for (let o = edge; o <= far; o += PLATFORM_STEP) {
        const [x, z] = at(o);
        const other = nearerBore(bore, x, z, o);
        if (other) {
          far = o;
          claim = other;
          break;
        }
      }
      if (far <= edge) continue;
      (platforms[used] as (typeof platforms)[number]).used.add(bore.index);
      if (sign < 0) {
        section.lo = -far;
        if (claim) section.left = claim;
      } else {
        section.hi = far;
        if (claim) section.right = claim;
      }
    }
  };
  const point = (section: Cut, o: number, y: number): [number, number, number] => [
    section.x + section.nx * o,
    y,
    section.z + section.nz * o,
  ];
  const offTile = (points: readonly (readonly [number, number, number])[]): boolean => {
    let minX = Number.POSITIVE_INFINITY,
      minZ = Number.POSITIVE_INFINITY,
      maxX = Number.NEGATIVE_INFINITY,
      maxZ = Number.NEGATIVE_INFINITY;
    for (const p of points) {
      minX = Math.min(minX, p[0]);
      maxX = Math.max(maxX, p[0]);
      minZ = Math.min(minZ, p[2]);
      maxZ = Math.max(maxZ, p[2]);
    }
    return maxX < 0 || minX > size || maxZ < 0 || minZ > size;
  };
  /** The lining between two cross-sections of one piece. */
  const lining = (bore: Bore, piece: BorePiece, from: Cut, to: Cut): void => {
    if (from.gone && to.gone) return;
    // A bore that ends inside another closes to a point.
    const pinch = (gone: Cut, kept: Cut): Cut => {
      const middle = (kept.lo + kept.hi) / 2;
      return { ...gone, lo: middle, hi: middle, left: kept.left, right: kept.right };
    };
    const a = from.gone ? pinch(from, to) : from,
      b = to.gone ? pinch(to, from) : to;
    const l0 = point(a, a.lo, a.y),
      r0 = point(a, a.hi, a.y),
      l1 = point(b, b.lo, b.y),
      r1 = point(b, b.hi, b.y);
    if (offTile([l0, r0, l1, r1])) return;
    const up = (p: readonly [number, number, number], top: number): [number, number, number] => [
      p[0],
      top,
      p[2],
    ];
    // Face normals point into the bore: collision raycasts cull back faces,
    // and capsule contacts must push walkers away from walls and onto the floor.
    builder.face([l0, r0, r1, l1], floors[bore.family]);
    if (piece.over !== 'open')
      builder.face(
        [up(l0, a.top), up(l1, b.top), up(r1, b.top), up(r0, a.top)],
        piece.over === 'covered' ? soffit : concrete,
      );
    for (const sign of [-1, 1]) {
      const p0 = sign < 0 ? l0 : r0,
        p1 = sign < 0 ? l1 : r1;
      const claim0 = sign < 0 ? a.left : a.right,
        claim1 = sign < 0 ? b.left : b.right;
      /** A face on this side between heights at each end, turned into the bore or out of it. */
      const side = (
        low0: number,
        low1: number,
        high0: number,
        high1: number,
        inward: boolean,
        color: THREE.Color,
      ): void => {
        if (!(high0 > low0 + 0.02) && !(high1 > low1 + 0.02)) return;
        const quad = [
          up(p0, low0),
          up(p1, low1),
          up(p1, Math.max(low1, high1)),
          up(p0, Math.max(low0, high0)),
        ];
        if (sign < 0 !== inward) quad.reverse();
        builder.face(quad, color);
      };
      if (!claim0 || !claim1) {
        // Its own wall, wherever no other bore lies beyond it.
        side(
          a.y,
          b.y,
          sign < 0 ? a.leftTop : a.rightTop,
          sign < 0 ? b.leftTop : b.rightTop,
          true,
          concrete,
        );
        continue;
      }
      // Another bore beyond: no wall, only the step down to a lower floor and up to a higher
      // roof (or, beside an open stretch, to the top of its walls).
      side(Math.min(a.y, claim0.floor), Math.min(b.y, claim1.floor), a.y, b.y, false, concrete);
      if (piece.over !== 'open')
        side(
          a.top,
          b.top,
          Math.max(a.top, claim0.top),
          Math.max(b.top, claim1.top),
          false,
          concrete,
        );
    }
  };
  /** Whether a modeled entrance's lining stands over a piece instead of the bore's own. */
  const isLined = (bore: Bore, piece: BorePiece): boolean =>
    bore.lined !== undefined &&
    piece.d0 >= bore.lined.from - 1e-6 &&
    piece.d1 <= bore.lined.to + 1e-6;
  /**
   * Under a drawn lining only the floor beside the one the lining lays (all of it where it lays
   * none): its walls and roof are the model's.
   */
  const linedFloor = (bore: Bore, from: Cut, to: Cut, floorHalf: number): void => {
    if (from.gone || to.gone) return;
    const strips: [number, number][] =
      floorHalf > 0
        ? [
            [from.lo, Math.min(from.hi, -floorHalf)],
            [Math.max(from.lo, floorHalf), from.hi],
          ]
        : [[from.lo, from.hi]];
    for (const [lo, hi] of strips) {
      if (!(hi > lo + 1e-3)) continue;
      // The same offsets at the far end, kept within what is the bore's own there.
      const lo1 = Math.max(to.lo, Math.min(to.hi, lo === from.lo ? to.lo : lo)),
        hi1 = Math.max(to.lo, Math.min(to.hi, hi === from.hi ? to.hi : hi));
      const quad = [
        point(from, lo, from.y),
        point(from, hi, from.y),
        point(to, hi1, to.y),
        point(to, lo1, to.y),
      ];
      if (!offTile(quad)) builder.face(quad, floors[bore.family]);
    }
  };
  /** The lining of a piece another bore comes near: more stations wherever a shared edge turns. */
  const shared = (bore: Bore, piece: BorePiece, from: Cut, to: Cut, depth: number): void => {
    const length = to.d - from.d;
    if (length > 0.2 && depth < 6) {
      let middle: Cut | undefined;
      let split =
        from.gone !== to.gone ||
        (from.left === undefined) !== (to.left === undefined) ||
        (from.right === undefined) !== (to.right === undefined);
      if (!split && length > 0.75) {
        middle = cut(bore, piece, (from.d + to.d) / 2);
        split =
          middle.gone !== from.gone ||
          (middle.left === undefined) !== (from.left === undefined) ||
          (middle.right === undefined) !== (from.right === undefined) ||
          Math.abs(middle.lo - (from.lo + to.lo) / 2) > SECTION_TOLERANCE ||
          Math.abs(middle.hi - (from.hi + to.hi) / 2) > SECTION_TOLERANCE;
      }
      if (split) {
        middle ??= cut(bore, piece, (from.d + to.d) / 2);
        shared(bore, piece, from, middle, depth + 1);
        shared(bore, piece, middle, to, depth + 1);
        return;
      }
    }
    lining(bore, piece, from, to);
  };

  for (const bore of bores) {
    const { path, profile } = bore;
    const width = bore.half * 2;
    /** Whether the bore goes on into another (not a trough) at its end `d` along it: no portal. */
    const forkAt = (d: number): boolean => {
      if (bore.feature.tunnelOpen) return false;
      const end = sampleTerrainLine(path, d);
      return inside(end.x, end.z, bore.line);
    };
    /**
     * The face over a portal or the end of an open stretch: up to the ground behind it and a
     * parapet. `forward` is the way along the bore that it looks, so the ground it holds back
     * lies the other way. The ground the bore was fitted to is the map's; the ground drawn may
     * lie lower (the end of an approach's cutting slopes up past the portal over a cell of the
     * rendered grid), and a face up to the map's ground stood over the mouth as a bare fin with
     * nothing behind it. So where this tile draws that ground, the face stops a parapet above
     * it, and is never less than a curb along the edge of the roof.
     */
    const headwall = (piece: BorePiece, d: number, bottom: number, forward: boolean): void => {
      const ground = profile.groundAt(d);
      if (Number.isNaN(ground)) return;
      const section = cut(bore, piece, d);
      if (section.gone) return;
      let top = ground + PARAPET;
      const back = forward ? -HEADWALL_SETBACK : HEADWALL_SETBACK;
      let drawn = Number.NEGATIVE_INFINITY;
      for (const o of [section.lo, (section.lo + section.hi) / 2, section.hi]) {
        const x = section.x + section.nx * o + section.tx * back,
          z = section.z + section.nz * o + section.tz * back;
        // Beyond this tile its ground is not this tile's to read: the map's stands.
        if (x < 0 || x > size || z < 0 || z > size) {
          drawn = Number.POSITIVE_INFINITY;
          break;
        }
        drawn = Math.max(
          drawn,
          context.heightfield.sampleHeight(context.origin[0] + x, context.origin[1] + z),
        );
      }
      top = Math.min(top, Math.max(bottom + HEADWALL_CURB, drawn + PARAPET));
      if (!(top > bottom + 0.05)) return;
      const l = point(section, section.lo, bottom),
        r = point(section, section.hi, bottom);
      if (offTile([l, r])) return;
      const quad: [number, number, number][] = [l, r, [r[0], top, r[2]], [l[0], top, l[2]]];
      // Its front toward the open side: (r - l) x up is its normal as wound.
      const looks = -(r[2] - l[2]) * section.tx + (r[0] - l[0]) * section.tz;
      if (looks > 0 !== forward) quad.reverse();
      builder.face(quad, concrete);
    };
    let previous: { over: Over; top: number } | undefined;
    for (const piece of bore.pieces) {
      // Where a closed stretch meets an open one, or the bore meets its portal, a face
      // closes the ground above the roof; under a drawn lining that face is the model's.
      const lined = isLined(bore, piece);
      if (previous === undefined) {
        if (piece.over !== 'open' && !forkAt(0) && !lined)
          headwall(piece, piece.d0, piece.c0, false);
      } else if (!lined && (previous.over === 'open') !== (piece.over === 'open'))
        headwall(
          piece,
          piece.d0,
          piece.over === 'open' ? previous.top : piece.c0,
          piece.over === 'open',
        );
      previous = { over: piece.over, top: piece.c1 };
      const left0 = sampleTerrainLine(path, piece.d0, -bore.half),
        right0 = sampleTerrainLine(path, piece.d0, bore.half);
      const left1 = sampleTerrainLine(path, piece.d1, -bore.half),
        right1 = sampleTerrainLine(path, piece.d1, bore.half);
      if (
        Math.max(left0.x, right0.x, left1.x, right1.x) < 0 ||
        Math.min(left0.x, right0.x, left1.x, right1.x) > size ||
        Math.max(left0.z, right0.z, left1.z, right1.z) < 0 ||
        Math.min(left0.z, right0.z, left1.z, right1.z) > size
      )
        continue;
      const from = cut(bore, piece, piece.d0),
        to = cut(bore, piece, piece.d1);
      if (lined) linedFloor(bore, from, to, bore.lined?.floorHalf ?? 0);
      else if (piece.near) shared(bore, piece, from, to, 0);
      else lining(bore, piece, from, to);
      // What the piece was built out to toward a bore beside it, or over a platform beside its
      // track (which may begin or end along it), is its space too.
      const extents = [from, to];
      if (bore.platforms.length && piece.near)
        for (let k = 1; k < 4; k++)
          extents.push(cut(bore, piece, piece.d0 + ((piece.d1 - piece.d0) * k) / 4));
      let low = -bore.half,
        high = bore.half;
      for (const section of extents)
        if (!section.gone) {
          low = Math.min(low, section.lo);
          high = Math.max(high, section.hi);
        }
      const widened = low < -bore.half || high > bore.half;
      const edge = (section: Cut, o: number): [number, number] => [
        section.x + section.nx * o,
        section.z + section.nz * o,
      ];
      // A roof or lid retains the ground above it: only ground below it opens (a portal, a
      // cut-and-cover stretch). An open stretch opens all of its ground.
      const outline = clipTerrainSurfacePolygon(
        widened
          ? [edge(from, low), edge(to, low), edge(to, high), edge(from, high)]
          : [
              [left0.x, left0.z],
              [left1.x, left1.z],
              [right1.x, right1.z],
              [right0.x, right0.z],
            ],
        size,
      );
      if (outline.length >= 3) {
        openings.push(outline);
        ceilings.push(
          piece.over === 'open' ? Math.max(piece.c0, piece.c1) + 1 : Math.min(piece.c0, piece.c1),
        );
      }
      records.push({
        a: [piece.ax, piece.az],
        b: [piece.bx, piece.bz],
        floor: piece.y0,
        endFloor: piece.y1,
        ceiling:
          piece.y0 +
          (piece.over === 'open'
            ? Math.max(piece.c0 - piece.y0, piece.c1 - piece.y1)
            : Math.min(piece.c0 - piece.y0, piece.c1 - piece.y1)),
        // Queries measure from the centerline: as wide as the farther edge either side.
        width: widened ? 2 * Math.max(-low, high) : width,
      });
    }
    const last = bore.pieces.at(-1);
    if (
      last &&
      previous &&
      previous.over !== 'open' &&
      !forkAt(path.length) &&
      !isLined(bore, last)
    )
      headwall(last, path.length, previous.top, true);
  }
  // The platforms the bores widened over, at the height over the floor of the nearest of them
  // that the surface layer gives a platform by its track: a deck, its face down to the floor, and
  // a tactile strip along each edge beside a track.
  for (const platform of platforms) {
    if (platform.used.size === 0) continue;
    const served = [...platform.used].map((index) => bores[index] as Bore);
    /** The nearest serving bore's centerline at X/Z: its floor there, and how far it is. */
    const nearest = (x: number, z: number): { floor: number; distance: number; bore: Bore } => {
      let best = { floor: 0, distance: Number.POSITIVE_INFINITY, bore: served[0] as Bore };
      for (const bore of served)
        for (const piece of bore.pieces) {
          const distance = segmentDistance(x, z, piece.ax, piece.az, piece.bx, piece.bz);
          if (distance >= best.distance) continue;
          const dx = piece.bx - piece.ax,
            dz = piece.bz - piece.az;
          const span = dx * dx + dz * dz;
          const t =
            span > 0
              ? Math.max(0, Math.min(1, ((x - piece.ax) * dx + (z - piece.az) * dz) / span))
              : 0;
          best = { floor: piece.y0 + (piece.y1 - piece.y0) * t, distance, bore };
        }
      return best;
    };
    const deckAt = (x: number, z: number): number => {
      const near = nearest(x, z);
      return near.floor + platformHeight(near.bore.feature);
    };
    const { outer, holes = [] } = platform.polygon;
    const rings = [outer, ...holes].map((ring) => ring.map(([x, z]) => new THREE.Vector2(x, z)));
    const points = rings.flat().map((v): TerrainSemanticPoint => [v.x, v.y]);
    for (const face of THREE.ShapeUtils.triangulateShape(
      rings[0] as THREE.Vector2[],
      rings.slice(1),
    ))
      builder.profiledPolygon(
        face.map((i) => points[i] as TerrainSemanticPoint),
        deckColor,
        deckAt,
      );
    // Its faces down to the floor, and a strip along each edge a track runs beside.
    const clockwise = ringSignedArea(outer) < 0;
    for (const ring of [outer, ...holes])
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i] as TerrainSemanticPoint,
          b = ring[(i + 1) % ring.length] as TerrainSemanticPoint;
        const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (length < 0.05) continue;
        const near = nearest((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
        const floorA = nearest(...a).floor,
          floorB = nearest(...b).floor;
        const topA = deckAt(...a),
          topB = deckAt(...b);
        builder.face(
          [
            [a[0], floorA, a[1]],
            [b[0], floorB, b[1]],
            [b[0], topB, b[1]],
            [a[0], topA, a[1]],
          ],
          concrete,
        );
        if (near.distance > near.bore.half - 0.2 || ring !== outer) continue;
        // Inward across the edge: to the left of it, going round a counterclockwise ring.
        const side = clockwise ? -1 : 1;
        const ix = (-(b[1] - a[1]) / length) * side * TACTILE_WIDTH,
          iz = ((b[0] - a[0]) / length) * side * TACTILE_WIDTH;
        builder.face(
          [
            [a[0], topA + 0.005, a[1]],
            [b[0], topB + 0.005, b[1]],
            [b[0] + ix, topB + 0.005, b[1] + iz],
            [a[0] + ix, topA + 0.005, a[1] + iz],
          ],
          tactile,
        );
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
  const mesh = builder.mesh('semantic:tunnels', terrainTunnelLiningMaterial(), false);
  if (mesh) {
    // Tunnel linings are solid, but never ground overlays that their own portal cuts can remove.
    mesh.userData.terrainTunnelSurface = true;
    group.add(mesh);
    segments.set(group, records);
    extents.set(group, boreExtent(records));
    tileSizes.set(group, context.tileSize);
    const ref = new WeakRef<THREE.Object3D>(group);
    objects.add(ref);
    objectRefs.set(group, ref);
    objectsVersion++;
    if (options.fittings !== false) {
      const fitted: TerrainTunnelFittingBore[] = bores.map((bore) => ({
        feature: bore.feature,
        family: bore.family,
        path: bore.path,
        half: bore.half,
        height: bore.height,
        spans: bore.pieces.map((piece) => [piece.d0, piece.d1] as const),
        section: (span, d) => {
          const piece = bore.pieces[span] as BorePiece;
          const section = cut(bore, piece, Math.max(piece.d0, Math.min(piece.d1, d)));
          // A fitting stands against a wall, not against the open side toward another bore,
          // nor in a modeled entrance's lining.
          const walled = !isLined(bore, piece);
          // Claims refer to other bores. Do not keep those graphs alive for later fitting.
          const { left, right, ...geometry } = section;
          return {
            ...geometry,
            leftWall: walled && left === undefined,
            rightWall: walled && right === undefined,
          };
        },
      }));
      if (options.deferFittings) {
        const { address, pyramid, descriptor, heightfield, origin, signal, tileSize } = context;
        deferred.set(group, {
          context: { address, pyramid, descriptor, heightfield, origin, signal, tileSize },
          cells: prepareTunnelFittings(tileSize, fitted),
        });
      } else {
        for (const part of appendTerrainTunnelFittings(context, fitted)) group.add(part);
      }
    }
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

/** What `withTerrainTunnels` reads beyond the road tiles and the ground. */
export interface TerrainTunnelOptions {
  /** Build decoration near the camera with updateTerrainTunnelFittings. */
  deferFittings?: boolean;
  /**
   * Where the approaches to portals were cut down (a road grading, see road-grading.ts): each
   * bore begins at the floor of its portals' cuttings. Without it a bore begins on the ground.
   */
  portals?: TerrainTunnelPortalSource;
  /**
   * Authoritative changes to the natural ground (a site grade): the ground each bore is fitted
   * to is read through it, as the road grading reads its reference ground.
   */
  correctReferenceGround?: TerrainRoadGroundCorrection;
  /** Modeled entrances (`TerrainTunnelObjectOptions.portalAt`). */
  portalAt?: TerrainTunnelPortalResolver;
}

/** Join clipped vector fragments before inferring a grade, so tile edges cannot become portals.
 * Only completed, unbranched routes are inferred. Bounded searches omit unresolved long routes. */
export function withTerrainTunnels(
  renderer: TerrainSemanticTileRenderer,
  source: TerrainSemanticTileSource,
  heights: TerrainPyramidHeightSource,
  minLevel: number,
  options: TerrainTunnelOptions = {},
): TerrainSemanticTileRenderer {
  const owned = new WeakMap<THREE.Object3D, THREE.Object3D>();
  return {
    createEmptyTile: (context) => renderer.createEmptyTile?.(context),
    async createTile(plain, context) {
      if (context.address.level < minLevel) return renderer.createTile(plain, context);
      // The last of each cut approach is its bore's to build (tunnel-portals.ts). The tile goes
      // on with those stretches handed to their tunnels, so the painter leaves them, traffic
      // runs on the bore's floor there, and the tiles around are read the same way.
      const portalSource = options.portals;
      const spacing =
        context.tileSize / Math.max(1, (context.surfaceResolution ?? context.heightfield.cols) - 1);
      const approached = async (
        tile: TerrainSemanticTile,
        address: TerrainPyramidTileAddress,
      ): Promise<TerrainSemanticTile> =>
        portalSource?.tunnelApproaches
          ? portalSource.tunnelApproaches(tile, address, spacing).catch(() => tile)
          : tile;
      const tile = await approached(plain, context.address);
      if (!tile.transportation.some((f) => f.tunnel)) return renderer.createTile(tile, context);
      const inner = await renderer.createTile(tile, context);
      try {
        const passages = inner && surfacePassageIds.get(inner);
        if (!tile.transportation.some((f) => isBoredTunnel(f, passages))) return inner;
        const routes = await completeRoutes(
          tile,
          context,
          {
            load: async (address, signal) => {
              const around = await source.load(address, signal);
              return around && approached(around, address);
            },
          },
          passages,
        );
        const { level } = context.address;
        // The ground all along each route, from the source at every tile it passes, this one's
        // too: its own field may be graded already, and a neighbor building the same bore must
        // read what this one reads, or the two would meet at different floors.
        const fields = new Map<string, TerrainPyramidTileLayerContext['heightfield']>();
        const addresses = new Map<string, TerrainPyramidTileAddress>();
        // And the extent of the routes, tile-normalized, for the ground's corrections.
        const extent = [
          Number.POSITIVE_INFINITY,
          Number.POSITIVE_INFINITY,
          Number.NEGATIVE_INFINITY,
          Number.NEGATIVE_INFINITY,
        ];
        const visit = (u: number, v: number): void => {
          const address = {
            level,
            x: context.address.x + Math.floor(u),
            z: context.address.z + Math.floor(v),
          };
          addresses.set(terrainPyramidTileKey(address), address);
          extent[0] = Math.min(extent[0] as number, u);
          extent[1] = Math.min(extent[1] as number, v);
          extent[2] = Math.max(extent[2] as number, u);
          extent[3] = Math.max(extent[3] as number, v);
        };
        const ends: TerrainSemanticPoint[] = [];
        for (const f of routes.transportation)
          for (const line of f.lines) {
            if (f.tunnelFloorElevation === undefined)
              ends.push(line[0] as TerrainSemanticPoint, line.at(-1) as TerrainSemanticPoint);
            line.forEach(([u, v], i) => {
              visit(u, v);
              if (i === 0) return;
              const [pu, pv] = line[i - 1] as TerrainSemanticPoint;
              const steps = Math.ceil(Math.hypot(u - pu, v - pv) * 8);
              for (let k = 1; k < steps; k++)
                visit(pu + ((u - pu) * k) / steps, pv + ((v - pv) * k) / steps);
            });
          }
        await Promise.all(
          [...addresses].map(async ([key, address]) => {
            const field = await heights.load(address, context.signal);
            if (field) fields.set(key, field);
          }),
        );
        context.signal.throwIfAborted();
        const own = terrainPyramidTileKey(context.address);
        if (!fields.has(own)) fields.set(own, context.heightfield);
        // Where a road grading cut the approaches, the cutting's floor at each portal.
        const portals: [x: number, z: number, ground: number][] = [];
        if (portalSource && ends.length) {
          await Promise.all(
            ends.map(async ([u, v]) => {
              const ground = await portalSource
                .tunnelPortalGround(
                  level,
                  context.origin[0] + u * context.tileSize,
                  context.origin[1] + v * context.tileSize,
                  spacing,
                )
                .catch(() => undefined);
              if (ground !== undefined)
                portals.push([u * context.tileSize, v * context.tileSize, ground]);
            }),
          );
          context.signal.throwIfAborted();
        }
        // A site grade's correction of the ground along the routes: whatever tile reads a route
        // asks for the corrections over all of it, so neighbors fit a bore to the same ground.
        const [ox, oz] = context.origin;
        const correction =
          options.correctReferenceGround && Number.isFinite(extent[0])
            ? options.correctReferenceGround(
                context.pyramid,
                [
                  ox + (extent[0] as number) * context.tileSize,
                  oz + (extent[1] as number) * context.tileSize,
                  ox + (extent[2] as number) * context.tileSize,
                  oz + (extent[3] as number) * context.tileSize,
                ],
                // Read along the bores' routes only.
                { readOnly: true },
              )
            : undefined;
        const groundAt = (x: number, z: number): number | undefined => {
          const address = {
            level,
            x: context.address.x + Math.floor(x / context.tileSize),
            z: context.address.z + Math.floor(z / context.tileSize),
          };
          const raw = fields.get(terrainPyramidTileKey(address))?.sampleHeight(ox + x, oz + z);
          return raw !== undefined && correction ? correction(ox + x, oz + z, raw) : raw;
        };
        const tunnels = createTerrainTunnelObject(routes, context, groundAt, {
          portalGround: (x, z) => portals.find(([px, pz]) => Math.hypot(px - x, pz - z) < 0.5)?.[2],
          crossings: tile.transportation,
          platforms: tile.landcover.filter(isTerrainPlatform).flatMap((cover) => cover.polygons),
          ...(options.portalAt ? { portalAt: options.portalAt } : {}),
          ...(options.deferFittings ? { deferFittings: true } : {}),
          // An entrance's lining is drawn where its placement's model is in this tile.
          liningIsVisible: (id) => inner?.getObjectByName(`structure:${id}`) !== undefined,
        });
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

/**
 * The routes among one group's joined tunnel lines that a bore can be built for. A line is one
 * where both ends are portals (`portal`) or forks inside the tunnel, where a branch leaves: three
 * or more lines end there, once each line a branch leaves partway along has been cut at that
 * point. A fork counts only while another kept line goes on from it, and only lines that reach a
 * portal through their forks are kept: a buried network with no way out is not built.
 */
function completeForks(
  joined: readonly TerrainSemanticLine[],
  portal: (p: TerrainSemanticPoint) => boolean,
): TerrainSemanticLine[] {
  const keyOf = (p: TerrainSemanticPoint): number =>
    pixelKey(Math.round(p[0] * 4096), Math.round(p[1] * 4096));
  /** The key of an indexed point within a source pixel of `p`, or `p`'s own. */
  const near = (keys: ReadonlyMap<number, unknown>, p: TerrainSemanticPoint): number => {
    const i = Math.round(p[0] * 4096),
      j = Math.round(p[1] * 4096);
    for (let di = -1; di <= 1; di++)
      for (let dj = -1; dj <= 1; dj++) {
        const key = pixelKey(i + di, j + dj);
        if (keys.has(key)) return key;
      }
    return keyOf(p);
  };
  // Cut each line where another line's end sits on one of its inner vertices.
  const ends = new Map<number, true>();
  for (const line of joined)
    for (const p of [line[0], line.at(-1)] as TerrainSemanticPoint[]) ends.set(keyOf(p), true);
  const pieces: TerrainSemanticLine[] = [];
  for (const line of joined) {
    let start = 0;
    for (let i = 1; i < line.length - 1; i++) {
      const key = near(ends, line[i] as TerrainSemanticPoint);
      if (!ends.has(key)) continue;
      pieces.push(line.slice(start, i + 1));
      start = i;
    }
    pieces.push(start === 0 ? line : line.slice(start));
  }
  // The pieces ending at each point.
  const at = new Map<number, number[]>();
  const endKey = (piece: TerrainSemanticLine, last: boolean): number =>
    near(at, (last ? piece.at(-1) : piece[0]) as TerrainSemanticPoint);
  pieces.forEach((piece, index) => {
    for (const last of [false, true]) {
      const key = endKey(piece, last);
      const list = at.get(key);
      if (list) list.push(index);
      else at.set(key, [index]);
    }
  });
  const kind = (piece: TerrainSemanticLine, last: boolean): 'portal' | 'fork' | 'open' => {
    const p = (last ? piece.at(-1) : piece[0]) as TerrainSemanticPoint;
    if ((at.get(endKey(piece, last))?.length ?? 0) >= 3) return 'fork';
    return portal(p) ? 'portal' : 'open';
  };
  const kept = new Set<number>();
  pieces.forEach((piece, index) => {
    if (kind(piece, false) !== 'open' && kind(piece, true) !== 'open') kept.add(index);
  });
  // A fork no other kept piece goes on from is the end of a tunnel this does not have.
  for (let changed = true; changed; ) {
    changed = false;
    for (const index of [...kept]) {
      const piece = pieces[index] as TerrainSemanticLine;
      for (const last of [false, true]) {
        if (kind(piece, last) !== 'fork') continue;
        const others = at.get(endKey(piece, last)) ?? [];
        if (others.some((other) => other !== index && kept.has(other))) continue;
        kept.delete(index);
        changed = true;
        break;
      }
    }
  }
  // Only what reaches a portal: pieces joined at forks, taken together.
  const reaches = new Set<number>();
  const queue = [...kept].filter((index) => {
    const piece = pieces[index] as TerrainSemanticLine;
    return kind(piece, false) === 'portal' || kind(piece, true) === 'portal';
  });
  for (const index of queue) reaches.add(index);
  while (queue.length) {
    const piece = pieces[queue.pop() as number] as TerrainSemanticLine;
    for (const last of [false, true])
      for (const other of at.get(endKey(piece, last)) ?? [])
        if (kept.has(other) && !reaches.has(other)) {
          reaches.add(other);
          queue.push(other);
        }
  }
  return pieces.filter((_, index) => reaches.has(index));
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
      stairs: TerrainSemanticLine[];
      endpoints: TerrainSemanticPoint[];
      /** Troughs: stretches of approach, open to the sky (`tunnelOpen`). */
      trough: boolean;
    }
  >();
  // Where routes surface: endpoints of the ordinary (non-tunnel) lines, on a one-source-pixel
  // grid. A tunnel end with no such continuation is a gap between fragments of a longer buried
  // line (a city's subway splits into thousands), not a portal: grading the bore to the ground
  // there would lay it at street level and open the ground along its whole length.
  // Numeric pixel keys: a string per road end, across sixteen tiles, was most of this pass.
  const surfaced = new Set<number>();
  // A trough is a bore of its own, between the way that is left of its approach and the tunnel
  // it was handed to: each ends where the other begins, as a tunnel ends where its road
  // surfaces. Joined into one route with its tunnels, an underground station's trough made one
  // route of a whole line's tunnels, too long to find the far end of, and none of it was built.
  const troughEnds = new Set<number>(),
    tunnelEnds = new Set<number>();
  // Sixteen tiles of a city's roads and subway fragments are 10-20 ms of work: frames go
  // through between its parts.
  let slice = performance.now();
  const breathe = async (): Promise<void> => {
    if (performance.now() - slice < ROUTE_SLICE_MS) return;
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    slice = performance.now();
  };
  const surfaces = (p: TerrainSemanticPoint, trough: boolean): boolean => {
    const i = Math.round(p[0] * 4096),
      j = Math.round(p[1] * 4096);
    const beyond = trough ? tunnelEnds : troughEnds;
    for (let di = -1; di <= 1; di++)
      for (let dj = -1; dj <= 1; dj++) {
        const key = pixelKey(i + di, j + dj);
        if (surfaced.has(key) || beyond.has(key)) return true;
      }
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
      const trough = f.tunnelOpen === true;
      const key = JSON.stringify([
        transportKind(f),
        f.layer ?? 0,
        f.tunnelFloorElevation,
        f.tunnelClearance,
        trough,
      ]);
      let group = groups.get(key);
      if (!group) {
        group = { feature: f, lines: [], stairs: [], endpoints: [], trough };
        groups.set(key, group);
      }
      if (stairway(group.feature) && !stairway(f)) group.feature = f;
      for (const line of f.lines) {
        for (const p of [line[0], line.at(-1)] as TerrainSemanticPoint[]) {
          const q = map(p);
          (trough ? troughEnds : tunnelEnds).add(
            pixelKey(Math.round(q[0] * 4096), Math.round(q[1] * 4096)),
          );
          if (p[0] > 0 && p[0] < 1 && p[1] > 0 && p[1] < 1) group.endpoints.push(q);
        }
        const clipped = clipTerrainSemanticLine(line, [0, 0, 1, 1]).map((l) => l.map(map));
        group.lines.push(...clipped);
        if (stairway(f)) group.stairs.push(...clipped);
      }
    }
  }
  const result = createEmptyTerrainSemanticTile();
  for (const { feature, lines, stairs, endpoints, trough } of groups.values()) {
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
    const realEnd = (p: TerrainSemanticPoint) =>
      known.first(p) !== undefined && endCounts.get(p) === 1 && surfaces(p, trough);
    const complete = completeForks(joinTerrainLines(lines), realEnd).filter(
      (line) => clipTerrainSemanticLine(line, [0, 0, 1, 1]).length > 0,
    );
    // Steps and footways must join before finding forks. Preserve which portals actually
    // have stairs, regardless of which feature was read first in this group of paths.
    if (stairs.length && !stairway(feature)) {
      const stairEnds = new Set(stairs.flatMap((l) => [l[0], l.at(-1)]));
      const onSteps = (p: TerrainSemanticPoint | undefined) =>
        p !== undefined && stairEnds.has(p) && realEnd(p);
      const stepped: TerrainSemanticLine[] = [],
        plain: TerrainSemanticLine[] = [];
      for (const line of complete) {
        if (onSteps(line[0]) || onSteps(line.at(-1))) stepped.push(line);
        else plain.push(line);
      }
      if (stepped.length)
        result.transportation.push({ ...feature, subclass: 'steps', lines: stepped });
      if (plain.length) result.transportation.push({ ...feature, lines: plain });
    } else if (complete.length) result.transportation.push({ ...feature, lines: complete });
  }
  return result;
}
