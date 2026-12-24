/**
 * Ground closed to traffic: a street held for a race, a square for a market. A closure is a line
 * and a width on the ground, given by the host (`AmbientHandle.setClosures`), not a set of road
 * ids: the network's edges come and go with the tiles they were read from.
 *
 * Agents keep off it the way they would a real one. None spawn on it, those on it when it closes
 * are taken away, drivers turn off where a junction offers another way, and one whose lane runs
 * into it stops at its edge as at a red light. Pedestrians whose way crosses it wait at the curb.
 *
 * A bridge or a tunnel is closed only where it runs along the line: the freeway over a closed
 * street, or a street under it, stays open.
 */

import { dmath } from '@bendyline/molen-kernel/determinism';
import type { AmbientKind } from '../components';
import type { TransportNetwork } from './network';
import { laneSample, sampleConnector, sampleLaneBody } from './sample';
import type { LaneMovement, LaneSample, TransportEdge, TransportLane } from './types';

/** A strip of ground closed to traffic. */
export interface AmbientClosure {
  /** The middle of the strip, world [x, z] in metres; a single point closes a disc. */
  points: readonly (readonly [number, number])[];
  /** Metres from edge to edge. */
  width: number;
  /** Who keeps off it; default both. */
  kinds?: readonly AmbientClosureKind[];
}

export type AmbientClosureKind = 'car' | 'pedestrian';

/** Metres between the points at which a lane is tested. */
const STEP = 3;
/** A lane that is closed from this near its start is closed to turn into. */
const MOUTH = 4;
/** cos of the most a bridge may turn from the closure's line and still be the closed road. */
const ALONG = 0.8;

interface Segment {
  ax: number;
  az: number;
  dx: number;
  dz: number;
  length: number;
  half: number;
}

interface Strip {
  kinds: ReadonlySet<AmbientKind>;
  segments: readonly Segment[];
  minX: number;
  minZ: number;
  maxX: number;
  maxZ: number;
}

function stripOf(closure: AmbientClosure): Strip | undefined {
  const half = closure.width / 2;
  if (!(half > 0) || closure.points.length === 0) return undefined;
  const segments: Segment[] = [];
  let [minX, minZ, maxX, maxZ] = [Infinity, Infinity, -Infinity, -Infinity];
  closure.points.forEach(([x, z], i) => {
    minX = dmath.min(minX, x - half);
    minZ = dmath.min(minZ, z - half);
    maxX = dmath.max(maxX, x + half);
    maxZ = dmath.max(maxZ, z + half);
    const next = closure.points[i + 1] ?? (closure.points.length === 1 ? [x, z] : undefined);
    if (next === undefined) return;
    const dx = next[0] - x;
    const dz = next[1] - z;
    const length = dmath.hypot(dx, dz);
    segments.push({
      ax: x,
      az: z,
      dx: length > 0 ? dx / length : 0,
      dz: length > 0 ? dz / length : 0,
      length,
      half,
    });
  });
  return {
    kinds: new Set(closure.kinds ?? ['car', 'pedestrian']),
    segments,
    minX,
    minZ,
    maxX,
    maxZ,
  };
}

/** The closures in force, answered per lane and remembered while the network stands. */
export class Closures {
  private readonly strips: readonly Strip[];
  private readonly spans = new Map<
    AmbientKind,
    Map<string, readonly (readonly [number, number])[]>
  >();
  private readonly turns = new Map<AmbientKind, Map<LaneMovement, boolean>>();
  private version = -1;
  private readonly sample: LaneSample = laneSample();

  constructor(
    private readonly net: TransportNetwork,
    closures: readonly AmbientClosure[],
  ) {
    this.strips = closures.map(stripOf).filter((s): s is Strip => s !== undefined);
  }

  get empty(): boolean {
    return this.strips.length === 0;
  }

  /** The stretches of a lane closed to `kind`, as [from, to] along it, in order. */
  closed(kind: AmbientKind, lane: TransportLane): readonly (readonly [number, number])[] {
    this.refresh();
    let known = this.spans.get(kind);
    if (known === undefined) {
      known = new Map();
      this.spans.set(kind, known);
    }
    let spans = known.get(lane.id);
    if (spans === undefined) {
      spans = this.measure(kind, lane);
      known.set(lane.id, spans);
    }
    return spans;
  }

  /** Whether an agent of `kind` at `s` stands on closed ground. */
  holds(kind: AmbientKind, lane: TransportLane, s: number): boolean {
    for (const [from, to] of this.closed(kind, lane)) if (s >= from && s <= to) return true;
    return false;
  }

  /** Where along the lane the next closed stretch begins, at `s` or past it; Infinity for none. */
  ahead(kind: AmbientKind, lane: TransportLane, s: number): number {
    for (const [from] of this.closed(kind, lane)) if (from >= s) return from;
    return Number.POSITIVE_INFINITY;
  }

  /** Whether a movement crosses closed ground, or leads straight onto it. */
  blocks(kind: AmbientKind, move: LaneMovement): boolean {
    this.refresh();
    let known = this.turns.get(kind);
    if (known === undefined) {
      known = new Map();
      this.turns.set(kind, known);
    }
    let blocked = known.get(move);
    if (blocked === undefined) {
      blocked = this.crosses(kind, move);
      known.set(move, blocked);
    }
    return blocked;
  }

  /** The lane with only the ways out that are open; the lane itself where none are, or all. */
  open(kind: AmbientKind, lane: TransportLane): TransportLane {
    const next = lane.next.filter((move) => !this.blocks(kind, move));
    return next.length === 0 || next.length === lane.next.length ? lane : { ...lane, next };
  }

  private refresh(): void {
    if (this.version === this.net.version) return;
    this.version = this.net.version;
    this.spans.clear();
    this.turns.clear();
  }

  private crosses(kind: AmbientKind, move: LaneMovement): boolean {
    const to = this.net.lane(move.to);
    const first = to !== undefined ? this.closed(kind, to)[0] : undefined;
    if (first !== undefined && first[0] < MOUTH) return true;
    const edge = to !== undefined ? this.net.edge(to.edge) : undefined;
    const steps = dmath.max(1, dmath.ceil(move.length / STEP));
    for (let i = 0; i <= steps; i++)
      if (this.inside(kind, sampleConnector(move, i / steps, this.sample), edge)) return true;
    return false;
  }

  private measure(kind: AmbientKind, lane: TransportLane): readonly (readonly [number, number])[] {
    const edge = this.net.edge(lane.edge);
    if (edge === undefined || !this.strips.some((s) => s.kinds.has(kind) && meets(s, edge)))
      return [];
    const steps = dmath.max(1, dmath.ceil(lane.length / STEP));
    const spans: [number, number][] = [];
    let open: [number, number] | undefined;
    for (let i = 0; i <= steps; i++) {
      const s = (lane.length * i) / steps;
      if (!this.inside(kind, sampleLaneBody(lane, edge, s, this.sample, 'plan'), edge)) {
        open = undefined;
        continue;
      }
      if (open === undefined) {
        // From the last point found clear: an agent stops short of the strip, never on it.
        open = [i === 0 ? 0 : (lane.length * (i - 1)) / steps, s];
        spans.push(open);
      } else open[1] = s;
    }
    return spans;
  }

  private inside(kind: AmbientKind, at: LaneSample, edge: TransportEdge | undefined): boolean {
    const raised = edge !== undefined && (edge.bridge || edge.tunnel);
    for (const strip of this.strips) {
      if (!strip.kinds.has(kind)) continue;
      if (at.x < strip.minX || at.x > strip.maxX || at.z < strip.minZ || at.z > strip.maxZ)
        continue;
      for (const g of strip.segments) {
        const rx = at.x - g.ax;
        const rz = at.z - g.az;
        const along = dmath.clamp(rx * g.dx + rz * g.dz, 0, g.length);
        if (dmath.hypot(rx - g.dx * along, rz - g.dz * along) > g.half) continue;
        if (raised && dmath.abs(at.dx * g.dx + at.dz * g.dz) < ALONG) continue;
        return true;
      }
    }
    return false;
  }
}

/** Whether an edge, with the width its lanes and footways take, comes near a strip at all. */
function meets(strip: Strip, edge: TransportEdge): boolean {
  let [minX, minZ, maxX, maxZ] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [x, z] of edge.path.points) {
    minX = dmath.min(minX, x);
    minZ = dmath.min(minZ, z);
    maxX = dmath.max(maxX, x);
    maxZ = dmath.max(maxZ, z);
  }
  const pad = edge.width / 2 + 6;
  return (
    maxX + pad >= strip.minX &&
    minX - pad <= strip.maxX &&
    maxZ + pad >= strip.minZ &&
    minZ - pad <= strip.maxZ
  );
}
