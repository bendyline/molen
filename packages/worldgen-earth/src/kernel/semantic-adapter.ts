/**
 * Adapter from a normalized terrain semantic tile to a world-agnostic worldgen batch: tile-edge
 * ownership, `[u, v]` to local meters, identities, labels and context, region style rules, and
 * scatter polygons/exclusions with a world-anchored frame.
 */

import { dmath } from '@bendyline/molen-kernel/determinism';
import {
  isTerrainCoverGridFeature,
  landcoverAppearance,
  polygonArea,
  polygonBounds,
  roadWidth,
  TERRAIN_LEVELS_FROM_HEIGHT_TAG,
  type TerrainBuildingFeature,
  type TerrainSemanticPolygon,
  type TerrainSemanticTile,
  transportKind,
  WEB_MERCATOR_EARTH_RADIUS_METERS,
  waterwayWidth,
  woodsOverParks,
} from '@bendyline/molen-terrain/kernel';
import {
  type ArchStyleDoc,
  analyzeFootprint,
  type BoxPlacement,
  type BuildingMetrics,
  type BuildingRequest,
  buildingMetrics,
  type DistantLook,
  type HeightSampler,
  type ResolvedStylePack,
  ringCentroid,
  type ScatterExclusion,
  type ScatterPolygon,
  type ScatterRequest,
  type ScatterRule,
  type StyleRule,
  selectStyle,
  standInPlacement,
  type Vec2,
  type WorldgenBatchInput,
  type WorldgenBudgets,
} from '@bendyline/molen-worldgen/kernel';
import { prepareAgricultureTile, withAgricultureRules } from './agriculture';
import { airportHallRequests, applyAirportBuilding } from './airport-buildings';
import { airportBuildingKind } from './airport-tags';
import { airsideKit } from './airside-kit';
import { divideBlocks, isBlockPlot } from './block-plots';
import { identityFor, streetIdentityFor } from './building-identity';
import {
  type BuildingInfillOptions,
  type InferredBuildingFeature,
  type InfillStyleAt,
  inferBuildingFootprints,
} from './building-infill';
import { type BuildingPiece, buildingPieces } from './building-parts';
import { joinBuildingStacks, type StackCandidate } from './building-stacks';
import {
  applyBuildingUse,
  applyDeclaredBuildingUse,
  associateBuildingUses,
  type BuildingUseEvidence,
  buildingNightRow,
  useStyleClass,
} from './building-use';
import { applyBusinessAppearance, associateBusinesses } from './businesses';
import { type ContainerYardsAround, containerYards } from './container-yards';
import { distantBuildingLooks } from './distant-looks';
import {
  DEFAULT_GUESS_STOREYS,
  guessCeiling,
  shaftLevels,
  withDistrictLevels,
} from './district-heights';
import {
  associateFloatingHomes,
  FLOATING_HOME_LABEL,
  FLOATING_HOME_STYLE,
  type FloatingHomeWater,
} from './floating-homes';
import { batchGroundCrowns, pavedOpenGroundGate } from './ground-crowns';
import { corridor } from './infill-geometry';
import { GARAGE_CLEAR_REACH, keepClearFor, roadsideIndex } from './keep-clear';
import {
  contextLabelForPolygon,
  isCemeteryOutline,
  isLandcoverDesignation,
  landcoverLabel,
} from './labels';
import { landSiteProps, prepareLandSites } from './land-sites';
import {
  isMapOverrideFeature,
  MAP_OVERRIDE_STYLE_TAG,
  MAP_OVERRIDE_TRIM_TAG,
  MAP_OVERRIDE_WALL_TAG,
} from './map-override-tags';
import { mappedAppearance } from './mapped-appearance';
import {
  mappedPropExclusions,
  mappedPropRequests,
  overrideBoardRequests,
  overridePropRequests,
} from './mapped-props';
import { observedCanopy } from './observed-canopy';
import { applyParkingStructure, associateParkingStructures } from './parking-structures';
import { associatePartyWalls, isAttached, type PartyWalls } from './party-walls';
import type { PlacesContent } from './places';
import { type RegionResolver, regionScatterId, regionStyleRules } from './region';
import type { AtlasRegion, RegionAtlasDoc } from './region-atlas-types';
import { applyRegionalDeck } from './regional-decks';
import type { RegionalEnvironment } from './regional-environment';
import { residentialTreePolygons } from './residential-trees';
import { roadsideBoards } from './roadside-boards';
import { streetFronts } from './street-fronts';
import { streetTreeRequests } from './street-trees';
import { buildsTemples, templePrecincts } from './temple-precincts';
import {
  analyzeTileEdge,
  analyzeWholeFootprint,
  buildingClipBuffer,
  type EdgeDecision,
  PROTOMAPS_TILE_BUFFER,
  seamEdgesOf,
} from './tile-edges';
import { townGroundPolygons } from './town-ground';
import { CORE_SETTING, DOWNTOWN_SETTING, townSettings } from './town-setting';
import { turfRequestFromTile } from './turf';
import { withVergeGround } from './verge-ground';
import { worshipCrowns, worshipLabels, worshipReligion } from './worship';

export interface TileGeometry {
  level: number;
  x: number;
  z: number;
  /** World XZ of the tile corner (local (0, 0)). */
  originX: number;
  originZ: number;
  /** Tile edge in world meters. */
  size: number;
  /** cos(center latitude) factor between projected units and world meters. */
  metersPerUnit: number;
  /** 0 at the finest level, 1 one level coarser, ... */
  levelBelowMax: number;
}

export interface SemanticAdapterOptions {
  /** Synthetic homes in dense streets with missing outlines; opt in with true or seed/density. */
  buildingInfill?: boolean | BuildingInfillOptions;
  /** Additional occupied map polygons, e.g. original footprints replaced by landmarks. */
  buildingInfillExclusions?: TerrainSemanticPolygon[];
  /**
   * The ground placed landmarks stand on, which the map may not know: plants keep farther from it
   * than from an ordinary building (`SCATTER_LANDMARK_CLEARANCE`).
   */
  landmarkGround?: TerrainSemanticPolygon[];
  pack: ResolvedStylePack;
  atlas?: RegionAtlasDoc;
  regions?: RegionResolver;
  /** Independent ecological geography and composable regional channels. */
  environment?: RegionalEnvironment;
  budgets?: Partial<WorldgenBudgets>;
  /**
   * Which parts a request builds. `streetTrees` (default on, with scatter) plants trees along
   * built-up streets from the region's ecology (street-trees.ts); false leaves them out.
   */
  features?: { buildings?: boolean; scatter?: boolean; interiors?: boolean; streetTrees?: boolean };
  /** Source clip buffer in tile units (default: the Protomaps basemap buffer). */
  buffer?: number;
  /** Extra keep multiplier on top of the scatter tiers (default 1). */
  keep?: number;
  /** Added to the detail tier derived from the level (economy quality starts one tier lower). */
  tierOffset?: number;
  /**
   * Where a viewer stands on the ground, in world X/Z. At the finest level the buildings within
   * `BUILDING_FOCUS_RADIUS` of it take the tile's detail budget first, nearest first: the ones a
   * walker can reach get their facades, entrances and interiors before the largest in the tile.
   */
  focus?: readonly [number, number];
  /**
   * Landmarks and business identities for mapped places. Without them, mapped businesses are
   * not recognized and street furniture is not placed.
   */
  places?: PlacesContent;
  /**
   * How the host draws its water (offset above the ground samples, sea level), so floating homes
   * ride on the surface a viewer sees. Defaults to the Earth view's.
   */
  water?: FloatingHomeWater;
  /**
   * What the tiles around this one tell its container yards, in its frame (container-yards.ts'
   * `containerYardsAround`: their quays and public roads): yard here whose quay lies in a
   * neighbouring tile is laid out too.
   */
  yardsAround?: ContainerYardsAround;
}

export interface SemanticBatch extends WorldgenBatchInput {
  regionId?: string;
  scatterId?: string;
  regional?: { ecoregions: number[]; profileAtCenter?: string; uncovered: boolean };
  /** Building polygons this tile skipped because a neighbour owns them. */
  skippedByOwnership: number;
  clippedPieces: number;
}

function toMeters(
  polygon: TerrainSemanticPolygon,
  size: number,
): { outline: Vec2[]; holes: Vec2[][] } {
  return {
    outline: polygon.outer.map((point): Vec2 => [point[0] * size, point[1] * size]),
    holes: (polygon.holes ?? []).map((hole) =>
      hole.map((point): Vec2 => [point[0] * size, point[1] * size]),
    ),
  };
}

/**
 * What a host's building (a map override) says outright, from the tags it travels with: built
 * ahead of its neighbours, in its own style when the pack has it, and in its own colors.
 */
export function hostBuildingChoices(
  feature: TerrainBuildingFeature,
  styles: ResolvedStylePack['archstyles'],
): Pick<BuildingRequest, 'priority' | 'style' | 'appearance'> {
  const style = feature.tags?.[MAP_OVERRIDE_STYLE_TAG];
  const wall = feature.tags?.[MAP_OVERRIDE_WALL_TAG];
  const trim = feature.tags?.[MAP_OVERRIDE_TRIM_TAG];
  return {
    priority: 1,
    ...(style !== undefined && styles[style] !== undefined ? { style } : {}),
    ...(wall !== undefined || trim !== undefined
      ? {
          appearance: {
            ...(wall !== undefined ? { wall } : {}),
            ...(trim !== undefined ? { trim } : {}),
          },
        }
      : {}),
  };
}

/**
 * Label added (last) to a mapped building that shares a good part of its outline with its
 * neighbours: a house in a row, a block in an old town. Style rules name it like any class.
 */
export const ATTACHED_LABEL = 'attached';

/**
 * Class a regional profile gives a style rule to when its shops are built as single-storey store
 * shells wherever they stand (a North American arterial). Regions without one keep a shop's
 * building, a house in a row or a block of flats, and give it a frontage.
 */
export const SHOP_SHELL_CLASS = 'shop_shell';

/** The styles of a region's construction family, by id. */
const FAMILY_STYLE = /\.regional\./;

/**
 * Up to this footprint the houses of a core's street are one builder's row, alike in bays, walls
 * and roof, m². It is where architecture-styles.mjs splits a plot from a block.
 */
const SAME_BUILDER_AREA = 140;

/** Scatter label for ground that no mapped landcover or land-use polygon covers. */
export const OPEN_GROUND_LABEL = 'open_ground';

/**
 * Meters round a viewer on the ground within which a tile's buildings are queued nearest first
 * (`SemanticAdapterOptions.focus`). About as far as a compact detail budget reaches in a dense
 * suburb: a Seattle tile's 320,000 vertices detail 148 of its buildings, the farthest of them at
 * this radius. Beyond it the queue is by size, as it is without a viewer.
 */
export const BUILDING_FOCUS_RADIUS = 140;

/**
 * Build the scatter request: land polygons with labels plus road, water, and building exclusions.
 * `town` is ground to plant as a town's (town-ground.ts): it lies over the tile's unmapped ground
 * and over a basemap's kilometer-scale classification, which draws the country's forest across the
 * towns in it, and under every mapped polygon and the finer woods of a land-cover grid.
 */
export function scatterRequestFromTile(
  tile: TerrainSemanticTile,
  geom: TileGeometry,
  avoid: { roads: number; buildings: number; water: number },
  keep: number,
  town: readonly ScatterPolygon[] = [],
): ScatterRequest {
  const size = geom.size;
  // Land no map polygon covers is still ground: verges, unmapped meadows, rough yards. A tile-wide
  // base polygon, painted first so every mapped polygon overrides it, lets scatter rules that
  // name the OPEN_GROUND_LABEL class reach it. Roads, water and buildings stay excluded.
  const polygons: ScatterPolygon[] = [
    {
      label: OPEN_GROUND_LABEL,
      ring: [
        [0, 0],
        [size, 0],
        [size, size],
        [0, size],
      ],
    },
  ];
  const country: ScatterPolygon[] = [];
  const extents: ScatterPolygon[] = [];
  const physicalCover: ScatterPolygon[] = [];
  // Trees stand on the ground the material paints: a park's woods, not the lawn mapped over them.
  for (const feature of woodsOverParks(tile.landcover)) {
    if (isLandcoverDesignation(feature)) continue;
    const label = landcoverLabel(feature);
    // The class the ground material paints this polygon as, for `crowns` rules.
    const appearance = landcoverAppearance(feature);
    // A cemetery's administrative extent may overlay a patch of woodland or a garden.
    const layer = isCemeteryOutline(feature)
      ? extents
      : feature.evidence === 'classified' && !isTerrainCoverGridFeature(feature)
        ? country
        : physicalCover;
    for (const polygon of feature.polygons) {
      const { outline, holes } = toMeters(polygon, size);
      layer.push({
        label,
        ...(appearance !== label ? { appearance } : {}),
        ring: outline,
        ...(holes.length > 0 ? { holes } : {}),
        ...(feature.density !== undefined ? { density: feature.density } : {}),
      });
    }
  }
  // A host's props (map overrides) are placed one level coarser than mapped ones, so kept clear there.
  const exclusions: ScatterExclusion[] =
    geom.levelBelowMax <= 1 ? mappedPropExclusions(tile, size, geom.levelBelowMax !== 0) : [];
  for (const feature of tile.buildings) {
    for (const polygon of feature.polygons) {
      exclusions.push({
        ring: toMeters(polygon, size).outline,
        holes: toMeters(polygon, size).holes,
        radius: avoid.buildings,
        kind: 'buildings',
      });
    }
  }
  for (const feature of tile.water) {
    for (const polygon of feature.polygons ?? []) {
      exclusions.push({
        ring: toMeters(polygon, size).outline,
        holes: toMeters(polygon, size).holes,
        ...(feature.class !== undefined ? { label: feature.class } : {}),
        radius: avoid.water,
        kind: 'water',
      });
    }
    for (const line of feature.lines ?? []) {
      exclusions.push({
        polyline: line.map((point): Vec2 => [point[0] * size, point[1] * size]),
        width: waterwayWidth(feature.class, feature.width),
        ...(feature.class !== undefined ? { label: feature.class } : {}),
        radius: avoid.water,
        kind: 'water',
      });
    }
  }
  for (const feature of tile.transportation) {
    if (feature.tunnel === true) continue;
    const kind = transportKind(feature) === 'path' ? 'paths' : 'roads';
    for (const line of feature.lines) {
      exclusions.push({
        polyline: line.map((point): Vec2 => [point[0] * size, point[1] * size]),
        width: roadWidth(feature.class, feature.width),
        radius: avoid.roads,
        kind,
      });
    }
  }
  return {
    polygons: polygons.concat(country, town, extents, physicalCover),
    exclusions,
    emitBounds: [0, 0, size, size],
    // global = (local - origin) * unitsPerMeter puts cells on the projected world grid.
    frame: {
      originX: -geom.originX,
      originZ: -geom.originZ,
      unitsPerMeter: 1 / geom.metersPerUnit,
      ...layoutScale(geom),
      ...standLattice(geom),
    },
    keep,
  };
}

/** Edge of the rows of ground whose plants are spaced alike, projected units: a zoom-8 tile's. */
const LAYOUT_ROW = (2 * dmath.PI * WEB_MERCATOR_EARTH_RADIUS_METERS) / 2 ** 8;

/**
 * Projected units a scatter rule's meters take here (`ScatterFrame.layoutUnitsPerMeter`): those of
 * the row of zoom-8 tiles the ground is in, true to its latitude within about 2%. The world's own
 * scale is that of the latitude its view was opened at, and spaced by it a garden grew other plants
 * for a view opened a street away. Every tile that draws plants lies in one row, so all levels
 * agree; rows meet at a zoom-8 tile's edge. None in a local package, which is metric already.
 */
function layoutScale(geom: TileGeometry): { layoutUnitsPerMeter?: number } {
  if (geom.metersPerUnit === 1) return {};
  const row = Math.floor((geom.originZ + geom.size / 2) / geom.metersPerUnit / LAYOUT_ROW);
  const northing = ((row + 0.5) * LAYOUT_ROW) / WEB_MERCATOR_EARTH_RADIUS_METERS;
  return { layoutUnitsPerMeter: (dmath.exp(northing) + dmath.exp(-northing)) / 2 };
}

/** The widest cell closed woods are laid out on, projected units: 38 m on a web-mercator pyramid. */
const STAND_CELL = 54;
/** The most of them across a finest tile: past that, whole trees would be asked for as patches. */
const STAND_CELLS = 32;

/**
 * The lattice of closed woods (`ScatterFrame.cell`): a finest tile halved until its cells are a few
 * crowns across, so that each tile's patches end where it does, whatever its level. None where the
 * finest tiles are so large (over 1.2 km) that a patch there would hold many cells.
 */
function standLattice(geom: TileGeometry): { cell?: number } {
  const finest = geom.size / geom.metersPerUnit / 2 ** geom.levelBelowMax;
  if (!(finest > 0) || !Number.isFinite(finest)) return {};
  let cells = 1;
  while (finest / cells > STAND_CELL) cells *= 2;
  return cells <= STAND_CELLS ? { cell: finest / cells } : {};
}

/**
 * The most storeys the styles of a place's dense centre are guessed at, by their shares, and at
 * least `own` (its region's flats): a city's blocks are often taller than its region's (a
 * Haussmann block in a country of three-storey streets).
 */
function coreGuessStoreys(
  options: SemanticAdapterOptions,
  x: number,
  z: number,
  own: number,
): number {
  const request: BuildingRequest = {
    identity: 'f:core-storeys',
    labels: ['apartments'],
    setting: CORE_SETTING,
    outline: STOREY_GUESS_OUTLINE,
  };
  const rule = selectRule(options.environment?.stylesAt(x, z) ?? [], request);
  let storeys = 0;
  let shares = 0;
  for (const { style, weight } of rule?.variants ?? []) {
    const guess = options.pack.archstyles[style]?.massing.heightFallback.at(-1)?.levels?.max;
    if (guess === undefined) continue;
    storeys += guess * weight;
    shares += weight;
  }
  return shares > 0 ? Math.max(own, Math.round(storeys / shares)) : own;
}

/** A block of flats of an ordinary size, as a region's guess is asked for. */
const STOREY_GUESS_OUTLINE: Vec2[] = [
  [-15, 0],
  [15, 0],
  [15, 27],
  [-15, 27],
];

/** The rule a building matches, or undefined for none. */
function selectRule(rules: readonly StyleRule[], request: BuildingRequest): StyleRule | undefined {
  if (rules.length === 0) return undefined;
  return rules[
    selectStyle(rules, buildingMetrics(request, analyzeFootprint(request.outline)), '').ruleIndex
  ];
}

/**
 * The most storeys the region at a point guesses for one of its own blocks of flats: its towns'
 * ordinary upper bound, read off the style its rules give such a block. A pack with no word on
 * it leaves the default.
 */
function regionalGuessStoreys(options: SemanticAdapterOptions, x: number, z: number): number {
  const request: BuildingRequest = {
    identity: 'f:regional-storeys',
    labels: ['apartments'],
    context: 'residential',
    outline: STOREY_GUESS_OUTLINE,
  };
  const rules = [
    ...(options.environment?.at(x, z).buildings ?? []),
    ...(options.atlas ? regionStyleRules(options.atlas, options.regions?.resolve(x, z)) : []),
  ];
  if (rules.length === 0) return DEFAULT_GUESS_STOREYS;
  const selected = selectStyle(
    rules,
    buildingMetrics(request, analyzeFootprint(request.outline)),
    options.pack.root.defaults.style,
    request.identity,
  );
  const guess = options.pack.archstyles[selected.style]?.massing.heightFallback.at(-1)?.levels?.max;
  return guess !== undefined && guess >= 1 ? Math.round(guess) : DEFAULT_GUESS_STOREYS;
}

/**
 * About how many mapped footprints a tile's batch holds: those whose bounds are centered in it.
 * Tile-edge ownership and building parts make the real count differ a little; it only says
 * whether the map leaves the batch any room for invented buildings.
 */
function ownedFootprints(tile: TerrainSemanticTile): number {
  let count = 0;
  for (const feature of tile.buildings)
    for (const polygon of feature.polygons) {
      const [minU, minV, maxU, maxV] = polygonBounds(polygon);
      const u = (minU + maxU) / 2,
        v = (minV + maxV) / 2;
      if (u >= 0 && u < 1 && v >= 0 && v < 1) count++;
    }
  return count;
}

/** The outline an invented lot's style is chosen for: a 14 x 16 m house. */
const INFILL_STYLE_OUTLINE: Vec2[] = [
  [-7, 0],
  [7, 0],
  [7, 16],
  [-7, 16],
];

/**
 * How the unmapped blocks of a listed downtown are laid out: as rows at the back of the footway,
 * whatever share of them its region builds so. Yards are for the town round it: the middle of
 * Dakar was bungalows behind garden walls. All of them, since a block draws its pattern whole:
 * a share left over is not a house here and there but a street of gardens.
 */
const DOWNTOWN_LOTS = { rows: 1, setback: { min: 0, max: 0.4 } };

/** The storeys a style has where nothing says how many: its last rule, for a plot of any size. */
function plotStoreys(style: ArchStyleDoc): { min: number; max: number } | undefined {
  const { heightFallback } = style.massing;
  return (heightFallback.find((rule) => rule.when?.areaMax !== undefined) ?? heightFallback.at(-1))
    ?.levels;
}

/**
 * The style of an invented lot, as a mapped building of its use would be styled where it stands.
 * The infill asks once per lot and once per block for every frontage slot, tens of thousands of
 * times on a zoom-13 tile, but the answer only depends on the region, the regional profile's
 * rules, the use and the block: one tile remembers it by those, and measures the fixed outline
 * once per use (measuring it was most of each answer).
 *
 * In the middle of a listed city (`RegionalEnvironment.downtownAt`) a shop or a house of a row is
 * one of the city's own styles, at that style's height, as the mapped plots beside it are. Half
 * of Delhi's or Dakar's old streets are invented, and they were all their region's plain houses.
 * A house is asked for first, for its block's pattern: there, that is `DOWNTOWN_LOTS`.
 */
function infillStyleLookup(geom: TileGeometry, options: SemanticAdapterOptions): InfillStyleAt {
  const metrics = new Map<string, BuildingMetrics>();
  const chosen = new Map<
    AtlasRegion | undefined,
    Map<readonly StyleRule[] | undefined, Map<string, ArchStyleDoc | undefined>>
  >();
  return (point, use, identity) => {
    const world: Vec2 = [geom.originX + point[0], geom.originZ + point[1]];
    const region = options.regions?.resolve(...world);
    const downtown = options.environment?.downtownAt(...world) === true;
    const city = downtown && use !== 'house' ? options.environment?.stylesAt(...world) : undefined;
    // A city's rules and its region's are different lists, so either tells the answers apart.
    const regional = city?.length ? city : options.environment?.at(...world).buildings;
    let byRules = chosen.get(region);
    if (byRules === undefined) {
      byRules = new Map();
      chosen.set(region, byRules);
    }
    let styles = byRules.get(regional);
    if (styles === undefined) {
      styles = new Map();
      byRules.set(regional, styles);
    }
    const key = `${use}${downtown ? '|downtown' : ''}|${identity}`;
    if (styles.has(key)) return styles.get(key);
    let measured = metrics.get(use);
    if (measured === undefined) {
      const request: BuildingRequest = {
        identity: '',
        labels: [use],
        context: use === 'commercial' ? 'commercial' : 'residential',
        outline: INFILL_STYLE_OUTLINE,
        levels: 1,
      };
      measured = buildingMetrics(request, analyzeFootprint(request.outline));
      metrics.set(use, measured);
    }
    if (city?.length) {
      const { levels: _, ...plot } = measured;
      const placed = selectStyle(
        city,
        { ...plot, setting: DOWNTOWN_SETTING },
        options.pack.root.defaults.style,
        `f:${identity}`,
      );
      const doc = placed.ruleIndex < 0 ? undefined : options.pack.archstyles[placed.style];
      if (doc !== undefined && !FAMILY_STYLE.test(placed.style)) {
        const levels = plotStoreys(doc);
        const style = levels === undefined ? doc : { ...doc, lots: { ...doc.lots, levels } };
        styles.set(key, style);
        return style;
      }
    }
    const rules = [
      ...(options.environment?.at(...world).buildings ?? []),
      ...(options.atlas ? regionStyleRules(options.atlas, region) : []),
      ...options.pack.root.defaults.rules,
    ];
    const selected = selectStyle(
      rules,
      measured,
      options.pack.root.defaults.style,
      `f:${identity}`,
    );
    const own = options.pack.archstyles[selected.style];
    const style =
      downtown && use === 'house' && own !== undefined
        ? { ...own, lots: { ...own.lots, ...DOWNTOWN_LOTS } }
        : own;
    styles.set(key, style);
    return style;
  };
}

/**
 * Vertices of the plainest real building, four walls and a flat roof: how many buildings a
 * vertex budget can draw at most.
 */
const MIN_BUILDING_VERTICES = 24;
/** Metres a storey adds to a stand-in whose map names its levels, as distant shells assume. */
const STAND_IN_LEVEL_HEIGHT = 3.2;
/**
 * A building whose lowest floor stands more than this above the ground (a skybridge) keeps no
 * road clear: nothing it carries stands at street level. molen-terrain's street-fit.ts draws the
 * same line.
 */
const RAISED_OFF_THE_STREET = 2;
/** A stand-in whose style is unknown: plain plaster under a grey roof. */
const PLAIN_LOOK: DistantLook = { wall: [0.78, 0.76, 0.72], roof: [0.5, 0.48, 0.46] };
/** Looks worked out per style, kept for a pack's lifetime (see distantBuildingLooks). */
const lookSamples = new WeakMap<ResolvedStylePack, Map<string, (DistantLook | undefined)[]>>();

/**
 * Split a coarser tile's footprints into those worked up in full and those made stand-ins here.
 *
 * On a tile behind the finest a building has real geometry only while the vertex budget lasts
 * (a 2.4 km tile of central Bogotá draws 3,800 of its 35,000 at High); the rest become
 * instanced boxes. Working each of those up in full first (its footprint analysed, a style
 * matched, party walls found, a recipe resolved) allocated about 150 kB a building: 5 GB and
 * four seconds for that tile, and most of what five such tiles at once cost a tab's heap. The
 * footprints past what the budget could draw at all, smallest last, skip that and take their
 * box from their outline and their style's look (`distantBuildingLooks`, as distant shells do).
 * A host's buildings are always worked up in full. Nothing is split on the finest level, where
 * a viewer may stand beside any building, or without a ground to stand the boxes on.
 */
function splitStandIns(
  pieces: BuildingPiece[],
  tile: TerrainSemanticTile,
  geom: TileGeometry,
  options: SemanticAdapterOptions,
  ground: HeightSampler | undefined,
  buffer: number,
  storeyCeiling: number | undefined,
): { full: BuildingPiece[]; standIns: BoxPlacement[]; skipped: number; clipped: number } {
  const none = { full: pieces, standIns: [], skipped: 0, clipped: 0 };
  const vertices = options.budgets?.maxBuildingVertices;
  if (geom.levelBelowMax < 1 || ground === undefined || vertices === undefined) return none;
  const room = Math.min(
    options.budgets?.maxBuildings ?? Number.POSITIVE_INFINITY,
    Math.ceil(vertices / MIN_BUILDING_VERTICES),
  );
  if (pieces.length <= room) return none;
  const ranked = pieces.map((piece, index) => ({
    piece,
    index,
    host: isMapOverrideFeature(piece.feature) ? 1 : 0,
    area: polygonArea(piece.polygon),
  }));
  ranked.sort((a, b) => b.host - a.host || b.area - a.area || a.index - b.index);
  const hosts = ranked.findIndex((entry) => entry.host === 0);
  const cut = Math.max(room, hosts < 0 ? ranked.length : hosts);
  // The full ones keep the order the map gave them: identities and ties depend on it.
  const full = ranked
    .slice(0, cut)
    .sort((a, b) => a.index - b.index)
    .map((entry) => entry.piece);
  let samples = lookSamples.get(options.pack);
  if (samples === undefined) {
    samples = new Map();
    lookSamples.set(options.pack, samples);
  }
  const lookOf = distantBuildingLooks(tile, geom, {
    pack: options.pack,
    ...(options.atlas !== undefined ? { atlas: options.atlas } : {}),
    ...(options.regions !== undefined ? { regions: options.regions } : {}),
    ...(options.environment !== undefined ? { environment: options.environment } : {}),
    samples,
  });
  const size = geom.size;
  const standIns: BoxPlacement[] = [];
  let skipped = 0;
  let clipped = 0;
  for (let at = cut; at < ranked.length; at++) {
    const { piece } = ranked[at] as (typeof ranked)[number];
    const decision: EdgeDecision = isBlockPlot(piece.feature)
      ? { mode: 'whole' }
      : analyzeTileEdge(piece.polygon, buffer);
    if (decision.mode === 'skip') {
      skipped++;
      continue;
    }
    const polygon = decision.mode === 'clipped' ? decision.polygon : piece.polygon;
    if (decision.mode === 'clipped') clipped++;
    if (polygon.outer.length < 3) continue;
    const { feature } = piece;
    const look = lookOf(feature, piece.polygonIndex) ?? PLAIN_LOOK;
    const minHeight = feature.minHeight ?? 0;
    const measured = feature.height !== undefined && feature.height > minHeight;
    let height: number;
    if (measured) height = (feature.height as number) - minHeight;
    else if (feature.levels !== undefined && feature.levels > 0)
      height = feature.levels * STAND_IN_LEVEL_HEIGHT;
    else {
      // The style's own guess for a building of this size, kept within its town's ceiling.
      height = look.height ?? 2 * STAND_IN_LEVEL_HEIGHT;
      if (storeyCeiling !== undefined)
        height = Math.min(height, storeyCeiling * STAND_IN_LEVEL_HEIGHT + 1.5);
    }
    const box = standInPlacement(
      polygon.outer.map((point): Vec2 => [point[0] * size, point[1] * size]),
      ground,
      look,
      {
        height,
        measured,
        ...(minHeight > 0 ? { minHeight } : {}),
        ...(decision.mode === 'clipped' ? { clipped: true } : {}),
      },
    );
    if (box !== undefined) standIns.push(box);
  }
  return { full, standIns, skipped, clipped };
}

/** Turn a semantic tile into a batch input (without ground; the caller supplies the sampler). */
export function semanticTileToBatch(
  tile: TerrainSemanticTile,
  geom: TileGeometry,
  options: SemanticAdapterOptions,
  ground?: HeightSampler,
): SemanticBatch {
  const agriculture = prepareAgricultureTile(tile, geom, options.environment);
  tile = prepareLandSites(agriculture.tile, geom);
  // Street trees are planned from the mapped streets and buildings, as the surface sees them.
  const mappedTile = tile;
  let inferred: InferredBuildingFeature[] = [];
  // The batch draws at most `maxBuildings`: every mapped building, then invented ones largest
  // first. Where the map alone fills that (a zoom-13 downtown tile holds 10,000 footprints
  // against 4,000), a request that draws buildings invents none: laying them out cost 1.7 s of
  // the tile's 4.4 s, for nothing drawn. A scatter-only request still invents every lot, so its
  // tree exclusions hold whatever the building request draws.
  const full =
    options.features?.buildings !== false &&
    options.budgets?.maxBuildings !== undefined &&
    ownedFootprints(tile) >= options.budgets.maxBuildings;
  if (options.buildingInfill && !full) {
    inferred = inferBuildingFootprints(
      tile,
      geom,
      options.buildingInfill,
      ground,
      options.buildingInfillExclusions,
      infillStyleLookup(geom, options),
    );
    tile = { ...tile, buildings: [...tile.buildings, ...inferred] };
  }
  // How tall an unmeasured building may be guessed here: what the region's own flats are
  // guessed at, or what the place's measured buildings reach where the map has enough of them.
  // A dense centre has a guess of its own, and the district prior speaks only of dense ground.
  const middle: Vec2 = [geom.originX + geom.size / 2, geom.originZ + geom.size / 2];
  const regionalStoreys = regionalGuessStoreys(options, middle[0], middle[1]);
  const coreStoreys = coreGuessStoreys(options, middle[0], middle[1], regionalStoreys);
  const storeyCeiling = guessCeiling(tile, geom.size, regionalStoreys);
  const coreCeiling = Math.max(storeyCeiling, coreStoreys);
  const buffer = buildingClipBuffer(tile, geom.level, options.buffer ?? PROTOMAPS_TILE_BUFFER);
  const size = geom.size;
  // A block of an old town mapped as one outline is its houses (block-plots.ts).
  if (options.features?.buildings !== false)
    tile = divideBlocks(tile, {
      size,
      buffer,
      settingAt: townSettings(mappedTile, geom),
      storeyCeiling: coreCeiling,
    });
  tile = withDistrictLevels(tile, [geom.originX, geom.originZ], size, coreStoreys);
  const infillById = new Map(inferred.map((feature) => [feature.id, feature.infill]));
  const tileBounds: [number, number, number, number] = [
    geom.originX,
    geom.originZ,
    geom.originX + size,
    geom.originZ + size,
  ];
  const centreRegion = options.regions?.resolve(geom.originX + size / 2, geom.originZ + size / 2);
  // How the place signs: one profile for the tile, by its middle (areas, then its region).
  const signageAt =
    options.places?.signage !== undefined && options.places.signs !== undefined
      ? options.places.signage.at(
          centreRegion?.id,
          geom.originX + size / 2,
          geom.originZ + size / 2,
          geom.metersPerUnit,
        )
      : undefined;
  const straddles = (options.regions?.intersecting(tileBounds).length ?? 0) > 1;
  const atlas = options.atlas;
  const tileRules: StyleRule[] = atlas !== undefined ? regionStyleRules(atlas, centreRegion) : [];
  const packRules = options.pack.root.defaults.rules;
  const packFallback = options.pack.root.defaults.style;
  const buildings: BuildingRequest[] = [];
  // The mapped buildings that may be pieces of one (building-stacks.ts).
  const stackCandidates: StackCandidate[] = [];
  let standIns: BoxPlacement[] = [];
  let skippedByOwnership = 0;
  let clippedPieces = 0;
  if (options.features?.buildings !== false) {
    const split = splitStandIns(
      buildingPieces(tile.buildings),
      tile,
      geom,
      options,
      ground,
      buffer,
      coreCeiling,
    );
    const pieces = split.full;
    standIns = split.standIns;
    skippedByOwnership += split.skipped;
    clippedPieces += split.clipped;
    // A host's buildings (map overrides) say what they are. No tenant, car park or use is argued
    // for them from the map around them, which would repaint and re-sign what their owner chose.
    const mapped = pieces.some((piece) => isMapOverrideFeature(piece.feature))
      ? pieces.filter((piece) => !isMapOverrideFeature(piece.feature))
      : pieces;
    // An airport's own buildings are known for what they are; a terminal's shops and offices do
    // not turn it into one of theirs.
    const occupied = mapped.some((piece) => airportBuildingKind(piece.feature) !== undefined)
      ? mapped.filter((piece) => airportBuildingKind(piece.feature) === undefined)
      : mapped;
    const businesses =
      geom.levelBelowMax === 0 && !tile.buildingsGeneralized && options.places !== undefined
        ? associateBusinesses(
            tile,
            occupied.filter((piece) => piece.feature.tags?.['molen:inferred'] === undefined),
            options.places.businesses,
          )
        : new Map();
    const parkingStructures =
      geom.levelBelowMax === 0 && !tile.buildingsGeneralized
        ? associateParkingStructures(tile, mapped, size)
        : new Map();
    const finest = geom.levelBelowMax === 0 && !tile.buildingsGeneralized;
    const buildingUses: ReadonlyMap<BuildingPiece, BuildingUseEvidence> = finest
      ? associateBuildingUses(tile, occupied, size, (piece) =>
          contextLabelForPolygon(piece.polygon, ringCentroid(piece.polygon.outer), tile.landcover),
        )
      : new Map();
    // Rows and blocks: read wherever footprints are their own (generalized ones are merged).
    const partyWalls: ReadonlyMap<BuildingPiece, PartyWalls> = tile.buildingsGeneralized
      ? new Map()
      : associatePartyWalls(mapped, size);
    // The rest of a temple's halls, where the region builds temples its own way.
    const [middleX, middleZ] = [geom.originX + size / 2, geom.originZ + size / 2];
    const precinct: ReadonlySet<BuildingPiece> =
      finest && buildsTemples(options.environment?.at(middleX, middleZ)?.buildings)
        ? templePrecincts(
            tile,
            mapped,
            buildingUses,
            size,
            (piece) =>
              contextLabelForPolygon(
                piece.polygon,
                ringCentroid(piece.polygon.outer),
                tile.landcover,
              ),
            (piece, area) => isAttached(partyWalls.get(piece), area),
          )
        : new Set();
    // Houses moored out on the water, read before any use or tenant: a floating home with an
    // office or a shop on it is still a houseboat.
    const floatingHomes = associateFloatingHomes(tile, occupied, size, ground, options.water);
    const floatingStyle =
      options.pack.archstyles[FLOATING_HOME_STYLE] !== undefined ? FLOATING_HOME_STYLE : undefined;
    // The roads near each footprint, which what its style builds out from the walls (verandas,
    // awnings, porches, steps, balconies, eaves) stays out of (keep-clear.ts). Generalized
    // footprints are merged blocks, not walls.
    const roadside =
      tile.buildingsGeneralized || pieces.length === 0 ? undefined : roadsideIndex(tile, size);
    // How dense the town is round each footprint, for the styles of its centre, and which walls of
    // a dressed building in a row face the street.
    const settingAt = townSettings(mappedTile, geom);
    const streetEdgesOf = streetFronts(tile, mapped, size);
    for (const piece of pieces) {
      const { feature, labels, polygon: source, polygonIndex } = piece;
      const host = isMapOverrideFeature(feature);
      // Every tile a host's footprint reaches holds all of it: its center's tile renders it.
      // Nor are a divided block's plots judged one by one: their tile owns the block.
      const decision: EdgeDecision = host
        ? analyzeWholeFootprint(source)
        : isBlockPlot(feature)
          ? { mode: 'whole' }
          : analyzeTileEdge(source, buffer);
      if (decision.mode === 'skip') {
        skippedByOwnership++;
        continue;
      }
      const polygon = decision.mode === 'clipped' ? decision.polygon : source;
      if (decision.mode === 'clipped') clippedPieces++;
      // The half of a divided block the next tile draws stands against its plots here.
      const seamEdges =
        decision.mode === 'clipped'
          ? decision.seamEdges
          : isBlockPlot(feature)
            ? seamEdgesOf(polygon.outer)
            : [];
      const { outline, holes } = toMeters(polygon, size);
      if (outline.length < 3) continue;
      const centroidUv = ringCentroid(polygon.outer);
      const context = contextLabelForPolygon(polygon, centroidUv, tile.landcover);
      const infill = infillById.get(feature.id);
      // What an outline that is all parts leaves round them stands no taller than they do.
      const lowered =
        piece.ceiling !== undefined && (feature.height ?? Number.POSITIVE_INFINITY) > piece.ceiling;
      const height = lowered ? piece.ceiling : feature.height;
      const levels = lowered ? undefined : feature.levels;
      const request: BuildingRequest = {
        ...(feature.tags?.['molen:inferred'] !== undefined ? { priority: -1 } : {}),
        identity:
          identityFor(feature, polygonIndex, toMeters(source, size).outline, geom) +
          (piece.remainder !== undefined ? `|remainder:${piece.remainder}` : ''),
        labels: feature.tags?.['molen:inferred'] !== undefined ? [...labels, 'inferred'] : labels,
        ...(context !== undefined ? { context } : {}),
        outline,
        ...(infill
          ? {
              access: infill.access,
              ...(infill.yard ? { yard: infill.yard } : {}),
              groundOutline: infill.groundOutline,
              ...(infill.style ? { style: infill.style } : {}),
              // A row's lot is laid out from its front edge back (frontage-infill.ts).
              ...(infill.partyEdges ? { partyEdges: infill.partyEdges, streetEdges: [0] } : {}),
            }
          : {}),
        ...(piece.groundPolygon !== undefined
          ? { groundOutline: toMeters(piece.groundPolygon, size).outline }
          : {}),
        ...(holes.length > 0 ? { holes } : {}),
        ...(height !== undefined && height > (feature.minHeight ?? 0) ? { height } : {}),
        ...(levels !== undefined && levels > 0 ? { levels } : {}),
        ...(feature.minHeight !== undefined ? { minHeight: feature.minHeight } : {}),
        ...(decision.mode === 'clipped' ? { clipped: true } : {}),
        ...(seamEdges.length > 0 ? { seamEdges } : {}),
        ...(host ? hostBuildingChoices(feature, options.pack.archstyles) : {}),
      };
      // A building raised off the ground (a skybridge) has nothing at street level to keep back.
      if (roadside !== undefined && !((feature.minHeight ?? 0) > RAISED_OFF_THE_STREET)) {
        // A garage's ramp reaches farther out from its wall than anything a style builds.
        const keepClear = parkingStructures.has(piece)
          ? keepClearFor(roadside, polygon, GARAGE_CLEAR_REACH)
          : keepClearFor(roadside, polygon);
        if (keepClear !== undefined) request.keepClear = keepClear;
      }
      // Neither the map nor a host says how tall: the style's guess stays within its town.
      if (!host && infill === undefined && height === undefined && levels === undefined)
        request.fallbackLevelsMax = storeyCeiling;
      // Before any rule is consulted: the declared use is the same answer at every level.
      if (host && feature.subclass !== undefined)
        applyDeclaredBuildingUse(request, feature.subclass, options.pack.archstyles);
      // A cut piece's edges are not the source's; it has seams and a flat roof instead.
      const walls = decision.mode === 'clipped' ? undefined : partyWalls.get(piece);
      const areaM2 = polygonArea(polygon) * size * size;
      // A storey count read back out of the height (TERRAIN_LEVELS_FROM_HEIGHT_TAG): a shaft's
      // and a tower's stages are still tiered by their height, as when the count was unknown.
      const recovered = feature.tags?.[TERRAIN_LEVELS_FROM_HEIGHT_TAG] !== undefined;
      let levelsFromHeight = recovered && request.levels !== undefined;
      let tiered = false;
      // A mapped height on a sliver of ground is a tower: tiers of openings, not floors of flats.
      if (
        !host &&
        feature.height !== undefined &&
        (feature.levels === undefined || recovered) &&
        feature.class !== 'building_part' &&
        piece.remainder === undefined &&
        piece.groundPolygon === undefined &&
        (feature.minHeight ?? 0) === 0
      ) {
        const tiers = shaftLevels(feature.height, areaM2);
        if (tiers !== undefined) {
          request.levels = tiers;
          levelsFromHeight = false;
          tiered = true;
        }
      }
      const attached = isAttached(walls, areaM2);
      if (walls !== undefined) {
        request.partyEdges = walls.edges;
        if (attached) request.labels = [...request.labels, ATTACHED_LABEL];
      }
      const airside = host ? undefined : airportBuildingKind(feature);
      if (airside !== undefined) {
        applyAirportBuilding(request, airside, options.pack.archstyles);
        buildings.push(request);
        continue;
      }
      const floating = floatingHomes.get(piece);
      if (floating !== undefined) {
        request.waterline = floating.waterline;
        request.labels = [FLOATING_HOME_LABEL, ...request.labels];
        if (floatingStyle !== undefined) request.style = floatingStyle;
        buildings.push(request);
        continue;
      }
      const use = buildingUses.get(piece);
      const parkingStructure = parkingStructures.get(piece);
      const worship = use?.use === 'place_of_worship' && parkingStructure === undefined;
      // A storey count on a place of worship, the map's or a district's guess, counts ordinary
      // storeys, as a distant shell reads it: it says how tall the hall stands, and the style's
      // hall storeys are fitted within that height. Counted as hall storeys, a district's five
      // made a Roman church 50 m high under a campanile of twice that.
      if (worship && !tiered && request.levels !== undefined) {
        request.height ??= (feature.minHeight ?? 0) + request.levels * STAND_IN_LEVEL_HEIGHT;
        delete request.levels;
        levelsFromHeight = false;
      }
      const world: Vec2 = [
        geom.originX + centroidUv[0] * size,
        geom.originZ + centroidUv[1] * size,
      ];
      // A point of interest's own word for the faith, else the building's class. Named before the
      // rules run, so a region's own place of worship can be chosen.
      const faith = worship
        ? (use?.detail ?? worshipReligion(labels, options.regions?.resolve(world[0], world[1])?.id))
        : undefined;
      if (worship) request.labels = worshipLabels(request.labels, faith);
      else if (use === undefined && precinct.has(piece))
        request.labels = [
          'temple',
          ...request.labels.filter((label) => label !== 'building' && label !== ATTACHED_LABEL),
        ];
      const regional = options.environment?.at(world[0], world[1]);
      // The styles of the place's periods are for buildings the map knows. An invented lot is a
      // house of its region, and a host's building is what its host says.
      const styles =
        host || infill !== undefined || request.labels.includes('inferred')
          ? []
          : (options.environment?.stylesAt(world[0], world[1]) ?? []);
      if (styles.length > 0) {
        const setting = options.environment?.downtownAt(world[0], world[1])
          ? DOWNTOWN_SETTING
          : settingAt(centroidUv[0], centroidUv[1], areaM2, request.identity);
        if (setting !== undefined) {
          request.setting = setting;
          if (request.fallbackLevelsMax !== undefined) request.fallbackLevelsMax = coreCeiling;
        }
      }
      const street =
        !host && decision.mode !== 'clipped' && regional?.architectureProfile !== undefined
          ? streetIdentityFor(world[0], world[1], geom.metersPerUnit, request.identity)
          : undefined;
      if (street !== undefined && infill !== undefined) request.streetIdentity = street;
      // Whether the place built it in a named architectural style, not its family's plain ones.
      let placed = false;
      if (
        request.style === undefined &&
        ((straddles && atlas !== undefined && options.regions !== undefined) ||
          options.environment !== undefined)
      ) {
        const region = options.regions?.resolve(world[0], world[1]);
        const analysis = analyzeFootprint(outline, holes);
        const metrics = buildingMetrics(request, analysis);
        // The place's own styles first. What the building is for counts there as its class: its
        // family's rules and `applyBuildingUse` have their own ways with a use.
        const useClass =
          styles.length > 0
            ? useStyleClass(use, {
                area: areaM2,
                attached,
                ...(height !== undefined ? { height } : {}),
              })
            : undefined;
        let selected = selectStyle(
          styles,
          useClass === undefined
            ? metrics
            : { ...metrics, labels: [useClass, ...metrics.labels.filter((l) => l !== useClass)] },
          packFallback,
          street ?? request.identity,
        );
        let rules = styles;
        let own = styles.length;
        if (selected.ruleIndex < 0) {
          own = regional?.buildings?.length ?? 0;
          rules = [
            ...(regional?.buildings ?? []),
            ...(atlas !== undefined ? regionStyleRules(atlas, region) : []),
            ...packRules,
          ];
          selected = selectStyle(rules, metrics, packFallback, street ?? request.identity);
        } else placed = !FAMILY_STYLE.test(selected.style);
        request.style = selected.style;
        if (
          street !== undefined &&
          selected.ruleIndex >= 0 &&
          selected.ruleIndex < own &&
          rules[selected.ruleIndex]?.variants?.length &&
          // A terrace was built in one go. The blocks of a centre share their period, and each
          // has its own builder's bays, walls and roof.
          (request.setting === undefined || areaM2 < SAME_BUILDER_AREA)
        )
          request.streetIdentity = street;
        if (
          walls !== undefined &&
          options.pack.archstyles[selected.style]?.facade.details?.ornament !== undefined
        ) {
          const streetEdges = streetEdgesOf(piece, walls.edges);
          if (streetEdges !== undefined) request.streetEdges = streetEdges;
        }
      }
      // The style its region gave it, before a business or a use gives it a worldwide one.
      const regionStyle = request.style;
      // None of these maps holds a host's piece (see `mapped`).
      const occupants = businesses.get(piece);
      if (occupants !== undefined)
        applyBusinessAppearance(
          request,
          piece,
          occupants,
          tile,
          size,
          options.pack.archstyles,
          options.places?.signs,
          // A region that builds its shops as store shells says so with a rule for the class;
          // there every low building with a business is a store, in a row or not.
          // A town's centre is not such a street: its shops are the ground floors of its blocks.
          request.setting === undefined &&
            regional?.buildings?.some((rule) => rule.when?.class?.includes(SHOP_SHELL_CLASS))
            ? undefined
            : {
                attached,
                retailLand: context === 'commercial' || context === 'retail',
                areaM2,
              },
          signageAt?.profile.storefront,
          signageAt?.profile.content?.language,
          signageAt?.profile.night,
        );
      if (parkingStructure !== undefined)
        applyParkingStructure(request, parkingStructure, size, options.pack.archstyles);
      else if (use !== undefined) {
        applyBuildingUse(request, use, options.pack.archstyles, {
          area: areaM2,
          attached,
          placed,
          ...(height !== undefined ? { height } : {}),
        });
        if (worship) {
          const region = options.regions?.resolve(world[0], world[1])?.id;
          const crowns = worshipCrowns(faith, region, areaM2);
          if (crowns.length > 0) request.crown = crowns;
        }
      }
      if (feature.appearance !== undefined && !host) {
        const appearance = mappedAppearance(
          feature.appearance,
          options.pack.archstyles[request.style ?? ''],
          options.pack.materials,
          request.identity,
        );
        if (appearance !== undefined) request.appearance = appearance;
      }
      if (!host) applyRegionalDeck(request, regionStyle, options.pack.archstyles);
      // Whose windows these are, for how many are lit by the hour.
      const row = buildingNightRow(use?.use);
      if (row !== 'home') request.night = { row };
      buildings.push(request);
      if (!host && decision.mode !== 'clipped' && infill === undefined)
        stackCandidates.push({
          request,
          area: areaM2,
          ...(faith !== undefined ? { religion: faith } : {}),
          ...(levelsFromHeight ? { levelsFromHeight } : {}),
        });
    }
    buildings.push(...airportHallRequests(tile, geom, options.pack.archstyles));
    // A tower's stages and a church's parts are each one building (building-stacks.ts).
    const regions = options.regions;
    joinBuildingStacks(
      stackCandidates,
      regions !== undefined
        ? {
            regionOf: (request) => {
              const [x, z] = ringCentroid(request.outline);
              return regions.resolve(geom.originX + x, geom.originZ + z)?.id;
            },
          }
        : {},
    );
  }
  const scatterId =
    (atlas !== undefined ? regionScatterId(atlas, centreRegion) : undefined) ??
    options.pack.root.defaults.scatter;
  const composedEnvironment = withAgricultureRules(
    options.environment?.scatter(tileBounds),
    agriculture.rules,
  );
  // Regional vegetation stands its shrubs on the crowns the ground paints (`crowns` rules), and
  // its wild plants of unmapped ground thin where that ground is painted paving (a yard, a port).
  const pavedGate = composedEnvironment === undefined ? undefined : pavedOpenGroundGate(tile, geom);
  const regionalGate = composedEnvironment?.acceptsRule;
  const scatterEnvironment =
    composedEnvironment === undefined || pavedGate === undefined
      ? undefined
      : {
          ...composedEnvironment,
          crowns: batchGroundCrowns(tile, geom),
          ...observedCanopy(tile, size),
          // The paving gate first: it is cheaper than the regional polygon lookup. Trees that were
          // seen stand, paved ground or not.
          acceptsRule: (rule: ScatterRule, x: number, z: number) =>
            ((rule.canopy !== undefined && tile.canopy !== undefined) || pavedGate(rule, x, z)) &&
            (regionalGate?.(rule, x, z) ?? true),
        };
  const ecologicalRegions = options.environment?.ecology?.intersecting(tileBounds);
  const profileAtCenter = options.environment?.at(
    geom.originX + size / 2,
    geom.originZ + size / 2,
  ).ecologyProfile;
  const scatterDoc =
    scatterEnvironment?.doc ??
    (scatterId !== undefined ? options.pack.scatters[scatterId] : undefined);
  // Container stacks and quay cranes where a port's yard is (container-yards.ts): laid out from
  // the mapped tile and the quays around it, which a host passes to both, so a building request
  // and a scatter-only one agree on the blocks the plants keep off. Stacks take at most two fifths of the tile's instances, ahead of its plants.
  const yards = containerYards(mappedTile, geom, {
    ...(options.budgets?.maxInstances !== undefined
      ? { maxStacks: Math.floor(options.budgets.maxInstances * 0.4) }
      : {}),
    ...(options.yardsAround !== undefined ? { around: options.yardsAround } : {}),
  });
  let scatter: ScatterRequest | undefined;
  if (options.features?.scatter !== false && scatterDoc !== undefined) {
    scatter = scatterRequestFromTile(
      tile,
      geom,
      scatterDoc.defaults.avoid,
      options.keep ?? 1,
      options.environment?.hasEcology === true ? townGroundPolygons(tile, size) : [],
    );
    scatter.exclusions.push(...yards.exclusions);
    for (const polygon of options.landmarkGround ?? []) {
      const { outline, holes } = toMeters(polygon, size);
      scatter.exclusions.push({
        ring: outline,
        ...(holes.length > 0 ? { holes } : {}),
        radius: 0,
        kind: 'landmarks',
      });
    }
    for (const feature of inferred) {
      const access = feature.infill.access;
      scatter.exclusions.push({
        ring: corridor(access.from, access.to, access.width).outer,
        radius: 0.5,
        kind: 'roads',
      });
    }
    for (const feature of inferred) {
      const yard = feature.infill.yard;
      if (yard?.driveway)
        scatter.exclusions.push({
          ring: corridor(yard.driveway.from, yard.driveway.to, yard.driveway.width).outer,
          radius: 0.5,
          kind: 'roads',
        });
      for (const segment of yard?.fence?.segments ?? [])
        scatter.exclusions.push({ polyline: segment, width: 0.2, radius: 0.6, kind: 'buildings' });
    }
    scatter.polygons.push(...residentialTreePolygons(tile, geom, options));
    // Grass stands only round a camera, and a camera near enough to see a tuft is over one of
    // the finest tiles.
    if (geom.levelBelowMax === 0) {
      const turf = turfRequestFromTile(
        tile,
        size,
        withVergeGround({ open_ground: scatterDoc.surface.default, ...scatterDoc.surface.colors }),
        scatter.exclusions,
        options.environment?.hasEcology === true,
      );
      if (turf !== undefined) scatter.turf = turf;
    }
  }
  // Trees along built-up streets, with the scatter (street-trees.ts); yard trees keep off them.
  const streetTrees =
    options.features?.scatter !== false && options.features?.streetTrees !== false
      ? streetTreeRequests(mappedTile, geom, options.environment, {
          ...(options.budgets?.maxInstances !== undefined
            ? { maxInstances: options.budgets.maxInstances }
            : {}),
          inferred,
        })
      : undefined;
  if (scatter !== undefined && streetTrees !== undefined)
    scatter.exclusions.push(...streetTrees.exclusions);
  // Free-standing signs by the road, with the buildings, at the finest level; a host's own boards
  // (map overrides) whatever the region's signage, ahead of them.
  const roadside =
    signageAt !== undefined &&
    options.places?.signage !== undefined &&
    options.places.signs !== undefined &&
    options.features?.buildings !== false
      ? roadsideBoards({
          tile,
          geom,
          buildings,
          signage: options.places.signage,
          at: signageAt,
          glyphs: options.places.signs.glyphs,
        })
      : [];
  const hostBoards = overrideBoardRequests(tile, geom);
  const boards = hostBoards.length > 0 ? [...hostBoards, ...roadside] : roadside;
  return {
    buildings,
    ...(standIns.length > 0 ? { standIns } : {}),
    ...(boards.length > 0 ? { boards } : {}),
    props: [
      ...mappedPropRequests(
        tile,
        geom,
        options.features?.scatter !== false,
        options.features?.buildings !== false ? options.places?.landmarks : undefined,
        options.environment,
      ),
      ...(streetTrees?.props ?? []),
      // Stand-in boxes are drawn with the buildings, so that pass alone asks for them; so are the
      // models a host (a map override) places by ref.
      ...(options.features?.buildings !== false
        ? [
            ...landSiteProps(tile, geom),
            ...yards.props,
            ...airsideKit(tile, geom),
            ...overridePropRequests(tile, geom),
          ]
        : []),
    ],
    ...(scatter !== undefined ? { scatter } : {}),
    ...(scatterEnvironment !== undefined ? { scatterEnvironment } : {}),
    pack: options.pack,
    rules: tileRules,
    ...(scatterEnvironment !== undefined
      ? { scatterId: scatterEnvironment.doc.id }
      : scatterId !== undefined
        ? { scatterId }
        : {}),
    ...(ecologicalRegions !== undefined
      ? {
          regional: {
            ecoregions: ecologicalRegions.flatMap((region) =>
              region !== undefined ? [region.id] : [],
            ),
            ...(profileAtCenter !== undefined ? { profileAtCenter } : {}),
            uncovered: ecologicalRegions.includes(undefined),
          },
        }
      : {}),
    ...(options.budgets !== undefined ? { budgets: options.budgets } : {}),
    // Storefront names are set from the places' glyph atlas (only storefronts carry a `sign`).
    ...(options.places?.signs !== undefined && options.features?.buildings !== false
      ? { glyphs: options.places.signs.glyphs }
      : {}),
    tier: geom.levelBelowMax + Math.max(0, options.tierOffset ?? 0),
    interiors: options.features?.interiors === true && geom.levelBelowMax === 0,
    ...(options.focus !== undefined && geom.levelBelowMax === 0
      ? {
          focus: {
            // The buildings' frame: world units from the tile's origin, as their outlines are.
            x: options.focus[0] - geom.originX,
            z: options.focus[1] - geom.originZ,
            radius: BUILDING_FOCUS_RADIUS / geom.metersPerUnit,
          },
        }
      : {}),
    ...(centreRegion !== undefined ? { regionId: centreRegion.id } : {}),
    skippedByOwnership,
    clippedPieces,
  };
}

/** Total land polygon area in the tile, in m² (diagnostics). */
export function landcoverAreaOf(tile: TerrainSemanticTile, geom: TileGeometry): number {
  let area = 0;
  for (const feature of tile.landcover) {
    for (const polygon of feature.polygons) area += polygonArea(polygon) * geom.size * geom.size;
  }
  return area;
}
