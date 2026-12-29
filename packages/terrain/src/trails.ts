/**
 * Hiking trails, told from the paths a town paves.
 *
 * A basemap files every way for people on foot together and drops its `surface`: Protomaps gives a
 * trail up a mountain and the walk through a housing block the same `kind: path`. Drawn alike, as
 * the poured concrete most town walks are, every trail in the world was a sidewalk of pale slabs
 * 2.4 m wide: up Cougar Mountain by Seattle through closed fir forest, over the fells of the Lake
 * District, along the Matterhorn's flanks. From the air a wood's trails were rows of cream-colored
 * chips between its crowns.
 *
 * What the map does keep is the tag's own class, and the land it crosses. OpenStreetMap's
 * `highway=path` is the general way that is not a made footway, and four fifths of those with a
 * surface tag are unpaved; `highway=footway` is mostly a made one, yet in Britain also a public
 * footpath over the fields. Over the hd tier of 13 places (December 2026), 87 to 98% of `path` lay
 * in mapped woods or on open ground in the wild ones, while in Munich and Freiburg a fifth ran
 * through housing and a fifth or less through parks. So each line of a way with no surface tag is
 * read against its ground (`terrainTrailGround`), by most of the points along it:
 * - **town** (houses round it, or built-up land use): as mapped, a paved walk;
 * - **green** (a park, a cemetery, a sports ground): a `path` or bridleway is gravel, without a
 *   sidewalk's slabs; a footway stays paved;
 * - **woods** or **open** country: a `path` is trodden earth `TRAIL_WIDTH` wide, a bridleway
 *   `BRIDLEWAY_WIDTH`, and a footway gravel, `FIELD_PATH_WIDTH` wide.
 *
 * The answer is written as the feature's `surface` and `width`, which every reader of the tile
 * honors (the painter, scatter and turf that keep off a way, footsteps, a wheel on it, walkers'
 * lanes), so they agree. A mapped surface or width always stands. Bridges, tunnels, steps, cycle
 * tracks, sidewalks and tracks are left alone.
 *
 * Pure (no three.js): exported from `@bendyline/molen-terrain/kernel`.
 *
 * Related: transport-features.ts (kinds, widths, what is unpaved), street-frontage.ts (where town
 * is), surface-client.ts (paints ways, darker in the woods: `WOODS_WAY_TONE`),
 * package-semantic-client.ts (applies this to every joined tile).
 */

import { TERRAIN_URBAN_GROUND_CLASSES } from './building-coverage';
import { landcoverAppearance } from './landcover-appearance';
import { sampleTerrainLinePoint, terrainLinePath } from './line-path';
import { polygonBounds, polygonPointTest, type TerrainSemanticBounds } from './polygon';
import {
  deriveTerrainSemanticTileContentHash,
  deriveTerrainSemanticTilePacket,
} from './semantic-packet';
import type {
  TerrainSemanticLine,
  TerrainSemanticPoint,
  TerrainSemanticPolygon,
  TerrainSemanticTile,
  TerrainTransportationFeature,
} from './semantic-types';
import { createStreetFrontage, frontageThreshold } from './street-frontage';

/** Meters across a hiking trail: one person's tread and its worn edges. */
export const TRAIL_WIDTH = 1.2;
/** Meters across a bridleway outside town. */
export const BRIDLEWAY_WIDTH = 2;
/** Meters across a mapped footway outside town. */
export const FIELD_PATH_WIDTH = 1.6;

/**
 * How dark an unpaved way is painted in the woods, a linear-light factor: leaves and needles lie on
 * it, and it stands in the same shade as the floor beside it (ground-material.ts' `WOOD_SHADE`),
 * which crowns past the reach of the sun's shadow map do not cast.
 */
export const WOODS_WAY_TONE = 0.6;

/** What a way crosses, as far as it tells a trail from a paved walk. */
export type TerrainTrailGround = 'town' | 'green' | 'woods' | 'open';

/** Meters between the points a line is asked at, and the most of them. */
const STATION = 30;
const MAX_STATIONS = 24;
/** World units of the cells the ground is answered by, each once. */
const CELL = 12;

const TOWN: ReadonlySet<string> = new Set([
  // `open_ground` is unmapped land; a range or a barracks' grounds are open country to a walker.
  ...TERRAIN_URBAN_GROUND_CLASSES.filter((name) => !/^(open_ground|military)$/.test(name)),
  'pedestrian',
  'pavement',
  'parking',
]);
const GREEN: ReadonlySet<string> = new Set([
  'park',
  'garden',
  'cemetery',
  'pitch',
  'playground',
  'zoo',
]);
const WOODS: ReadonlySet<string> = new Set(['wood', 'forest']);

/**
 * The ground under a tile's ways, asked at tile-local world points (`tileSize` across). Woods the
 * map draws count over the land use they stand in; woods only a land-cover classification sees
 * count where nothing is mapped. A tile with neither land nor buildings cannot tell and answers
 * `town`, which changes nothing.
 */
export function terrainTrailGround(
  tile: TerrainSemanticTile,
  tileSize: number,
): (x: number, z: number) => TerrainTrailGround {
  const frontage = createStreetFrontage(tile, tileSize);
  const threshold = frontageThreshold('path');
  const areas: {
    ground: 'town' | 'green' | 'woods' | 'classified';
    bounds: TerrainSemanticBounds;
    polygon: TerrainSemanticPolygon;
    holds?: (point: TerrainSemanticPoint) => boolean;
  }[] = [];
  for (const feature of tile.landcover) {
    const appearance = landcoverAppearance(feature);
    const classified = feature.evidence === 'classified';
    const ground = WOODS.has(appearance)
      ? classified
        ? 'classified'
        : 'woods'
      : classified
        ? undefined
        : TOWN.has(appearance)
          ? 'town'
          : GREEN.has(appearance)
            ? 'green'
            : undefined;
    if (ground === undefined) continue;
    for (const polygon of feature.polygons)
      areas.push({ ground, bounds: polygonBounds(polygon), polygon });
  }
  const answers = new Map<number, TerrainTrailGround>();
  const inside = (at: number): number => Math.max(0.5, Math.min(tileSize - 0.5, at));
  const read = (x: number, z: number): TerrainTrailGround => {
    if (frontage.builtUp(x, z, threshold)) return 'town';
    const point: TerrainSemanticPoint = [x / tileSize, z / tileSize];
    let ground: TerrainTrailGround = 'open',
      classified = false;
    for (const area of areas) {
      const [u0, v0, u1, v1] = area.bounds;
      if (point[0] < u0 || point[0] > u1 || point[1] < v0 || point[1] > v1) continue;
      // Nothing left for a town's or a park's polygon to change.
      if (area.ground === ground || (area.ground === 'classified' && classified)) continue;
      area.holds ??= polygonPointTest(area.polygon);
      if (!area.holds(point)) continue;
      if (area.ground === 'woods') return 'woods';
      if (area.ground === 'classified') classified = true;
      else if (ground !== 'town') ground = area.ground;
    }
    return ground === 'open' && classified ? 'woods' : ground;
  };
  return (x, z) => {
    const i = Math.floor(x / CELL),
      k = Math.floor(z / CELL);
    // Unique while |k| < 2^15 cells (hundreds of kilometers), and a small integer.
    const key = i * 65_536 + k;
    let answer = answers.get(key);
    if (answer === undefined) {
      // A tile's land ends at its edge or a few meters past it, so its outer cells ask inside it.
      answer = read(inside((i + 0.5) * CELL), inside((k + 0.5) * CELL));
      answers.set(key, answer);
    }
    return answer;
  };
}

type TrailClass = 'path' | 'bridleway' | 'footway';

/** The class of a way that may be a trail, or undefined for one whose surface is known or made. */
function trailClass(feature: TerrainTransportationFeature): TrailClass | undefined {
  if (feature.surface !== undefined || feature.bridge === true || feature.tunnel === true)
    return undefined;
  const name = feature.tags?.highway ?? feature.subclass;
  return name === 'path' || name === 'bridleway' || name === 'footway' ? name : undefined;
}

/** What a way of `name` is on `ground`, or undefined where it stays as mapped. */
function trailOn(
  name: TrailClass,
  ground: TerrainTrailGround,
): Pick<TerrainTransportationFeature, 'surface' | 'width'> | undefined {
  if (ground === 'town') return undefined;
  if (name === 'footway')
    return ground === 'green' ? undefined : { surface: 'fine_gravel', width: FIELD_PATH_WIDTH };
  if (ground === 'green') return { surface: 'fine_gravel' };
  return { surface: 'ground', width: name === 'path' ? TRAIL_WIDTH : BRIDLEWAY_WIDTH };
}

/** The ground most of a line crosses. */
function groundOf(
  line: TerrainSemanticLine,
  tileSize: number,
  at: (x: number, z: number) => TerrainTrailGround,
): TerrainTrailGround {
  const path = terrainLinePath(line, tileSize);
  const stations = Math.max(1, Math.min(MAX_STATIONS, Math.ceil(path.length / STATION)));
  const counts: Record<TerrainTrailGround, number> = { town: 0, green: 0, woods: 0, open: 0 };
  for (let station = 0; station < stations; station++) {
    const [x, z] = sampleTerrainLinePoint(path, ((station + 0.5) / stations) * path.length);
    counts[at(x, z)]++;
  }
  // Open country and woods are one answer for a trail, and share their votes against the rest.
  const wild = counts.woods + counts.open;
  if (wild >= counts.town + counts.green) return counts.woods > counts.open ? 'woods' : 'open';
  return counts.town >= counts.green ? 'town' : 'green';
}

/**
 * The tile with its trails surfaced and as wide as they are trodden (see above). Returns the tile
 * itself when nothing changes. The result keeps the tile's packet and content hash, with the edit,
 * so it still crosses to workers and keys caches without being cloned whole.
 */
export function withTerrainTrails(
  tile: TerrainSemanticTile,
  tileSize: number,
): TerrainSemanticTile {
  if (!tile.transportation.some((feature) => trailClass(feature) !== undefined)) return tile;
  const at = terrainTrailGround(tile, tileSize);
  let changed = false;
  const transportation = tile.transportation.flatMap((feature) => {
    const name = trailClass(feature);
    if (name === undefined) return [feature];
    const kept: TerrainSemanticLine[] = [];
    // A basemap files a tile's ways of one description as one feature; lines part by their ground.
    const trails = new Map<string, TerrainTransportationFeature>();
    for (const line of feature.lines) {
      const trail = line.length >= 2 ? trailOn(name, groundOf(line, tileSize, at)) : undefined;
      if (trail === undefined) {
        kept.push(line);
        continue;
      }
      const known = trails.get(trail.surface as string);
      if (known !== undefined) known.lines.push(line);
      else
        trails.set(trail.surface as string, {
          ...feature,
          ...trail,
          ...(feature.width !== undefined ? { width: feature.width } : {}),
          lines: [line],
        });
    }
    if (trails.size === 0) return [feature];
    changed = true;
    return [...(kept.length > 0 ? [{ ...feature, lines: kept }] : []), ...trails.values()];
  });
  if (!changed) return tile;
  const derived: TerrainSemanticTile = { ...tile, transportation };
  deriveTerrainSemanticTileContentHash(tile, derived, `trails@1:${tileSize}`);
  deriveTerrainSemanticTilePacket(tile, derived);
  return derived;
}
