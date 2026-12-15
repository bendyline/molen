/**
 * Spatially reconcile stock Protomaps buildings that stand on the same ground. The basemap carries
 * no parent relation IDs, so what belongs to what is read from the footprints:
 *
 * - A `building_part` belongs to the smallest outline that holds all of it. A part of unknown height
 *   on the ground is an outline too, of the smaller parts lying mostly in it: maps name sections of
 *   a building this way round their measured wings (Amsterdam Centraal's "Cuypersgebouw", "De Oost"
 *   and "Koningspaviljoen", each a `building:part` with a name and no height, and some wings drawn
 *   a little past the section's edge). Drawn whole at a guessed height, such a section stood in the
 *   plane of its parts' walls and z-fought along them.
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
 *
 * Parts overlap one another too. A stepped or lobed tower is often mapped as parts that all stand
 * on the ground, each tier drawn whole inside the one below it (a terraced block in central Seattle
 * is six parts, 0-23 m up to 0-38 m, each inside the last), and wherever two are flush their walls
 * and window grids stand in one plane from the ground up and z-fight. A part or mapped outline
 * whose heights lie within a part's (it starts no lower and ends no higher) leaves the ground they
 * share to that part and keeps what lies outside it, as a `remainder` of its own
 * (`cutCoveredPieces`). So does an outline of unknown height, which would otherwise be drawn to a
 * guessed height through a part rising from its ground.
 *
 * An outline whose ground is mostly its parts (`PARTS_SHARE`, counting parts that reach past it)
 * is all parts: it leaves every one of them its ground, a lower one's too, and what it keeps round
 * them stands no taller than the lowest (`ceiling`), under their labels when it has none of its own
 * (`settledOutlines`). Drawn at the outline's own height, that misfit stood as a block over the
 * parts' low roofs.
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
  /**
   * The most a remainder may be drawn to, in meters: what an outline mostly covered by its parts
   * leaves round them stands no taller than the lowest of them (see the file comment).
   */
  ceiling?: number;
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
/**
 * A piece left of a covered part narrower than this share of the part's own width is a sliver
 * between nearly flush edges (vertices a tile quantum apart), not ground of its own: a wall a
 * hand's breadth in front of the covering part's, which is dropped rather than built.
 */
const SLIVER_SHARE = 0.05;
/**
 * Share of an outline's ground its parts take for it to be all parts: the parts say what stands on
 * it, and what they leave is the outline's misfit (an outline and its parts drawn from different
 * sources) or a low annex.
 */
const PARTS_SHARE = 0.75;
/** A part with this share of its plan in an outline is one of its parts, for its height. */
const OWN_PART_SHARE = 0.5;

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

/**
 * Whether the part `cover`'s volume holds `piece`'s wherever their footprints meet: both heights
 * are mapped and `cover` starts no higher and ends no lower. Of two parts spanning the same
 * heights, the one that outranks the other covers it, so exactly one of them keeps the ground they
 * share, the same one in every tile; a part spanning an outline's heights always covers it. An
 * outline of unknown height (a section among them) is covered by any part rising from its ground.
 */
function covers(
  cover: BuildingPiece,
  piece: BuildingPiece,
  order: ReadonlyMap<BuildingPiece, number>,
  sections: ReadonlySet<TerrainBuildingFeature>,
  settled: Settled,
): boolean {
  const top = mappedTop(piece.feature);
  const coverTop = mappedTop(cover.feature);
  if (coverTop === undefined) return false;
  const bottom = piece.feature.minHeight ?? 0;
  const coverBottom = cover.feature.minHeight ?? 0;
  // An outline that is all parts leaves every part its ground, a lower one's too.
  if (!isPart(piece) && settlementOf(settled, piece) !== undefined) return coverBottom <= bottom;
  // An outline of unknown height would be drawn to a guessed one: a part rising from its ground
  // says what stands there. A part of unknown height that is no section is left as mapped.
  if (top === undefined)
    return (!isPart(piece) || sections.has(piece.feature)) && coverBottom <= bottom;
  if (coverBottom > bottom || coverTop < top) return false;
  if (coverBottom < bottom || coverTop > top) return true;
  return !isPart(piece) || outranks(cover, piece, order);
}

/** Twice the area over the perimeter: a strip's width, a square's half side. */
function width(polygon: TerrainSemanticPolygon, area = polygonArea(polygon)): number {
  let perimeter = 0;
  for (const ring of [polygon.outer, ...(polygon.holes ?? [])])
    for (let index = 0; index < ring.length; index++) {
      const a = ring[index] as TerrainSemanticPoint;
      const b = ring[(index + 1) % ring.length] as TerrainSemanticPoint;
      perimeter += Math.hypot(b[0] - a[0], b[1] - a[1]);
    }
  return perimeter > 0 ? (2 * area) / perimeter : 0;
}

/**
 * Pieces drawn inside mapped parts (see the file comment): each covered by parts keeps only the
 * ground outside them, as remainders fitted to the ground it was fitted to before. A piece they
 * cover whole is dropped; one they only touch stays as mapped, identity and all. Parts cover other
 * parts, and also a mapped outline on the ground that did not adopt them (a part reaching past it
 * by more than `PART_SHARE` allows, as generalized footprints often do), whether or not its height
 * is mapped; an outline never cuts a part, whose footprint is the more exact of the two.
 */
function cutCoveredPieces(
  pieces: BuildingPiece[],
  order: ReadonlyMap<BuildingPiece, number>,
  sections: ReadonlySet<TerrainBuildingFeature>,
  settled: Settled,
): BuildingPiece[] {
  const measured = (piece: BuildingPiece) =>
    !isMapOverrideFeature(piece.feature) && mappedTop(piece.feature) !== undefined;
  const parts = pieces.filter((piece) => isPart(piece) && measured(piece)).map(footprint);
  if (parts.length === 0) return pieces;
  // Remainders of an outline already cut round its own parts too: a part of the same height that
  // reaches past it is not one of them, and it put a second roof on the remainder's.
  const outlines = pieces
    .filter(
      (piece) =>
        (!isPart(piece) || sections.has(piece.feature)) &&
        !isMapOverrideFeature(piece.feature) &&
        !isRaised(piece.feature) &&
        piece.feature.tags?.['molen:inferred'] === undefined,
    )
    .map(footprint);
  const near = boundsGrid(parts);
  const left = new Map<BuildingPiece, TerrainSemanticPolygon[]>();
  for (const item of [...parts, ...outlines]) {
    const covering = near(item.bounds).filter(
      (other) =>
        other.piece !== item.piece &&
        boundsOverlapArea(other.bounds, item.bounds) > 0 &&
        covers(other.piece, item.piece, order, sections, settled),
    );
    if (covering.length === 0) continue;
    // A malformed polygon must not discard the piece.
    const outside = difference(
      item.piece,
      covering.map((other) => other.piece),
    );
    if (outside === undefined) continue;
    const minWidth = width(item.piece.polygon, item.area) * SLIVER_SHARE;
    const kept = outside.filter((polygon) => width(polygon) >= minWidth);
    const keptArea = kept.reduce((sum, polygon) => sum + polygonArea(polygon), 0);
    if (keptArea >= item.area * PART_SHARE) continue;
    left.set(item.piece, kept);
  }
  if (left.size === 0) return pieces;
  // A remainder cut again: the remainders of its footprint (feature and polygon) are numbered
  // afresh, so each keeps an identity of its own.
  const renumber = new Map<TerrainBuildingFeature, Map<number, number>>();
  const result = pieces.flatMap((piece): BuildingPiece[] => {
    const outside = left.get(piece);
    if (outside === undefined) return [piece];
    if (piece.remainder !== undefined) {
      const polygons = renumber.get(piece.feature) ?? new Map<number, number>();
      polygons.set(piece.polygonIndex, 0);
      renumber.set(piece.feature, polygons);
    }
    const ground = piece.groundPolygon ?? piece.polygon;
    return outside.map((polygon, remainder) => ({
      ...piece,
      polygon,
      remainder,
      groundPolygon: ground,
    }));
  });
  if (renumber.size === 0) return result;
  return result.map((piece) => {
    const next = renumber.get(piece.feature);
    const remainder = next?.get(piece.polygonIndex);
    if (next === undefined || remainder === undefined || piece.remainder === undefined)
      return piece;
    next.set(piece.polygonIndex, remainder + 1);
    return remainder === piece.remainder ? piece : { ...piece, remainder };
  });
}

/** What an outline that is all parts keeps: how tall it stands at most, and the parts' labels. */
interface Settlement {
  ceiling: number;
  labels: string[];
}

/** Outlines that are all parts, by feature and polygon. */
type Settled = ReadonlyMap<TerrainBuildingFeature, ReadonlyMap<number, Settlement>>;

function settlementOf(settled: Settled, piece: BuildingPiece): Settlement | undefined {
  return settled.get(piece.feature)?.get(piece.polygonIndex);
}

/**
 * The outlines on the ground whose parts take `PARTS_SHARE` of their ground, by the parts lying
 * mostly in them (adopted or reaching past them): what those leave stands no taller than the
 * lowest of them, under their labels when the outline has none of its own. The Westerkerk's
 * outline (35.2 m, untyped) and its parts (a 15 m hall reaching a few meters past it, the nave
 * and transepts to 34 m) were drawn on different nodes: the hall was no part of it, and what the
 * outline kept round the tall parts stood as a 35 m block over the hall's aisles.
 */
function settledOutlines(pieces: readonly BuildingPiece[]): Settled {
  const parts = pieces
    .filter(
      (piece) =>
        isPart(piece) &&
        !isRaised(piece.feature) &&
        !isMapOverrideFeature(piece.feature) &&
        mappedTop(piece.feature) !== undefined,
    )
    .map(footprint);
  const settled = new Map<TerrainBuildingFeature, Map<number, Settlement>>();
  if (parts.length === 0) return settled;
  const near = boundsGrid(parts);
  for (const piece of pieces) {
    const { feature } = piece;
    if (
      isPart(piece) ||
      isRaised(feature) ||
      isMapOverrideFeature(feature) ||
      feature.tags?.['molen:inferred'] !== undefined
    )
      continue;
    const outline = footprint(piece);
    // Bounds first: they overstate what lies in the outline, so too little there is too little.
    const candidates = near(outline.bounds).filter(
      (part) => boundsOverlapArea(part.bounds, outline.bounds) >= part.area * OWN_PART_SHARE,
    );
    if (candidates.reduce((sum, part) => sum + part.area, 0) < outline.area * PARTS_SHARE) continue;
    const own: { part: Footprint; overlap: number }[] = [];
    for (const part of candidates) {
      const overlap = overlapArea(part.piece.polygon, piece.polygon);
      if (overlap !== undefined && overlap >= part.area * OWN_PART_SHARE)
        own.push({ part, overlap });
    }
    if (own.reduce((sum, { overlap }) => sum + overlap, 0) < outline.area * PARTS_SHARE) continue;
    // Parts overlap one another: what they take together is the share that counts.
    let taken: number;
    try {
      taken = polygonClipping
        .intersection(
          coordinates(piece.polygon),
          polygonClipping.union(
            ...(own.map(({ part }) => coordinates(part.piece.polygon)) as [Polygon, ...Polygon[]]),
          ),
        )
        .reduce((sum, polygon) => sum + polygonArea(semantic(polygon)), 0);
    } catch {
      continue;
    }
    if (taken < outline.area * PARTS_SHARE) continue;
    let ceiling = Number.POSITIVE_INFINITY;
    let widest = own[0];
    for (const entry of own) {
      ceiling = Math.min(ceiling, mappedTop(entry.part.piece.feature) ?? ceiling);
      if (widest === undefined || entry.overlap > widest.overlap) widest = entry;
    }
    const top = mappedTop(feature);
    const labels =
      piece.labels.length === 1 && piece.labels[0] === 'building' && widest !== undefined
        ? widest.part.piece.labels
        : piece.labels;
    const polygons = settled.get(feature) ?? new Map<number, Settlement>();
    polygons.set(piece.polygonIndex, {
      ceiling: top !== undefined ? Math.min(top, ceiling) : ceiling,
      labels,
    });
    settled.set(feature, polygons);
  }
  return settled;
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
  // A part of unknown height on the ground says nothing of its own volume: the parts lying in it
  // are its parts, and it is their outline (see the file comment).
  const groupingParts = partFootprints.filter(
    (item) =>
      !isMapOverrideFeature(item.piece.feature) &&
      !isRaised(item.piece.feature) &&
      mappedTop(item.piece.feature) === undefined,
  );
  const groupingAreas = new Map(groupingParts.map((item) => [item.piece, item.area]));
  const nearGrouping = groupingParts.length > 0 ? boundsGrid(groupingParts) : () => [];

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

  /** The smallest outline (of `among`) holding `share` of a footprint and accepted by `accepts`. */
  const smallestHolder = (
    inner: Footprint,
    share: number,
    worth: (outer: Footprint) => boolean,
    accepts: (outer: Footprint, overlap: number) => boolean,
    among: (bounds: Bounds) => Footprint[] = near,
  ): BuildingPiece | undefined => {
    let holder: Footprint | undefined;
    for (const outer of among(inner.bounds)) {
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
  const areaOf = (piece: BuildingPiece) =>
    footprintOf.get(piece)?.area ?? groupingAreas.get(piece) ?? polygonArea(piece.polygon);
  for (const inner of partFootprints) {
    const part = inner.piece;
    let holder = smallestHolder(
      inner,
      PART_SHARE,
      () => true,
      () => true,
    );
    // A section's parts are often drawn a little past its edge: most of a part is enough. A part
    // holds only parts smaller than itself, so of two copies neither holds the other.
    const section =
      groupingParts.length === 0
        ? undefined
        : smallestHolder(
            inner,
            NESTED_SHARE,
            (outer) => outer.area > inner.area,
            () => true,
            nearGrouping,
          );
    if (section !== undefined && (holder === undefined || areaOf(section) < areaOf(holder)))
      holder = section;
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
    // What a section's parts leave of it would stand to a guessed height. When they leave it next
    // to nothing (strips between wings drawn on slightly different nodes) it is all its parts;
    // otherwise its slivers go, as `cutCoveredPieces` drops a covered part's.
    if (isPart(outline)) {
      const area = groupingAreas.get(outline) ?? polygonArea(outline.polygon);
      const leftArea = left.reduce((sum, polygon) => sum + polygonArea(polygon), 0);
      const minWidth = width(outline.polygon, area) * SLIVER_SHARE;
      left =
        leftArea <= area * GROUPING_REMAINDER
          ? []
          : left.filter((polygon) => width(polygon) >= minWidth);
    }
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
  const reconciled = pieces.flatMap((piece): BuildingPiece[] => {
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
  // Last, so each outline's remainder above was cut from its parts' whole footprints.
  // The parts of unknown height that hold parts: sections, cut like outlines.
  const sections = new Set(
    [...partsOf.keys()].filter((holder) => isPart(holder)).map((holder) => holder.feature),
  );
  const settled = settledOutlines(pieces);
  const cut = cutCoveredPieces(reconciled, order, sections, settled);
  if (settled.size === 0) return cut;
  return cut.map((piece) => {
    const settlement = isPart(piece) ? undefined : settlementOf(settled, piece);
    if (settlement === undefined) return piece;
    return { ...piece, labels: settlement.labels, ceiling: settlement.ceiling };
  });
}
