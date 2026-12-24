/**
 * Which walls of a building face a street (`BuildingRequest.streetEdges`).
 *
 * A front in an old town is dressed and the back is not: columns, hoods and balconies face the
 * street, and the court behind has plain windows. The map does not say which wall is which, so
 * each is probed: straight out from it, past whatever stands between, for a carriageway, a
 * pedestrian street, or `REACH` meters of open ground (a square, a quay, a park).
 *
 * Asked only for buildings whose style has a front to dress and which have neighbours against
 * their walls; a building standing free is seen from every side.
 *
 * Cost: the grids are built when the first building asks. A wall takes one probe of up to six
 * steps where it faces a street squarely, three where it does not.
 */
import {
  pointInPolygon,
  polygonBounds,
  type TerrainSemanticPoint,
  type TerrainSemanticTile,
  transportKind,
  transportWidth,
} from '@bendyline/molen-terrain/kernel';
import type { BuildingPiece } from './building-parts';

/** How far out a street is looked for, meters: half a boulevard and its pavement. */
const REACH = 18;
/** Meters between a probe's steps. */
const STEP = 3;
/** A shorter wall is a jog in a front, meters. */
const MIN_EDGE = 3;
/** Pavement past a carriageway's edge that already counts as the street, meters. */
const PAVEMENT = 1.5;
/** Where along a wall it is probed: its middle first, which answers for most. */
const SAMPLES: readonly number[] = [0.5, 0.2, 0.8];
/** Edge of a lookup cell, meters. */
const CELL = 32;

/** Footways that are streets. A footpath or a cycle track may cross a court. */
const WALKED_STREET = /pedestrian|steps|living/;
/** Ways to the back of a building. */
const BACK_WAY = /driveway|parking|alley|drive.through/;

/** Outer-ring edge indices of a piece that face a street, or undefined where none is found. */
export type StreetEdgesOf = (
  piece: BuildingPiece,
  partyEdges: readonly number[],
) => number[] | undefined;

interface Grids {
  buildings: Map<number, number[]>;
  /** Per cell: segment offsets into `segments` (ax, az, bx, bz, reach squared). */
  streets: Map<number, number[]>;
  segments: number[];
}

/** Look up a tile's street walls. `size` is the tile's edge in world units. */
export function streetFronts(
  tile: Pick<TerrainSemanticTile, 'transportation'>,
  pieces: readonly BuildingPiece[],
  size: number,
): StreetEdgesOf {
  const cell = CELL / size;
  const keyOf = (x: number, z: number): number =>
    (Math.floor(z / cell) + 4096) * 65536 + Math.floor(x / cell) + 4096;
  const bounds = pieces.map((piece) => polygonBounds(piece.polygon));
  let grids: Grids | undefined;
  const build = (): Grids => {
    const put = (map: Map<number, number[]>, key: number, value: number): void => {
      const list = map.get(key);
      if (list === undefined) map.set(key, [value]);
      else if (list[list.length - 1] !== value) list.push(value);
    };
    const buildings = new Map<number, number[]>();
    pieces.forEach((piece, index) => {
      if ((piece.feature.minHeight ?? 0) >= 3) return;
      const b = bounds[index] as (typeof bounds)[number];
      for (let x = Math.floor(b[0] / cell); x <= Math.floor(b[2] / cell); x++)
        for (let z = Math.floor(b[1] / cell); z <= Math.floor(b[3] / cell); z++)
          put(buildings, (z + 4096) * 65536 + x + 4096, index);
    });
    const streets = new Map<number, number[]>();
    const segments: number[] = [];
    for (const way of tile.transportation) {
      if (way.tunnel === true || way.bridge === true || (way.layer ?? 0) !== 0) continue;
      const kind = transportKind(way);
      if (kind === 'rail') continue;
      const tag = `${way.class} ${way.subclass ?? ''} ${way.service ?? ''}`;
      if (kind === 'path' ? !WALKED_STREET.test(tag) : BACK_WAY.test(tag)) continue;
      const reach = (transportWidth(way, kind) / 2 + PAVEMENT) / size;
      for (const line of way.lines)
        for (let j = 1; j < line.length; j++) {
          const a = line[j - 1] as TerrainSemanticPoint,
            b = line[j] as TerrainSemanticPoint;
          const at = segments.length;
          segments.push(a[0], a[1], b[0], b[1], reach * reach);
          const x0 = Math.floor((Math.min(a[0], b[0]) - reach) / cell),
            x1 = Math.floor((Math.max(a[0], b[0]) + reach) / cell);
          const z0 = Math.floor((Math.min(a[1], b[1]) - reach) / cell),
            z1 = Math.floor((Math.max(a[1], b[1]) + reach) / cell);
          for (let x = x0; x <= x1; x++)
            for (let z = z0; z <= z1; z++) put(streets, (z + 4096) * 65536 + x + 4096, at);
        }
    }
    return { buildings, streets, segments };
  };
  const onStreet = ({ streets, segments }: Grids, x: number, z: number): boolean => {
    for (const at of streets.get(keyOf(x, z)) ?? []) {
      const ax = segments[at] as number,
        az = segments[at + 1] as number;
      const dx = (segments[at + 2] as number) - ax,
        dz = (segments[at + 3] as number) - az;
      const length = dx * dx + dz * dz;
      const t = length > 0 ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / length)) : 0;
      const px = ax + dx * t - x,
        pz = az + dz * t - z;
      if (px * px + pz * pz <= (segments[at + 4] as number)) return true;
    }
    return false;
  };
  const built = ({ buildings }: Grids, x: number, z: number): boolean => {
    for (const index of buildings.get(keyOf(x, z)) ?? []) {
      const b = bounds[index] as (typeof bounds)[number];
      if (x < b[0] || x > b[2] || z < b[1] || z > b[3]) continue;
      if (pointInPolygon([x, z], (pieces[index] as BuildingPiece).polygon)) return true;
    }
    return false;
  };
  return (piece, partyEdges) => {
    grids ??= build();
    const ring = piece.polygon.outer;
    let doubled = 0;
    for (let index = 0; index < ring.length; index++) {
      const a = ring[index] as TerrainSemanticPoint,
        b = ring[(index + 1) % ring.length] as TerrainSemanticPoint;
      doubled += a[0] * b[1] - b[0] * a[1];
    }
    const turn = doubled >= 0 ? 1 : -1;
    const found: number[] = [];
    for (let index = 0; index < ring.length; index++) {
      if (partyEdges.includes(index)) continue;
      const a = ring[index] as TerrainSemanticPoint,
        b = ring[(index + 1) % ring.length] as TerrainSemanticPoint;
      const dx = b[0] - a[0],
        dz = b[1] - a[1];
      const span = Math.sqrt(dx * dx + dz * dz);
      if (span * size < MIN_EDGE) continue;
      const nx = ((dz / span) * turn) / size,
        nz = ((-dx / span) * turn) / size;
      const faces = SAMPLES.some((t) => {
        for (let out = 1; out <= REACH; out += STEP) {
          const x = a[0] + dx * t + nx * out,
            z = a[1] + dz * t + nz * out;
          if (onStreet(grids as Grids, x, z)) return true;
          if (built(grids as Grids, x, z)) return false;
        }
        return true;
      });
      if (faces) found.push(index);
    }
    return found.length > 0 ? found : undefined;
  };
}
