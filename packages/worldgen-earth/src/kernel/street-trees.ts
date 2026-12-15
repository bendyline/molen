/**
 * Street trees for an Earth tile: molen-terrain's `planStreetTrees` sites, given a species from the
 * region's ecology and kept within the tile's instance budget.
 *
 * Species: the broadleaves (and palms) the ecology already grows at the site, each in its own form
 * only. A planted row, and a tree in a sidewalk pit, takes a park's trees (`street_trees`, then
 * `park`, then `home_canopy` scatter rules) with the planted street forms (`street_*`, `avenue_*`
 * presets) favoured; a front-yard tree takes the yards' own (`home_canopy`, then `park`), which the
 * yard scatter around it plants too. Pits share their tile's row species (one batch). Conifers and shrubs are never street trees. A region whose ecology has no such
 * tree (a desert without palms, the tundra) plants none, and neither does a view without regional
 * ecology. Each finest tile plants one species for its rows and one for its yards, read from the
 * ecology at its middle, and a coarser tile gives each site its finest tile's: every species (and
 * every spreading or slender variant) is one more instanced batch in each tile it stands in, and
 * near the camera a batch divides into up to 64 draws (worldgen's detail cells), so a mix of
 * species to a block cost a street view hundreds of draws. Where the scatter plants the same model
 * in the tile, worldgen draws both as one batch (batch.ts).
 *
 * Density: the share of the plan's row trees and of its yard trees a region keeps is its
 * ecology's (`streetTrees` on its scatter rule set, read where the species is), else all of them:
 * the Sonoran desert's towns keep about half. A share only drops trees of the default plan, so
 * the surface, which keeps its furniture clear of that plan, still clears every tree.
 *
 * Budget: street trees are placed ahead of scatter (they are `ModelPlacementRequest`s, as mapped
 * trees are), so they take at most `STREET_TREE_SHARE` of the tile's `maxInstances` and the
 * forests and yards keep the rest. A tile with more sites than that keeps an even sample (the
 * sites with the lowest seeds), and one level coarser keeps 40% of its sites to begin with: the
 * same trees as the finer tile where the two read the same streets, so a level change keeps them
 * where they stood.
 *
 * Invented homes (frontage infill) are added to the map after the plan is made from the mapped
 * tile, as the surface sees it: sites in or against them, or on their driveways, are dropped.
 *
 * Related: molen-terrain's street-trees.ts (the sites), semantic-adapter.ts (wiring),
 * mapped-props.ts (mapped trees), docs-src/guide/surface-rendering.md ("Street trees").
 */

import { dmath } from '@bendyline/molen-kernel/determinism';
import {
  planStreetTrees,
  pointInPolygon,
  STREET_TREE_DEFAULTS,
  type StreetTreeOptions,
  type StreetTreeSite,
  type TerrainSemanticTile,
} from '@bendyline/molen-terrain/kernel';
import {
  hashString,
  type ModelPlacementRequest,
  type PlantPreset,
  type ScatterExclusion,
  type ScatterStreetTrees,
  unit01,
} from '@bendyline/molen-worldgen/kernel';
import type { InferredBuildingFeature } from './frontage-infill';
import type { RegionalEnvironment } from './regional-environment';
import type { TileGeometry } from './semantic-adapter';

/** Share of a tile's instance budget street trees may take, by levels below the finest. */
export const STREET_TREE_SHARE: readonly number[] = [0.25, 0.15];
/** Share of a coarser tile's sites it plants before any budget thinning. */
const COARSE_KEEP = 0.4;
/**
 * Ecology rule classes whose trees a town plants, in order of preference, by planting. A pit in
 * the sidewalk (a town centre's frontage, where a row or a yard had no room) is a street tree.
 */
const SOURCE_CLASSES = {
  row: ['street_trees', 'park', 'home_canopy'],
  pit: ['street_trees', 'park', 'home_canopy'],
  yard: ['home_canopy', 'park'],
} as const;
/** Weight multiplier for the planted street forms. */
const STREET_FORM = 3;
const STREET_FORM_ID = /(^|\.)(street|avenue)_/;
/** Where in a finest tile its species is read: the middle, then its quarters' middles. */
const SPECIES_PROBES: readonly (readonly [number, number])[] = [
  [0.5, 0.5],
  [0.25, 0.25],
  [0.75, 0.25],
  [0.25, 0.75],
  [0.75, 0.75],
];

export interface StreetTreeRequestOptions {
  /** The tile's `maxInstances`; street trees take at most their share of it. */
  maxInstances?: number;
  /** Sidewalk width the surface draws (meters), so trees stand behind it. */
  sidewalkWidth?: number;
  /** Share of residential streets planted as rows (0..1); see `StreetTreeOptions.rows`. */
  rows?: number;
  /** Share of a yard-planted street's sites with a front-yard tree; see `StreetTreeOptions.yards`. */
  yards?: number;
  /** Share of a row's frontage planted (0..1); see `StreetTreeOptions.fill`. */
  fill?: number;
  /** Homes added by frontage infill after the plan: their lots keep their own trees. */
  inferred?: readonly InferredBuildingFeature[];
}

export interface StreetTreeRequests {
  props: ModelPlacementRequest[];
  /** One clearing per tree, for the scatter (yard trees and shrubs keep off its trunk). */
  exclusions: ScatterExclusion[];
}

interface Candidate {
  plant: PlantPreset;
  weight: number;
}

/** The trees an ecology plants beside a street at a world point, weighted; empty for none. */
function streetSpecies(
  environment: RegionalEnvironment,
  x: number,
  z: number,
  planting: StreetTreeSite['planting'],
): Candidate[] {
  const scatter = environment.scatterAt(x, z);
  if (scatter === undefined) return [];
  const byId = new Map<string, Candidate>();
  for (const source of SOURCE_CLASSES[planting]) {
    const rule = scatter.rules.find((entry) => entry.classes.includes(source));
    for (const population of rule?.populations ?? []) {
      // The population's own form, never its spreading or slender variants: a planted row is one
      // cultivar, and every distinct model is another draw in each tile it stands in.
      const plant = environment.library.plants[population.model];
      if (plant === undefined || plant.height < 5) continue;
      if (plant.family !== 'broadleaf' && plant.family !== 'palm') continue;
      const weight =
        population.weight *
        (planting !== 'yard' && STREET_FORM_ID.test(plant.id) ? STREET_FORM : 1);
      const entry = byId.get(plant.id);
      if (entry) entry.weight += weight;
      else byId.set(plant.id, { plant, weight });
    }
    // The first class that names any such tree decides: a row takes a park's trees, not a yard's,
    // where both, and a yard tree the yard's.
    if (byId.size > 0) break;
  }
  return [...byId.values()].sort((a, b) =>
    a.plant.id < b.plant.id ? -1 : a.plant.id > b.plant.id ? 1 : 0,
  );
}

function pick(candidates: readonly Candidate[], u: number): PlantPreset | undefined {
  let target = u * candidates.reduce((sum, item) => sum + item.weight, 0);
  for (const candidate of candidates) {
    target -= candidate.weight;
    if (target < 0) return candidate.plant;
  }
  return candidates.at(-1)?.plant;
}

function nearSegment(
  x: number,
  z: number,
  from: readonly [number, number],
  to: readonly [number, number],
): number {
  const vx = to[0] - from[0],
    vz = to[1] - from[1];
  const length2 = vx * vx + vz * vz;
  const t =
    length2 > 0 ? Math.max(0, Math.min(1, ((x - from[0]) * vx + (z - from[1]) * vz) / length2)) : 0;
  return dmath.hypot(from[0] + vx * t - x, from[1] + vz * t - z);
}

/** Whether a site sits on an invented home's lot: in or against the house, or on its drive. */
function onInventedLot(
  site: StreetTreeSite,
  inferred: readonly InferredBuildingFeature[],
  size: number,
): boolean {
  const u = site.x / size,
    v = site.z / size;
  for (const feature of inferred) {
    const { access, yard } = feature.infill;
    if (nearSegment(site.x, site.z, access.from, access.to) < access.width / 2 + 1.5) return true;
    const drive = yard?.driveway;
    if (drive && nearSegment(site.x, site.z, drive.from, drive.to) < drive.width / 2 + 1.5)
      return true;
    for (const polygon of feature.polygons) {
      if (pointInPolygon([u, v], polygon)) return true;
      const ring = polygon.outer;
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i] as readonly [number, number],
          b = ring[(i + 1) % ring.length] as readonly [number, number];
        if (nearSegment(site.x, site.z, [a[0] * size, a[1] * size], [b[0] * size, b[1] * size]) < 2)
          return true;
      }
    }
  }
  return false;
}

/**
 * The plan's sites under each finest tile's own planting: how sparsely the towns there plant
 * their streets (the `streetTrees` of the ecology's rule set, read where its species is read),
 * as lower `fill` and `yards` (never `rows`, whose trees stand elsewhere), and the caller's shares
 * over them. Those only drop sites, which stand where they stand whatever the shares, so a
 * coarser tile plans once for each planting among its finest tiles and keeps each site under its
 * own: the same trees they plant.
 */
function plannedSites(
  tile: TerrainSemanticTile,
  geom: TileGeometry,
  environment: RegionalEnvironment,
  options: StreetTreeRequestOptions,
  cellOf: (x: number, z: number) => number,
): StreetTreeSite[] {
  const across = 2 ** geom.levelBelowMax;
  const finest = geom.size / across;
  const plannings = new Map<string, { shares: StreetTreeOptions; cells: Set<number> }>();
  for (let fz = 0; fz < across; fz++)
    for (let fx = 0; fx < across; fx++) {
      let streetTrees: ScatterStreetTrees | undefined;
      for (const [u, v] of SPECIES_PROBES) {
        const scatter = environment.scatterAt(
          geom.originX + (fx + u) * finest,
          geom.originZ + (fz + v) * finest,
        );
        if (scatter === undefined) continue;
        streetTrees = scatter.streetTrees;
        break;
      }
      const rows = options.rows;
      const yards =
        options.yards ??
        (streetTrees?.yardTrees !== undefined
          ? STREET_TREE_DEFAULTS.yards * streetTrees.yardTrees
          : undefined);
      const fill =
        options.fill ??
        (streetTrees?.rowTrees !== undefined
          ? STREET_TREE_DEFAULTS.fill * streetTrees.rowTrees
          : undefined);
      const shares: StreetTreeOptions = {
        ...(rows !== undefined ? { rows } : {}),
        ...(yards !== undefined ? { yards } : {}),
        ...(fill !== undefined ? { fill } : {}),
      };
      const key = `${rows}|${yards}|${fill}`;
      const planning = plannings.get(key);
      if (planning) planning.cells.add(fz * across + fx);
      else plannings.set(key, { shares, cells: new Set([fz * across + fx]) });
    }
  const frame = {
    tileSize: geom.size,
    origin: [geom.originX, geom.originZ] as [number, number],
    metersPerUnit: geom.metersPerUnit,
  };
  const sites: StreetTreeSite[] = [];
  for (const { shares, cells } of plannings.values()) {
    const planned = planStreetTrees(tile, frame, {
      ...(options.sidewalkWidth !== undefined ? { sidewalkWidth: options.sidewalkWidth } : {}),
      ...shares,
    });
    if (plannings.size === 1) return planned;
    for (const site of planned) if (cells.has(cellOf(site.x, site.z))) sites.push(site);
  }
  return sites.sort((a, b) => (a.identity < b.identity ? -1 : a.identity > b.identity ? 1 : 0));
}

/**
 * Street trees for a tile at most one level coarser than the finest: placement requests with
 * regional species, and the clearings the scatter keeps round them. `tile` is the mapped tile,
 * before frontage infill.
 */
export function streetTreeRequests(
  tile: TerrainSemanticTile,
  geom: TileGeometry,
  environment: RegionalEnvironment | undefined,
  options: StreetTreeRequestOptions = {},
): StreetTreeRequests {
  const share = STREET_TREE_SHARE[geom.levelBelowMax];
  if (environment === undefined || share === undefined) return { props: [], exclusions: [] };
  const across = 2 ** geom.levelBelowMax;
  const finest = geom.size / across;
  /** The finest tile a tile-local point falls in, as its index within this tile. */
  const cellOf = (x: number, z: number): number =>
    Math.min(across - 1, Math.max(0, Math.floor(z / finest))) * across +
    Math.min(across - 1, Math.max(0, Math.floor(x / finest)));
  let sites = plannedSites(tile, geom, environment, options, cellOf);
  if (geom.levelBelowMax > 0) sites = sites.filter((site) => site.seed < COARSE_KEEP);
  if (options.inferred !== undefined && options.inferred.length > 0) {
    const inferred = options.inferred;
    sites = sites.filter((site) => !onInventedLot(site, inferred, geom.size));
  }
  const limit =
    options.maxInstances === undefined
      ? Number.POSITIVE_INFINITY
      : Math.floor(options.maxInstances * share);
  if (sites.length > limit)
    // An even sample: the lowest seeds, which a coarser tile's own thinning also keeps.
    sites = [...sites]
      .sort((a, b) => a.seed - b.seed || (a.identity < b.identity ? -1 : 1))
      .slice(0, limit)
      .sort((a, b) => (a.identity < b.identity ? -1 : a.identity > b.identity ? 1 : 0));
  const props: ModelPlacementRequest[] = [];
  const exclusions: ScatterExclusion[] = [];
  // One species to each finest tile's rows and one to its yards, from the ecology at its middle:
  // every species is a batch of its own (and up to 64 draws within reach of its leaf cards), so a
  // finest tile adds two at most, and the yards' is often the yard scatter's own. A coarser tile
  // gives each site its finest tile's species, the tree it shows up close.
  const species = new Map<string, PlantPreset | null>();
  for (const site of sites) {
    const wx = geom.originX + site.x,
      wz = geom.originZ + site.z;
    const fx = Math.min(across - 1, Math.max(0, Math.floor(site.x / finest))),
      fz = Math.min(across - 1, Math.max(0, Math.floor(site.z / finest)));
    const key = `${geom.level + geom.levelBelowMax}/${geom.x * across + fx}/${geom.z * across + fz}${site.planting === 'yard' ? '/yard' : ''}`;
    let plant = species.get(key);
    if (plant === undefined) {
      // The middle, or the first of its quarters' middles with an ecology (a tile half in water).
      let candidates: Candidate[] = [];
      for (const [u, v] of SPECIES_PROBES) {
        candidates = streetSpecies(
          environment,
          geom.originX + (fx + u) * finest,
          geom.originZ + (fz + v) * finest,
          site.planting,
        );
        if (candidates.length > 0) break;
      }
      plant = pick(candidates, unit01(hashString(`street-trees:${key}`), 0)) ?? null;
      species.set(key, plant);
    }
    if (plant === null) continue;
    // The site's height, and the crown that height gives the species, narrowed to the room.
    const height = Math.min(site.height, plant.height * 1.25);
    const crown = Math.min(site.crown, (plant.width * height) / plant.height);
    props.push({
      identity: site.identity,
      model: environment.modelAt(plant.id, wx, wz) ?? plant.id,
      at: [site.x, site.z],
      yaw: unit01(hashString(site.identity), 1) * dmath.TAU,
      scale: [crown / plant.width, height / plant.height, crown / plant.width],
    });
    exclusions.push({
      polyline: [
        [site.x - 0.01, site.z],
        [site.x + 0.01, site.z],
      ],
      width: Math.max(2, crown * 0.6),
      radius: 0,
    });
  }
  return { props, exclusions };
}
