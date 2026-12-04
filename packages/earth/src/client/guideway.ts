/**
 * Monorail guideways in an Earth view: every streamed human-features tile's mapped monorail lines
 * (on bridges, at grade and through buildings alike) drawn as straddle beams on concrete columns,
 * with the height profile trains run at. A station that declares `guideways` on its placement
 * pins the beams level at its authored height inside its outline, and the line is graded straight
 * between two such stations; where no station pins it, the beam rides a fixed clearance over the
 * smoothed ground. The surface painter must leave monorails to this layer (surface detail
 * `monorails: 'host'`).
 *
 * The beams hang from each tile's own object, so they stream, hide and collide with the tile, and
 * {@link EarthGuideways.topAt} answers the drawn height (or the pinned one where nothing is drawn
 * yet) for {@link EarthRailNetwork}'s track elevation.
 */
import type {
  TerrainPyramidTileLayerContext,
  TerrainSemanticTile,
} from '@bendyline/molen-terrain/client';
import { isTerrainMonorail, wgs84ToWorld } from '@bendyline/molen-terrain/kernel';
import type { StructurePlacement } from '@bendyline/molen-worldgen-earth/kernel';
import * as THREE from 'three';
import type { SemanticTileObserver } from './ambient-tiles';

/** The beam's cross-section, meters: its top is the running surface. */
export const EARTH_GUIDEWAY_BEAM = { width: 0.9, depth: 1.5 } as const;

/** A stretch of guideway a station pins: its outline in world X/Z and its beam top, world Y. */
export interface EarthGuidewayStation {
  /** `<placement>#<index>`. */
  id: string;
  /** The station's title (its placement's). */
  title: string;
  outline: [number, number][];
  top: number;
}

export interface EarthGuidewaysOptions {
  /**
   * Stations within `radius` world units of a point (see {@link earthGuidewayStations}). Without
   * it, every guideway rides {@link clearance} over the ground.
   */
  stations?: (x: number, z: number, radius: number) => readonly EarthGuidewayStation[];
  /** Beam top above the smoothed ground where no station pins it, meters (default 6.5). */
  clearance?: number;
}

/** How far a station's pin reaches along its line, world units. */
const STATION_REACH = 3000;
/** One pinned station blends into the free profile over this distance. */
const LONE_BLEND = 250;
/** Beam samples at most this far apart, meters. */
const STEP = 3;
/** World grid the columns stand on, meters along the line's main axis. */
const COLUMN_GRID = 24;
/** Columns closer than this along one beam are not both drawn. */
const COLUMN_GAP = 12;
/** Beams this far apart (or nearer) share a column with a cross head. */
const TWIN_REACH = 7.5;
/** A beam this close over the ground needs no column. */
const LOW_BEAM = 0.35;
/** Line ends within this of another monorail vertex are joints, not ends. */
const JOINT = 1.5;
/** A height lookup accepts beams within this distance. */
const LOOKUP = 1.25;

/** Monorail ways that carry no trains. */
const NOT_LIVE = /abandon|razed|dismantled|proposed|planned|construction/;

/** Stations from structure placements that declare `guideways` (sea-level datum only). */
export function earthGuidewayStations(
  placements: readonly StructurePlacement[],
  metersPerUnit: number,
): EarthGuidewayStation[] {
  const stations: EarthGuidewayStation[] = [];
  for (const entry of placements) {
    if (!entry.guideways?.length || entry.datum !== 'sea-level') continue;
    const [ax, az] = wgs84ToWorld(metersPerUnit, entry.anchor[0], entry.anchor[1]);
    const h = entry.heading ?? 0;
    const [sx, sy, sz] = entry.scale ?? [1, 1, 1];
    const cos = Math.cos(h),
      sin = Math.sin(h);
    entry.guideways.forEach((guideway, i) => {
      stations.push({
        id: `${entry.id}#${i}`,
        title: entry.title,
        top: (entry.elevation ?? 0) + guideway.top * sy,
        // three.js rotation.y = heading: native (x, z) to world (x cos h + z sin h, -x sin h + z cos h).
        outline: guideway.outline.map(([x, z]) => [
          ax + x * sx * cos + z * sz * sin,
          az - x * sx * sin + z * sz * cos,
        ]),
      });
    });
  }
  return stations;
}

/** Whether X/Z lies inside a ring. */
export function insideRing(
  ring: readonly (readonly [number, number])[],
  x: number,
  z: number,
): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i] as readonly [number, number];
    const [xj, zj] = ring[j] as readonly [number, number];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

/** Distance from X/Z to a ring's edge, 0 inside it. */
function ringDistance(ring: readonly (readonly [number, number])[], x: number, z: number): number {
  if (insideRing(ring, x, z)) return 0;
  let best = Number.POSITIVE_INFINITY;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, az] = ring[j] as readonly [number, number];
    const [bx, bz] = ring[i] as readonly [number, number];
    const dx = bx - ax,
      dz = bz - az;
    const length2 = dx * dx + dz * dz;
    const t =
      length2 > 1e-12 ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / length2)) : 0;
    best = Math.min(best, Math.hypot(x - (ax + dx * t), z - (az + dz * t)));
  }
  return best;
}

const smoothstep = (t: number): number => {
  const u = Math.max(0, Math.min(1, t));
  return u * u * (3 - 2 * u);
};

/**
 * A guideway's beam top at world X/Z from the stations round it: level inside a station, straight
 * between the two nearest, blending from a lone station into `free` (the unpinned profile) over
 * {@link LONE_BLEND}. Undefined where it depends on `free` and that is undefined.
 */
export function guidewayProfile(
  stations: readonly EarthGuidewayStation[],
  x: number,
  z: number,
  free?: () => number | undefined,
): number | undefined {
  const ranked = stations
    .map((station) => ({ station, distance: ringDistance(station.outline, x, z) }))
    .filter(({ distance }) => distance <= STATION_REACH)
    .sort((a, b) => a.distance - b.distance);
  const [a, b] = ranked;
  if (a && a.distance === 0) return a.station.top;
  if (a && b) {
    const t = a.distance / (a.distance + b.distance);
    return a.station.top + (b.station.top - a.station.top) * t;
  }
  const open = free?.();
  if (!a) return open;
  if (open === undefined) return undefined;
  const w = smoothstep(a.distance / LONE_BLEND);
  return a.station.top * (1 - w) + open * w;
}

/** One drawn beam: world X, top Y and Z every few meters. */
interface Run {
  points: number[];
  rank: number;
}

interface TileGuideways {
  group: THREE.Group;
  runs: Run[];
  object: THREE.Object3D;
}

interface ColumnCandidate {
  x: number;
  z: number;
  top: number;
  /** Unit direction of the beam (world X/Z). */
  dx: number;
  dz: number;
  run: number;
}

/** A tile-local polyline clipped to the tile's square, as separate kept pieces. */
function clipToSquare(points: readonly [number, number][], size: number): [number, number][][] {
  const pieces: [number, number][][] = [];
  let current: [number, number][] = [];
  const flush = (): void => {
    if (current.length >= 2) pieces.push(current);
    current = [];
  };
  for (let i = 1; i < points.length; i++) {
    const [ax, az] = points[i - 1] as [number, number];
    const [bx, bz] = points[i] as [number, number];
    let t0 = 0,
      t1 = 1;
    const dx = bx - ax,
      dz = bz - az;
    const clip = (p: number, q: number): boolean => {
      if (Math.abs(p) < 1e-12) return q >= 0;
      const r = q / p;
      if (p < 0) {
        if (r > t1) return false;
        if (r > t0) t0 = r;
      } else {
        if (r < t0) return false;
        if (r < t1) t1 = r;
      }
      return true;
    };
    if (!(clip(-dx, ax) && clip(dx, size - ax) && clip(-dz, az) && clip(dz, size - az))) {
      flush();
      continue;
    }
    const start: [number, number] = [ax + dx * t0, az + dz * t0];
    const end: [number, number] = [ax + dx * t1, az + dz * t1];
    const last = current.at(-1);
    if (!last || Math.hypot(last[0] - start[0], last[1] - start[1]) > 1e-6) {
      flush();
      current.push(start);
    }
    current.push(end);
    if (t1 < 1) flush();
  }
  flush();
  return pieces;
}

/** A polyline with extra points so no piece is longer than `step`. */
function resample(points: readonly [number, number][], step: number): [number, number][] {
  const out: [number, number][] = [points[0] as [number, number]];
  for (let i = 1; i < points.length; i++) {
    const [ax, az] = points[i - 1] as [number, number];
    const [bx, bz] = points[i] as [number, number];
    const length = Math.hypot(bx - ax, bz - az);
    if (length < 1e-6) continue;
    const n = Math.max(1, Math.ceil(length / step));
    for (let k = 1; k <= n; k++) out.push([ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n]);
  }
  return out;
}

/** Indexed, flat-shaded geometry built face by face. */
class Builder {
  readonly positions: number[] = [];
  readonly normals: number[] = [];
  readonly indices: number[] = [];
  vertex(x: number, y: number, z: number, nx: number, ny: number, nz: number): number {
    this.positions.push(x, y, z);
    this.normals.push(nx, ny, nz);
    return this.positions.length / 3 - 1;
  }
  /** A quad a, b, c, d counter-clockwise seen from where `normal` points. */
  quad(
    a: readonly number[],
    b: readonly number[],
    c: readonly number[],
    d: readonly number[],
    normal: readonly number[],
  ): void {
    const [nx = 0, ny = 0, nz = 0] = normal;
    const i = this.vertex(a[0] ?? 0, a[1] ?? 0, a[2] ?? 0, nx, ny, nz);
    this.vertex(b[0] ?? 0, b[1] ?? 0, b[2] ?? 0, nx, ny, nz);
    this.vertex(c[0] ?? 0, c[1] ?? 0, c[2] ?? 0, nx, ny, nz);
    this.vertex(d[0] ?? 0, d[1] ?? 0, d[2] ?? 0, nx, ny, nz);
    this.indices.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  /**
   * A box from `y0` to `y1` round a center line from `a` to `b` (X/Z), `half` wide each side.
   * Ends and sides only face outward; the bottom is left open when `floor` is false.
   */
  box(
    a: readonly [number, number],
    b: readonly [number, number],
    half: number,
    y0: number,
    y1: number,
    floor = false,
  ): void {
    const dx = b[0] - a[0],
      dz = b[1] - a[1];
    const length = Math.hypot(dx, dz) || 1;
    const ux = dx / length,
      uz = dz / length;
    // Left of travel (seen from above, +Z south): (uz, -ux)... use the perpendicular (-uz, ux).
    const px = -uz * half,
      pz = ux * half;
    const corner = (p: readonly [number, number], side: number, y: number): number[] => [
      p[0] + px * side,
      y,
      p[1] + pz * side,
    ];
    const a0 = corner(a, 1, y0),
      a1 = corner(a, -1, y0),
      b0 = corner(b, 1, y0),
      b1 = corner(b, -1, y0);
    const A0 = corner(a, 1, y1),
      A1 = corner(a, -1, y1),
      B0 = corner(b, 1, y1),
      B1 = corner(b, -1, y1);
    this.faceOut([A0, A1, B1, B0], [0, 1, 0]);
    if (floor) this.faceOut([a0, b0, b1, a1], [0, -1, 0]);
    this.faceOut([a0, a1, A1, A0], [-ux, 0, -uz]);
    this.faceOut([b1, b0, B0, B1], [ux, 0, uz]);
    this.faceOut([a1, b1, B1, A1], [-px / half, 0, -pz / half]);
    this.faceOut([b0, a0, A0, B0], [px / half, 0, pz / half]);
  }
  /** A quad wound so its front faces `normal`, whatever order its corners come in. */
  faceOut(corners: readonly (readonly number[])[], normal: readonly number[]): void {
    const [a, b, c, d] = corners as [number[], number[], number[], number[]];
    const ux = (b[0] ?? 0) - (a[0] ?? 0),
      uy = (b[1] ?? 0) - (a[1] ?? 0),
      uz = (b[2] ?? 0) - (a[2] ?? 0);
    const vx = (c[0] ?? 0) - (a[0] ?? 0),
      vy = (c[1] ?? 0) - (a[1] ?? 0),
      vz = (c[2] ?? 0) - (a[2] ?? 0);
    const cx = uy * vz - uz * vy,
      cy = uz * vx - ux * vz,
      cz = ux * vy - uy * vx;
    const facing = cx * (normal[0] ?? 0) + cy * (normal[1] ?? 0) + cz * (normal[2] ?? 0);
    if (facing >= 0) this.quad(a, b, c, d, normal);
    else this.quad(d, c, b, a, normal);
  }
  geometry(): THREE.BufferGeometry | undefined {
    if (!this.indices.length) return undefined;
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(this.normals, 3));
    geometry.setIndex(this.indices);
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
    return geometry;
  }
}

export class EarthGuideways implements SemanticTileObserver {
  private readonly tiles = new Map<THREE.Object3D, TileGuideways>();
  private readonly clearance: number;
  private readonly beamMaterial = new THREE.MeshStandardMaterial({
    color: '#bdb8ae',
    roughness: 0.88,
    metalness: 0,
  });
  private readonly columnMaterial = new THREE.MeshStandardMaterial({
    color: '#aaa59b',
    roughness: 0.9,
    metalness: 0,
  });
  private readonly bufferMaterial = new THREE.MeshStandardMaterial({
    color: '#d9a92e',
    roughness: 0.7,
    metalness: 0,
  });

  constructor(private readonly options: EarthGuidewaysOptions = {}) {
    this.clearance = options.clearance ?? 6.5;
  }

  /** Stations near a point (world X/Z), as the host reports them. */
  stationsNear(
    x: number,
    z: number,
    radius: number = STATION_REACH,
  ): readonly EarthGuidewayStation[] {
    return this.options.stations?.(x, z, radius) ?? [];
  }

  /** The station whose pinned stretch holds world X/Z, if any. */
  stationAt(x: number, z: number): EarthGuidewayStation | undefined {
    return this.stationsNear(x, z, 400).find((station) => insideRing(station.outline, x, z));
  }

  added(
    object: THREE.Object3D,
    tile: TerrainSemanticTile,
    context: TerrainPyramidTileLayerContext,
  ): void {
    this.removed(object);
    const features = tile.transportation.filter(
      (feature) =>
        isTerrainMonorail(feature) &&
        !NOT_LIVE.test(`${feature.class} ${feature.subclass ?? ''} ${feature.service ?? ''}`),
    );
    if (!features.length) return;
    const size = context.tileSize;
    const [ox, oz] = context.origin;
    const ground = (x: number, z: number): number | undefined => {
      const height = context.heightfield.sampleHeight(x, z);
      return Number.isFinite(height) ? height : undefined;
    };
    const stations = this.stationsNear(ox + size / 2, oz + size / 2, STATION_REACH + size);
    // Every monorail vertex in the tile (world), to tell a line's real end from a joint.
    const vertices: [number, number, number, number][] = [];
    for (const [f, feature] of features.entries())
      for (const [l, line] of feature.lines.entries())
        for (const [i, [u, v]] of line.entries())
          vertices.push([ox + u * size, oz + v * size, f * 4096 + l, i]);
    const isEnd = (x: number, z: number, line: number, index: number): boolean =>
      x > ox + 0.5 &&
      x < ox + size - 0.5 &&
      z > oz + 0.5 &&
      z < oz + size - 0.5 &&
      !vertices.some(
        ([vx, vz, l, i]) => !(l === line && i === index) && Math.hypot(vx - x, vz - z) < JOINT,
      );
    const beams = new Builder();
    const caps = new Builder();
    const runs: Run[] = [];
    const tunnels: boolean[] = [];
    const ends: { x: number; z: number; dx: number; dz: number; top: number }[] = [];
    const free = (x: number, z: number, dx: number, dz: number) => (): number | undefined => {
      // The ground smoothed along the line, so the beam does not copy every bump.
      let sum = 0,
        count = 0;
      for (const k of [-20, -10, 0, 10, 20]) {
        const g = ground(x + dx * k, z + dz * k);
        if (g === undefined) continue;
        sum += g;
        count++;
      }
      return count ? sum / count + this.clearance : undefined;
    };
    features.forEach((feature, f) => {
      feature.lines.forEach((line, l) => {
        if (line.length < 2) return;
        const local = line.map(([u, v]) => [u * size, v * size] as [number, number]);
        const id = f * 4096 + l;
        // The way's own ends, for buffer blocks.
        for (const [index, next] of [
          [0, 1],
          [line.length - 1, line.length - 2],
        ] as const) {
          const [ex, ez] = local[index] as [number, number];
          const [nx, nz] = local[next] as [number, number];
          if (!isEnd(ox + ex, oz + ez, id, index)) continue;
          const length = Math.hypot(ex - nx, ez - nz) || 1;
          const dx = (ex - nx) / length,
            dz = (ez - nz) / length;
          const top = guidewayProfile(stations, ox + ex, oz + ez, free(ox + ex, oz + ez, dx, dz));
          if (top !== undefined) ends.push({ x: ox + ex, z: oz + ez, dx, dz, top });
        }
        for (const piece of clipToSquare(local, size)) {
          const points = resample(piece, STEP);
          const world = points.map(([x, z]) => [ox + x, oz + z] as [number, number]);
          const run: number[] = [];
          for (let i = 0; i < world.length; i++) {
            const [x, z] = world[i] as [number, number];
            const [px, pz] = world[Math.max(0, i - 1)] as [number, number];
            const [qx, qz] = world[Math.min(world.length - 1, i + 1)] as [number, number];
            const length = Math.hypot(qx - px, qz - pz) || 1;
            const top =
              guidewayProfile(stations, x, z, free(x, z, (qx - px) / length, (qz - pz) / length)) ??
              (ground(x, z) ?? 0) + this.clearance;
            run.push(x, top, z);
          }
          runs.push({ points: run, rank: context.address.level });
          tunnels.push(feature.tunnel === true);
          this.appendBeam(beams, caps, run, ox, oz);
        }
      });
    });
    const columns = new Builder();
    this.appendColumns(columns, runs, tunnels, stations, ground, ox, oz);
    for (const end of ends) {
      // A buffer block on the beam's last meter and a little beyond.
      const ax = end.x - end.dx * 1.2 - ox,
        az = end.z - end.dz * 1.2 - oz;
      caps.box(
        [ax, az],
        [end.x + end.dx * 0.15 - ox, end.z + end.dz * 0.15 - oz],
        0.62,
        end.top - 0.3,
        end.top + 1.05,
        true,
      );
    }
    const group = new THREE.Group();
    group.name = 'guideway';
    const add = (builder: Builder, name: string, material: THREE.Material): void => {
      const geometry = builder.geometry();
      if (!geometry) return;
      const mesh = new THREE.Mesh(geometry, material);
      mesh.name = name;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
    };
    add(beams, 'guideway:beams', this.beamMaterial);
    add(columns, 'guideway:columns', this.columnMaterial);
    add(caps, 'guideway:buffers', this.bufferMaterial);
    if (!group.children.length) return;
    object.add(group);
    this.tiles.set(object, { group, runs, object });
  }

  removed(object: THREE.Object3D): void {
    const tile = this.tiles.get(object);
    if (!tile) return;
    this.tiles.delete(object);
    tile.object.remove(tile.group);
    for (const child of tile.group.children) (child as THREE.Mesh).geometry?.dispose();
  }

  /**
   * The beam top at world X/Z where a guideway runs: as drawn on the finest tile holding it, else
   * as the stations pin it. Undefined where no drawn beam lies within reach and no pair of
   * stations sets the height.
   */
  topAt(x: number, z: number): number | undefined {
    let best: { distance: number; rank: number; top: number } | undefined;
    for (const tile of this.tiles.values()) {
      if (!this.visible(tile.object)) continue;
      for (const run of tile.runs) {
        const p = run.points;
        for (let i = 3; i + 2 < p.length; i += 3) {
          const ax = p[i - 3] as number,
            ay = p[i - 2] as number,
            az = p[i - 1] as number;
          const bx = p[i] as number,
            by = p[i + 1] as number,
            bz = p[i + 2] as number;
          const dx = bx - ax,
            dz = bz - az;
          const length2 = dx * dx + dz * dz;
          if (length2 < 1e-12) continue;
          const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / length2));
          const distance = Math.hypot(x - (ax + dx * t), z - (az + dz * t));
          if (distance > LOOKUP) continue;
          if (!best || run.rank > best.rank || (run.rank === best.rank && distance < best.distance))
            best = { distance, rank: run.rank, top: ay + (by - ay) * t };
        }
      }
    }
    if (best) return best.top;
    const stations = this.stationsNear(x, z);
    return stations.length >= 2 ? guidewayProfile(stations, x, z) : undefined;
  }

  /** Every tile's guideway, for tests and probes: world beam samples. */
  runs(): number[][] {
    return [...this.tiles.values()].flatMap((tile) => tile.runs.map((run) => [...run.points]));
  }

  dispose(): void {
    for (const object of [...this.tiles.keys()]) this.removed(object);
    this.beamMaterial.dispose();
    this.columnMaterial.dispose();
    this.bufferMaterial.dispose();
  }

  /** Whether an object and every parent is visible (a hidden coarser tile's beams do not count). */
  private visible(object: THREE.Object3D): boolean {
    for (let o: THREE.Object3D | null = object; o; o = o.parent) if (!o.visible) return false;
    return true;
  }

  /** The beam along one run (world X, top, Z triples), in tile-local coordinates. */
  private appendBeam(
    beams: Builder,
    caps: Builder,
    run: readonly number[],
    ox: number,
    oz: number,
  ): void {
    const n = run.length / 3;
    if (n < 2) return;
    const half = EARTH_GUIDEWAY_BEAM.width / 2;
    const depth = EARTH_GUIDEWAY_BEAM.depth;
    const at = (i: number): [number, number, number] => [
      (run[i * 3] as number) - ox,
      run[i * 3 + 1] as number,
      (run[i * 3 + 2] as number) - oz,
    ];
    // Mitred cross-sections: each station's left/right corners from the mean direction.
    const sections = Array.from({ length: n }, (_, i) => {
      const [x, y, z] = at(i);
      const [px, , pz] = at(Math.max(0, i - 1));
      const [qx, , qz] = at(Math.min(n - 1, i + 1));
      const length = Math.hypot(qx - px, qz - pz) || 1;
      const lx = -(qz - pz) / length,
        lz = (qx - px) / length;
      return {
        left: [x + lx * half, z + lz * half] as const,
        right: [x - lx * half, z - lz * half] as const,
        top: y,
        lx,
        lz,
      };
    });
    for (let i = 1; i < n; i++) {
      const a = sections[i - 1] as (typeof sections)[number];
      const b = sections[i] as (typeof sections)[number];
      const aL = [a.left[0], a.top, a.left[1]],
        aR = [a.right[0], a.top, a.right[1]];
      const bL = [b.left[0], b.top, b.left[1]],
        bR = [b.right[0], b.top, b.right[1]];
      const aLb = [a.left[0], a.top - depth, a.left[1]],
        aRb = [a.right[0], a.top - depth, a.right[1]];
      const bLb = [b.left[0], b.top - depth, b.left[1]],
        bRb = [b.right[0], b.top - depth, b.right[1]];
      const lx = (a.lx + b.lx) / 2,
        lz = (a.lz + b.lz) / 2;
      beams.faceOut([aL, aR, bR, bL], [0, 1, 0]);
      beams.faceOut([aLb, bLb, bRb, aRb], [0, -1, 0]);
      beams.faceOut([aL, bL, bLb, aLb], [lx, 0, lz]);
      beams.faceOut([aR, aRb, bRb, bR], [-lx, 0, -lz]);
    }
    // Close both ends (a tile edge's cap is hidden inside the neighbor's beam).
    for (const [i, outward] of [
      [0, -1],
      [n - 1, 1],
    ] as const) {
      const s = sections[i] as (typeof sections)[number];
      const normal = [s.lz * outward, 0, -s.lx * outward];
      caps.faceOut(
        [
          [s.left[0], s.top, s.left[1]],
          [s.right[0], s.top, s.right[1]],
          [s.right[0], s.top - depth, s.right[1]],
          [s.left[0], s.top - depth, s.left[1]],
        ],
        normal,
      );
    }
  }

  /**
   * Columns on a world grid along each beam (so neighbouring tiles agree on where they stand),
   * none inside a station's pinned stretch or a building passage, and one shared column with a
   * cross head under twin beams.
   */
  private appendColumns(
    columns: Builder,
    runs: readonly Run[],
    tunnels: readonly boolean[],
    stations: readonly EarthGuidewayStation[],
    ground: (x: number, z: number) => number | undefined,
    ox: number,
    oz: number,
  ): void {
    const candidates: ColumnCandidate[] = [];
    runs.forEach((run, r) => {
      if (tunnels[r]) return;
      const p = run.points;
      let last: ColumnCandidate | undefined;
      for (let i = 3; i + 2 < p.length; i += 3) {
        const ax = p[i - 3] as number,
          ay = p[i - 2] as number,
          az = p[i - 1] as number;
        const bx = p[i] as number,
          by = p[i + 1] as number,
          bz = p[i + 2] as number;
        const dx = bx - ax,
          dz = bz - az;
        const length = Math.hypot(dx, dz);
        if (length < 1e-6) continue;
        const alongX = Math.abs(dx) >= Math.abs(dz);
        const [from, to] = alongX ? [ax, bx] : [az, bz];
        const lo = Math.min(from, to),
          hi = Math.max(from, to);
        for (let k = Math.ceil(lo / COLUMN_GRID); k * COLUMN_GRID < hi; k++) {
          const t = (k * COLUMN_GRID - from) / (to - from);
          if (!(t >= 0 && t < 1)) continue;
          const x = ax + dx * t,
            z = az + dz * t;
          if (last && Math.hypot(x - last.x, z - last.z) < COLUMN_GAP) continue;
          if (stations.some((station) => ringDistance(station.outline, x, z) < 1.5)) continue;
          const c = { x, z, top: ay + (by - ay) * t, dx: dx / length, dz: dz / length, run: r };
          candidates.push(c);
          last = c;
        }
      }
    });
    const used = new Set<ColumnCandidate>();
    const depth = EARTH_GUIDEWAY_BEAM.depth;
    for (const c of candidates) {
      if (used.has(c)) continue;
      used.add(c);
      // A neighbouring beam's column abreast of this one: share one column.
      let twin: ColumnCandidate | undefined;
      for (const o of candidates) {
        if (used.has(o) || o.run === c.run) continue;
        const along = Math.abs((o.x - c.x) * c.dx + (o.z - c.z) * c.dz);
        const across = Math.abs((o.x - c.x) * -c.dz + (o.z - c.z) * c.dx);
        if (along < COLUMN_GAP / 2 && across < TWIN_REACH && across > 0.9) {
          twin = o;
          break;
        }
      }
      if (twin) used.add(twin);
      const cx = twin ? (c.x + twin.x) / 2 : c.x,
        cz = twin ? (c.z + twin.z) / 2 : c.z;
      const base = ground(cx, cz);
      const soffit = Math.min(c.top, twin?.top ?? c.top) - depth;
      if (base === undefined || soffit - base < LOW_BEAM) continue;
      // Across the beams, and along them, at the column.
      const ux = c.dx,
        uz = c.dz;
      const head = 0.85;
      if (twin) {
        // A cross head from beam to beam, reaching past both.
        const sx = twin.x - c.x,
          sz = twin.z - c.z;
        const span = Math.hypot(sx, sz) || 1;
        const ex = sx / span,
          ez = sz / span;
        columns.box(
          [c.x - ex * 0.75 - ox, c.z - ez * 0.75 - oz],
          [twin.x + ex * 0.75 - ox, twin.z + ez * 0.75 - oz],
          0.42,
          soffit - head,
          soffit,
          true,
        );
      } else {
        columns.box(
          [c.x + uz * 0.85 - ox, c.z - ux * 0.85 - oz],
          [c.x - uz * 0.85 - ox, c.z + ux * 0.85 - oz],
          0.42,
          soffit - head * 0.7,
          soffit,
          true,
        );
      }
      // The shaft, tapering a little toward its foot (two boxes).
      const top = soffit - (twin ? head : head * 0.7);
      if (top - base < 0.1) continue;
      const mid = base + (top - base) * 0.45;
      columns.box(
        [cx - ux * 0.42 - ox, cz - uz * 0.42 - oz],
        [cx + ux * 0.42 - ox, cz + uz * 0.42 - oz],
        0.55,
        mid,
        top,
      );
      columns.box(
        [cx - ux * 0.38 - ox, cz - uz * 0.38 - oz],
        [cx + ux * 0.38 - ox, cz + uz * 0.38 - oz],
        0.5,
        base - 0.6,
        mid,
      );
    }
  }
}
