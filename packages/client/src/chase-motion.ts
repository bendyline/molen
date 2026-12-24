/** How the chase camera stands off its usual place behind a car this frame. */
export interface ChaseMotionPose {
  /** Radians the view swings toward the way the car is sliding, positive to the left. */
  swing: number;
  /** Meters it falls back behind the car (negative: closes up on it). */
  back: number;
}

/** What {@link ChaseMotion} reads of a car's `vehicleState`. */
export interface ChaseMotionState {
  /** Along its heading, m/s; negative backing up. */
  speed: number;
  /** Sideways, m/s, positive to the left. */
  lateralSpeed?: number;
}

/** Share of a slide the camera follows, the slide it ignores and the most it swings, radians. */
const SWING_SHARE = 0.6;
const SWING_FROM = 0.06;
const SWING_MOST = 0.62;
/** Seconds it takes to swing, and to feel the car speed up or slow down. */
const SWING_TIME = 0.24;
const SURGE_TIME = 0.22;
/** Meters it falls back for each m/s² the car gains, and closes up for each it loses. */
const SURGE_GAIN = 0.045;
const SURGE_LOSS = 0.06;
const SURGE_MOST = 0.75;

const clamp = (value: number, most: number): number => Math.max(-most, Math.min(most, value));

/**
 * The chase camera's share in how a car is driven. Bolted to the body, it hid what the car did: a
 * slide looked like the world turning and braking like nothing at all. It swings part of the way
 * round to where a sliding car is going, so the car shows its side; and it falls back as the car
 * pulls away and closes up as it brakes. Driving steadily it stands exactly where it always does.
 *
 * Step it once a frame, or with each frame's ticks, and hand `pose` to `vehicleCameraPose`.
 */
export class ChaseMotion {
  readonly pose: ChaseMotionPose = { swing: 0, back: 0 };
  private rate = 0;
  /** The car's speed as it was about `SURGE_TIME` ago. */
  private trailing: number | undefined;

  /** Move on by `dt` seconds of the car's own time. */
  update(state: ChaseMotionState, dt: number): ChaseMotionPose {
    const speed = Number.isFinite(state.speed) ? state.speed : 0;
    const across = Number.isFinite(state.lateralSpeed) ? (state.lateralSpeed ?? 0) : 0;
    if (this.trailing === undefined) this.trailing = speed;
    if (!(dt > 0)) return this.pose;
    const slide = Math.atan2(across, Math.max(1, speed));
    // Nothing at a crawl or backing up: there is no slide to follow.
    const moving = Math.max(0, Math.min(1, (Math.hypot(speed, across) - 4) / 4));
    const wanted =
      speed < -1
        ? 0
        : clamp(
            Math.sign(slide) * Math.max(0, Math.abs(slide) - SWING_FROM) * SWING_SHARE * moving,
            SWING_MOST,
          );
    // A critically damped spring, stepped finely enough to hold at any frame rate.
    const steps = Math.max(1, Math.ceil(Math.min(dt, 0.25) / (1 / 120)));
    const h = Math.min(dt, 0.25) / steps;
    const stiffness = 2 / SWING_TIME;
    for (let i = 0; i < steps; i++) {
      this.rate +=
        (stiffness * stiffness * (wanted - this.pose.swing) - 2 * stiffness * this.rate) * h;
      this.pose.swing += this.rate * h;
    }
    this.trailing += (speed - this.trailing) * (1 - Math.exp(-dt / SURGE_TIME));
    const gained = (speed - this.trailing) / SURGE_TIME;
    this.pose.back = clamp(gained * (gained > 0 ? SURGE_GAIN : SURGE_LOSS), SURGE_MOST);
    if (Math.abs(this.pose.swing) < 1e-5 && Math.abs(this.rate) < 1e-5) this.pose.swing = 0;
    if (Math.abs(this.pose.back) < 1e-4) this.pose.back = 0;
    return this.pose;
  }

  /** Stand where it always does: another car, or this one put somewhere else. */
  reset(): void {
    this.pose.swing = 0;
    this.pose.back = 0;
    this.rate = 0;
    this.trailing = undefined;
  }
}
