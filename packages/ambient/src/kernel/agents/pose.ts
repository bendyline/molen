/**
 * Where an agent is on its route, and how its body is posed there.
 *
 * An agent's place is one number, `s` along its lane. A body put at that point and turned to the
 * lane's direction there swings by a whole bend in one tick wherever the direction jumps: where
 * two edges meet end to end, onto a connector that is a straight chord, at a vertex too sharp to
 * round. A body rides its route on two points instead (a car's axles, a rail car's trucks, a
 * walker's stride) and lies along the chord between them, as the Earth view's rail vehicles do.
 * Both points move continuously along the route, so the heading does too.
 */

import { dmath, lookRotation, type Quat } from '@bendyline/molen-kernel/determinism';
import type { AmbientAgentData } from '../components';
import type { TransportNetwork } from '../graph/network';
import {
  type LaneSampleDetail,
  laneSample,
  sampleConnector,
  sampleLaneBody,
} from '../graph/sample';
import type { LaneMovement, LaneSample, TransportEdge, TransportLane } from '../graph/types';
import { unit01 } from '../ids';

/** Lanes a body's leading or trailing point may be carried over before it runs straight on. */
const ROUTE_HOPS = 6;

/**
 * The shortest chord (metres) a heading is taken from. A chord's ends move continuously, so its
 * direction does too however short it gets in a hairpin; switching to the lane's direction any
 * sooner would put back the jump the chord is there to remove.
 */
const MIN_CHORD = 1e-4;

/** Pick the next lane at a lane's end (seeded by the agent and its hop count). */
export function chooseNext(lane: TransportLane, seed: number, hops: number): string | undefined {
  const moves = lane.next;
  if (moves.length === 0) return undefined;
  if (moves.length === 1) return (moves[0] as LaneMovement).to;
  let total = 0;
  for (const move of moves) total += move.weight;
  let target = unit01(seed, 1000 + hops) * total;
  for (const move of moves) {
    target -= move.weight;
    if (target < 0) return move.to;
  }
  return (moves[moves.length - 1] as LaneMovement).to;
}

/** Reject branches narrower/shorter than a vessel before choosing a seeded turn. */
export function chooseVesselNext(
  net: TransportNetwork,
  lane: TransportLane,
  seed: number,
  hops: number,
  width: number,
  length: number,
): string | undefined {
  const next = lane.next.filter((move) => {
    const target = net.lane(move.to);
    const edge = target !== undefined ? net.edge(target.edge) : undefined;
    return (
      edge !== undefined &&
      target !== undefined &&
      width <= edge.width / (edge.oneway ? 1 : 2) &&
      length + 2 < target.length
    );
  });
  return chooseNext({ ...lane, next }, seed, hops);
}

/** A point on a lane, or on the connector `move` onto it where `s` is negative. */
export function sampleOnLane(
  lane: TransportLane,
  edge: TransportEdge,
  move: LaneMovement | undefined,
  s: number,
  out: LaneSample,
  detail: LaneSampleDetail = 'full',
): LaneSample {
  if (s >= 0) return sampleLaneBody(lane, edge, s, out, detail);
  if (move !== undefined && move.length > 0)
    return sampleConnector(move, (s + move.length) / move.length, out);
  return sampleLaneBody(lane, edge, 0, out, detail);
}

/** Where an agent is: its lane body, or the connector curve into its lane. */
export function agentSample(
  net: TransportNetwork,
  agent: Readonly<AmbientAgentData>,
  out: LaneSample,
): LaneSample | undefined {
  if (agent.air !== undefined) {
    const air = agent.air;
    const t = air.length > 0 ? dmath.clamp(agent.s / air.length, 0, 1) : 0;
    out.x = air.x + air.dx * agent.s;
    out.z = air.z + air.dz * agent.s;
    out.y = air.y0 + (air.y1 - air.y0) * t;
    out.dx = air.dx;
    out.dz = air.dz;
    out.grade = air.length > 0 ? (air.y1 - air.y0) / air.length : 0;
    return out;
  }
  const lane = net.lane(agent.lane);
  if (lane === undefined) return undefined;
  const edge = net.edge(lane.edge);
  if (edge === undefined) return undefined;
  return sampleOnLane(lane, edge, net.movement(agent.prev, agent.lane), agent.s, out);
}

/** Rotation for an agent facing along a sample (with pitch unless flat). */
export function agentRotation(sample: LaneSample, pitch: boolean): Quat {
  return lookRotation([sample.dx, pitch ? sample.grade : 0, sample.dz]);
}

/** Carry a sample `distance` metres along its own direction (back along it when negative). */
function carry(sample: LaneSample, distance: number): LaneSample {
  sample.x += sample.dx * distance;
  sample.z += sample.dz * distance;
  sample.y += sample.grade * distance;
  return sample;
}

/**
 * Whether a body's leading and trailing points are carried through `move`. A turn back the way it
 * came is followed by a road vehicle or a walker, round a connector with room to swing in. One
 * that reverses where it stands would be drawn short of its lane's end by half its length, as
 * would a ferry at its berth, and a train turns round by renaming its ends.
 */
function followsMovement(agent: Readonly<AmbientAgentData>, move: LaneMovement): boolean {
  if (move.turn !== 'uturn') return true;
  if (agent.kind !== 'car' && agent.kind !== 'pedestrian') return false;
  return move.length > bodyReach(agent) / 2;
}

/**
 * The point of an agent's route at lane coordinate `s` of its current lane, where `s` may run off
 * either end: past the end onto the connector and lane the agent takes next (and the ones it will
 * choose after), before the start back over the connector and lanes it came along (one lane for
 * most agents, a train's whole trail). Where the route is not known it runs straight on (and
 * level, unless `detail` asks for the lane's grade).
 */
export function routeSample(
  net: TransportNetwork,
  agent: Readonly<AmbientAgentData>,
  s: number,
  out: LaneSample,
  detail: LaneSampleDetail = 'full',
): LaneSample | undefined {
  let lane = net.lane(agent.lane);
  let edge = lane !== undefined ? net.edge(lane.edge) : undefined;
  if (lane === undefined || edge === undefined) return undefined;
  let at = s;
  if (at > lane.length) {
    let prev = agent.prev;
    let next = agent.next;
    let hops = agent.hops;
    for (let guard = 0; guard < ROUTE_HOPS && at > lane.length; guard++) {
      const move = next !== undefined ? net.movement(lane.id, next) : undefined;
      const onward = next !== undefined ? net.lane(next) : undefined;
      const onwardEdge = onward !== undefined ? net.edge(onward.edge) : undefined;
      if (
        move === undefined ||
        onward === undefined ||
        onwardEdge === undefined ||
        !followsMovement(agent, move)
      )
        break;
      at = at - lane.length - move.length;
      prev = lane.id;
      lane = onward;
      edge = onwardEdge;
      hops += 1;
      next =
        agent.kind === 'boat'
          ? chooseVesselNext(net, lane, agent.seed, hops, agent.width, agent.length)
          : chooseNext(lane, agent.seed, hops);
    }
    if (at > lane.length)
      return carry(sampleLaneBody(lane, edge, lane.length, out, detail), at - lane.length);
    return sampleOnLane(lane, edge, net.movement(prev, lane.id), at, out, detail);
  }
  let before = agent.prev;
  let move = net.movement(before, lane.id);
  for (let hop = 1; hop <= ROUTE_HOPS; hop++) {
    const floor = move !== undefined ? -move.length : 0;
    if (at >= floor) break;
    const back = before !== undefined ? net.lane(before) : undefined;
    const backEdge = back !== undefined ? net.edge(back.edge) : undefined;
    if (
      move === undefined ||
      back === undefined ||
      backEdge === undefined ||
      !followsMovement(agent, move)
    )
      return carry(sampleOnLane(lane, edge, move, floor, out, detail), at - floor);
    at = back.length + (at - floor);
    lane = back;
    edge = backEdge;
    before = agent.trail?.[hop];
    move = net.movement(before, lane.id);
  }
  return sampleOnLane(lane, edge, move, at, out, detail);
}

/**
 * Half the distance between the two points a body rides its route on: a road vehicle's axles (a
 * wheelbase is about 0.6 of a car's or a bus's length), a rail car's truck centres, a hull's
 * length between its quarters, a walker's stride. 0 for a body that takes its lane's own
 * direction (aircraft, on a straight corridor).
 */
export function bodyReach(agent: Readonly<AmbientAgentData>): number {
  switch (agent.kind) {
    case 'car':
    case 'boat':
      return agent.length * 0.3;
    case 'train':
      return agent.length * 0.35;
    case 'pedestrian':
      return 0.4;
    default:
      return 0;
  }
}

/** How far behind its lead's centre a train car's own centre rides. */
export function consistOffset(
  car: Readonly<AmbientAgentData>,
  lead: Readonly<AmbientAgentData>,
): number {
  return car.offset ?? ((car.length + lead.length) / 2 + 1) * (car.carIndex ?? 1);
}

const front: LaneSample = laneSample();
const rear: LaneSample = laneSample();

/**
 * An agent's drawn pose: midway between the two points its body rides the route on, facing from
 * the rear one to the front one, pitched to the slope between them. A train car's points are
 * measured back from its `lead` (the car itself does not know the route ahead of it); without
 * one, and for bodies with no reach, this is {@link agentSample}.
 */
export function agentPose(
  net: TransportNetwork,
  agent: Readonly<AmbientAgentData>,
  out: LaneSample,
  lead?: Readonly<AmbientAgentData>,
): LaneSample | undefined {
  const reach = agent.air === undefined ? bodyReach(agent) : 0;
  const rider = agent.consist === undefined ? agent : lead;
  if (reach <= 0 || rider === undefined) return agentSample(net, agent, out);
  const centre = rider === agent ? agent.s : rider.s - consistOffset(agent, rider);
  if (
    routeSample(net, rider, centre + reach, front, 'point') === undefined ||
    routeSample(net, rider, centre - reach, rear, 'point') === undefined
  )
    return agentSample(net, agent, out);
  const dx = front.x - rear.x;
  const dz = front.z - rear.z;
  const span = dmath.hypot(dx, dz);
  if (span < MIN_CHORD) {
    // The two points coincide only where a route doubles back on itself exactly. The chord has
    // no direction there: take the lane's, and still stand between the points.
    if (agentSample(net, agent, out) === undefined) return undefined;
  } else {
    out.dx = dx / span;
    out.dz = dz / span;
    out.grade = (front.y - rear.y) / dmath.max(span, reach);
  }
  out.x = (front.x + rear.x) / 2;
  out.y = (front.y + rear.y) / 2;
  out.z = (front.z + rear.z) / 2;
  return out;
}
