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
 * works the pedals and the wheel. It does not stop for traffic or signals: a host filming a drive
 * picks quiet streets or turns traffic down.
 *
 * In an aircraft the autopilot is the airplane's (`EarthAircraft.engageAutopilot`).
 */

import { LaneFollower, type TransportNetwork } from '@bendyline/molen-ambient/kernel';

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
}

/** The speed a drive holds by default, m/s (about 40 km/h). */
export const DRIVE_AUTOPILOT_SPEED = 11;
/** The steering angle, radians off the nose, that is a full turn of the wheel. */
const FULL_LOCK = 0.55;
/** Meters ahead along the lane the car steers at, at least. */
const AIM_AHEAD = 12;

export class DriveAutopilot {
  private network: TransportNetwork | undefined;
  private follower: LaneFollower | undefined;
  /** The speed to hold, m/s. */
  speed: number = DRIVE_AUTOPILOT_SPEED;

  /** Forget the route: the next step starts from the lane nearest the car. */
  reset(): void {
    this.follower = undefined;
    this.network = undefined;
  }

  /** One frame of driving: see the file comment. */
  step(
    network: TransportNetwork | undefined,
    car: DriveAutopilotCar,
    dt: number,
  ): DriveAutopilotInput {
    if (network !== this.network) {
      this.network = network;
      this.follower =
        network !== undefined
          ? new LaneFollower(network, { class: 'road', prefer: 'straight', lookAhead: AIM_AHEAD })
          : undefined;
    }
    const forward: [number, number] = [Math.sin(car.heading), -Math.cos(car.heading)];
    const step = this.follower?.step(car.x, car.z, dt, forward);
    if (step === undefined) return { throttle: 0, steering: 0, brake: true, driving: false };
    // The aim point, as seen from the car: ahead and to its right.
    const ax = step.x - car.x;
    const az = step.z - car.z;
    const right: [number, number] = [Math.cos(car.heading), Math.sin(car.heading)];
    const angle = Math.atan2(ax * right[0] + az * right[1], ax * forward[0] + az * forward[1]);
    const steering = Math.max(-1, Math.min(1, angle / FULL_LOCK));
    // Slower through a turn: at full lock, about a third of the speed.
    const target = this.speed * Math.max(0.35, 1 - Math.abs(angle) * 1.2);
    const gap = target - car.speed;
    return {
      throttle: Math.max(0, Math.min(1, gap * 0.25)),
      steering,
      brake: gap < -2.5,
      driving: true,
    };
  }
}
