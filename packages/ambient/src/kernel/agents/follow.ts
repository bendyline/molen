/**
 * Following the network from wherever a body stands: the way on that an ambient pedestrian would
 * take, for a body something else moves (a player's walker on autopilot, a guided walk, a test
 * that walks a town).
 *
 * An ambient agent lives on its lane: its place is a distance along it, and the network carries
 * it. A followed body does not. It has its own feet, its own collision and its own speed, and it
 * may be pushed off the line, held by a kerb or carried away. So a follower keeps no place of its
 * own: each step it finds where the body is along the lane it was last on, and answers with the
 * direction to walk in to stay on the route. What moves the body is the caller's business.
 */

import { dmath } from '@bendyline/molen-kernel/determinism';
import { projectOnPath, type TransportNetwork } from '../graph/network';
import { laneCoordinate, laneEdgeDistance, laneSample } from '../graph/sample';
import type {
  LaneMovement,
  LaneSample,
  TransportClass,
  TransportEdge,
  TransportLane,
} from '../graph/types';
import { chooseNext } from './pose';

export interface LaneFollowerOptions {
  /** The lanes to follow (default `walk`: footways, paths and crossings). */
  class?: TransportClass;
  /** How far from the body, meters, a lane is looked for (default 60). */
  reach?: number;
  /** How far ahead along the route the body is aimed, meters (default 3). */
  lookAhead?: number;
  /**
   * The turn to take wherever a lane's end offers one: `right` walks around a block, `straight`
   * keeps to a street. Where it is not on offer, and by default, the way on is the seeded choice
   * ambient agents make, weighted as theirs is.
   */
  prefer?: 'straight' | 'left' | 'right';
  /** Seeds the choices made where lanes part (default 1): the same seed walks the same route. */
  seed?: number;
  /**
   * Which of a carriageway's lanes to keep to: `nearest` (default) the one the body starts beside
   * and whatever the way on leads to; `curb` the one by the kerb on the driving side (rightmost
   * where traffic keeps right, leftmost where it keeps left), taken at the start and again after
   * every junction. A cyclist keeps to the curb lane, out of the way of faster traffic.
   */
  lanes?: 'nearest' | 'curb';
}

/** Where a followed body should go next. */
export interface LaneFollowerStep {
  /** Unit direction to move in, world X and Z. */
  dx: number;
  dz: number;
  /** The point aimed at, on the route ahead. */
  x: number;
  z: number;
  /** The lane the body is on, and how far along it. */
  lane: string;
  s: number;
  /** The aimed-at lane's own direction of travel at the point aimed at, world X and Z. */
  tx: number;
  tz: number;
  /**
   * The body has made no headway for over a second: something low may be holding it (a kerb, a
   * step), which a hop clears. Held for longer, the follower turns it around.
   */
  blocked: boolean;
  /**
   * The direction is a way round whatever holds the body (to one side of the route, then the
   * other), not the route's own: a caller that faces the body the way it walks keeps facing the
   * route meanwhile.
   */
  around: boolean;
}

/**
 * Headway, meters, that counts as getting somewhere, and how long without it before a body is
 * blocked. Headway is how far along the route the point aimed at is, less how far the body is
 * from it: it grows as the body walks its lane, as it crosses a street to the next one and as it
 * comes to the footway from the middle of a square, and not while it slides along a wall that
 * stands across its way, which is moving and getting nowhere.
 */
const HEADWAY = 0.6;
const BLOCKED_AFTER = 1.2;
/** A fall in headway, meters, that means the body was carried off: it is measured from there. */
const SLIP = 1.5;
/**
 * A gain along its own lane, meters, that counts at once. A body going round something creeps
 * forward as soon as it is past the edge, well before it has made a stride of headway: it is
 * free then, and goes for its route again instead of on to the side.
 */
const CREEP = 0.15;
/**
 * A held body tries a way round before it gives up: from `AROUND_AFTER` seconds without headway
 * it bears right of its route, from `AROUND_OTHER` left for twice as long (back past the line
 * and as far beyond it), and from `AROUND_UNTIL` straight on again. That clears what stands on a
 * footway (a tree, a post, the corner of a building the lane cuts) and not a wall across it.
 */
const AROUND_AFTER = 1;
const AROUND_OTHER = 2.2;
const AROUND_UNTIL = 4.6;
/** The way round bears 75 degrees off the route: mostly sideways, still pressing on. */
const AROUND_COS = 0.25881904510252074;
const AROUND_SIN = 0.9659258262890683;
/** Seconds without headway before the body is sent back the way it came. */
const TURN_BACK_AFTER = 5;
/** Lanes a body was turned back on that are remembered at most. */
const BARRED_LANES = 32;
/** How near a lane's end, meters, the body is taken to have reached it. */
const LANE_END = 0.6;
/** Lanes passed in one step at most: a chain of stubs shorter than a stride. */
const MAX_HOPS = 8;

/**
 * Follows lanes of one class from wherever a body is. Call {@link step} every frame with the
 * body's position; it returns the direction to walk in, or undefined while no lane is in reach
 * (open country, or streets that have not streamed in yet).
 */
export class LaneFollower {
  private readonly network: TransportNetwork;
  private readonly laneClass: TransportClass;
  private readonly reach: number;
  private readonly lookAhead: number;
  private readonly prefer: 'straight' | 'left' | 'right' | undefined;
  private readonly seed: number;
  private readonly curb: boolean;
  private lane: string | undefined;
  private s = 0;
  /** Lanes passed so far: with the seed, what each choice of a way on is made from. */
  private hops = 0;
  /** The lane and the headway along it that the body has to better to be getting somewhere. */
  private markLane: string | undefined;
  private mark = Number.NaN;
  private markS = 0;
  private held = 0;
  /**
   * Lanes the body was turned back on: something stands across them (footways are drawn beside
   * streets, and in an old town the line cuts through a building). Another way is taken where
   * one of them is the way on, so a body does not walk back into the same wall.
   */
  private readonly barred = new Set<string>();
  private readonly sample: LaneSample = laneSample();

  constructor(network: TransportNetwork, options: LaneFollowerOptions = {}) {
    this.network = network;
    this.laneClass = options.class ?? 'walk';
    this.reach = options.reach ?? 60;
    this.lookAhead = options.lookAhead ?? 3;
    this.prefer = options.prefer;
    this.seed = options.seed ?? 1;
    this.curb = options.lanes === 'curb';
  }

  /** Forget the route: the next step starts from the lane nearest the body. */
  reset(): void {
    this.lane = undefined;
    this.s = 0;
    this.held = 0;
    this.markLane = undefined;
    this.mark = Number.NaN;
  }

  /**
   * One step: where the body at (`x`, `z`) should head. `facing` (a direction in X and Z) decides
   * which way a route starts: along the nearest lane if that is the way the body faces, back
   * along it otherwise.
   */
  step(
    x: number,
    z: number,
    dt: number,
    facing?: readonly [number, number],
  ): LaneFollowerStep | undefined {
    const net = this.network;
    let lane = this.lane !== undefined ? net.lane(this.lane) : undefined;
    let edge = lane !== undefined ? net.edge(lane.edge) : undefined;
    // No route yet, or its lane left the network with its tile.
    if (lane === undefined || edge === undefined) {
      this.reset();
      lane = this.kerbward(this.nearest(x, z, facing));
      edge = lane !== undefined ? net.edge(lane.edge) : undefined;
      if (lane === undefined || edge === undefined) return undefined;
      this.lane = lane.id;
      this.s = this.along(lane, edge, x, z);
    } else {
      // A path that doubles back has two nearest points: never jump back along it.
      this.s = dmath.max(this.along(lane, edge, x, z), dmath.min(this.s, lane.length) - 1);
    }

    if (this.held >= TURN_BACK_AFTER) {
      // Something stands across this lane. Back the way it came, and not this way again.
      if (this.barred.size >= BARRED_LANES) this.barred.clear();
      this.barred.add(lane.id);
      const back = this.reverse(lane, edge);
      if (back !== undefined) {
        this.s = dmath.clamp(
          laneCoordinate(back, edge, laneEdgeDistance(lane, edge, this.s)),
          0,
          back.length,
        );
        lane = back;
        this.lane = back.id;
        this.hops++;
      }
      this.markLane = undefined;
      this.held = 0;
    }

    // Past this lane's end: onto the way on, or back along the footway where there is none.
    for (let hop = 0; hop < MAX_HOPS && this.s >= lane.length - LANE_END; hop++) {
      const next = this.kerbward(this.next(lane));
      const nextEdge = next !== undefined ? net.edge(next.edge) : undefined;
      if (next === undefined || nextEdge === undefined) break;
      lane = next;
      edge = nextEdge;
      this.lane = lane.id;
      this.hops++;
      this.s = this.along(lane, edge, x, z);
    }

    // Aim a few steps ahead, around the corner where the lane ends sooner.
    let ahead = this.s + this.lookAhead;
    let target: TransportLane = lane;
    if (ahead > lane.length) {
      const next = this.kerbward(this.next(lane));
      if (next !== undefined) {
        ahead = dmath.min(ahead - lane.length, next.length);
        target = next;
      } else {
        ahead = lane.length;
      }
    }
    const aim = net.sampleLane(target.id, ahead, this.sample);
    if (aim === undefined) return undefined;
    let dx = aim.x - x;
    let dz = aim.z - z;
    const distance = dmath.hypot(dx, dz);
    // Carried far off the route: start again from where the body is now.
    if (distance > this.reach) {
      this.reset();
      return undefined;
    }
    // Headway, by where the body is and not by what it was told.
    const headway = (target === lane ? ahead : lane.length + ahead) - distance;
    if (
      lane.id !== this.markLane ||
      !(headway - this.mark < HEADWAY) ||
      this.s - this.markS >= CREEP
    ) {
      this.markLane = lane.id;
      this.mark = headway;
      this.markS = this.s;
      this.held = 0;
    } else {
      if (headway < this.mark - SLIP) this.mark = headway;
      this.held += dmath.max(0, dt);
    }
    if (distance > 0.2) {
      dx /= distance;
      dz /= distance;
    } else {
      dx = aim.dx;
      dz = aim.dz;
    }
    // Held: a way round, to the right of the route (-dz, dx) and then to the left.
    const around = this.held >= AROUND_AFTER && this.held < AROUND_UNTIL;
    if (around) {
      const side = this.held < AROUND_OTHER ? AROUND_SIN : -AROUND_SIN;
      const ahead = dx;
      dx = ahead * AROUND_COS - dz * side;
      dz = dz * AROUND_COS + ahead * side;
    }
    return {
      dx,
      dz,
      x: aim.x,
      z: aim.z,
      lane: lane.id,
      s: this.s,
      tx: aim.dx,
      tz: aim.dz,
      blocked: this.held >= BLOCKED_AFTER,
      around,
    };
  }

  /**
   * With `lanes: 'curb'`, the lane of the same carriageway (same edge, class and direction) by the
   * kerb on the driving side: the one farthest right of travel where traffic keeps right (lane
   * offsets are positive to the right of travel), farthest left where it keeps left.
   */
  private kerbward(lane: TransportLane | undefined): TransportLane | undefined {
    if (!this.curb || lane === undefined) return lane;
    const edge = this.network.edge(lane.edge);
    if (edge === undefined) return lane;
    const side = edge.drivingSide === 'left' ? -1 : 1;
    let best = lane;
    for (const id of edge.lanes) {
      const candidate = this.network.lane(id);
      if (candidate === undefined || candidate.class !== lane.class || candidate.dir !== lane.dir)
        continue;
      if (candidate.offset * side > best.offset * side) best = candidate;
    }
    return best;
  }

  /** How far along `lane` the point nearest (`x`, `z`) is. */
  private along(lane: TransportLane, edge: TransportEdge, x: number, z: number): number {
    return dmath.clamp(
      laneCoordinate(lane, edge, projectOnPath(edge.path, x, z).d),
      0,
      lane.length,
    );
  }

  /** The lane nearest the body, taken the way the body faces. */
  private nearest(
    x: number,
    z: number,
    facing: readonly [number, number] | undefined,
  ): TransportLane | undefined {
    const net = this.network;
    const hit = net.laneAt(x, z, { class: this.laneClass, radius: this.reach });
    const lane = hit !== undefined ? net.lane(hit.lane) : undefined;
    const edge = lane !== undefined ? net.edge(lane.edge) : undefined;
    if (hit === undefined || lane === undefined || edge === undefined) return undefined;
    if (facing === undefined) return lane;
    const at = net.sampleLane(lane.id, hit.s, this.sample);
    if (at === undefined || at.dx * facing[0] + at.dz * facing[1] >= 0) return lane;
    return this.reverse(lane, edge) ?? lane;
  }

  /** The same footway walked the other way, if the edge has it. */
  private reverse(lane: TransportLane, edge: TransportEdge): TransportLane | undefined {
    let other: TransportLane | undefined;
    for (const id of edge.lanes) {
      const candidate = this.network.lane(id);
      if (candidate === undefined || candidate.class !== lane.class || candidate.dir === lane.dir)
        continue;
      // Offsets are to the right of travel: the same side of the street has the opposite sign.
      if (dmath.abs(candidate.offset + lane.offset) < 0.05) return candidate;
      other ??= candidate;
    }
    return other;
  }

  /**
   * The way on from a lane's end: the preferred turn, else the seeded choice, among the ways the
   * body was not turned back on; a U-turn last.
   */
  private next(lane: TransportLane): TransportLane | undefined {
    const moves = lane.next;
    const edge = this.network.edge(lane.edge);
    const back = edge !== undefined ? this.reverse(lane, edge) : undefined;
    if (moves.length === 0) return back;
    const onward: LaneMovement[] = [];
    let barred = false;
    for (const move of moves) {
      if (move.turn === 'uturn') continue;
      if (this.barred.has(move.to)) {
        barred = true;
        continue;
      }
      if (move.turn === this.prefer) return this.network.lane(move.to);
      onward.push(move);
    }
    if (onward.length === 0 && barred) {
      // Every way on has turned the body back before: back along this footway, where it can.
      const uturn = moves.find((move) => move.turn === 'uturn');
      if (uturn !== undefined) return this.network.lane(uturn.to);
      if (back !== undefined) return back;
    }
    const choice = chooseNext(
      onward.length > 0 ? { ...lane, next: onward } : lane,
      this.seed,
      this.hops,
    );
    return choice !== undefined ? this.network.lane(choice) : undefined;
  }
}
