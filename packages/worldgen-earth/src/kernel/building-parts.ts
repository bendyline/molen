/**
 * Spatially reconcile stock Protomaps buildings that stand on the same ground. The basemap carries
 * no parent relation IDs, so what belongs to what is read from the footprints:
 *
 * - A `building_part` belongs to the smallest outline that holds all of it.
 * - A mapped building lying almost wholly inside a larger one belongs to it the same way when the
 *   larger one is only a grouping of such buildings or a second copy of the same footprint (Miami
 *   International's "North Terminal" relation is drawn on the same ways as "Concourse D", and
 *   "South Terminal" on Concourses H and J), or when the inner one is known to stand at least as
 *   tall (a tower mapped as a building on its podium). A building inside a taller one with ground
 *   of its own (a kiosk under a canopy, a shop in a hall) is left alone: cutting it out would open
 *   a pit in the roof over it.
 *
 * An outline with parts is generated as its parts and what remains round them (`remainder`), the
 * parts fitted to the outline's ground (`groundPolygon`). Two buildings on one footprint would put
 * coincident walls and roofs in one place, which z-fight. Of two copies of one footprint, the one
 * that says more about itself (a height or floors, a use, a name) is the one kept.
 */
import {
  pointInPolygon,
  polygonArea,
  polygonBounds,
  type TerrainBuildingFeature,
  type TerrainSemanticPoint,
  type TerrainSemanticPolygon,
} from '@bendyline/molen-terrain/kernel';
import polygonClipping, { type Polygon } from 'polygon-clipping';
import { buildingLabels } from './labels';
import { isMapOverrideFeature } from './map-override-tags';

export interface BuildingPiece {
  feature: TerrainBuildingFeature;
  polygon: TerrainSemanticPolygon;
  polygonIndex: number;
  remainder?: number;
  groundPolygon?: TerrainSemanticPolygon;
  labels: string[];
}

type Bounds = [number, number, number, number];

interface Footprint {
  piece: BuildingPiece;
  area: number;
  bounds: Bounds;
}

/** A part lies whole in its outline (the share allows for rounding). */
const PART_SHARE = 0.999;
/** A mapped building this much inside a larger one may be a part of it. */
const NESTED_SHARE = 0.9;
/** An outline left with no more of its own ground than this is a grouping of what it holds. */
const GROUPING_REMAINDER = 0.1;
/** Meters a storey, to compare a height with a floor count. */
const STOREY_METERS = 3;
/** Cells a side of the grid that finds overlapping outlines without a pair scan of the tile. */
const GRID = 32;
/** Points a side sampled over an outline to tell whether what lies in it covers its ground. */
const SAMPLES = 5;
/** Fewer samples inside than this (a thin diagonal outline) and the bounds' estimate stands. */
const MIN_SAMPLES = 3;
/** Share of a footprint's samples that must lie where a containment is claimed before clipping. */
const GROUPING_SAMPLE_SHARE = 0.75;

function coordinates(polygon: TerrainSemanticPolygon): Polygon {
  return [polygon.outer, ...(polygon.holes ?? [])];
}

function semantic(polygon: Polygon): TerrainSemanticPolygon {
  return {
    outer: (polygon[0] ?? []).slice(0, -1),
    holes: polygon.slice(1).map((ring) => ring.slice(0, -1)),
  };
}

function isPart(piece: BuildingPiece): boolean {
  return piece.feature.class === 'building_part';
}

function footprint(piece: BuildingPiece): Footprint {
  return {
    piece,
    area: polygonArea(piece.polygon),
    bounds: polygonBounds(piece.polygon) as Bounds,
  };
}

function inBounds(point: TerrainSemanticPoint, bounds: Bounds): boolean {
  return (
    point[0] >= bounds[0] && point[0] <= bounds[2] && point[1] >= bounds[1] && point[1] <= bounds[3]
  );
}

/** The centres of a grid over a footprint's bounds that fall inside it. */
function samplesIn(item: Footprint): TerrainSemanticPoint[] {
  const [minU, minV, maxU, maxV] = item.bounds;
  const points: TerrainSemanticPoint[] = [];
  for (let i = 0; i < SAMPLES; i++)
    for (let j = 0; j < SAMPLES; j++) {
      const point: TerrainSemanticPoint = [
        minU + ((i + 0.5) / SAMPLES) * (maxU - minU),
        minV + ((j + 0.5) / SAMPLES) * (maxV - minV),
      ];
      if (pointInPolygon(point, item.piece.polygon)) points.push(point);
    }
  return points;
}

function boundsOverlapArea(a: Bounds, b: Bounds): number {
  const width = Math.min(a[2], b[2]) - Math.max(a[0], b[0]);
  const depth = Math.min(a[3], b[3]) - Math.max(a[1], b[1]);
  return width > 0 && depth > 0 ? width * depth : 0;
}

/** The area two footprints share, or undefined when a malformed polygon cannot be clipped. */
function overlapArea(a: TerrainSemanticPolygon, b: TerrainSemanticPolygon): number | undefined {
  try {
    return polygonClipping
      .intersection(coordinates(a), coordinates(b))
      .reduce((sum, polygon) => sum + polygonArea(semantic(polygon)), 0);
  } catch {
    return undefined;
  }
}

/** The footprints whose bounds meet a box, from a coarse grid over the tile. */
function boundsGrid(items: readonly Footprint[]): (bounds: Bounds) => Footprint[] {
  let minU = Number.POSITIVE_INFINITY;
  let minV = Number.POSITIVE_INFINITY;
  let maxU = Number.NEGATIVE_INFINITY;
  let maxV = Number.NEGATIVE_INFINITY;
  for (const { bounds } of items) {
    minU = Math.min(minU, bounds[0]);
    minV = Math.min(minV, bounds[1]);
    maxU = Math.max(maxU, bounds[2]);
    maxV = Math.max(maxV, bounds[3]);
  }
  const scaleU = GRID / Math.max(maxU - minU, 1e-12);
  const scaleV = GRID / Math.max(maxV - minV, 1e-12);
  const column = (u: number) => Math.min(GRID - 1, Math.max(0, Math.floor((u - minU) * scaleU)));
  const row = (v: number) => Math.min(GRID - 1, Math.max(0, Math.floor((v - minV) * scaleV)));
  const cells: number[][] = Array.from({ length: GRID * GRID }, () => []);
  items.forEach((item, index) => {
    for (let r = row(item.bounds[1]); r <= row(item.bounds[3]); r++)
      for (let c = column(item.bounds[0]); c <= column(item.bounds[2]); c++)
        cells[r * GRID + c]?.push(index);
  });
  // A query's stamp marks what it already found, without a set per query.
  const seen = new Int32Array(items.length);
  let stamp = 0;
  return (bounds) => {
    stamp++;
    const found: Footprint[] = [];
    for (let r = row(bounds[1]); r <= row(bounds[3]); r++)
      for (let c = column(bounds[0]); c <= column(bounds[2]); c++)
        for (const index of cells[r * GRID + c] ?? []) {
          const item = items[index];
          if (seen[index] === stamp || item === undefined) continue;
          seen[index] = stamp;
          if (
            item.bounds[0] <= bounds[2] &&
            item.bounds[2] >= bounds[0] &&
            item.bounds[1] <= bounds[3] &&
            item.bounds[3] >= bounds[1]
          )
            found.push(item);
        }
    return found;
  };
}

/** Raised off the ground (a canopy, a bridge): it shares no ground with what is under it. */
function isRaised(feature: TerrainBuildingFeature): boolean {
  return (feature.minHeight ?? 0) > 0;
}

/** How tall the map says a building stands, in meters, when it says. */
function mappedTop(feature: TerrainBuildingFeature): number | undefined {
  if (feature.height !== undefined && feature.height > 0) return feature.height;
  if (feature.levels !== undefined && feature.levels > 0) return feature.levels * STOREY_METERS;
  return undefined;
}

/** How much a footprint says about itself, to choose which of two copies to keep. */
function detail(piece: BuildingPiece): number {
  const { feature } = piece;
  return (
    (mappedTop(feature) !== undefined ? 4 : 0) +
    (piece.labels.some((label) => label !== 'building') ? 2 : 0) +
    (feature.name !== undefined && feature.name.length > 0 ? 1 : 0)
  );
}

/**
 * Of two copies of one footprint, whether `a` is the one kept. Strict and the same in every tile
 * either copy reaches, so neighbouring tiles keep the same building.
 */
function outranks(
  a: BuildingPiece,
  b: BuildingPiece,
  order: ReadonlyMap<BuildingPiece, number>,
): boolean {
  const byDetail = detail(a) - detail(b);
  if (byDetail !== 0) return byDetail > 0;
  const idA = a.feature.id === undefined ? undefined : String(a.feature.id);
  const idB = b.feature.id === undefined ? undefined : String(b.feature.id);
  if (idA !== undefined && idB !== undefined && idA !== idB) return idA < idB;
  return (order.get(a) ?? 0) < (order.get(b) ?? 0);
}

/** Whether a building inside another is known to stand at least as tall as it. */
function standsAsTall(inner: TerrainBuildingFeature, outer: TerrainBuildingFeature): boolean {
  const innerTop = mappedTop(inner);
  const outerTop = mappedTop(outer);
  return innerTop !== undefined && outerTop !== undefined && innerTop >= outerTop;
}

function difference(
  piece: BuildingPiece,
  children: readonly BuildingPiece[],
): TerrainSemanticPolygon[] | undefined {
  try {
    return polygonClipping
      .difference(
        coordinates(piece.polygon),
        ...children.map((child) => coordinates(child.polygon)),
      )
      .map(semantic);
  } catch {
    return undefined;
  }
}

export function buildingPieces(features: readonly TerrainBuildingFeature[]): BuildingPiece[] {
  const pieces = features.flatMap((feature) => {
    if ((feature.layer ?? 0) < 0) return [];
    return feature.polygons.map(
      (polygon, polygonIndex): BuildingPiece => ({
        feature,
        polygon,
        polygonIndex,
        labels: buildingLabels(feature),
      }),
    );
  });
  // A host's building (a map override) is whole as declared: it adopts no mapped part or building
  // and is not cut into what remains around one.
  const outlines = pieces.filter((piece) => !isPart(piece) && !isMapOverrideFeature(piece.feature));
  const parts = pieces.filter(isPart);
  // Only mapped buildings on the ground nest: an invented house is placed where none is mapped.
  const nestable = new Set(
    outlines.filter(
      (piece) => piece.feature.tags?.['molen:inferred'] === undefined && !isRaised(piece.feature),
    ),
  );
  if (parts.length === 0 && nestable.size < 2) return pieces;
  const order = new Map(pieces.map((piece, index) => [piece, index]));
  const outlineFootprints = outlines.map(footprint);
  const footprintOf = new Map(outlineFootprints.map((item) => [item.piece, item]));
  const partFootprints = parts.map(footprint);
  const near = boundsGrid(outlineFootprints);

  // Bounds alone first: an outline can be a grouping or a copy only where the footprints that may
  // lie in it add up to most of its area. Against any other, only a building known to stand as
  // tall is clipped, which spares a dense tile (Bogotá's merged blocks over mapped houses) the
  // polygon clipping of every overlapping pair.
  const nestableFootprints = outlineFootprints.filter((item) => nestable.has(item.piece));
  const nearChild = boundsGrid([...nestableFootprints, ...partFootprints]);
  const mayGroup = new Set<BuildingPiece>();
  for (const outer of nestableFootprints) {
    const inside = nearChild(outer.bounds).filter(
      (inner) =>
        inner.piece !== outer.piece &&
        inner.area * NESTED_SHARE <= outer.area &&
        boundsOverlapArea(inner.bounds, outer.bounds) >= inner.area * NESTED_SHARE,
    );
    const held = inside.reduce((sum, inner) => sum + inner.area, 0);
    if (held < outer.area * (1 - GROUPING_REMAINDER)) continue;
    // Bounds overstate it among irregular footprints, whose boxes overlap their neighbours': most
    // of the outline's ground must also lie in one of them.
    const samples = samplesIn(outer);
    if (samples.length >= MIN_SAMPLES) {
      const covered = samples.filter((point) =>
        inside.some(
          (inner) => inBounds(point, inner.bounds) && pointInPolygon(point, inner.piece.polygon),
        ),
      ).length;
      if (covered < samples.length * GROUPING_SAMPLE_SHARE) continue;
    }
    mayGroup.add(outer.piece);
  }

  /** The smallest outline holding `share` of a footprint and accepted by `accepts`. */
  const smallestHolder = (
    inner: Footprint,
    share: number,
    worth: (outer: Footprint) => boolean,
    accepts: (outer: Footprint, overlap: number) => boolean,
  ): BuildingPiece | undefined => {
    let holder: Footprint | undefined;
    for (const outer of near(inner.bounds)) {
      if (outer.piece === inner.piece) continue;
      if (outer.area < inner.area * share || outer.area >= (holder?.area ?? Infinity)) continue;
      if (boundsOverlapArea(inner.bounds, outer.bounds) < inner.area * share) continue;
      if (!worth(outer)) continue;
      // Intersection confirms containment, including coincident boundaries and courtyards.
      const overlap = overlapArea(inner.piece.polygon, outer.piece.polygon);
      // A malformed polygon must not discard the source outline.
      if (overlap === undefined || overlap < inner.area * share) continue;
      if (accepts(outer, overlap)) holder = outer;
    }
    return holder?.piece;
  };

  const partsOf = new Map<BuildingPiece, BuildingPiece[]>();
  const nestedIn = new Map<BuildingPiece, BuildingPiece[]>();
  const add = (
    map: Map<BuildingPiece, BuildingPiece[]>,
    key: BuildingPiece,
    value: BuildingPiece,
  ) => map.set(key, [...(map.get(key) ?? []), value]);
  for (const inner of nestableFootprints) {
    const { piece } = inner;
    let samples: TerrainSemanticPoint[] | undefined;
    /** Whether most of the inner footprint's samples lie in an outline (bounds alone overstate). */
    const mostlyIn = (outer: Footprint) => {
      samples ??= samplesIn(inner);
      if (samples.length < MIN_SAMPLES) return true;
      const held = samples.filter((point) => pointInPolygon(point, outer.piece.polygon)).length;
      return held >= samples.length * GROUPING_SAMPLE_SHARE;
    };
    const holder = smallestHolder(
      inner,
      NESTED_SHARE,
      (outer) =>
        nestable.has(outer.piece) &&
        (mayGroup.has(outer.piece) || standsAsTall(piece.feature, outer.piece.feature)) &&
        mostlyIn(outer),
      // One footprint mapped twice: the copy that says more is kept, inside the other.
      (outer, overlap) =>
        overlap < outer.area * NESTED_SHARE || outranks(piece, outer.piece, order),
    );
    if (holder !== undefined) add(nestedIn, holder, piece);
  }
  for (const inner of partFootprints) {
    const part = inner.piece;
    let holder = smallestHolder(
      inner,
      PART_SHARE,
      () => true,
      () => true,
    );
    // A part of a footprint mapped twice belongs to the copy that is kept, the one nested inside.
    for (let steps = 0; holder !== undefined && steps < 8; steps++) {
      const deeper: BuildingPiece | undefined = nestedIn.get(holder)?.find((nested) => {
        const overlap = overlapArea(part.polygon, nested.polygon);
        return overlap !== undefined && overlap >= inner.area * PART_SHARE;
      });
      if (deeper === undefined) break;
      holder = deeper;
    }
    if (holder !== undefined) add(partsOf, holder, part);
  }

  // Which nested buildings each outline takes, and the ground it keeps round its parts.
  const parentOf = new Map<BuildingPiece, BuildingPiece>();
  const remains = new Map<BuildingPiece, TerrainSemanticPolygon[]>();
  for (const outline of new Set([...partsOf.keys(), ...nestedIn.keys()])) {
    const ownParts = partsOf.get(outline) ?? [];
    let taken = ownParts;
    let left: TerrainSemanticPolygon[] | undefined;
    const nested = nestedIn.get(outline) ?? [];
    if (nested.length > 0) {
      const all = [...ownParts, ...nested];
      const allLeft = mayGroup.has(outline) ? difference(outline, all) : undefined;
      const area = footprintOf.get(outline)?.area ?? polygonArea(outline.polygon);
      const leftArea = allLeft?.reduce((sum, polygon) => sum + polygonArea(polygon), 0);
      if (
        allLeft !== undefined &&
        leftArea !== undefined &&
        leftArea <= area * GROUPING_REMAINDER
      ) {
        taken = all;
        left = allLeft;
      } else {
        taken = [
          ...ownParts,
          ...nested.filter((inner) => standsAsTall(inner.feature, outline.feature)),
        ];
      }
    }
    if (taken.length === 0) continue;
    // A malformed polygon must not discard the source outline.
    left ??= difference(outline, taken);
    if (left === undefined) continue;
    for (const child of taken) parentOf.set(child, outline);
    remains.set(outline, left);
  }

  // The ground a piece is fitted to, and the labels it takes, come from the building it is in.
  const ancestors = (piece: BuildingPiece): BuildingPiece[] => {
    const chain: BuildingPiece[] = [];
    let at = parentOf.get(piece);
    while (at !== undefined && at !== piece && !chain.includes(at)) {
      chain.push(at);
      at = parentOf.get(at);
    }
    return chain;
  };
  const generic = (labels: readonly string[]) => labels.length === 1 && labels[0] === 'building';
  for (const child of parentOf.keys()) {
    const chain = ancestors(child);
    child.groundPolygon = chain.at(-1)?.polygon;
    if (generic(child.labels)) {
      const named = chain.find((outline) => !generic(outline.labels));
      if (named !== undefined) child.labels = named.labels;
    }
  }
  return pieces.flatMap((piece): BuildingPiece[] => {
    const left = remains.get(piece);
    if (left === undefined) return [piece];
    const ground = piece.groundPolygon ?? piece.polygon;
    return left.map((polygon, remainder) => ({
      ...piece,
      polygon,
      remainder,
      groundPolygon: ground,
    }));
  });
}
