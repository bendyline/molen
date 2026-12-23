/** Agricultural appearance is derived from observed land use, never from climate alone. Crop
 * identity, row phase and calendars are shared by surface and scatter generation. Unnamed map
 * polygons use a fixed world grid; those divisions are visual defaults, not surveyed parcels.
 * Where a region farms smallholdings (`AgricultureProfile.plots`), each field on the finest tiles
 * is divided again into plots laid along its own edges, each with its own crop; plots sown alike
 * share one `planting`, so one scatter rule plants them all.
 *
 * Which mapped fields are grass and which are crops is read from the tile's classified land cover
 * where it has any (`fieldCover`). Gotcha: a tile sees only its own part of a field, so one lying
 * across an edge may be pasture on one side and corn on the other. It reads as a field boundary. */

import { dmath } from '@bendyline/molen-kernel/determinism';
import {
  polygonBounds,
  polygonPointTest,
  type TerrainCultivation,
  type TerrainLandcoverFeature,
  type TerrainSemanticPoint,
  type TerrainSemanticPolygon,
  type TerrainSemanticRing,
  type TerrainSemanticTile,
} from '@bendyline/molen-terrain/kernel';
import {
  hashString,
  type PlantPreset,
  type ScatterRule,
  unit01,
  type WorldgenBatchInput,
} from '@bendyline/molen-worldgen/kernel';
import polygonClipping from 'polygon-clipping';
import type { AgricultureCrop, AgriculturePlots, AgricultureProfile } from './agriculture-types';
import { projectWgs84 } from './projection';
import type { RegionalEnvironment } from './regional-environment';
import type { TileGeometry } from './semantic-adapter';

type Stage = TerrainCultivation['stage'];
const CULTIVATED = new Set([
  'farmland',
  'crop',
  'cropland',
  'orchard',
  'vineyard',
  'plantation',
  'pasture',
]);
const normal = (value: string): string => value.toLowerCase().trim().replace(/[ -]+/g, '_');
export const agricultureFieldLabel = (id: string): string => `field:${hashString(id).toString(16)}`;

export function agricultureStage(
  crop: AgricultureCrop,
  month: number | undefined,
  z: number,
  tropical = false,
  calendar?: { sowingMonth?: number; harvestMonth?: number },
): Stage {
  if (crop.kind !== 'annual' || month === undefined || (tropical && !calendar?.sowingMonth))
    return 'mature';
  const localMonth = calendar?.sowingMonth ? month : z <= 0 ? month : ((month + 5) % 12) + 1;
  const growingMonths =
    calendar?.sowingMonth && calendar.harvestMonth
      ? (calendar.harvestMonth - calendar.sowingMonth + 12) % 12 || 11
      : crop.growingMonths;
  const age = (localMonth - (calendar?.sowingMonth ?? crop.sowingMonth) + 12) % 12;
  if (age === 0) return 'sown';
  if (age < Math.max(2, growingMonths - 2)) return 'growing';
  if (age < growingMonths - 1) return 'mature';
  return age < growingMonths ? 'ripe' : 'stubble';
}

export function agriculturalPlantPresets(
  plants: Readonly<Record<string, PlantPreset>>,
  crops: ReadonlyMap<string, AgricultureCrop>,
): Record<string, PlantPreset> {
  const result = { ...plants };
  for (const crop of crops.values()) {
    if (crop.kind !== 'annual') continue;
    for (const id of new Set([crop.model, ...(crop.variants ?? [])])) {
      const source = plants[id];
      if (!source) continue;
      for (const stage of ['sown', 'growing', 'ripe', 'stubble'] as const) {
        const height = source.height * { sown: 0.15, growing: 0.6, ripe: 1, stubble: 0.12 }[stage];
        result[`${id}.${stage}`] = {
          ...source,
          id: `${id}.${stage}`,
          title: `${source.title} (${stage})`,
          cropStage: stage,
          height: Math.max(0.1, height),
          foliage: stage === 'ripe' || stage === 'stubble' ? crop.ripe : source.foliage,
        };
      }
    }
  }
  return result;
}

/** What a classification of the ground makes of a field: mown or grazed grass, or a crop. */
type FieldCover = 'grass' | 'crop' | undefined;

function pick(
  profile: AgricultureProfile,
  orchard: boolean,
  seed: number,
  cover?: FieldCover,
  isPasture?: (crop: string) => boolean,
): string {
  const mixture = orchard ? (profile.orchards ?? profile.crops) : profile.crops;
  // Seen as grass, a field is one of the mixture's pastures; seen as cropland, one of the others.
  const seen =
    cover !== undefined && isPasture
      ? mixture.filter(({ crop }) => isPasture(crop) === (cover === 'grass'))
      : mixture;
  const choices = seen.length > 0 ? seen : mixture;
  let value = (seed / 4294967296) * choices.reduce((sum, entry) => sum + entry.weight, 0);
  for (const entry of choices) {
    value -= entry.weight;
    if (value < 0) return entry.crop;
  }
  return choices[choices.length - 1]?.crop ?? '';
}

/** A field's points asked for their cover: a grid this many a side over its bounds. */
const COVER_POINTS = 6;
/** The share of a field's points one kind of cover must hold to say what is grown there. */
const COVER_SHARE = 0.6;

/**
 * What a tile's classified land cover (the terrain package's `cover` evidence) shows in a field.
 * A map says only that land is farmed. Which fields are grass and which are ploughed is plain from
 * the air and decides their color: painted from the region's mixture alone, a valley of Welsh
 * grazing had yellow wheat wherever the draw fell. Undefined without a classification, or where
 * neither holds most of the field (a coarse grid's cells run over small fields' hedges).
 */
function fieldCover(
  tile: TerrainSemanticTile,
): (polygons: TerrainLandcoverFeature['polygons']) => FieldCover {
  const seen = tile.landcover
    .filter(({ evidence }) => evidence === 'classified')
    .flatMap((feature) =>
      feature.polygons.map((polygon) => ({
        kind: feature.class,
        bounds: polygonBounds(polygon),
        test: undefined as ReturnType<typeof polygonPointTest> | undefined,
        polygon,
      })),
    );
  if (seen.length === 0) return () => undefined;
  // Classes are laid lowest first: the last to hold a point is what shows there.
  const kindAt = (point: [number, number]): string | undefined => {
    for (let i = seen.length - 1; i >= 0; i--) {
      const area = seen[i] as (typeof seen)[number];
      const [west, north, east, south] = area.bounds;
      if (point[0] < west || point[0] > east || point[1] < north || point[1] > south) continue;
      area.test ??= polygonPointTest(area.polygon);
      if (area.test(point)) return area.kind;
    }
    return undefined;
  };
  return (polygons) => {
    let [points, grass, crop] = [0, 0, 0];
    for (const polygon of polygons) {
      const [west, north, east, south] = polygonBounds(polygon);
      const holds = polygonPointTest(polygon);
      for (let j = 0; j < COVER_POINTS; j++)
        for (let i = 0; i < COVER_POINTS; i++) {
          const point: [number, number] = [
            west + ((i + 0.5) / COVER_POINTS) * (east - west),
            north + ((j + 0.5) / COVER_POINTS) * (south - north),
          ];
          if (!holds(point)) continue;
          const kind = kindAt(point);
          points++;
          if (kind === 'grassland') grass++;
          else if (kind === 'farmland') crop++;
        }
    }
    if (points === 0) return undefined;
    if (grass >= points * COVER_SHARE) return 'grass';
    return crop >= points * COVER_SHARE ? 'crop' : undefined;
  };
}

/** Plots are laid on the finest tiles only: a coarser tile draws each field whole. */
export const AGRICULTURE_PLOT_MIN_LEVEL = 14;

/**
 * The stages of a `continuous` crop's plots: a market garden is always part sown, part growing,
 * part ready and part cleared. Indexed by a hash of the plot, so a plot keeps its stage.
 */
const CONTINUOUS_STAGES: readonly Stage[] = [
  'sown',
  'sown',
  'sown',
  'growing',
  'growing',
  'growing',
  'mature',
  'mature',
  'mature',
  'stubble',
];

/**
 * A plot's draws, mixed: plot ids differ only in their last digits, which FNV-1a alone leaves in
 * the low bits, so neighbouring plots would draw alike. Whole fields keep their plain hashes.
 */
const plotDraw = (id: string, stream: number): number => unit01(hashString(id), stream);

/** A `continuous` crop's stage in one field or plot, whatever the month. */
export function continuousStage(fieldId: string): Stage {
  const index = Math.floor(plotDraw(fieldId, 2) * CONTINUOUS_STAGES.length);
  return CONTINUOUS_STAGES[index] ?? 'mature';
}

const onTileEdge = (a: TerrainSemanticPoint, b: TerrainSemanticPoint): boolean =>
  (Math.abs(a[0] - b[0]) < 1e-6 && (Math.abs(a[0]) < 1e-6 || Math.abs(a[0] - 1) < 1e-6)) ||
  (Math.abs(a[1] - b[1]) < 1e-6 && (Math.abs(a[1]) < 1e-6 || Math.abs(a[1] - 1) < 1e-6));
/** Wrap a difference of orientations (period 90 degrees) into [-45, 45). */
const wrapQuarter = (degrees: number): number => ((((degrees + 45) % 90) + 90) % 90) - 45;

/**
 * A field's main direction in whole degrees, [0, 90): the orientation of its edges modulo a right
 * angle, weighted by length. The tile's own edges, where the field was clipped, are left out, so
 * the pieces of one field in neighbouring tiles agree. Undefined for a field with no edges.
 */
export function fieldOrientation(polygons: readonly TerrainSemanticPolygon[]): number | undefined {
  const bins = new Float64Array(90);
  const edges: Array<[angle: number, length: number]> = [];
  for (const polygon of polygons)
    for (const ring of [polygon.outer, ...(polygon.holes ?? [])])
      ring.forEach((a, index) => {
        const b = ring[(index + 1) % ring.length];
        if (!b || onTileEdge(a, b)) return;
        const length = dmath.hypot(b[0] - a[0], b[1] - a[1]);
        if (!(length > 0)) return;
        const angle = ((((dmath.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI) % 90) + 90) % 90;
        edges.push([angle, length]);
        bins[Math.floor(angle) % 90] = (bins[Math.floor(angle) % 90] ?? 0) + length;
      });
  if (!edges.length) return undefined;
  let best = 0;
  let bestScore = -1;
  for (let bin = 0; bin < 90; bin++) {
    let score = 0;
    for (let k = -3; k <= 3; k++) score += (bins[(bin + k + 90) % 90] ?? 0) * (4 - Math.abs(k));
    if (score > bestScore) {
      best = bin;
      bestScore = score;
    }
  }
  // Refine to the length-weighted mean of the edges near the peak, on a circle of period 90.
  let sum = 0;
  let weight = 0;
  for (const [angle, length] of edges) {
    const offset = wrapQuarter(angle - (best + 0.5));
    if (Math.abs(offset) > 6) continue;
    sum += offset * length;
    weight += length;
  }
  const mean = best + 0.5 + (weight > 0 ? sum / weight : 0);
  return ((Math.round(mean) % 90) + 90) % 90;
}

/** One ring clipped to an axis-aligned box (Sutherland–Hodgman). A concave ring cut in two comes
 * back joined along the box's edge, which encloses no area. */
function clipRing(
  ring: TerrainSemanticRing,
  box: readonly [number, number, number, number],
): TerrainSemanticRing {
  let points = ring;
  for (const [axis, limit, above] of [
    [0, box[0], true],
    [0, box[2], false],
    [1, box[1], true],
    [1, box[3], false],
  ] as const) {
    if (!points.length) break;
    const inside = (point: TerrainSemanticPoint) =>
      above ? point[axis] >= limit : point[axis] <= limit;
    const next: TerrainSemanticPoint[] = [];
    points.forEach((a, index) => {
      const b = points[(index + 1) % points.length] as TerrainSemanticPoint;
      const aIn = inside(a);
      if (aIn) next.push(a);
      if (aIn !== inside(b)) {
        const t = (limit - a[axis]) / (b[axis] - a[axis]);
        next.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      }
    });
    points = next;
  }
  return points;
}

function ringArea(ring: TerrainSemanticRing): number {
  let area = 0;
  ring.forEach((a, index) => {
    const b = ring[(index + 1) % ring.length] as TerrainSemanticPoint;
    area += a[0] * b[1] - b[0] * a[1];
  });
  return Math.abs(area) / 2;
}

interface Parcel {
  feature: TerrainLandcoverFeature;
  id: string;
  x: number;
  z: number;
  /** Row angle of a plot (rows run along it); a whole field takes its observed or hashed one. */
  angle?: number;
}

/**
 * A smallholding field divided into plots about `plots.width` × `plots.length` meters, laid along
 * the field's main direction (`fieldOrientation`). The lattice is anchored to the world, not the
 * tile, and each strip of it is offset along its length by its own hash, so plot ends do not line
 * up across a field: a field clipped by two tiles divides the same way in both. Plot ids extend
 * the field's (`<field>/plot:<angle>:<strip>:<plot>`).
 */
export function agriculturePlots(
  field: Pick<Parcel, 'feature' | 'id'>,
  plots: AgriculturePlots,
  geom: Pick<TileGeometry, 'originX' | 'originZ' | 'size'>,
): Parcel[] {
  const orientation = fieldOrientation(field.feature.polygons) ?? 0;
  // Plots run along the field's main direction or across it, a choice made once per field.
  const angle = orientation + (plotDraw(field.id, 4) < 0.5 ? 0 : 90);
  const radians = (angle * Math.PI) / 180;
  const cos = dmath.cos(radians);
  const sin = dmath.sin(radians);
  // World units are meters.
  const { width, length } = plots;
  // Tile-local [0, 1] → world units → (along, across) the rows.
  const toLattice = (point: TerrainSemanticPoint): TerrainSemanticPoint => {
    const x = geom.originX + point[0] * geom.size;
    const z = geom.originZ + point[1] * geom.size;
    return [x * cos + z * sin, -x * sin + z * cos];
  };
  const toTile = (point: TerrainSemanticPoint): TerrainSemanticPoint => {
    const x = point[0] * cos - point[1] * sin;
    const z = point[0] * sin + point[1] * cos;
    return [(x - geom.originX) / geom.size, (z - geom.originZ) / geom.size];
  };
  const polygons = field.feature.polygons.map((polygon) => ({
    outer: polygon.outer.map(toLattice),
    holes: (polygon.holes ?? []).map((hole) => hole.map(toLattice)),
  }));
  let minA = Number.POSITIVE_INFINITY;
  let minB = Number.POSITIVE_INFINITY;
  let maxA = Number.NEGATIVE_INFINITY;
  let maxB = Number.NEGATIVE_INFINITY;
  for (const polygon of polygons)
    for (const [a, b] of polygon.outer) {
      minA = Math.min(minA, a);
      maxA = Math.max(maxA, a);
      minB = Math.min(minB, b);
      maxB = Math.max(maxB, b);
    }
  const result: Parcel[] = [];
  if (!(maxA > minA && maxB > minB)) return result;
  const smallest = width * length * 1e-4;
  for (let strip = Math.floor(minB / width); strip * width < maxB; strip++) {
    const offset = plotDraw(`${angle}:${strip}`, 3) * length;
    for (let plot = Math.floor((minA + offset) / length); plot * length - offset < maxA; plot++) {
      const box = [
        plot * length - offset,
        strip * width,
        (plot + 1) * length - offset,
        (strip + 1) * width,
      ] as const;
      const parts: TerrainSemanticPolygon[] = [];
      for (const polygon of polygons) {
        const outer = clipRing(polygon.outer, box);
        if (outer.length < 3 || ringArea(outer) < smallest) continue;
        const holes = polygon.holes
          .map((hole) => clipRing(hole, box))
          .filter((hole) => hole.length >= 3 && ringArea(hole) >= smallest);
        parts.push({
          outer: outer.map(toTile),
          ...(holes.length ? { holes: holes.map((hole) => hole.map(toTile)) } : {}),
        });
      }
      if (!parts.length) continue;
      const centre = toTile([box[0] + length / 2, box[1] + width / 2]);
      result.push({
        feature: { ...field.feature, polygons: parts },
        id: `${field.id}/plot:${angle}:${strip}:${plot}`,
        x: geom.originX + centre[0] * geom.size,
        z: geom.originZ + centre[1] * geom.size,
        angle: angle % 180,
      });
    }
  }
  return result;
}

/** Pure and idempotent: workers and the surface renderer call this with identical content. */
export function prepareAgricultureTile(
  tile: TerrainSemanticTile,
  geom: TileGeometry,
  environment: RegionalEnvironment | undefined,
): { tile: TerrainSemanticTile; rules: ScatterRule[] } {
  if (!environment?.library.crops.size || geom.level < 10) return { tile, rules: [] };
  const crops = environment.library.crops;
  const aliases = new Map<string, AgricultureCrop>();
  for (const crop of crops.values())
    for (const alias of crop.aliases) aliases.set(normal(alias), crop);
  const rules = new Map<string, ScatterRule>();
  const landcover: TerrainLandcoverFeature[] = [];
  const coverOf = fieldCover(tile);
  const isPasture = (id: string): boolean => crops.get(id)?.kind === 'pasture';
  for (const feature of tile.landcover) {
    const kind =
      feature.subclass && CULTIVATED.has(feature.subclass) ? feature.subclass : feature.class;
    if (!CULTIVATED.has(kind)) {
      landcover.push(feature);
      continue;
    }
    const fields: Array<{ feature: TerrainLandcoverFeature; id: string; x: number; z: number }> =
      [];
    const anchor = feature.agriculture?.anchor;
    // A plot prepared before keeps its own identity (it is not divided again).
    const plot =
      feature.cultivation?.planting !== undefined ? feature.cultivation.fieldId : undefined;
    if (
      plot !== undefined ||
      feature.agriculture?.fieldId !== undefined ||
      feature.id !== undefined
    ) {
      const first = feature.polygons[0]?.outer ?? [[0.5, 0.5]];
      const center = first.reduce<[number, number]>(
        (p, q) => [p[0] + q[0] / first.length, p[1] + q[1] / first.length],
        [0, 0],
      );
      const projected = anchor
        ? projectWgs84(...anchor).map((n) => n * geom.metersPerUnit)
        : undefined;
      fields.push({
        feature,
        id: plot ?? feature.agriculture?.fieldId ?? `map:${feature.id}`,
        x: projected?.[0] ?? geom.originX + center[0] * geom.size,
        z: projected?.[1] ?? geom.originZ + center[1] * geom.size,
      });
    } else {
      // A globally anchored fallback, clipped to actual farmland including holes. Coarse tiles
      // stay bounded; each finer level settles onto the same 2 km Mercator grid at zoom 13.
      const cellMeters = Math.max(2048, 2 ** Math.max(11, 24 - geom.level));
      const cell = cellMeters * geom.metersPerUnit;
      const x0 = Math.floor(geom.originX / cell),
        z0 = Math.floor(geom.originZ / cell);
      const x1 = Math.ceil((geom.originX + geom.size) / cell),
        z1 = Math.ceil((geom.originZ + geom.size) / cell);
      const source = feature.polygons.map((p) => [p.outer, ...(p.holes ?? [])]);
      for (let z = z0; z < z1; z++)
        for (let x = x0; x < x1; x++) {
          const u = (x * cell - geom.originX) / geom.size,
            v = (z * cell - geom.originZ) / geom.size,
            s = cell / geom.size;
          const parts = polygonClipping.intersection(source, [
            [
              [u, v],
              [u + s, v],
              [u + s, v + s],
              [u, v + s],
            ],
          ]);
          const polygons = parts.flatMap(([outer, ...holes]) =>
            outer ? [{ outer, ...(holes.length ? { holes } : {}) }] : [],
          );
          if (polygons.length)
            fields.push({
              feature: { ...feature, polygons },
              id: `inferred:${cellMeters}:${x}:${z}`,
              x: (x + 0.5) * cell,
              z: (z + 0.5) * cell,
            });
        }
    }
    for (const field of fields) {
      const selection = environment.agricultureAt(field.x, field.z);
      const profile = selection.agriculture;
      const prior = field.feature.cultivation;
      // A smallholding field is divided once; its plots come back whole when prepared again.
      const plotted = profile?.plots !== undefined && geom.level >= AGRICULTURE_PLOT_MIN_LEVEL;
      const parcels: Parcel[] =
        plotted && profile?.plots && prior?.planting === undefined
          ? agriculturePlots(field, profile.plots, geom)
          : [{ ...field, ...(prior?.planting !== undefined ? { angle: prior.rowAngle } : {}) }];
      // A smallholding's plots are finer than any classification; a whole field is not. Cover that
      // is itself the classification's says nothing more of a field than that it is farmed.
      const cover =
        profile && !plotted && kind === 'farmland' && feature.evidence !== 'classified'
          ? coverOf(field.feature.polygons)
          : undefined;
      for (const parcel of parcels) {
        const observation = parcel.feature.agriculture;
        const tag =
          parcel.feature.crop ??
          parcel.feature.trees ??
          (kind === 'vineyard' ? 'grapes' : kind === 'pasture' ? 'pasture' : '');
        const observed =
          observation?.confidence === undefined || observation.confidence >= 0.65
            ? aliases.get(normal(tag))
            : undefined;
        const crop =
          observed ??
          (profile
            ? crops.get(
                pick(
                  profile,
                  kind === 'orchard' || kind === 'plantation',
                  plotted ? Math.floor(plotDraw(parcel.id, 1) * 4294967296) : hashString(parcel.id),
                  cover,
                  isPasture,
                ),
              )
            : undefined);
        if (!crop) {
          landcover.push(parcel.feature);
          continue;
        }
        const calendar = observed && observation?.sowingMonth ? observation : undefined;
        const stage =
          crop.continuous && !calendar
            ? continuousStage(parcel.id)
            : agricultureStage(
                crop,
                environment.docs.vegetationMonth,
                parcel.z,
                profile?.tropical && Math.abs(parcel.z / geom.metersPerUnit) < 2_691_000,
                observed ? observation : undefined,
              );
        const angle =
          observation?.rowAngle ??
          parcel.angle ??
          [0, 0, 90, 12, 168][hashString(`${parcel.id}:angle`) % 5] ??
          0;
        // Plots sown alike share a planting and one scatter rule; a whole field is its own.
        const planting = plotted ? `planting:${crop.id}:${stage}:${angle}` : undefined;
        const id = agricultureFieldLabel(planting ?? parcel.id);
        const evidence = observed ? (observation ? 'classified' : 'mapped') : 'inferred';
        const soil = profile?.soil ?? crop.soil;
        const grown = (crop.kind === 'pasture' ? profile?.pasture : undefined) ?? crop.color;
        const cultivation: TerrainCultivation = {
          fieldId: parcel.id,
          ...(planting !== undefined ? { planting } : {}),
          crop: crop.id,
          evidence,
          source: observed
            ? (observation?.source ?? 'map crop tag')
            : (selection.agricultureProfile ?? 'regional crop mixture'),
          ...(observed && observation?.year !== undefined ? { year: observation.year } : {}),
          stage,
          color:
            stage === 'stubble' || stage === 'sown' ? soil : stage === 'ripe' ? crop.ripe : grown,
          soil,
          rowAngle: angle,
          spacing: crop.spacing,
          pattern:
            crop.kind === 'pasture' || crop.kind === 'fallow'
              ? 'plain'
              : crop.kind === 'orchard'
                ? 'grove'
                : 'rows',
        };
        landcover.push({ ...parcel.feature, cultivation });
        const model = (name: string): string =>
          crop.kind === 'annual' && stage !== 'mature' ? `${name}.${stage}` : name;
        if (crop.kind === 'fallow' || crop.kind === 'pasture' || rules.has(id)) continue;
        rules.set(id, {
          id,
          classes: [id],
          layer: 'agriculture',
          densityPerHectare: 10_000 / (crop.spacing * crop.interval),
          minSpacing: 0,
          rows: {
            spacing: crop.spacing,
            interval: crop.interval,
            angle,
            jitter: crop.kind === 'annual' ? 0.025 : 0.04,
            headland: crop.kind === 'annual' ? 3 : 2,
          },
          slopeMax: 0.45,
          avoid: { roads: 3, buildings: 3, water: 1 },
          populations: [
            {
              model: model(crop.model),
              ...(crop.variants
                ? { variants: crop.variants.map((name) => ({ model: model(name), weight: 1 })) }
                : {}),
              weight: 1,
              scale: { min: 0.94, max: 1.06 },
              yaw: crop.kind === 'annual' || crop.kind === 'vineyard' ? 'rows' : 'random',
              align: 'up',
            },
          ],
          lod: {
            keepByTier: crop.kind === 'annual' ? [1, 0, 0] : [1, 0.4, 0],
            maxInstancesPerBatch: 6500,
          },
        });
      }
    }
  }
  return { tile: { ...tile, landcover }, rules: [...rules.values()] };
}

export function withAgricultureRules(
  environment: WorldgenBatchInput['scatterEnvironment'],
  rules: ScatterRule[],
): WorldgenBatchInput['scatterEnvironment'] {
  if (!environment) return environment;
  const ids = new Set(rules.map((rule) => rule.id));
  return {
    ...environment,
    doc: {
      ...environment.doc,
      rules: [
        // Wild plants keep off cultivated fields; a rule that names them (field trees) does not.
        ...environment.doc.rules.map((rule) =>
          rule.classes.includes('agricultural_field')
            ? rule
            : { ...rule, notClasses: [...(rule.notClasses ?? []), 'agricultural_field'] },
        ),
        ...rules,
      ],
    },
    acceptsRule: (rule, x, z) =>
      ids.has(rule.id) || (environment.acceptsRule?.(rule, x, z) ?? true),
  };
}
