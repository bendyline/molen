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
 * What a bore carries is laid in it by tunnel-fittings.ts: track, lane lines, walkways, lamps.
 *
 * Related: tunnel-portals.ts (portals, cuttings, the floor profile), road-grading.ts (cuts the
 * approaches), underpasses.ts (tunnel ways that are only streets under bridges), ground-cutout.ts.
 */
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
import type { TerrainPyramidHeightSource, TerrainPyramidTileLayerContext } from './pyramid-stream';
import { type TerrainPyramidTileAddress, terrainPyramidTileKey } from './pyramid-types';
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
import {
  isAeroway,
  transportKind,
  transportSurfaceLift,
  transportWidth,
} from './transport-features';
import {
  appendTerrainTunnelFittings,
  TERRAIN_TUNNEL_LINING,
  type TerrainTunnelFittingBore,
  type TerrainTunnelSection,
  terrainTunnelLiningMaterial,
} from './tunnel-fittings';
import {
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
}

/**
 * The stretches of a bore (meters along `path`) that ways cross at grade, each as long as the
 * crossing way's width takes along the bore, and a meter and a half either side.
 */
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
    const width = transportWidth(feature);
    for (const line of feature.lines) {
      let lowX = Number.POSITIVE_INFINITY,
        lowZ = Number.POSITIVE_INFINITY,
        highX = Number.NEGATIVE_INFINITY,
        highZ = Number.NEGATIVE_INFINITY;
      for (const [u, v] of line) {
        lowX = Math.min(lowX, u * tileSize);
        highX = Math.max(highX, u * tileSize);
        lowZ = Math.min(lowZ, v * tileSize);
        highZ = Math.max(highZ, v * tileSize);
      }
      if (lowX > maxX || highX < minX || lowZ > maxZ || highZ < minZ) continue;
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
    soffit = new THREE.Color(TERRAIN_TUNNEL_LINING.soffit);
  const floors: Record<TerrainTunnelFamily, THREE.Color> = {
    road: new THREE.Color(TERRAIN_TUNNEL_LINING.asphalt),
    rail: new THREE.Color(TERRAIN_TUNNEL_LINING.ballast),
    path: new THREE.Color(TERRAIN_TUNNEL_LINING.paving),
  };
  const size = context.tileSize;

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
  }
  const drafts: Draft[] = [];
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
      const path = terrainLinePath(line, size);
      if (!path.length) continue;
      const groundAlong = (d: number): number | undefined => {
        const p = sampleTerrainLine(path, d);
        return groundAt(p.x, p.z);
      };
      let profile: TerrainTunnelBoreProfile;
      if (authored !== undefined)
        profile = { floorAt: () => authored, groundAt: (d) => groundAlong(d) ?? Number.NaN };
      else {
        const a = path.points[0] as TerrainSemanticPoint,
          b = path.points.at(-1) as TerrainSemanticPoint;
        const startGround = options.portalGround?.(...a) ?? groundAt(...a),
          endGround = options.portalGround?.(...b) ?? groundAt(...b);
        if (startGround === undefined || endGround === undefined) continue;
        profile = terrainTunnelBoreProfile(
          path.length,
          groundAlong,
          startGround + lift,
          endGround + lift,
          { grade, clearance: height },
        );
      }
      drafts.push({
        feature,
        family,
        width,
        height,
        path,
        profile,
        open: feature.tunnelOpen === true,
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
  const onward = (own: (typeof mouths)[number]): (typeof mouths)[number] | undefined =>
    mouths.find(
      (other) =>
        other.draft !== own.draft &&
        Math.hypot(other.x - own.x, other.z - own.z) < 0.5 &&
        own.outX * other.outX + own.outZ * other.outZ < 0,
    );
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
    };
    // Pieces between the line's vertices, and between the places it crosses the tile's edge:
    // each piece then lies in one tile, which reads the ground it draws for it.
    const breaks = new Set<number>(path.distances);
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
      const dx = piece.bx - piece.ax,
        dz = piece.bz - piece.az;
      const span = Math.hypot(dx, dz);
      if (span < 1e-9) continue;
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

  /** The bore's cross-section at `d`, a station of `piece`: what of it is the bore's own. */
  const cut = (bore: Bore, piece: BorePiece, d: number): Cut => {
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
    return section;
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
      // closes the ground above the roof.
      if (previous === undefined) {
        if (piece.over !== 'open') headwall(piece, piece.d0, piece.c0, false);
      } else if ((previous.over === 'open') !== (piece.over === 'open'))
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
      if (piece.near) shared(bore, piece, from, to, 0);
      else lining(bore, piece, from, to);
      // What the piece was built out to toward a bore beside it is its space too.
      const low = Math.min(-bore.half, from.gone ? 0 : from.lo, to.gone ? 0 : to.lo),
        high = Math.max(bore.half, from.gone ? 0 : from.hi, to.gone ? 0 : to.hi);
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
    if (last && previous && previous.over !== 'open')
      headwall(last, path.length, previous.top, true);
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
          return {
            ...section,
            // A fitting stands against a wall, not against the open side toward another bore.
            leftWall: section.left === undefined,
            rightWall: section.right === undefined,
          };
        },
      }));
      for (const part of appendTerrainTunnelFittings(context, fitted)) group.add(part);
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
  /**
   * Where the approaches to portals were cut down (a road grading, see road-grading.ts): each
   * bore begins at the floor of its portals' cuttings. Without it a bore begins on the ground.
   */
  portals?: TerrainTunnelPortalSource;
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
        const visit = (u: number, v: number): void => {
          const address = {
            level,
            x: context.address.x + Math.floor(u),
            z: context.address.z + Math.floor(v),
          };
          addresses.set(terrainPyramidTileKey(address), address);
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
        const groundAt = (x: number, z: number): number | undefined => {
          const address = {
            level,
            x: context.address.x + Math.floor(x / context.tileSize),
            z: context.address.z + Math.floor(z / context.tileSize),
          };
          return fields
            .get(terrainPyramidTileKey(address))
            ?.sampleHeight(context.origin[0] + x, context.origin[1] + z);
        };
        const tunnels = createTerrainTunnelObject(routes, context, groundAt, {
          portalGround: (x, z) => portals.find(([px, pz]) => Math.hypot(px - x, pz - z) < 0.5)?.[2],
          crossings: tile.transportation,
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
        group = { feature: f, lines: [], endpoints: [], trough };
        groups.set(key, group);
      }
      for (const line of f.lines) {
        for (const p of [line[0], line.at(-1)] as TerrainSemanticPoint[]) {
          const q = map(p);
          (trough ? troughEnds : tunnelEnds).add(
            pixelKey(Math.round(q[0] * 4096), Math.round(q[1] * 4096)),
          );
          if (p[0] > 0 && p[0] < 1 && p[1] > 0 && p[1] < 1) group.endpoints.push(q);
        }
        group.lines.push(...clipTerrainSemanticLine(line, [0, 0, 1, 1]).map((l) => l.map(map)));
      }
    }
  }
  const result = createEmptyTerrainSemanticTile();
  for (const { feature, lines, endpoints, trough } of groups.values()) {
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
        known.first(p) !== undefined && endCounts.get(p) === 1 && surfaces(p, trough);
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
