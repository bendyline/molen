/**
 * Map features kept for later, without the arrays of points they were decoded into.
 *
 * A decoded tile holds a town's roads, shores and land cover as an array to every point, 40 to 56
 * bytes for the 16 its two numbers take, and tens of thousands of them a tile. Several systems
 * keep something of every tile in view for a reading that comes seldom or reaches only a few of
 * them: the ground under a wheel, the sound of a place, the streets traffic will want when the
 * observer comes near. Each kept the decoded arrays, a hundred megabytes of heap over a city
 * between them, all of it walked by every full collection.
 *
 * `keepTerrainFeatures` keeps a list of features as its records (the features without their
 * geometry) and the points of them all in a typed array. A reader measures the points where they
 * are (`TerrainPackedLines`), or asks for the features back (`features`): the same numbers in the
 * same order. Lists are kept once, however many systems keep them.
 */
import type {
  TerrainBridgeProfileSample,
  TerrainSemanticLine,
  TerrainSemanticPoint,
  TerrainSemanticPolygon,
} from './semantic-types';

/** Lines or rings as one array of points. */
export class TerrainPackedLines {
  /** Where each line's points end in `points`, counted in points. */
  readonly ends: Uint32Array;
  /** Every line's points in turn, two numbers to a point. */
  readonly points: Float64Array;
  /** Each line's bounds (least u, v, greatest u, v), worked out when first asked for. */
  private boxes: Float64Array | undefined;

  constructor(lines: readonly TerrainSemanticLine[]) {
    let count = 0;
    for (const line of lines) count += line.length;
    this.ends = new Uint32Array(lines.length);
    this.points = new Float64Array(count * 2);
    let at = 0;
    lines.forEach((line, i) => {
      for (const point of line) {
        this.points[at++] = point[0];
        this.points[at++] = point[1];
      }
      this.ends[i] = at / 2;
    });
  }

  get count(): number {
    return this.ends.length;
  }

  /** The first point of line `i`, counted in points: its last is before `ends[i]`. */
  start(i: number): number {
    return i === 0 ? 0 : (this.ends[i - 1] as number);
  }

  /** Bounds of every line, four numbers to a line: an empty line's are infinite, inside out. */
  bounds(): Float64Array {
    if (this.boxes !== undefined) return this.boxes;
    const { ends, points } = this;
    const boxes = new Float64Array(ends.length * 4);
    for (let i = 0, k = 0; i < ends.length; i++) {
      let minU = Infinity,
        minV = Infinity,
        maxU = -Infinity,
        maxV = -Infinity;
      for (const end = ends[i] as number; k < end; k++) {
        const u = points[k * 2] as number,
          v = points[k * 2 + 1] as number;
        if (u < minU) minU = u;
        if (v < minV) minV = v;
        if (u > maxU) maxU = u;
        if (v > maxV) maxV = v;
      }
      boxes[i * 4] = minU;
      boxes[i * 4 + 1] = minV;
      boxes[i * 4 + 2] = maxU;
      boxes[i * 4 + 3] = maxV;
    }
    this.boxes = boxes;
    return boxes;
  }

  /** Distance from a point to line `i`'s bounds: no point of the line is nearer. */
  boundsDistance(i: number, u: number, v: number): number {
    const boxes = this.bounds();
    const du = Math.max((boxes[i * 4] as number) - u, 0, u - (boxes[i * 4 + 2] as number)),
      dv = Math.max((boxes[i * 4 + 1] as number) - v, 0, v - (boxes[i * 4 + 3] as number));
    return Math.sqrt(du * du + dv * dv);
  }

  /** Whether ring `i` goes around a point (even-odd, closed whether or not its ends meet). */
  encloses(i: number, u: number, v: number): boolean {
    const { points } = this;
    const from = this.start(i),
      to = this.ends[i] as number;
    let inside = false;
    for (let k = from, j = to - 1; k < to; j = k++) {
      const au = points[k * 2] as number,
        av = points[k * 2 + 1] as number,
        bu = points[j * 2] as number,
        bv = points[j * 2 + 1] as number;
      if (av > v !== bv > v && u < ((bu - au) * (v - av)) / (bv - av) + au) inside = !inside;
    }
    return inside;
  }

  /** Line `i` as it came. */
  line(i: number): TerrainSemanticLine {
    const { points } = this;
    const from = this.start(i),
      to = this.ends[i] as number;
    const line: TerrainSemanticLine = new Array(to - from);
    for (let k = from; k < to; k++)
      line[k - from] = [points[k * 2] as number, points[k * 2 + 1] as number];
    return line;
  }
}

/** What `keepTerrainFeatures` takes out of a feature: roads, water and land cover have some each. */
export interface TerrainFeatureGeometry {
  lines?: TerrainSemanticLine[];
  polygons?: TerrainSemanticPolygon[];
  bridgeApproachProfile?: TerrainBridgeProfileSample[];
}

/**
 * Numbers to a profile sample: its point, elevation and flatness, and its ground, anchor, bank
 * (x and z) and where its ground is (x and z), each NaN where the sample leaves it out.
 */
export const SAMPLE_STRIDE = 10;

/** A bridge profile's samples as numbers, `SAMPLE_STRIDE` each, put at `at` of `into`. */
export function packBridgeProfile(
  samples: readonly TerrainBridgeProfileSample[],
  into: Float64Array | number[],
  at: number,
): number {
  for (const sample of samples) {
    const { point, elevation, flatness, ground, anchor, bankX, bankZ, anchorX, anchorZ } = sample;
    into[at++] = point[0];
    into[at++] = point[1];
    into[at++] = elevation;
    into[at++] = flatness;
    into[at++] = ground ?? Number.NaN;
    into[at++] = anchor ?? Number.NaN;
    into[at++] = bankX ?? Number.NaN;
    into[at++] = bankZ ?? Number.NaN;
    into[at++] = anchorX ?? Number.NaN;
    into[at++] = anchorZ ?? Number.NaN;
  }
  return at;
}

/** `count` samples `packBridgeProfile` put at `at` of `values`. */
export function unpackBridgeProfile(
  values: Float64Array,
  at: number,
  count: number,
): TerrainBridgeProfileSample[] {
  const samples: TerrainBridgeProfileSample[] = new Array(count);
  for (let i = 0; i < count; i++, at += SAMPLE_STRIDE) {
    const sample: TerrainBridgeProfileSample = {
      point: [values[at] as number, values[at + 1] as number],
      elevation: values[at + 2] as number,
      flatness: values[at + 3] as number,
    };
    const ground = values[at + 4] as number,
      anchor = values[at + 5] as number,
      bankX = values[at + 6] as number,
      bankZ = values[at + 7] as number,
      anchorX = values[at + 8] as number,
      anchorZ = values[at + 9] as number;
    if (!Number.isNaN(ground)) sample.ground = ground;
    if (!Number.isNaN(anchor)) sample.anchor = anchor;
    if (!Number.isNaN(bankX)) sample.bankX = bankX;
    if (!Number.isNaN(bankZ)) sample.bankZ = bankZ;
    if (!Number.isNaN(anchorX)) sample.anchorX = anchorX;
    if (!Number.isNaN(anchorZ)) sample.anchorZ = anchorZ;
    samples[i] = sample;
  }
  return samples;
}

const NONE = Object.freeze([]) as unknown as never[];

/** A list of features kept without its arrays of points: see `keepTerrainFeatures`. */
export class TerrainKeptFeatures<F extends object = TerrainFeatureGeometry> {
  /** The features in order, their lines, polygons and bridge profiles left empty. */
  readonly records: readonly F[];
  /** Every feature's lines in turn, and where each feature's end among them. */
  readonly lines: TerrainPackedLines;
  readonly lineEnds: Uint32Array;
  /**
   * Every polygon's rings in turn, its outline and then its holes; where each polygon's rings end
   * among them, and where each feature's polygons end among those.
   */
  readonly rings: TerrainPackedLines;
  readonly ringEnds: Uint32Array;
  readonly polygonEnds: Uint32Array;
  /** The bridge profiles' samples (`packBridgeProfile`), and where each feature's end, in samples. */
  private readonly profiles: Float64Array | undefined;
  private readonly profileEnds: Uint32Array | undefined;
  /** The list as last answered, or as it came. */
  private live: WeakRef<readonly F[]>;

  /** Use `keepTerrainFeatures`, which keeps a list once. */
  constructor(features: readonly F[]) {
    this.live = new WeakRef(features);
    const lines: TerrainSemanticLine[] = [];
    const rings: TerrainSemanticLine[] = [];
    const ringEnds: number[] = [];
    this.lineEnds = new Uint32Array(features.length);
    this.polygonEnds = new Uint32Array(features.length);
    let samples = 0;
    this.records = features.map((feature, f) => {
      const geometry = feature as TerrainFeatureGeometry;
      const record: TerrainFeatureGeometry = { ...geometry };
      if (geometry.lines !== undefined) {
        for (const line of geometry.lines) lines.push(line);
        record.lines = NONE;
      }
      if (geometry.polygons !== undefined) {
        for (const polygon of geometry.polygons) {
          rings.push(polygon.outer);
          for (const hole of polygon.holes ?? []) rings.push(hole);
          ringEnds.push(rings.length);
        }
        record.polygons = NONE;
      }
      if (geometry.bridgeApproachProfile !== undefined) {
        samples += geometry.bridgeApproachProfile.length;
        record.bridgeApproachProfile = NONE;
      }
      this.lineEnds[f] = lines.length;
      this.polygonEnds[f] = ringEnds.length;
      return record as F;
    });
    this.lines = new TerrainPackedLines(lines);
    this.rings = new TerrainPackedLines(rings);
    this.ringEnds = Uint32Array.from(ringEnds);
    if (samples > 0) {
      const profiles = new Float64Array(samples * SAMPLE_STRIDE);
      const ends = new Uint32Array(features.length);
      let at = 0;
      features.forEach((feature, f) => {
        const profile = (feature as TerrainFeatureGeometry).bridgeApproachProfile;
        if (profile !== undefined) at = packBridgeProfile(profile, profiles, at);
        ends[f] = at / SAMPLE_STRIDE;
      });
      this.profiles = profiles;
      this.profileEnds = ends;
    }
  }

  /**
   * The features themselves: the list that was kept while it lives, else made again with every
   * number as it was. Read-only, like the tile they came in.
   */
  features(): readonly F[] {
    let features = this.live.deref();
    if (features === undefined) {
      features = this.records.map((record, f) => this.whole(record, f));
      this.live = new WeakRef(features);
      lists.set(features, this as unknown as TerrainKeptFeatures<object>);
    }
    return features;
  }

  private whole(record: F, f: number): F {
    const feature: TerrainFeatureGeometry = { ...(record as TerrainFeatureGeometry) };
    if (feature.lines !== undefined) {
      const lines: TerrainSemanticLine[] = [];
      for (let l = before(this.lineEnds, f); l < (this.lineEnds[f] as number); l++)
        lines.push(this.lines.line(l));
      feature.lines = lines;
    }
    if (feature.polygons !== undefined) {
      const polygons: TerrainSemanticPolygon[] = [];
      for (let p = before(this.polygonEnds, f); p < (this.polygonEnds[f] as number); p++) {
        const first = before(this.ringEnds, p);
        const polygon: TerrainSemanticPolygon = { outer: this.rings.line(first) };
        const holes: TerrainSemanticPoint[][] = [];
        for (let r = first + 1; r < (this.ringEnds[p] as number); r++)
          holes.push(this.rings.line(r));
        if (holes.length > 0) polygon.holes = holes;
        polygons.push(polygon);
      }
      feature.polygons = polygons;
    }
    if (feature.bridgeApproachProfile !== undefined) {
      const ends = this.profileEnds;
      const from = ends === undefined ? 0 : before(ends, f);
      feature.bridgeApproachProfile =
        ends === undefined
          ? []
          : unpackBridgeProfile(
              this.profiles as Float64Array,
              from * SAMPLE_STRIDE,
              (ends[f] as number) - from,
            );
    }
    return feature as F;
  }
}

/** Where item `i`'s run begins in a table of ends. */
function before(ends: Uint32Array, i: number): number {
  return i === 0 ? 0 : (ends[i - 1] as number);
}

/** Each list kept so far, for the next system that keeps it. */
const lists = new WeakMap<readonly object[], TerrainKeptFeatures<object>>();

/**
 * Keep `features` (a decoded tile's roads, water or land cover) without their arrays of points:
 * see the module comment. The same list answers the same kept one. Whoever keeps the result does
 * not keep the list, nor the tile it came in.
 */
export function keepTerrainFeatures<F extends object>(
  features: readonly F[],
): TerrainKeptFeatures<F> {
  let kept = lists.get(features);
  if (kept === undefined) {
    kept = new TerrainKeptFeatures<object>(features);
    lists.set(features, kept);
  }
  return kept as unknown as TerrainKeptFeatures<F>;
}
