/** Indexed, geographic placements for authored structure assets. Coordinates are WGS84. */
import { dmath } from '@bendyline/molen-kernel/determinism';
import {
  type BuildingMetrics,
  type ModelNight,
  matchesWhen,
} from '@bendyline/molen-worldgen/kernel';
import {
  MAX_STRUCTURE_GROUND_OUTLINES,
  MAX_STRUCTURE_NEIGHBOR_AREAS,
  validGroundOutline,
} from './ground-cutout';
import { projectWgs84 } from './projection';
import { createRegionResolver, regionStyleRules } from './region';
import type { RegionAtlasDoc } from './region-atlas-types';
import {
  type HistoricalStructureAppearance,
  isHistoricalStructureAppearance,
  isStructureViewingDate,
  isStructureViewingDateInRange,
  isStructureViewingDateRange,
} from './structure-date';
import { type StructureGuideway, structureGuidewayIssues } from './structure-guideways';
import { type StructurePortal, structurePortalIssues } from './structure-portals';

const alphabet = '0123456789bcdefghjkmnpqrstuvwxyz';

export interface StructureRoadReplacement {
  length: number;
  width: number;
  /** Optional exact native X/Z footprint; supersedes the rectangle for road suppression. */
  outline?: [number, number][];
  /** Uniform native deck Y, or separate native Y values at negative-X / positive-X ends. */
  deckHeight?: number;
  deckHeights?: [number, number];
  /** Actual native X/Z road ends, ordered negative-X then positive-X, for curved crossings. */
  deckEndpoints?: [[number, number], [number, number]];
  /** Native [X,Y,Z] centerline samples, ordered by X; height at intermediate side connections. */
  deckProfile?: [number, number, number][];
  /** Also replace transverse bridge-tagged segments inside the exact authored outline. */
  includeTransverseBridges?: boolean;
  /** Also clip longitudinal road approaches and turning footways sharing a covered bridge endpoint. */
  includeConnectedApproaches?: boolean;
  /** When present, only replace bridge centerlines with these source tile feature IDs. */
  bridgeFeatureIds?: (number | string)[];
  /** Exact mapped paths, steps or roads clipped within the outline. A deck profile also grades the cut ends. */
  approachFeatureIds?: (number | string)[];
  /** IDs of mapped paving areas represented by the authored deck. */
  pavingAreaIds?: (number | string)[];
}

/** A scene that plays in a placed model's place near the viewer (`StructurePlacement.scene`). */
export interface StructureScene {
  /** The scene, by ref (`great-wheel`, or `<pack id>/<name>`): data only, so no SES is needed. */
  ref: string;
  /** Metres from the anchor within which it plays (default 350), and out to which it keeps playing. */
  enterDistance?: number;
  exitDistance?: number;
  /** Handed to the scene (its `config` entity's vars). */
  config?: Record<string, string | number | boolean>;
}

export interface StructurePlacement {
  id: string;
  title: string;
  asset: string;
  /** [longitude, latitude], at the intended model origin. */
  anchor: [number, number];
  /** Rotation about +Y in radians, from the model's authored +Z front. */
  heading?: number;
  /** Multiplicative model scale; omitted means authored meters. */
  scale?: [number, number, number];
  datum?: 'terrain' | 'sea-level';
  /** Vertical offset from datum, in world meters (lake surfaces need not be sea level). */
  elevation?: number;
  /** Ground at another known site point; modelHeight is that point's native model Y in metres. */
  terrainReference?: { anchor: [number, number]; modelHeight: number; basis?: string };
  /**
   * Stand on the ground under a footprint rather than at the anchor (terrain datum, without a
   * `terrainReference`): nine samples over `[width, depth]` metres along the model's own X and Z,
   * centred on the anchor and turned with `heading` (corners, edge centres, centre), and the
   * highest, mean or lowest of them. Map overrides set it from `MapOverrideModel.ground`.
   */
  groundFit?: { footprint: [width: number, depth: number]; fit: 'max' | 'mean' | 'min' };
  /** WGS84 extent [west, south, east, north]. Ground-opening models stay whole; others clip per tile. */
  bounds?: [number, number, number, number];
  /** Suppress mapped bridge centerlines inside this model-local rectangle (meters). */
  replaceRoads?: StructureRoadReplacement & {
    /** Separate decks of this model with their own mask and connection profile. */
    additionalDecks?: StructureRoadReplacement[];
  };
  /** Only a contained, nongeneralized mapped footprint may be replaced. */
  replaceFootprint?: boolean;
  /** Ground opening in native model X/Z metres; active only while this structure is visible. */
  groundCutout?: {
    outline: [number, number][];
    /** Open coarse land/shore walls beneath a bridge while retaining its approach paving. */
    preservePaving?: boolean;
    /** Cap obstructing terrain at this native model Y, retaining lower dry bridge banks. */
    minHeight?: number;
    /** Explicit paving-only areas, e.g. lower river walks beneath a bridge; approaches stay intact. */
    pavingOutlines?: [number, number][][];
    /** Complete set for separated openings; when present, supersedes outline. */
    outlines?: [number, number][][];
    /** Separate excavations appended to outline when outlines is omitted; at most 63 rings. */
    additionalOutlines?: [number, number][][];
    basis?: string;
  };
  /** Remove only this native X/Z area from mapped buildings; overrides whole-footprint replacement. */
  buildingCutout?: {
    outline: [number, number][];
    /** Complete set of independent occupied masks; supersedes outline when present. */
    outlines?: [number, number][][];
    /** Areas carved out of the masks (courtyards, a walled town); what is mapped there stays. */
    holes?: [number, number][][];
    /** Replace a whole mapped building only above this covered-area fraction; preserve others intact. */
    minimumCoverage?: number;
    basis?: string;
  };
  /**
   * Storeys (and use) of the mapped buildings round this landmark that the map does not measure,
   * by area in native model X/Z metres. Measured buildings keep their own.
   */
  neighborBuildings?: {
    outline: [number, number][];
    /** Storeys of a building mostly in this area that the map gives no height or storeys. */
    levels?: number;
    /** Its use, in the map's own terms (`house`, `temple`), where the map gives none. */
    use?: string;
    basis?: string;
  }[];
  /** Exact map transportation IDs that run at grade through an authored structure. */
  surfacePassageIds?: number[];
  /** Replace only native water in these model-local X/Z polygons while the model is resident. */
  waterCutout?: { outlines: [number, number][][]; basis?: string };
  /** Optional confirmed map identity used to refine orientation from a nearby feature. */
  mapIdentity?: { wikidata?: string; names?: string[]; maxDistance?: number };
  /** Fixed is the catalog heading; mapped follows a confirmed footprint or bridge axis. */
  orientation?: 'fixed' | 'mapped';
  /** Model horizontal axis aligned to the longest mapped edge (default +X). */
  lengthAxis?: 'x' | 'z';
  /** The model enters adaptive terrain at this level. */
  minLevel?: number;
  /** Historical and proposal records require an explicit selection. Drafts are inspection only. */
  status: 'preview' | 'draft' | 'historical' | 'proposal';
  appearance?: HistoricalStructureAppearance;
  /** Omit this appearance during a competing dated reconstruction. */
  hiddenDuring?: { validFrom: string; validUntil: string };
  /** Proposal placement ID that replaces this appearance when explicitly selected. */
  hiddenByProposal?: string;
  /** Doors and lifts a walker can use to reach other parts of the structure. */
  portals?: StructurePortal[];
  /**
   * A scene (a data-only diorama of the content packs, by ref) that plays in the model's place
   * near the viewer, in the model's own frame (origin at the anchor and resolved elevation, turned
   * by `heading`). While it is drawn the model is not, so the scene draws everything the model
   * shows there: a wheel that turns, with its legs and deck. Farther away the model stands as
   * usual. Its `mountable` entities are rides (an Earth view's `view.rides`).
   */
  scene?: StructureScene;
  /**
   * Monorail guideways the structure carries (a station): mapped monorail track inside each
   * outline runs level at its native `top`. Needs the sea-level datum, so the height is known
   * before the structure's ground has streamed in.
   */
  guideways?: StructureGuideway[];
  /**
   * The night look (window row, lit surfaces, glows, beams), in the model's own frame. Runtime
   * only: the placement compiler joins it from the placement's night sheet
   * (`molen/landmark-night@1`); a source placement never carries it.
   */
  night?: ModelNight;
  source: string;
  note?: string;
}

/** A deliberately reusable model. Never inferred from a unique landmark's category. */
export interface StructureMapRule {
  id: string;
  title: string;
  asset: string;
  /** All supplied fields must match; values within each array are alternatives. */
  match: {
    classes?: string[];
    subclasses?: string[];
    tags?: Record<string, string[]>;
    /** Exact category labels, never substring or fuzzy name inference. Requires bounds. */
    names?: string[];
  };
  /** Optional regional scope [west, south, east, north], WGS84 degrees. */
  bounds?: [number, number, number, number];
  /** Ground-relative model dimensions in meters, +X,+Y,+Z. Attachment plane is Y=0; footings may extend below. */
  dimensions: [number, number, number];
  orientation?: 'direction' | 'longest-edge' | 'north';
  lengthAxis?: 'x' | 'z';
  fit?: 'native' | 'footprint';
  /** Also replace a nongeneralized building containing a matching point feature. */
  replaceFootprint?: boolean;
  minLevel?: number;
  maxPerTile?: number;
  source: string;
}

export interface StructureCatalogDoc {
  format: 'molen/structure-placements@1' | 'molen/structure-placement-data@1';
  title: string;
  entries: StructurePlacement[];
  rules?: StructureMapRule[];
}

export interface StructureLoadOptions extends StructureQueryOptions {
  signal?: AbortSignal;
  /** Skip regions whose placements all require finer tiles. */
  level?: number;
}

export interface StructureIndex {
  /** Release an optional regional loader when the owning content is closed. */
  dispose?(): void;
  /** Present for regional catalogs. Returned records do not depend on cache residency. */
  queryAsync?(
    bounds: readonly [number, number, number, number],
    options?: StructureLoadOptions,
  ): Promise<StructurePlacement[]>;
  /** False means coverage is not loaded; an empty synchronous query is then incomplete. */
  isLoaded?(bounds: readonly [number, number, number, number]): boolean;
  readonly entries: readonly StructurePlacement[];
  readonly cells: ReadonlyMap<string, readonly StructurePlacement[]>;
  readonly rules: readonly StructureMapRule[];
  /** Geographic rectangle [west, south, east, north]. */
  query(
    bounds: readonly [number, number, number, number],
    options?: boolean | StructureQueryOptions,
  ): StructurePlacement[];
}

export interface StructureQueryOptions {
  /** Inspection only: include every record regardless of status, date or proposal selection. */
  includeDraft?: boolean;
  /** Explicit ISO calendar date for historical models. Omitted means current-world previews. */
  viewingDate?: string;
  /** Exact placement ID of a proposal to show at its site. */
  proposalId?: string;
}

/** Standard geohash, kept here so the Earth pack does not depend on Qualla. */
export function encodeStructureGeohash(longitude: number, latitude: number, length = 3): string {
  if (
    !Number.isFinite(longitude) ||
    longitude < -180 ||
    longitude > 180 ||
    !Number.isFinite(latitude) ||
    latitude < -90 ||
    latitude > 90 ||
    !Number.isInteger(length) ||
    length < 1 ||
    length > 12
  )
    throw new Error('invalid geohash coordinate or length');
  let west = -180,
    east = 180,
    south = -90,
    north = 90;
  let value = 0,
    bits = 0,
    hash = '';
  while (hash.length < length) {
    const longitudeBit = (hash.length * 5 + bits) % 2 === 0;
    const midpoint = longitudeBit ? (west + east) / 2 : (south + north) / 2;
    const high = (longitudeBit ? longitude : latitude) >= midpoint;
    value = (value << 1) | Number(high);
    if (longitudeBit) {
      if (high) west = midpoint;
      else east = midpoint;
    } else {
      if (high) south = midpoint;
      else north = midpoint;
    }
    bits++;
    if (bits === 5) {
      hash += alphabet[value] as string;
      bits = 0;
      value = 0;
    }
  }
  return hash;
}

function candidateCells(bounds: readonly [number, number, number, number]): string[] | undefined {
  // A 3-character cell has 8 longitude and 7 latitude bits. Large horizon tiles use
  // the linear fallback; fine tiles only visit the handful of cells they cross.
  const lonStep = 360 / 256,
    latStep = 180 / 128;
  const minX = Math.floor((bounds[0] + 180) / lonStep);
  const maxX = Math.floor((bounds[2] + 180) / lonStep);
  const minY = Math.floor((bounds[1] + 90) / latStep);
  const maxY = Math.floor((bounds[3] + 90) / latStep);
  if ((maxX - minX + 1) * (maxY - minY + 1) > 256) return undefined;
  const cells = new Set<string>();
  for (let x = minX; x <= maxX; x++)
    for (let y = minY; y <= maxY; y++)
      cells.add(
        encodeStructureGeohash(
          Math.max(-180, Math.min(180, -180 + (x + 0.5) * lonStep)),
          Math.max(-90, Math.min(90, -90 + (y + 0.5) * latStep)),
        ),
      );
  return [...cells];
}

type GeographicBox = [number, number, number, number];

export function structurePlacementBounds(entry: StructurePlacement): GeographicBox[] {
  if (entry.bounds) return [entry.bounds];
  const [longitude, latitude] = entry.anchor;
  if (entry.orientation !== 'mapped') return [[longitude, latitude, longitude, latitude]];
  // Include the identity search neighborhood so a reference coordinate in the next tile
  // does not prevent that feature's true owning tile from resolving it.
  const latRadius = (entry.mapIdentity?.maxDistance ?? 150) / 110000;
  const lonRadius = Math.min(
    180,
    latRadius / Math.max(1e-6, dmath.cos((latitude * dmath.PI) / 180)),
  );
  const south = Math.max(-90, latitude - latRadius),
    north = Math.min(90, latitude + latRadius);
  if (lonRadius === 180) return [[-180, south, 180, north]];
  const west = longitude - lonRadius,
    east = longitude + lonRadius;
  if (west < -180)
    return [
      [west + 360, south, 180, north],
      [-180, south, east, north],
    ];
  if (east > 180)
    return [
      [west, south, 180, north],
      [-180, south, east - 360, north],
    ];
  return [[west, south, east, north]];
}

export function createStructureIndex(doc: StructureCatalogDoc): StructureIndex {
  if (
    doc.format !== 'molen/structure-placements@1' &&
    doc.format !== 'molen/structure-placement-data@1'
  )
    throw new Error('invalid structure catalog format');
  const evidence = doc.format === 'molen/structure-placements@1';
  const ids = new Set<string>();
  for (const rule of doc.rules ?? []) {
    if (ids.has(rule.id)) throw new Error(`duplicate structure map rule ${rule.id}`);
    ids.add(rule.id);
    if (
      !rule.asset ||
      !rule.source ||
      rule.dimensions.length !== 3 ||
      rule.dimensions.some((n) => !Number.isFinite(n) || n <= 0) ||
      ![
        ...(rule.match.classes ?? []),
        ...(rule.match.subclasses ?? []),
        ...Object.values(rule.match.tags ?? {}).flat(),
      ].length
    )
      throw new Error(`invalid structure map rule ${rule.id}`);
    if (
      rule.bounds &&
      (rule.bounds.length !== 4 ||
        rule.bounds.some((n) => !Number.isFinite(n)) ||
        rule.bounds[0] < -180 ||
        rule.bounds[2] > 180 ||
        rule.bounds[1] < -90 ||
        rule.bounds[3] > 90 ||
        rule.bounds[0] >= rule.bounds[2] ||
        rule.bounds[1] >= rule.bounds[3])
    )
      throw new Error(`invalid structure map rule bounds ${rule.id}`);
    if (
      rule.match.names &&
      (!rule.bounds || !rule.match.names.length || rule.match.names.some((name) => !name.trim()))
    )
      throw new Error(`exact category names require regional bounds ${rule.id}`);
    if (
      rule.maxPerTile !== undefined &&
      (!Number.isInteger(rule.maxPerTile) || rule.maxPerTile < 1 || rule.maxPerTile > 64)
    )
      throw new Error(`invalid structure map rule budget ${rule.id}`);
  }
  const cells = new Map<string, StructurePlacement[]>();
  const boxes = new Map<string, GeographicBox[]>();
  const unbucketed: StructurePlacement[] = [];
  for (const entry of doc.entries) {
    if (ids.has(entry.id)) throw new Error(`duplicate structure placement ${entry.id}`);
    ids.add(entry.id);
    if (
      entry.waterCutout &&
      ((evidence && !entry.waterCutout.basis?.trim()) ||
        !entry.bounds ||
        !Array.isArray(entry.waterCutout.outlines) ||
        entry.waterCutout.outlines.length < 1 ||
        entry.waterCutout.outlines.length > 16 ||
        entry.waterCutout.outlines.some(
          (outline) =>
            outline.length < 3 ||
            outline.length > 512 ||
            outline.some((p) => p.length !== 2 || p.some((v) => !Number.isFinite(v))) ||
            !validGroundOutline(outline),
        ))
    )
      throw new Error(
        `invalid water cutout ${entry.id}: valid outlines, basis and bounds are required`,
      );
    if (
      entry.groundCutout &&
      ((evidence && !entry.groundCutout.basis?.trim()) ||
        (entry.groundCutout.minHeight !== undefined &&
          !Number.isFinite(entry.groundCutout.minHeight)) ||
        (entry.groundCutout.pavingOutlines !== undefined &&
          (entry.groundCutout.pavingOutlines.length < 1 ||
            entry.groundCutout.pavingOutlines.length > 64 ||
            entry.groundCutout.pavingOutlines.some(
              (outline) =>
                outline.length < 3 ||
                outline.length > 512 ||
                outline.some((p) => !p.every(Number.isFinite)) ||
                !validGroundOutline(outline),
            ))) ||
        (entry.groundCutout.preservePaving !== undefined &&
          typeof entry.groundCutout.preservePaving !== 'boolean') ||
        (entry.groundCutout.additionalOutlines?.length ?? 0) > 63 ||
        (entry.groundCutout.additionalOutlines ?? []).some(
          (outline) =>
            outline.length < 3 ||
            outline.length > 512 ||
            outline.some((p) => p.length !== 2 || p.some((v) => !Number.isFinite(v))) ||
            !validGroundOutline(outline),
        ) ||
        entry.groundCutout.outline.length < 3 ||
        entry.groundCutout.outline.length > 512 ||
        entry.groundCutout.outline.some(
          (p) => p.length !== 2 || p.some((v) => !Number.isFinite(v)),
        ) ||
        !validGroundOutline(entry.groundCutout.outline) ||
        (entry.groundCutout.outlines !== undefined &&
          (entry.groundCutout.outlines.length < 1 ||
            entry.groundCutout.outlines.length > MAX_STRUCTURE_GROUND_OUTLINES ||
            entry.groundCutout.outlines.some(
              (outline) =>
                outline.length < 3 ||
                outline.length > 512 ||
                outline.some((p) => p.length !== 2 || p.some((v) => !Number.isFinite(v))) ||
                !validGroundOutline(outline),
            ))))
    )
      throw new Error(`invalid ground cutout ${entry.id}`);
    if (
      entry.neighborBuildings !== undefined &&
      (!entry.bounds ||
        !Array.isArray(entry.neighborBuildings) ||
        entry.neighborBuildings.length < 1 ||
        entry.neighborBuildings.length > MAX_STRUCTURE_NEIGHBOR_AREAS ||
        entry.neighborBuildings.some(
          (area) =>
            (evidence && !area.basis?.trim()) ||
            (area.levels === undefined && area.use === undefined) ||
            (area.levels !== undefined &&
              (!Number.isInteger(area.levels) || area.levels < 1 || area.levels > 200)) ||
            (area.use !== undefined && !/^[a-z][a-z0-9_]{0,39}$/.test(area.use)) ||
            area.outline.length < 3 ||
            area.outline.length > 512 ||
            area.outline.some((p) => p.length !== 2 || p.some((v) => !Number.isFinite(v))) ||
            !validGroundOutline(area.outline),
        ))
    )
      throw new Error(`invalid neighbor buildings ${entry.id}`);
    if (
      entry.buildingCutout &&
      (!entry.bounds ||
        (evidence && !entry.buildingCutout.basis?.trim()) ||
        (entry.buildingCutout.minimumCoverage !== undefined &&
          (!Number.isFinite(entry.buildingCutout.minimumCoverage) ||
            entry.buildingCutout.minimumCoverage <= 0 ||
            entry.buildingCutout.minimumCoverage > 1)) ||
        entry.buildingCutout.outline.length < 3 ||
        entry.buildingCutout.outline.length > 512 ||
        entry.buildingCutout.outline.some(
          (p) => p.length !== 2 || p.some((v) => !Number.isFinite(v)),
        ) ||
        !validGroundOutline(entry.buildingCutout.outline) ||
        (entry.buildingCutout.outlines !== undefined &&
          (!Array.isArray(entry.buildingCutout.outlines) ||
            entry.buildingCutout.outlines.length < 1 ||
            entry.buildingCutout.outlines.length > MAX_STRUCTURE_GROUND_OUTLINES ||
            entry.buildingCutout.outlines.some(
              (outline) =>
                outline.length < 3 ||
                outline.length > 512 ||
                outline.some((p) => p.length !== 2 || p.some((v) => !Number.isFinite(v))) ||
                !validGroundOutline(outline),
            ))) ||
        (entry.buildingCutout.holes !== undefined &&
          (!Array.isArray(entry.buildingCutout.holes) ||
            entry.buildingCutout.holes.length < 1 ||
            entry.buildingCutout.holes.length > MAX_STRUCTURE_GROUND_OUTLINES ||
            entry.buildingCutout.holes.some(
              (hole) =>
                hole.length < 3 ||
                hole.length > 512 ||
                hole.some((p) => p.length !== 2 || p.some((v) => !Number.isFinite(v))) ||
                !validGroundOutline(hole),
            ))))
    )
      throw new Error(
        `invalid building cutout ${entry.id}: a valid outline and bounds are required`,
      );
    if (
      !entry.asset ||
      !entry.source ||
      !['preview', 'draft', 'historical', 'proposal'].includes(entry.status)
    )
      throw new Error(`invalid structure placement ${entry.id}`);
    if (
      (entry.appearance !== undefined && !isHistoricalStructureAppearance(entry.appearance)) ||
      (entry.status === 'historical' && !entry.appearance) ||
      ((entry.status === 'preview' || entry.status === 'proposal') && entry.appearance)
    )
      throw new Error(`invalid historical structure appearance ${entry.id}`);
    if (
      entry.hiddenDuring !== undefined &&
      !isStructureViewingDateRange(entry.hiddenDuring?.validFrom, entry.hiddenDuring?.validUntil)
    )
      throw new Error(`invalid structure date exclusion ${entry.id}`);
    if (
      entry.hiddenByProposal !== undefined &&
      (entry.status === 'proposal' ||
        entry.id === entry.hiddenByProposal ||
        !/^[a-z0-9][a-z0-9.-]*$/.test(entry.hiddenByProposal))
    )
      throw new Error(`invalid proposal exclusion ${entry.id}`);
    if (entry.portals !== undefined) {
      const issues = structurePortalIssues(entry.portals);
      if (issues.length) throw new Error(`invalid portals ${entry.id}: ${issues.join('; ')}`);
    }
    if (entry.guideways !== undefined) {
      const issues = structureGuidewayIssues(entry.guideways);
      if (entry.datum !== 'sea-level') issues.push('guideways need the sea-level datum');
      if (issues.length) throw new Error(`invalid guideways ${entry.id}: ${issues.join('; ')}`);
    }
    encodeStructureGeohash(...entry.anchor);
    if (entry.elevation !== undefined && !Number.isFinite(entry.elevation))
      throw new Error(`invalid structure elevation ${entry.id}`);
    if (entry.terrainReference) {
      const reference = entry.terrainReference;
      if (
        entry.datum === 'sea-level' ||
        !Number.isFinite(reference.modelHeight) ||
        (evidence && !reference.basis?.trim())
      )
        throw new Error(`invalid structure terrain reference ${entry.id}`);
      encodeStructureGeohash(...reference.anchor);
    }
    if (
      entry.bounds &&
      (entry.bounds.some((v) => !Number.isFinite(v)) ||
        entry.bounds[0] < -180 ||
        entry.bounds[2] > 180 ||
        entry.bounds[1] < -90 ||
        entry.bounds[3] > 90 ||
        entry.bounds[0] >= entry.bounds[2] ||
        entry.bounds[1] >= entry.bounds[3] ||
        (entry.datum !== 'sea-level' && !entry.terrainReference))
    )
      throw new Error(`invalid structure extent or vertical reference ${entry.id}`);
    if (
      entry.surfacePassageIds &&
      (!entry.bounds ||
        !Array.isArray(entry.surfacePassageIds) ||
        entry.surfacePassageIds.length < 1 ||
        entry.surfacePassageIds.length > 32 ||
        entry.surfacePassageIds.some((id) => !Number.isSafeInteger(id) || id < 1) ||
        new Set(entry.surfacePassageIds).size !== entry.surfacePassageIds.length)
    )
      throw new Error(`invalid surface passage IDs ${entry.id}`);
    if (entry.replaceRoads && !entry.bounds)
      throw new Error(`road replacement requires an extent ${entry.id}`);
    const roads = entry.replaceRoads;
    if (
      roads?.additionalDecks !== undefined &&
      (!Array.isArray(roads.additionalDecks) ||
        roads.additionalDecks.length < 1 ||
        roads.additionalDecks.length > 8 ||
        roads.additionalDecks.some(
          (deck) => !deck || typeof deck !== 'object' || 'additionalDecks' in deck,
        ))
    )
      throw new Error(`invalid additional bridge decks ${entry.id}`);
    for (const road of roads ? [roads, ...(roads.additionalDecks ?? [])] : []) {
      if (
        (road.includeTransverseBridges !== undefined &&
          typeof road.includeTransverseBridges !== 'boolean') ||
        (road.includeTransverseBridges && !road.outline) ||
        (road.deckProfile &&
          (road.deckProfile.length < 2 ||
            road.deckProfile.length > 512 ||
            road.deckProfile.some(
              (point, index) =>
                point.length !== 3 ||
                point.some((v) => !Number.isFinite(v)) ||
                (index > 0 && point[0] <= (road.deckProfile?.[index - 1]?.[0] ?? -Infinity)),
            ) ||
            (road.deckHeight === undefined && road.deckHeights === undefined)))
      )
        throw new Error(`invalid structure road connection profile ${entry.id}`);
      if (
        road.deckEndpoints &&
        (road.deckEndpoints.length !== 2 ||
          road.deckEndpoints.some(
            (point) => point.length !== 2 || point.some((v) => !Number.isFinite(v)),
          ) ||
          road.deckEndpoints[0][0] >= road.deckEndpoints[1][0] ||
          (road.deckHeight === undefined && road.deckHeights === undefined))
      )
        throw new Error(`invalid structure road endpoints ${entry.id}`);
      if (
        road.outline &&
        (road.outline.length < 3 ||
          road.outline.length > 512 ||
          road.outline.some(
            (point) => point.length !== 2 || point.some((v) => !Number.isFinite(v)),
          ) ||
          !validGroundOutline(road.outline))
      )
        throw new Error(`invalid structure road outline ${entry.id}`);
      for (const field of ['bridgeFeatureIds', 'approachFeatureIds', 'pavingAreaIds'] as const) {
        const ids = road[field];
        if (
          ids !== undefined &&
          (!Array.isArray(ids) ||
            ids.length < 1 ||
            ids.length > 64 ||
            ids.some((id) => (typeof id === 'string' ? !id.trim() : !Number.isSafeInteger(id))))
        )
          throw new Error(`invalid structure road IDs (${field}) ${entry.id}`);
      }
      if (road.approachFeatureIds && !road.outline)
        throw new Error(`structure road approach IDs require an outline ${entry.id}`);
      if (
        !Number.isFinite(road.length) ||
        road.length <= 0 ||
        !Number.isFinite(road.width) ||
        road.width <= 0 ||
        (road.includeConnectedApproaches !== undefined &&
          typeof road.includeConnectedApproaches !== 'boolean') ||
        (road.deckHeight !== undefined && !Number.isFinite(road.deckHeight)) ||
        (road.deckHeights !== undefined &&
          (road.deckHeight !== undefined ||
            road.deckHeights.length !== 2 ||
            road.deckHeights.some((height) => !Number.isFinite(height))))
      )
        throw new Error(`invalid structure road replacement ${entry.id}`);
    }
    const extent = structurePlacementBounds(entry);
    boxes.set(entry.id, extent);
    const keys = new Set<string>();
    for (const box of extent) {
      const candidates = candidateCells(box);
      if (!candidates) {
        if (entry.bounds) throw new Error(`structure extent is too large: ${entry.id}`);
        unbucketed.push(entry);
      } else for (const key of candidates) keys.add(key);
    }
    for (const cell of keys) {
      const bucket = cells.get(cell) ?? [];
      bucket.push(entry);
      cells.set(cell, bucket);
    }
  }
  return {
    entries: doc.entries,
    cells,
    rules: doc.rules ?? [],
    query(bounds, options = false) {
      const {
        includeDraft = false,
        viewingDate,
        proposalId,
      } = typeof options === 'boolean' ? { includeDraft: options } : options;
      if (viewingDate !== undefined && !isStructureViewingDate(viewingDate))
        throw new Error('viewingDate must be a valid ISO calendar date');
      const spans: Array<readonly [number, number, number, number]> =
        bounds[0] <= bounds[2]
          ? [bounds]
          : [
              [bounds[0], bounds[1], 180, bounds[3]],
              [-180, bounds[1], bounds[2], bounds[3]],
            ];
      const found = new Map<string, StructurePlacement>();
      for (const span of spans) {
        const keys = candidateCells(span);
        const candidates =
          keys === undefined
            ? doc.entries
            : [...unbucketed, ...keys.flatMap((key) => cells.get(key) ?? [])];
        for (const entry of candidates) {
          if (
            (includeDraft ||
              ((proposalId === undefined || entry.hiddenByProposal !== proposalId) &&
                (entry.hiddenDuring === undefined ||
                  !isStructureViewingDateInRange(
                    viewingDate,
                    entry.hiddenDuring.validFrom,
                    entry.hiddenDuring.validUntil,
                  )))) &&
            (includeDraft ||
              entry.status === 'preview' ||
              (entry.status === 'proposal' && entry.id === proposalId) ||
              (entry.status === 'historical' &&
                viewingDate !== undefined &&
                entry.appearance !== undefined &&
                isStructureViewingDateInRange(
                  viewingDate,
                  entry.appearance.validFrom,
                  entry.appearance.validUntil,
                ))) &&
            boxes
              .get(entry.id)
              ?.some(
                (box) =>
                  box[2] >= span[0] && box[0] <= span[2] && box[3] >= span[1] && box[1] <= span[3],
              )
          )
            found.set(entry.id, entry);
        }
      }
      return [...found.values()];
    },
  };
}

export interface StyleSuggestion {
  regionId?: string;
  variants: Array<{ style: string; weight: number; share: number }>;
}

/** Inspect the same ordered atlas rules used by generation, without choosing a random variant. */
export function suggestStructureStyles(
  atlas: RegionAtlasDoc,
  longitude: number,
  latitude: number,
  metrics: BuildingMetrics,
): StyleSuggestion | undefined {
  const [x, z] = projectWgs84(longitude, latitude);
  const region = createRegionResolver(atlas, { metersPerUnit: 1 }).resolve(x, z);
  const rule = regionStyleRules(atlas, region).find((item) => matchesWhen(item.when, metrics));
  if (rule === undefined) return undefined;
  const variants = rule.variants ?? [{ style: rule.style, weight: 1 }];
  const total = variants.reduce((sum, item) => sum + item.weight, 0);
  return {
    ...(region !== undefined ? { regionId: region.id } : {}),
    variants: variants.map((item) => ({ ...item, share: item.weight / total })),
  };
}
