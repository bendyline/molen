import type {
  CreateProfiledTerrainPackageSemanticLayersOptions,
  TerrainTunnelPortal,
  TerrainTunnelPortalResolver,
} from '@bendyline/molen-terrain/client';
import {
  deriveTerrainSemanticTilePacket,
  type TerrainBridgeProfileSample,
  type TerrainPackageDescriptor,
  type TerrainSemanticTile,
  webMercatorScaleAtLatitude,
  webMercatorTileBounds,
  wgs84ToWebMercator,
} from '@bendyline/molen-terrain/kernel';
import type { StructureIndex, StructurePlacement } from '@bendyline/molen-worldgen-earth/kernel';

type Point = [number, number];
type Bounds = [number, number, number, number];
type TileAddress = [level: number, x: number, z: number];

export type EarthRoadAlignments = readonly {
  tile: TileAddress;
  featureId: number;
  from: [Point, Point];
  via: Point[];
  rejoin: number;
  placement: { id: string; fallback: Point; anchor: Point; bounds: Bounds };
}[];

type RoadGrade = {
  tile: TileAddress;
  featureId: number;
  kind: 'bridge' | 'tunnel' | 'ground';
  stations: Array<Omit<TerrainBridgeProfileSample, 'point'> & { coordinate: Point }>;
  surface?: string;
  /** Cut the terrain bench below this exact ground route where the DEM is too high. */
  cutGround?: boolean;
};

type EarthTunnelPortal = Omit<TerrainTunnelPortal, 'end' | 'mouth' | 'tangent'> & {
  from: Point;
  to: Point;
  mouth: Point;
  inside: Point;
};

export interface EarthRoadAlignmentDocument {
  alignments: EarthRoadAlignments;
  grades?: readonly RoadGrade[];
  tunnelPortals?: readonly EarthTunnelPortal[];
}

const finite = (value: unknown): value is number => Number.isFinite(value);
function numbers<T extends number[]>(value: unknown, length: T['length']): value is T {
  return Array.isArray(value) && value.length === length && value.every(finite);
}
function coordinate(value: unknown): value is Point {
  return numbers<Point>(value, 2) && Math.abs(value[0]) <= 180 && Math.abs(value[1]) <= 85;
}

function tileAddress(value: unknown): value is TileAddress {
  return (
    numbers<TileAddress>(value, 3) &&
    value.every(Number.isSafeInteger) &&
    value[0] >= 0 &&
    value[0] <= 30 &&
    value[1] >= 0 &&
    value[1] < 2 ** value[0] &&
    value[2] >= 0 &&
    value[2] < 2 ** value[0]
  );
}

function unit(value: unknown): value is number {
  return finite(value) && value >= 0 && value <= 1;
}

export function readEarthRoadAlignments(value: unknown): EarthRoadAlignmentDocument {
  const document = value as {
    format?: unknown;
    alignments?: unknown;
    grades?: unknown;
    tunnelPortals?: unknown;
  } | null;
  if (document?.format !== 'molen/earth-road-alignments@1' || !Array.isArray(document.alignments))
    throw new Error('Invalid Earth road alignments document');
  for (const item of document.alignments) {
    const { tile, featureId, from, via, rejoin, placement } = item ?? {};
    if (
      !tileAddress(tile) ||
      !Number.isSafeInteger(featureId) ||
      !Array.isArray(from) ||
      from.length !== 2 ||
      !from.every(coordinate) ||
      !Array.isArray(via) ||
      via.length < 1 ||
      via.length > 64 ||
      !via.every(coordinate) ||
      !finite(rejoin) ||
      rejoin <= 0 ||
      rejoin >= 1 ||
      typeof placement?.id !== 'string' ||
      !coordinate(placement.fallback) ||
      !coordinate(placement.anchor) ||
      !numbers<Bounds>(placement.bounds, 4) ||
      placement.bounds[0] >= placement.bounds[2] ||
      placement.bounds[1] >= placement.bounds[3]
    )
      throw new Error('Invalid Earth road alignment');
  }
  if (document.grades !== undefined && !Array.isArray(document.grades))
    throw new Error('Invalid Earth road grades');
  for (const item of document.grades ?? []) {
    const { tile, featureId, kind, stations, surface, cutGround } = item ?? {};
    if (
      !tileAddress(tile) ||
      !Number.isSafeInteger(featureId) ||
      featureId <= 0 ||
      !['bridge', 'tunnel', 'ground'].includes(kind) ||
      (cutGround !== undefined && (kind !== 'ground' || typeof cutGround !== 'boolean')) ||
      (surface !== undefined && (typeof surface !== 'string' || !surface.trim())) ||
      !Array.isArray(stations) ||
      stations.length < 2 ||
      stations.length > 64 ||
      !stations.every(
        (station) =>
          coordinate(station?.coordinate) &&
          finite(station.elevation) &&
          unit(station.flatness) &&
          (!cutGround || (station.flatness === 1 && !station.anchor)) &&
          (station.ground === undefined || finite(station.ground)) &&
          (station.anchor === undefined || (finite(station.ground) && unit(station.anchor))),
      )
    )
      throw new Error('Invalid Earth road grade');
  }
  if (document.tunnelPortals !== undefined && !Array.isArray(document.tunnelPortals))
    throw new Error('Invalid Earth tunnel portals');
  for (const item of document.tunnelPortals ?? []) {
    const portal = item as EarthTunnelPortal | null;
    if (
      !portal ||
      ![portal.from, portal.to, portal.mouth, portal.inside].every(coordinate) ||
      (portal.mouth[0] === portal.inside[0] && portal.mouth[1] === portal.inside[1]) ||
      !finite(portal.elevation) ||
      !finite(portal.grade) ||
      ![portal.width, portal.springHeight, portal.liningLength, portal.transitionLength].every(
        (v) => finite(v) && v > 0,
      ) ||
      !finite(portal.archRise) ||
      portal.archRise < 0 ||
      (portal.liningPlacement !== undefined &&
        (typeof portal.liningPlacement !== 'string' || !portal.liningPlacement.trim())) ||
      (portal.liningFloorWidth !== undefined &&
        (!finite(portal.liningFloorWidth) ||
          portal.liningFloorWidth < 0 ||
          portal.liningFloorWidth >= portal.width)) ||
      (portal.farElevation !== undefined && !finite(portal.farElevation))
    )
      throw new Error('Invalid Earth tunnel portal');
  }
  return document as EarthRoadAlignmentDocument;
}

type TransformFeatures = NonNullable<
  CreateProfiledTerrainPackageSemanticLayersOptions['transformFeatures']
>;

function overlaps(bounds: Readonly<Bounds>, other: Readonly<Bounds>): boolean {
  return (
    bounds[1] <= other[3] &&
    bounds[3] >= other[1] &&
    (bounds[0] <= bounds[2]
      ? bounds[0] <= other[2] && bounds[2] >= other[0]
      : bounds[0] <= other[2] || bounds[2] >= other[0])
  );
}

function tileProjection([level, x, z]: TileAddress) {
  const [west, north, east] = webMercatorTileBounds({ level, x, y: z });
  const size = east - west;
  const toTile = (point: Point): Point => {
    const [px, pz] = wgs84ToWebMercator(...point);
    return [(px - west) / size, (pz - north) / size];
  };
  return { toTile, size };
}

function resolveTunnelPortals(portals: readonly EarthTunnelPortal[]): TerrainTunnelPortalResolver {
  const projected = portals.map(({ from, to, mouth, inside, ...section }) => {
    const near = wgs84ToWebMercator(...from);
    const far = wgs84ToWebMercator(...to);
    const entrance = wgs84ToWebMercator(...mouth);
    const inward = wgs84ToWebMercator(...inside);
    const dx = inward[0] - entrance[0],
      dz = inward[1] - entrance[1];
    const length = Math.hypot(dx, dz);
    const latitudeScale = webMercatorScaleAtLatitude(mouth[1]);
    return {
      near,
      far,
      entrance,
      tangent: [dx / length, dz / length] as Point,
      latitudeScale,
      section,
    };
  });
  return ({ metersPerUnit = 1 }, start, end) => {
    for (const { near, far, entrance, tangent, latitudeScale, section } of projected) {
      const tolerance = 0.25 / latitudeScale;
      const matches = (world: Point, point: Point) =>
        Math.hypot(world[0] / metersPerUnit - point[0], world[1] / metersPerUnit - point[1]) <
        tolerance;
      const forward = matches(start, near) && matches(end, far);
      if (!forward && !(matches(start, far) && matches(end, near))) continue;
      const factor = metersPerUnit / latitudeScale;
      return {
        ...section,
        end: forward ? 0 : 1,
        mouth: [entrance[0] * metersPerUnit, entrance[1] * metersPerUnit],
        tangent,
        grade: section.grade / factor,
        width: section.width * factor,
        liningLength: section.liningLength * factor,
        transitionLength: section.transitionLength * factor,
        ...(section.liningFloorWidth !== undefined
          ? { liningFloorWidth: section.liningFloorWidth * factor }
          : {}),
      };
    }
    return undefined;
  };
}

/** Pair each guarded map edit with its model origin for this terrain stack. */
export function createEarthRoadAlignments(
  document: EarthRoadAlignments | EarthRoadAlignmentDocument | undefined,
  terrain: TerrainPackageDescriptor,
):
  | {
      transformFeatures: TransformFeatures;
      withStructures(index: StructureIndex): StructureIndex;
      tunnelPortalAt?: TerrainTunnelPortalResolver;
    }
  | undefined {
  if (!document) return undefined;
  const {
    alignments,
    grades = [],
    tunnelPortals = [],
  } = 'alignments' in document ? document : { alignments: document };
  if (
    (!alignments.length && !grades.length && !tunnelPortals.length) ||
    terrain.coordinateSpace.kind !== 'geospatial' ||
    terrain.features?.profile !== 'protomaps-basemap@1'
  )
    return undefined;

  const active = new Map<string, EarthRoadAlignments[number]['placement']>();
  const controls = alignments.map((alignment) => {
    const { toTile, size } = tileProjection(alignment.tile);
    return {
      ...alignment,
      start: toTile(alignment.from[0]),
      end: toTile(alignment.from[1]),
      points: alignment.via.map(toTile),
      tolerance: 0.45 / size,
    };
  });
  const tiles = new Map<string, typeof controls>();
  for (const control of controls) {
    const key = control.tile.join('/');
    const sameTile = tiles.get(key);
    if (sameTile) sameTile.push(control);
    else tiles.set(key, [control]);
  }
  const gradeControls = grades.map((grade) => {
    const { toTile, size } = tileProjection(grade.tile);
    const samples = grade.stations.map(({ coordinate, ...heights }) => ({
      ...heights,
      point: toTile(coordinate),
    }));
    return { ...grade, samples, tolerance: 0.1 / size };
  });
  const gradesByTile = new Map<string, typeof gradeControls>();
  for (const grade of gradeControls) {
    const key = grade.tile.join('/');
    const rows = gradesByTile.get(key);
    if (rows) rows.push(grade);
    else gradesByTile.set(key, [grade]);
  }
  const transformFeatures: TransformFeatures = (tile, { level, x, z }, sourceMaxLevel) => {
    // At finer archive levels the geometry may be split or differently aligned. Use the
    // matched source tile only when the closer render levels all overzoom that same tile.
    if (level !== sourceMaxLevel) return tile;
    const key = `${level}/${x}/${z}`;
    const edits = tiles.get(key) ?? [];
    const gradeEdits = gradesByTile.get(key) ?? [];
    if (!edits.length && !gradeEdits.length) return tile;
    for (const edit of edits) active.delete(edit.placement.id);
    let changed = false;
    const aligned = tile.transportation.map((feature) => {
      const edit = edits.find((candidate) => candidate.featureId === feature.id);
      if (!edit || feature.bridge || feature.tunnel) return feature;
      let moved = false;
      const near = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]) < edit.tolerance;
      const lines = feature.lines.map((line) => {
        for (const [i, b] of line.entries()) {
          const a = line[i - 1];
          if (!a) continue;
          const forward = near(a, edit.start) && near(b, edit.end);
          const reverse = near(a, edit.end) && near(b, edit.start);
          if (!forward && !reverse) continue;
          const start = forward ? a : b;
          const end = forward ? b : a;
          const rejoin: Point = [
            start[0] + (end[0] - start[0]) * edit.rejoin,
            start[1] + (end[1] - start[1]) * edit.rejoin,
          ];
          const middle = [...edit.points, rejoin];
          if (reverse) middle.reverse();
          moved = true;
          return [...line.slice(0, i), ...middle, ...line.slice(i)];
        }
        return line;
      });
      if (!moved) return feature;
      active.set(edit.placement.id, edit.placement);
      changed = true;
      return { ...feature, lines };
    });
    const transportation = gradeEdits.length
      ? aligned.flatMap((feature) => {
          if (
            feature.bridgeApproachProfile?.length ||
            feature.deckElevation !== undefined ||
            feature.tunnelFloorElevation !== undefined
          )
            return [feature];
          const kind = feature.bridge ? 'bridge' : feature.tunnel ? 'tunnel' : 'ground';
          const candidates = gradeEdits.filter(
            (grade) => grade.featureId === feature.id && grade.kind === kind,
          );
          if (!candidates.length) return [feature];
          let applied = false;
          const graded = feature.lines.map((line) => {
            for (const { samples, tolerance, surface, cutGround } of candidates) {
              if (samples.length !== line.length) continue;
              const matches = (reversed: boolean) =>
                line.every(([x, z], i) => {
                  const sample = samples[reversed ? line.length - 1 - i : i];
                  return sample && Math.hypot(x - sample.point[0], z - sample.point[1]) < tolerance;
                });
              const forward = matches(false);
              if (!forward && !matches(true)) continue;
              const ordered = forward ? samples : samples.toReversed();
              applied = true;
              return {
                ...feature,
                lines: [line],
                ...(surface ? { surface } : {}),
                ...(cutGround ? { cutGroundToGrade: true } : {}),
                bridgeApproachProfile: ordered.map((sample, i) => ({
                  ...sample,
                  point: line[i] ?? sample.point,
                })),
              };
            }
            return { ...feature, lines: [line] };
          });
          if (!applied) return [feature];
          changed = true;
          return graded;
        })
      : aligned;
    if (!changed) return tile;
    const result: TerrainSemanticTile = { ...tile, transportation };
    deriveTerrainSemanticTilePacket(tile, result);
    return result;
  };

  const adjust = (entry: StructurePlacement): StructurePlacement => {
    const edit = active.get(entry.id);
    if (
      !edit ||
      entry.status !== 'preview' ||
      entry.anchor[0] !== edit.fallback[0] ||
      entry.anchor[1] !== edit.fallback[1]
    )
      return entry;
    return {
      ...entry,
      anchor: edit.anchor,
      // A point placement stays whole and can sample its own tile after moving.
      ...(entry.bounds ? { bounds: edit.bounds } : {}),
      ...(entry.terrainReference
        ? {
            terrainReference: {
              ...entry.terrainReference,
              anchor: [
                entry.terrainReference.anchor[0] + (edit.anchor[0] - entry.anchor[0]),
                entry.terrainReference.anchor[1] + (edit.anchor[1] - entry.anchor[1]),
              ],
            },
          }
        : {}),
    };
  };
  const withStructures = (index: StructureIndex): StructureIndex => {
    const includeFallback = (bounds: Readonly<Bounds>): Bounds => {
      const expanded: Bounds = [...bounds];
      if (bounds[0] > bounds[2]) return expanded;
      for (const { fallback, bounds: shifted } of active.values()) {
        if (!overlaps(bounds, shifted)) continue;
        expanded[0] = Math.min(expanded[0], fallback[0]);
        expanded[1] = Math.min(expanded[1], fallback[1]);
        expanded[2] = Math.max(expanded[2], fallback[0]);
        expanded[3] = Math.max(expanded[3], fallback[1]);
      }
      return expanded;
    };
    const restrict = (bounds: Readonly<Bounds>, entries: StructurePlacement[]) =>
      active.size === 0
        ? entries
        : entries
            .map(adjust)
            .filter(({ anchor: [x, y], bounds: extent }) =>
              overlaps(bounds, extent ?? [x, y, x, y]),
            );
    const wrapped: StructureIndex = {
      get entries() {
        return active.size === 0 ? index.entries : index.entries.map(adjust);
      },
      get cells() {
        return index.cells;
      },
      get rules() {
        return index.rules;
      },
      query: (bounds, query) => restrict(bounds, index.query(includeFallback(bounds), query)),
    };
    if (index.queryAsync) {
      const queryAsync = index.queryAsync.bind(index);
      wrapped.queryAsync = async (bounds, query) =>
        restrict(bounds, await queryAsync(includeFallback(bounds), query));
    }
    if (index.isLoaded) {
      const isLoaded = index.isLoaded.bind(index);
      wrapped.isLoaded = (bounds) => isLoaded(includeFallback(bounds));
    }
    return wrapped;
  };

  return {
    transformFeatures,
    withStructures,
    ...(tunnelPortals.length ? { tunnelPortalAt: resolveTunnelPortals(tunnelPortals) } : {}),
  };
}
