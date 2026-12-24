/**
 * Which buildings a map leaves untyped are halls of a temple or shrine. A temple in East Asia is a
 * precinct: a main hall, a lecture hall, gates, a bell pavilion, the monks' quarters and a
 * kitchen, thirty roofs of one kind in a walled or wooded ground. Maps name one or two of them and
 * outline the rest, and an untyped outline is argued to be a house or a block of flats: at
 * Beopjusa in Korea, eleven of its fifty-three buildings carry a class, and the pagoda stood among
 * concrete boxes.
 *
 * Halls are told from the town's houses by how one comes to them. Houses front a street; the halls
 * of a precinct stand on its paths and yards, apart from one another. So an untyped, freestanding
 * building near a temple joins it when no street passes it and the land is not marked as homes or
 * businesses, and the next one near that joins in turn, out to the size of a large monastery.
 *
 * Only a region whose styles build temples a way of their own asks (`buildsTemples`).
 */
import {
  polygonArea,
  type TerrainSemanticPoint,
  type TerrainSemanticTile,
} from '@bendyline/molen-terrain/kernel';
import { ringCentroid, type StyleRule } from '@bendyline/molen-worldgen/kernel';
import type { BuildingPiece } from './building-parts';
import type { BuildingUseEvidence } from './building-use';
import { buildingLabels } from './labels';
import { isTempleFaith, isTempleLabel } from './worship';

/** An untyped hall joins a named one within this of it, meters between their middles. */
const REACH_NAMED = 90;
/** And a hall that has joined, within this: the next court. */
const REACH_JOINED = 48;
/** No further than this from a named temple: a large monastery's ground. */
const PRECINCT = 260;
/** A gate or a bell pavilion, to a hall for a thousand; a larger outline is something else. */
const AREA: readonly [number, number] = [16, 1800];
/** Taller is a tower or flats; a tall pagoda is a landmark or mapped as a temple. */
const MAX_HEIGHT = 16;
const MAX_LEVELS = 3;
/** A street within this of a building's wall is the one it fronts, meters. */
const FRONTS_STREET = 14;
/** Roads houses stand on. A precinct is served by service roads, tracks and paths. */
const STREETS: ReadonlySet<string> = new Set([
  'motorway',
  'trunk',
  'primary',
  'secondary',
  'tertiary',
  'unclassified',
  'residential',
  'living_street',
  'major_road',
  'minor_road',
  'highway',
]);
/** Land that says what stands on it. */
const OTHER_LAND: ReadonlySet<string> = new Set([
  'residential',
  'commercial',
  'retail',
  'industrial',
  'farmyard',
  'railway',
  'port',
  'school',
  'kindergarten',
  'college',
  'university',
  'education',
  'hospital',
  'military',
]);

/** Whether a region's rules build temples a way of their own, apart from its other worship. */
export function buildsTemples(rules: readonly StyleRule[] | undefined): boolean {
  return (
    rules?.some(
      ({ when }) => when?.class?.includes('temple') === true && !when.class.includes('church'),
    ) === true
  );
}

interface Hall {
  piece: BuildingPiece;
  /** Middle, and the radius of a disc of its area, meters. */
  x: number;
  z: number;
  radius: number;
}

/** Whether a street passes within reach of a hall's walls. */
function frontsStreet(hall: Hall, tile: TerrainSemanticTile, size: number): boolean {
  const reach = hall.radius + FRONTS_STREET;
  for (const road of tile.transportation) {
    if (road.tunnel || road.service || !STREETS.has(road.subclass ?? road.class)) continue;
    for (const line of road.lines)
      for (let i = 1; i < line.length; i++) {
        const a = line[i - 1] as TerrainSemanticPoint;
        const b = line[i] as TerrainSemanticPoint;
        const ax = a[0] * size - hall.x;
        const az = a[1] * size - hall.z;
        const dx = (b[0] - a[0]) * size;
        const dz = (b[1] - a[1]) * size;
        const t = Math.max(0, Math.min(1, -(ax * dx + az * dz) / (dx * dx + dz * dz || 1)));
        const px = ax + dx * t;
        const pz = az + dz * t;
        if (px * px + pz * pz < reach * reach) return true;
      }
  }
  return false;
}

/**
 * The untyped pieces that belong to a temple's precinct. `uses` is what `associateBuildingUses`
 * found, `contextOf` the land under a piece and `attached` whether it is one of a row.
 */
export function templePrecincts(
  tile: TerrainSemanticTile,
  pieces: readonly BuildingPiece[],
  uses: ReadonlyMap<BuildingPiece, BuildingUseEvidence>,
  size: number,
  contextOf: (piece: BuildingPiece) => string | undefined,
  attached: (piece: BuildingPiece, areaM2: number) => boolean,
): ReadonlySet<BuildingPiece> {
  const joined = new Set<BuildingPiece>();
  const named: Array<readonly [number, number]> = [];
  for (const [piece, use] of uses)
    if (
      use.use === 'place_of_worship' &&
      (isTempleFaith(use.detail) || buildingLabels(piece.feature).some(isTempleLabel))
    ) {
      const [u, v] = ringCentroid(piece.polygon.outer);
      named.push([u * size, v * size]);
    }
  // A temple named by a point in its grounds, where no outline takes the name.
  for (const poi of tile.pois ?? [])
    if (poi.class === 'place_of_worship' && isTempleFaith(poi.subclass))
      named.push([poi.point[0] * size, poi.point[1] * size]);
  if (named.length === 0) return joined;
  const near = (x: number, z: number, points: typeof named, reach: number): boolean =>
    points.some(([px, pz]) => (px - x) ** 2 + (pz - z) ** 2 <= reach * reach);
  let open: Hall[] = [];
  for (const piece of pieces) {
    const { feature, polygon } = piece;
    if (
      uses.has(piece) ||
      piece.remainder !== undefined ||
      feature.class === 'building_part' ||
      (feature.minHeight ?? 0) > 0 ||
      (feature.height ?? 0) > MAX_HEIGHT ||
      (feature.levels ?? 0) > MAX_LEVELS ||
      buildingLabels(feature)[0] !== 'building'
    )
      continue;
    const [u, v] = ringCentroid(polygon.outer);
    const x = u * size;
    const z = v * size;
    if (!near(x, z, named, PRECINCT)) continue;
    const area = polygonArea(polygon) * size * size;
    if (area < AREA[0] || area > AREA[1] || attached(piece, area)) continue;
    const land = contextOf(piece);
    if (land !== undefined && OTHER_LAND.has(land)) continue;
    const hall = { piece, x, z, radius: Math.sqrt(area / Math.PI) };
    if (!frontsStreet(hall, tile, size)) open.push(hall);
  }
  // Court by court, nearest the named halls first.
  let front = named;
  let reach = REACH_NAMED;
  while (front.length > 0 && open.length > 0) {
    const next: typeof named = [];
    const rest: Hall[] = [];
    for (const hall of open)
      if (near(hall.x, hall.z, front, reach)) {
        joined.add(hall.piece);
        next.push([hall.x, hall.z]);
      } else rest.push(hall);
    open = rest;
    front = next;
    reach = REACH_JOINED;
  }
  return joined;
}
