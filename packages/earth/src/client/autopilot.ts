/**
 * The Earth view's autopilot on foot (`WalkAutopilot`) and at the wheel (`DriveAutopilot`).
 *
 * On foot: the viewer walks the footways by themselves, as the people of the street do, until
 * they take a step of their own.
 *
 * The route is the ambient network's (a `LaneFollower` over its walk lanes), so the viewer walks
 * where the street's own pedestrians walk: along footways and paths and over crossings. It keeps
 * to the street it is on wherever that goes straight on, so a walk left to itself covers ground
 * instead of circling a block. The walker's feet, collision and pace stay the walker's: this only
 * says which way to step. The viewer may look where they like while walking; left alone, the view
 * comes round to the way they are going.
 *
 * At the wheel: the car drives the road lanes by itself, as the street's traffic does (the
 * ambient network's road lanes, keeping to the street it is on where it goes straight on), steering
 * toward a point a little ahead on the lane (pure pursuit, the point farther ahead the faster it
 * goes) and holding a speed, slower through a turn. The car's physics stays the car's: this only
 * works the pedals and the wheel. Given a way to see the traffic (`DriveAutopilotTraffic`), it
 * keeps its distance from the cars ahead in its lane, slowing behind them and stopping where they
 * stop, so it waits in a queue at a red light; it does not see the signals themselves, so first at
 * a red light it drives on.
 *
 * At a boat's helm (`BoatAutopilot`): there are no lanes on water, so it reads the water itself.
 * A few times a second it looks along a fan of ways ahead and takes the one with the most open
 * water in it, leaning to straight on, so it follows the canal, river or channel it is in round
 * its bends and goes straight over a crossing. On a straight reach it keeps to the middle. It
 * slows where the water ahead runs out and, boxed in, stops and turns toward open water. It reads
 * only the drawn water: moored boats, piers and bridge piers are not in it.
 *
 * Given a `route`, the car (or a skier, or a rider) drives that line instead of the lanes, as fast
 * as its bends allow (route-driver.ts).
 *
 * In an aircraft the autopilot is the airplane's (`EarthAircraft.engageAutopilot`).
 */

import { LaneFollower, type TransportNetwork } from '@bendyline/molen-ambient/kernel';
import type { RouteDriver } from './route-driver';

/** What the walker is asked to do this frame, as `WalkController.update` takes it. */
export interface WalkAutopilotInput {
  forward: number;
  right: number;
  jump: boolean;
  /** False while no footway is in reach: the walker stands and waits for one. */
  walking: boolean;
}

/** How fast the view comes round to the way the walker is going, radians a second. */
const TURN_RATE = 1.6;
/** Seconds the view is left where the viewer turned it before it comes round again. */
const LOOK_HOLD = 2.5;

/** An angle brought into -π..π. */
function wrapAngle(angle: number): number {
  const turn = 2 * Math.PI;
  return angle - turn * Math.round(angle / turn);
}

export class WalkAutopilot {
  private network: TransportNetwork | undefined;
  private follower: LaneFollower | undefined;
  /** Seconds since the viewer last turned the view themselves. */
  private sinceLook = LOOK_HOLD;

  /** Forget the route: the next step starts from the footway nearest the walker. */
  reset(): void {
    this.follower = undefined;
    this.network = undefined;
    this.sinceLook = LOOK_HOLD;
  }

  /**
   * One frame of walking. `look.yaw` is the view's heading (it is turned toward the route here,
   * unless the viewer `looked` this frame or a moment ago); the result is in the walker's own
   * terms, forward and right of that heading.
   */
  step(
    network: TransportNetwork | undefined,
    feet: { x: number; z: number },
    look: { yaw: number },
    dt: number,
    looked: boolean,
  ): WalkAutopilotInput {
    // A view rebuilt after a long trip has a new network: the route starts again on it.
    if (network !== this.network) {
      this.network = network;
      this.follower =
        network !== undefined ? new LaneFollower(network, { prefer: 'straight' }) : undefined;
    }
    this.sinceLook = looked ? 0 : this.sinceLook + Math.max(0, dt);
    const step = this.follower?.step(feet.x, feet.z, dt, [Math.cos(look.yaw), Math.sin(look.yaw)]);
    if (step === undefined) return { forward: 0, right: 0, jump: false, walking: false };
    // Stepping round something that holds the walker, the view stays on the route.
    const heading = Math.atan2(step.dz, step.dx);
    if (this.sinceLook >= LOOK_HOLD && !step.around) {
      const off = wrapAngle(heading - look.yaw);
      const most = TURN_RATE * Math.max(0, dt);
      look.yaw += Math.max(-most, Math.min(most, off));
    }
    const cos = Math.cos(look.yaw);
    const sin = Math.sin(look.yaw);
    return {
      forward: step.dx * cos + step.dz * sin,
      right: -step.dx * sin + step.dz * cos,
      // Something low in the way (a kerb, a step): hop it, as a walker would.
      jump: step.blocked,
      walking: true,
    };
  }
}

/** What the car is asked to do this frame, as the drive mode's controls take it. */
export interface DriveAutopilotInput {
  /** 0 to 1. */
  throttle: number;
  /** −1 (left) to 1 (right). */
  steering: number;
  brake: boolean;
  /** False while no road is in reach: the car brakes and waits for one. */
  driving: boolean;
}

/** Where the car is: world X and Z, its compass heading (0 north, π/2 east) and speed (m/s). */
export interface DriveAutopilotCar {
  x: number;
  z: number;
  heading: number;
  speed: number;
  /** Its width, meters (default a car's). */
  width?: number;
  /**
   * A cycle (a bicycle, a scooter): it keeps to the curb lane and rides by the kerb inside it,
   * aims farther ahead and eases its steering. A ridden cycle balances by steering, and the car's
   * brisk steering at the lane's middle set its handlebar weaving and kept it in whatever lane it
   * started beside, the overtaking lane included.
   */
  cycle?: boolean;
}

/** The body the autopilot drives, from a vehicle's spec: its width, and whether it is a cycle. */
export function driveAutopilotBody(
  spec: { width: number; cycle?: unknown } | undefined,
): Pick<DriveAutopilotCar, 'width' | 'cycle'> {
  if (spec === undefined) return {};
  return spec.cycle !== undefined ? { width: spec.width, cycle: true } : { width: spec.width };
}

/** The speed a drive holds by default, m/s (about 40 km/h). */
export const DRIVE_AUTOPILOT_SPEED = 11;
/** The steering angle, radians off the nose, that is a full turn of the wheel. */
const FULL_LOCK = 0.55;
/** Meters ahead along the lane the car steers at, at least. */
const AIM_AHEAD = 12;

/**
 * Whether anything (traffic) stands in the car's way between `near` and `far` meters ahead of its
 * front, across a lane's width.
 */
export type DriveAutopilotTraffic = (near: number, far: number) => boolean;
/** Meters ahead of its front the car stops for, slows to a crawl for, and eases off for. */
const STOP_GAP = 7;
const CRAWL_GAP = 14;
/** A cycle's aim, meters ahead along its lane, at least. */
const CYCLE_AIM_AHEAD = 16;
/** A cycle's steering: the aim angle that is full steering, radians, and the easing, seconds. */
const CYCLE_FULL_LOCK = 0.8;
const CYCLE_STEER_EASE = 0.45;
/** Room a cycle leaves between itself and the lane's kerb-side edge, meters. */
const CYCLE_KERB_ROOM = 0.45;

export class DriveAutopilot {
  private network: TransportNetwork | undefined;
  private follower: LaneFollower | undefined;
  /** Whether the follower was made for a cycle. */
  private cycle = false;
  /** A cycle's eased steering. */
  private steer = 0;
  /** The speed to hold, m/s. */
  speed: number = DRIVE_AUTOPILOT_SPEED;
  /** A line of its own to drive, in place of the lanes. */
  route: RouteDriver | undefined;

  /** Forget the route: the next step starts from the lane nearest the car. */
  reset(): void {
    this.route = undefined;
    this.follower = undefined;
    this.network = undefined;
    this.steer = 0;
  }

  /**
   * Where a cycle aims: the point on its lane moved toward the kerb (right of travel where traffic
   * keeps right), as far as the lane leaves room beside a body `width` wide.
   */
  private kerbside(
    network: TransportNetwork,
    step: { lane: string; x: number; z: number; tx: number; tz: number },
    width: number,
  ): [number, number] {
    const lane = network.lane(step.lane);
    const edge = lane !== undefined ? network.edge(lane.edge) : undefined;
    if (lane === undefined || edge === undefined) return [step.x, step.z];
    let roads = 0;
    for (const id of edge.lanes) if (network.lane(id)?.class === lane.class) roads++;
    const laneWidth = Math.max(2.6, Math.min(4, edge.width / Math.max(1, roads)));
    const shift = Math.max(0, Math.min(1.4, laneWidth / 2 - width / 2 - CYCLE_KERB_ROOM));
    const side = edge.drivingSide === 'left' ? -1 : 1;
    // Right of travel (tx, tz) is (−tz, tx).
    return [step.x - step.tz * shift * side, step.z + step.tx * shift * side];
  }

  /** One frame of driving: see the file comment. */
  step(
    network: TransportNetwork | undefined,
    car: DriveAutopilotCar,
    dt: number,
    traffic?: DriveAutopilotTraffic,
  ): DriveAutopilotInput {
    if (this.route !== undefined) return this.route.step(car, dt);
    const cycle = car.cycle === true;
    if (network !== this.network || cycle !== this.cycle) {
      this.network = network;
      this.cycle = cycle;
      this.steer = 0;
      this.follower =
        network !== undefined
          ? new LaneFollower(network, {
              class: 'road',
              prefer: 'straight',
              lookAhead: cycle ? CYCLE_AIM_AHEAD : AIM_AHEAD,
              ...(cycle ? { lanes: 'curb' as const } : {}),
            })
          : undefined;
    }
    const forward: [number, number] = [Math.sin(car.heading), -Math.cos(car.heading)];
    const step = this.follower?.step(car.x, car.z, dt, forward);
    if (step === undefined || network === undefined)
      return { throttle: 0, steering: 0, brake: true, driving: false };
    // The aim point, as seen from the car: ahead and to its right.
    const [aimX, aimZ] = cycle ? this.kerbside(network, step, car.width ?? 0.7) : [step.x, step.z];
    const ax = aimX - car.x;
    const az = aimZ - car.z;
    const right: [number, number] = [Math.cos(car.heading), Math.sin(car.heading)];
    const angle = Math.atan2(ax * right[0] + az * right[1], ax * forward[0] + az * forward[1]);
    let steering = Math.max(-1, Math.min(1, angle / (cycle ? CYCLE_FULL_LOCK : FULL_LOCK)));
    if (cycle) {
      // Eased: a cycle turns by leaning, and a steering that answered every wobble of the aim
      // made the rider weave.
      this.steer += (steering - this.steer) * (1 - Math.exp(-Math.max(0, dt) / CYCLE_STEER_EASE));
      steering = this.steer;
    }
    // Slower through a turn: at full lock, about a third of the speed.
    let target = this.speed * Math.max(0.35, 1 - Math.abs(angle) * 1.2);
    // Behind traffic: stopped close up, at a crawl a little farther, easing off within the
    // distance it takes to stop from the speed it has.
    if (traffic !== undefined) {
      const ease = Math.max(CRAWL_GAP + 6, car.speed * 2.5);
      if (traffic(0, STOP_GAP)) target = 0;
      else if (traffic(STOP_GAP, CRAWL_GAP)) target = Math.min(target, 2);
      else if (traffic(CRAWL_GAP, ease)) target = Math.min(target, Math.max(4, car.speed * 0.6));
    }
    const gap = target - car.speed;
    return {
      throttle: target === 0 ? 0 : Math.max(0, Math.min(1, gap * 0.25)),
      steering,
      brake: gap < -2.5 || (target === 0 && car.speed > 0.3),
      driving: true,
    };
  }
}

/**
 * The water a boat's autopilot reads, as `EarthWater.sample` answers it: the surface where there
 * is water, `null` on dry land, `undefined` where nothing has streamed yet.
 */
export type BoatAutopilotWater = (x: number, z: number) => { height: number } | null | undefined;

/** Where the boat is (as {@link DriveAutopilotCar}), and how wide it is, meters. */
export interface BoatAutopilotBoat extends DriveAutopilotCar {
  beam?: number;
}

/** The speed a boat holds by default, m/s (about 9 knots). */
export const BOAT_AUTOPILOT_SPEED = 4.5;
/** Seconds between looks at the water ahead. */
const BOAT_SCAN_SECONDS = 0.25;
/** The fan of ways it looks along: this far either side of the bow, in these steps, radians. */
const BOAT_FAN = (95 * Math.PI) / 180;
const BOAT_FAN_STEP = (2.5 * Math.PI) / 180;
/** Meters between the points read along a way, and the side of a cell of the water it remembers. */
const BOAT_STEP = 3;
const BOAT_CELL = 3;
/** What a degree of turn costs a way, meters of open water, and a change of mind. */
const BOAT_TURN_COST = 0.15;
const BOAT_CHANGE_COST = 0.08;
/** The helm angle off the bow, radians, that is full rudder. */
const BOAT_FULL_LOCK = 0.6;
/** Open water shorter than this ahead and the boat is boxed in, meters. */
const BOAT_BOXED = 8;
/** Cells of water remembered before the memory is cleared. */
const BOAT_MEMORY = 40_000;

export class BoatAutopilot {
  /** The speed to hold, m/s. */
  speed: number = BOAT_AUTOPILOT_SPEED;
  /** The compass heading aimed at, from the last look. */
  private aim: number | undefined;
  /** Open water along the aim, meters. */
  private open = Number.POSITIVE_INFINITY;
  private since = Number.POSITIVE_INFINITY;
  private boxed = false;
  /** Water (1) and land (0) by cell: water does not move, and the boat reads the same cells again. */
  private readonly cells = new Map<string, number>();
  private water: BoatAutopilotWater | undefined;

  /** Forget the way and the water: the next step looks again from where the boat is. */
  reset(): void {
    this.aim = undefined;
    this.open = Number.POSITIVE_INFINITY;
    this.since = Number.POSITIVE_INFINITY;
    this.boxed = false;
    this.cells.clear();
  }

  /** One frame at the helm: see the file comment. */
  step(water: BoatAutopilotWater, boat: BoatAutopilotBoat, dt: number): DriveAutopilotInput {
    if (water !== this.water) {
      this.water = water;
      this.cells.clear();
    }
    this.since += Math.max(0, dt);
    if (this.aim === undefined || this.since >= BOAT_SCAN_SECONDS) {
      this.since = 0;
      this.look(boat);
    }
    const aim = this.aim;
    if (aim === undefined) return { throttle: 0, steering: 0, brake: true, driving: false };
    const off = wrapAngle(aim - boat.heading);
    const steering = Math.max(-1, Math.min(1, off / BOAT_FULL_LOCK));
    if (this.boxed) {
      // Stopped, then round toward open water on a little power (the wash turns the hull).
      if (Math.abs(boat.speed) > 0.8) return { throttle: 0, steering, brake: true, driving: true };
      return { throttle: 0.3, steering: Math.sign(off) || 1, brake: false, driving: true };
    }
    // Slower where the open water ahead runs short, and through a turn.
    const room = Math.max(0.3, Math.min(1, this.open / Math.max(20, this.speed * 7)));
    const target = this.speed * room * Math.max(0.4, 1 - Math.abs(off) * 0.9);
    const gap = target - boat.speed;
    return {
      throttle: Math.max(0, Math.min(1, 0.35 + gap * 0.3)),
      steering,
      // A boat has no brakes: this is reverse thrust, for a boat well over its speed.
      brake: gap < -1.5,
      driving: true,
    };
  }

  /**
   * Look along the fan ahead (all round when boxed in) and choose the way: the ray with the most
   * open water for the least turn, then the middle of the open sector around it. The middle of the
   * open sector lies along the channel and toward its middle, so a boat off to one side of a
   * straight reach heads back in, and round a bend it aims round it.
   */
  private look(boat: BoatAutopilotBoat): void {
    const reach = Math.min(120, Math.max(45, Math.abs(boat.speed) * 9 + 30));
    const side = (boat.beam ?? 3) / 2 + 1.5;
    const previous = this.aim !== undefined ? wrapAngle(this.aim - boat.heading) : 0;
    const rays: { angle: number; open: number }[] = [];
    for (let angle = -BOAT_FAN; angle <= BOAT_FAN + 1e-6; angle += BOAT_FAN_STEP)
      rays.push({ angle, open: this.openWater(boat, boat.heading + angle, reach, side) });
    let best = -1;
    let bestScore = Number.NEGATIVE_INFINITY;
    for (const [i, ray] of rays.entries()) {
      const score =
        ray.open -
        BOAT_TURN_COST * Math.abs((ray.angle * 180) / Math.PI) -
        BOAT_CHANGE_COST * Math.abs(((ray.angle - previous) * 180) / Math.PI);
      if (score > bestScore) {
        bestScore = score;
        best = i;
      }
    }
    const chosen = rays[best];
    if (chosen === undefined || chosen.open < BOAT_BOXED) {
      // Nothing ahead: every way round, the most open water first.
      let round: { angle: number; open: number } | undefined;
      for (let angle = -Math.PI; angle < Math.PI; angle += BOAT_FAN_STEP * 2) {
        const open = this.openWater(boat, boat.heading + angle, reach, side);
        if (round === undefined || open > round.open) round = { angle, open };
      }
      if (round === undefined || round.open < BOAT_BOXED) {
        this.aim = undefined;
        this.boxed = false;
        return;
      }
      this.boxed = true;
      this.aim = boat.heading + round.angle;
      this.open = round.open;
      return;
    }
    this.boxed = false;
    let lo = best;
    let hi = best;
    const floor = chosen.open * 0.9;
    while (lo > 0 && (rays[lo - 1]?.open ?? 0) >= floor) lo--;
    while (hi < rays.length - 1 && (rays[hi + 1]?.open ?? 0) >= floor) hi++;
    const angle =
      ((rays[lo] as { angle: number }).angle + (rays[hi] as { angle: number }).angle) / 2;
    this.aim = boat.heading + angle;
    this.open = chosen.open;
  }

  /** Meters of water along `heading` from the boat, `side` meters clear either side of the way. */
  private openWater(boat: BoatAutopilotBoat, heading: number, reach: number, side: number): number {
    const fx = Math.sin(heading);
    const fz = -Math.cos(heading);
    // From a step ahead of the boat's middle: the boat's own spot is water.
    for (let s = BOAT_STEP; s <= reach; s += BOAT_STEP) {
      const x = boat.x + fx * s;
      const z = boat.z + fz * s;
      if (
        !this.wet(x, z) ||
        !this.wet(x + fz * -side, z + fx * side) ||
        !this.wet(x - fz * -side, z - fx * side)
      )
        return Math.max(0, s - BOAT_STEP);
    }
    return reach;
  }

  /** Water at X/Z, remembered by cell; land and water not yet streamed both say no. */
  private wet(x: number, z: number): boolean {
    const ix = Math.floor(x / BOAT_CELL);
    const iz = Math.floor(z / BOAT_CELL);
    const key = `${ix},${iz}`;
    const known = this.cells.get(key);
    if (known !== undefined) return known === 1;
    const sample = this.water?.((ix + 0.5) * BOAT_CELL, (iz + 0.5) * BOAT_CELL);
    if (sample === undefined) return false;
    if (this.cells.size > BOAT_MEMORY) this.cells.clear();
    this.cells.set(key, sample === null ? 0 : 1);
    return sample !== null;
  }
}
