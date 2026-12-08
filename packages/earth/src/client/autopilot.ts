/**
 * The Earth view's autopilot on foot: the viewer walks the footways by themselves, as the people
 * of the street do, until they take a step of their own.
 *
 * The route is the ambient network's (a `LaneFollower` over its walk lanes), so the viewer walks
 * where the street's own pedestrians walk: along footways and paths and over crossings. It keeps
 * to the street it is on wherever that goes straight on, so a walk left to itself covers ground
 * instead of circling a block. The walker's feet, collision and pace stay the walker's: this only
 * says which way to step. The viewer may look where they like while walking; left alone, the view
 * comes round to the way they are going.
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
