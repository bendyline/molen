/**
 * Mapped pieces that are one building, read from the tile's building requests once each piece has
 * its own: a tower's stages stacked on one another, and the parts of one place of worship.
 *
 * A tower is often mapped as `building:part`s, one a stage, each starting where the one below
 * ends (the Oude Kerk's: a square base to 30 m, octagons to 40 m and 58 m; the Westertoren's
 * five). Generated one by one, each stage was a building of its own: its own roof on top of the
 * stage below's, its own plinth band in the air, its own brick, house windows. Here a stage rests
 * on another when its base meets the other's top and the two share most of the smaller one's
 * plan: a stage set back inside the one below, and as well one reaching past it (the Hawaii State
 * Capitol's office floors over its chambers and columns, a water tower's tank on its shaft). The
 * stages of one stack share their materials and street identity; a stage the stages resting on it
 * cover enough of gets a plain deck in place of a roof (`BuildingStack.capped`); a slender stack is
 * a tower, with tiers of small openings in place of storeys (`BuildingStack.tower`). A stage the
 * map types only as what it is (a `roof`, a `balcony`) never says what the building is.
 *
 * A tower the map does not type (`building:part=yes`) standing against a place of worship is that
 * place's tower: it takes the place's labels and style. The pieces of one place of worship
 * (touching, each labelled one) are built of one material and in one style, the largest one's.
 * Its tower, a slender stack or piece rising over the rest, ends in the region's spire, belfry cap
 * or minaret cone (`towerSpireShare`), and the crowns its use would have generated (a spire tower
 * at one end of the hall, a minaret) are not generated next to it.
 */
import {
  type BuildingCrown,
  type BuildingRequest,
  pointInRing,
  type Vec2,
} from '@bendyline/molen-worldgen/kernel';
import { isShaft, shaftTiers } from './district-heights';
import { isWorship, towerSpireShare } from './worship';

/** A building request as the stacks read it. */
export interface StackCandidate {
  request: BuildingRequest;
  /** Plan area, m². */
  area: number;
  /** A place of worship's religion, from its POI (`worshipCrowns`' word). */
  religion?: string;
  /**
   * The request's `levels` were read back out of its height (`TERRAIN_LEVELS_FROM_HEIGHT_TAG`),
   * not mapped: in a tower they are tiered by height like a count the map leaves out.
   */
  levelsFromHeight?: boolean;
}

export interface StackOptions {
  /** The architectural region a request stands in, for the spire's form. */
  regionOf?: (request: BuildingRequest) => string | undefined;
}

/** A stage's base lies within this of the top of the stage it rests on, m. */
const STAGE_GAP = 1.5;
/** Two stages share this much of the smaller one's plan for one to rest on the other. */
const STAGE_SHARE = 0.5;
/** A plan reaching this far past another's still lies in it (a quantized edge), m. */
const STAGE_REACH = 0.75;
/** Stages resting on this share of a stage's plan cap it: no roof of its own. */
const CAPPED_SHARE = 0.3;
/** Points a side sampled over a plan, to measure what two plans share. */
const SAMPLES = 6;
/** An untyped tower stands within this of the place of worship it belongs to, m. */
const NEIGHBOUR_GAP = 2;
/** Pieces of one place of worship stand within this of one another, m. */
const CLUSTER_GAP = 1;
/** A piece of a place of worship this slender (height over the plan's root) is a tower. */
const TOWER_SLENDERNESS = 2.5;
/** And this compact (a square is 1, a 2:1 oblong 0.94, a 3:1 one 0.87): a wing is no tower. */
const TOWER_COMPACTNESS = 0.92;
/** Crowns a mapped tower stands for: a generated one beside it would be a second tower. */
const TOWER_CROWNS: ReadonlySet<BuildingCrown> = new Set(['spire', 'belfry', 'minaret']);
/** Labels that say nothing of what a building is. */
const GENERIC_LABELS: ReadonlySet<string> = new Set(['building', 'attached', 'inferred']);
/**
 * What a mapped part is (`building:part=*`), not what its building is: such a part takes the
 * building's type from another stage and never gives its own to the rest.
 */
const PART_KINDS: ReadonlySet<string> = new Set([
  'roof',
  'balcony',
  'column',
  'floor',
  'wall',
  'steps',
  'base',
  'canopy',
  'porch',
  'tower',
  'dome',
  'spire',
  'chimney',
]);

interface Piece {
  candidate: StackCandidate;
  request: BuildingRequest;
  bounds: [number, number, number, number];
  base: number;
  top: number | undefined;
  /** Points over its plan, sampled when first asked for. */
  samples?: Vec2[];
}

/** A stack of stages, or a piece standing alone. */
interface Unit {
  /** Bottom up. */
  pieces: Piece[];
  root: Piece;
  top: number;
}

function boundsOf(ring: readonly Vec2[]): [number, number, number, number] {
  let minX = Number.POSITIVE_INFINITY;
  let minZ = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxZ = Number.NEGATIVE_INFINITY;
  for (const [x, z] of ring) {
    minX = Math.min(minX, x);
    minZ = Math.min(minZ, z);
    maxX = Math.max(maxX, x);
    maxZ = Math.max(maxZ, z);
  }
  return [minX, minZ, maxX, maxZ];
}

function boundsMeet(
  a: readonly [number, number, number, number],
  b: readonly [number, number, number, number],
  gap: number,
): boolean {
  return a[0] <= b[2] + gap && a[2] >= b[0] - gap && a[1] <= b[3] + gap && a[3] >= b[1] - gap;
}

/** Distance from a point to a ring's edges. */
function distanceToRing(point: Vec2, ring: readonly Vec2[]): number {
  let best = Number.POSITIVE_INFINITY;
  for (let index = 0; index < ring.length; index++) {
    const a = ring[index] as Vec2;
    const b = ring[(index + 1) % ring.length] as Vec2;
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    const length = dx * dx + dz * dz;
    const t =
      length > 0
        ? Math.max(0, Math.min(1, ((point[0] - a[0]) * dx + (point[1] - a[1]) * dz) / length))
        : 0;
    best = Math.min(best, Math.hypot(point[0] - a[0] - t * dx, point[1] - a[1] - t * dz));
  }
  return best;
}

/** Whether a point lies in a request's plan: in its outline and in none of its holes. */
function inPlan(point: Vec2, request: BuildingRequest): boolean {
  return (
    pointInRing(point, request.outline) &&
    !(request.holes ?? []).some((hole) => pointInRing(point, hole))
  );
}

/** A grid of points over a piece's plan (its first corner when the grid misses a sliver). */
function samplesOf(piece: Piece): Vec2[] {
  if (piece.samples !== undefined) return piece.samples;
  const [minX, minZ, maxX, maxZ] = piece.bounds;
  const points: Vec2[] = [];
  for (let i = 0; i < SAMPLES; i++)
    for (let j = 0; j < SAMPLES; j++) {
      const point: Vec2 = [
        minX + ((i + 0.5) / SAMPLES) * (maxX - minX),
        minZ + ((j + 0.5) / SAMPLES) * (maxZ - minZ),
      ];
      if (inPlan(point, piece.request)) points.push(point);
    }
  if (points.length === 0 && piece.request.outline[0] !== undefined)
    points.push(piece.request.outline[0]);
  piece.samples = points;
  return points;
}

/** The share of `piece`'s plan lying in `other`'s, give or take `STAGE_REACH`. */
function shareIn(piece: Piece, other: Piece): number {
  const samples = samplesOf(piece);
  let inside = 0;
  for (const point of samples)
    if (inPlan(point, other.request) || distanceToRing(point, other.request.outline) <= STAGE_REACH)
      inside++;
  return samples.length > 0 ? inside / samples.length : 0;
}

/** Whether two plans touch or overlap, give or take `gap`. */
function touches(a: Piece, b: Piece, gap: number): boolean {
  if (!boundsMeet(a.bounds, b.bounds, gap)) return false;
  const near = (ring: readonly Vec2[], other: readonly Vec2[]) =>
    ring.some((point) => pointInRing(point, other) || distanceToRing(point, other) <= gap);
  return near(a.request.outline, b.request.outline) || near(b.request.outline, a.request.outline);
}

function perimeter(ring: readonly Vec2[]): number {
  let length = 0;
  for (let index = 0; index < ring.length; index++) {
    const a = ring[index] as Vec2;
    const b = ring[(index + 1) % ring.length] as Vec2;
    length += Math.hypot(b[0] - a[0], b[1] - a[1]);
  }
  return length;
}

/** Whether labels say what a building is: not only that it is one, or what part of one. */
function typed(labels: readonly string[]): boolean {
  return labels.some((label) => !GENERIC_LABELS.has(label) && !PART_KINDS.has(label));
}

/** Whether `upper` rests on `lower`: its base meets the other's top over most of the smaller. */
function restsOn(upper: Piece, lower: Piece): boolean {
  if (lower.top === undefined || lower.base >= upper.base) return false;
  if (Math.abs(lower.top - upper.base) > STAGE_GAP) return false;
  if (!boundsMeet(upper.bounds, lower.bounds, STAGE_REACH)) return false;
  const upperSmaller = upper.candidate.area <= lower.candidate.area;
  return shareIn(upperSmaller ? upper : lower, upperSmaller ? lower : upper) >= STAGE_SHARE;
}

/** The stacks, and every other piece as a unit of one. */
function unitsOf(pieces: readonly Piece[]): Unit[] {
  const parent = pieces.map((_, index) => index);
  const find = (index: number): number => {
    let at = index;
    while (parent[at] !== at) at = parent[at] as number;
    return at;
  };
  const resting = new Map<Piece, Piece[]>();
  pieces.forEach((upper, u) => {
    if (upper.base <= 0 || upper.top === undefined) return;
    pieces.forEach((lower, l) => {
      if (lower === upper || !restsOn(upper, lower)) return;
      resting.set(lower, [...(resting.get(lower) ?? []), upper]);
      parent[find(u)] = find(l);
    });
  });
  const stacks = new Map<number, Piece[]>();
  pieces.forEach((piece, index) => {
    const root = find(index);
    const stack = stacks.get(root);
    if (stack === undefined) stacks.set(root, [piece]);
    else stack.push(piece);
  });
  const units: Unit[] = [];
  for (const stack of stacks.values()) {
    // Bottom up; of the pieces on the lowest ground, the largest is the building's own.
    stack.sort((a, b) => a.base - b.base || b.candidate.area - a.candidate.area);
    const root = stack[0] as Piece;
    let top = root.top ?? 0;
    for (const piece of stack) top = Math.max(top, piece.top ?? 0);
    units.push({ pieces: stack, root, top });
    // A stage is capped by the stages resting on it, when they cover enough of it.
    for (const stage of stack) {
      const uppers = resting.get(stage);
      if (uppers === undefined) continue;
      const samples = samplesOf(stage);
      const covered = samples.filter((point) =>
        uppers.some((upper) => inPlan(point, upper.request)),
      ).length;
      if (covered >= samples.length * CAPPED_SHARE)
        stage.request.stack = { ...stage.request.stack, capped: true };
    }
  }
  return units;
}

/** A unit's tiers: openings every few meters up each piece, unless the map counts its floors. */
function makeTower(unit: Unit): void {
  for (const piece of unit.pieces) {
    piece.request.stack = { ...piece.request.stack, tower: true };
    if (
      (piece.request.levels === undefined || piece.candidate.levelsFromHeight === true) &&
      piece.top !== undefined
    )
      piece.request.levels = shaftTiers(piece.top - piece.base);
  }
}

/** What a piece encloses, m³ (none without a mapped top). */
function volume(piece: Piece): number {
  return piece.top !== undefined ? piece.candidate.area * Math.max(0, piece.top - piece.base) : 0;
}

/** Labels, style and night of `lead` for a piece the map does not type. */
function adopt(piece: Piece, lead: Piece): void {
  const own = piece.request.labels.filter((label) => label !== 'building');
  piece.request.labels = [
    ...lead.request.labels.filter((label) => !GENERIC_LABELS.has(label)),
    ...own.filter((label) => !lead.request.labels.includes(label)),
  ];
  if (lead.request.style !== undefined) piece.request.style = lead.request.style;
  if (lead.request.night !== undefined) piece.request.night = lead.request.night;
  else delete piece.request.night;
  if (lead.candidate.religion !== undefined) piece.candidate.religion = lead.candidate.religion;
}

/** The materials and street of `lead`, for a piece of one building with it. */
function share(piece: Piece, lead: Piece): void {
  piece.request.materialIdentity = lead.request.identity;
  if (lead.request.streetIdentity !== undefined)
    piece.request.streetIdentity = lead.request.streetIdentity;
  else delete piece.request.streetIdentity;
}

/**
 * Joins the pieces of one building among a tile's building requests (see the file comment). The
 * requests change in place; a host's (map override) and an invented building's are not passed.
 */
export function joinBuildingStacks(
  candidates: readonly StackCandidate[],
  options: StackOptions = {},
): void {
  const pieces: Piece[] = candidates.map((candidate) => ({
    candidate,
    request: candidate.request,
    bounds: boundsOf(candidate.request.outline),
    base: Math.max(0, candidate.request.minHeight ?? 0),
    top: candidate.request.height,
  }));
  const raised = pieces.some((piece) => piece.base > 0);
  const worship = pieces.some((piece) => isWorship(piece.request.labels));
  if (!raised && !worship) return;
  const units = unitsOf(pieces);

  // Stacks: one building's materials, its type and style where only some stages say it. Where
  // none does, its style is its largest stage's: a style's rules choose by each stage's own size,
  // and gave the Hawaii State Capitol's stages three styles and three materials between them.
  for (const unit of units) {
    if (unit.pieces.length < 2) continue;
    const lead = unit.pieces.find((piece) => typed(piece.request.labels));
    let main = unit.root;
    for (const piece of unit.pieces) if (volume(piece) > volume(main)) main = piece;
    for (const piece of unit.pieces) {
      share(piece, unit.root);
      if (lead !== undefined) {
        if (piece !== lead && !typed(piece.request.labels)) adopt(piece, lead);
      } else if (main.request.style !== undefined) piece.request.style = main.request.style;
    }
  }

  // A slender stack is a tower, and an untyped one against a place of worship is its tower.
  const worshipPieces = (): Piece[] =>
    pieces.filter((piece) => piece.base === 0 && isWorship(piece.request.labels));
  let places = worshipPieces();
  for (const unit of units) {
    if (!isShaft(unit.top, unit.root.candidate.area)) continue;
    if (!unit.pieces.some((piece) => typed(piece.request.labels))) {
      let place: Piece | undefined;
      for (const other of places)
        if (
          !unit.pieces.includes(other) &&
          (place === undefined || other.candidate.area > place.candidate.area) &&
          touches(unit.root, other, NEIGHBOUR_GAP)
        )
          place = other;
      if (place !== undefined) for (const piece of unit.pieces) adopt(piece, place);
    }
    if (unit.pieces.length > 1 || isWorship(unit.root.request.labels)) makeTower(unit);
  }
  places = worshipPieces();
  if (places.length === 0) return;

  // Places of worship: the touching pieces of each are one building.
  const holy = units.filter((unit) => isWorship(unit.root.request.labels));
  const parent = holy.map((_, index) => index);
  const find = (index: number): number => {
    let at = index;
    while (parent[at] !== at) at = parent[at] as number;
    return at;
  };
  for (let a = 0; a < holy.length; a++)
    for (let b = a + 1; b < holy.length; b++) {
      const ua = holy[a] as Unit;
      const ub = holy[b] as Unit;
      if (find(a) !== find(b) && touches(ua.root, ub.root, CLUSTER_GAP)) parent[find(b)] = find(a);
    }
  const clusters = new Map<number, Unit[]>();
  for (let index = 0; index < holy.length; index++) {
    const root = find(index);
    clusters.set(root, [...(clusters.get(root) ?? []), holy[index] as Unit]);
  }
  for (const cluster of clusters.values()) placeOfWorship(cluster, options);
}

/** One place of worship's pieces: one material and style, its tower's spire, no second tower. */
function placeOfWorship(cluster: readonly Unit[], options: StackOptions): void {
  let lead = cluster[0]?.root as Piece;
  for (const unit of cluster) if (unit.root.candidate.area > lead.candidate.area) lead = unit.root;
  const religion = cluster
    .flatMap((unit) => unit.pieces)
    .find((piece) => piece.candidate.religion !== undefined)?.candidate.religion;
  if (cluster.length > 1)
    for (const unit of cluster)
      for (const piece of unit.pieces) {
        share(piece, lead);
        if (lead.request.style !== undefined) piece.request.style = lead.request.style;
      }
  const leadTop = lead.top ?? 0;
  let towered = false;
  for (const unit of cluster) {
    const { root } = unit;
    const area = root.candidate.area;
    const tower =
      root.request.stack?.tower === true ||
      (unit.root !== lead &&
        unit.top > leadTop &&
        area > 0 &&
        unit.top / Math.sqrt(area) >= TOWER_SLENDERNESS &&
        (4 * area) / (perimeter(root.request.outline) * Math.sqrt(area)) >= TOWER_COMPACTNESS);
    if (!tower) continue;
    towered = true;
    if (root.request.stack?.tower !== true) makeTower(unit);
    // The spire stands on the highest stage nothing stands on.
    let crest: Piece | undefined;
    for (const piece of unit.pieces)
      if (
        piece.top !== undefined &&
        piece.request.stack?.capped !== true &&
        (crest === undefined || piece.top > (crest.top ?? 0))
      )
        crest = piece;
    if (crest?.top === undefined || crest.request.stack?.spire !== undefined) continue;
    const spire = towerSpireShare(
      lead.request.labels,
      religion,
      options.regionOf?.(crest.request),
      Math.sqrt(crest.candidate.area),
      crest.top - crest.base,
      unit.pieces.length === 1,
    );
    if (spire !== undefined) crest.request.stack = { ...crest.request.stack, spire };
  }
  if (!towered) return;
  for (const unit of cluster)
    for (const piece of unit.pieces) {
      const crowns = piece.request.crown?.filter((crown) => !TOWER_CROWNS.has(crown));
      if (crowns === undefined) continue;
      if (crowns.length > 0) piece.request.crown = crowns;
      else delete piece.request.crown;
    }
}
