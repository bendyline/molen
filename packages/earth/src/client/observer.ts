// The observer camera: the Earth view's `observe` mode, a camera a host moves from outside the
// view (a connected flight or driving simulator, a phone's location, a recorded track). The host
// feeds poses (`EarthView.observer.set`) as they come, a few times a second or less; the rig
// carries the camera on between them along the fed velocity (dead reckoning, at most
// OBSERVER_EXTRAPOLATE_S past a feed), eases out the difference a new feed makes instead of jumping
// to it (OBSERVER_SETTLE_S), and cuts when a feed lands farther than OBSERVER_CUT_M from where the
// camera is (a new flight, a teleport). There is no walker, avatar, vehicle or collision: only
// the ground, which the camera never goes below. The viewer may turn their head: a drag turns the
// view from the fed heading and pitch (`look`), and `recenter` turns it back.
//
// Feeds are kept in geographic terms and projected every frame, so they survive the view
// re-anchoring its metric frame under a long trip.
//
// Pure: no three.js, no DOM. The view supplies the projection and the ground (ObserverEnvironment).

/** One pose a host feeds the observer camera. Angles are radians; headings are compass bearings. */
export interface EarthObserverPose {
  latitude: number;
  longitude: number;
  /**
   * Meters: above the ground under the point (`datum: 'ground'`, the default) or above sea level
   * (`'sea'`). Either way the camera stays at least OBSERVER_CLEARANCE_M over the view's ground.
   */
  altitude: number;
  datum?: 'ground' | 'sea';
  /** Compass bearing the camera faces: 0 north, PI/2 east. */
  heading: number;
  /** Radians above the horizon (default 0). */
  pitch?: number;
  /** Radians of bank, right side down positive (default 0). */
  roll?: number;
  /** Meters per second over the ground along `heading` (default 0): carries the camera on between feeds. */
  speed?: number;
  /** Meters per second, up positive (default 0). */
  verticalSpeed?: number;
}

/** What the rig needs from the view, in its current metric frame. */
export interface ObserverEnvironment {
  /** World X/Z of a place. */
  toWorld(latitude: number, longitude: number): [x: number, z: number];
  /** Ground height at world X/Z, or undefined until it has streamed. */
  groundHeight(x: number, z: number): number | undefined;
}

export interface ObserverFrame {
  position: [number, number, number];
  lookAt: [number, number, number];
  direction: [number, number, number];
  /** The camera's rotation as [x, y, z, w], when it is banked; else undefined (use `lookAt`). */
  rotation?: [number, number, number, number];
  /** This frame cut to the feed instead of easing toward it (the first frame, a far feed). */
  cut: boolean;
}

/** The longest the camera is carried on past its last feed, seconds. */
export const OBSERVER_EXTRAPOLATE_S = 2;
/** How long a new feed's difference from the carried-on camera takes to fade, seconds (1/e). */
export const OBSERVER_SETTLE_S = 0.3;
/** A feed this far from the camera is a cut (a new place), not a correction, meters. */
export const OBSERVER_CUT_M = 1_500;
/** The camera never goes nearer the view's ground than this, meters. */
export const OBSERVER_CLEARANCE_M = 1.5;
/** Look pitch is held this short of straight up and down, radians. */
export const OBSERVER_MAX_PITCH = 1.45;
/** Radians of look per pixel dragged. */
export const OBSERVER_LOOK_SENSITIVITY = 0.003;

const EARTH_RADIUS_M = 6_371_008.8;
const BANK_EPSILON = 1e-3;

function finite(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

/** The shortest signed turn from `from` to `to`, radians in (-PI, PI]. */
export function angleDelta(from: number, to: number): number {
  let delta = (to - from) % (2 * Math.PI);
  if (delta > Math.PI) delta -= 2 * Math.PI;
  if (delta <= -Math.PI) delta += 2 * Math.PI;
  return delta;
}

/** A fed pose checked: undefined when its place or heading are not numbers. */
export function sanitizeObserverPose(pose: EarthObserverPose): EarthObserverPose | undefined {
  if (!finite(pose.latitude) || !finite(pose.longitude) || Math.abs(pose.latitude) > 90)
    return undefined;
  if (!finite(pose.heading) || !finite(pose.altitude)) return undefined;
  return {
    latitude: pose.latitude,
    longitude: ((((pose.longitude + 180) % 360) + 360) % 360) - 180,
    altitude: pose.altitude,
    datum: pose.datum === 'sea' ? 'sea' : 'ground',
    heading: pose.heading,
    pitch: finite(pose.pitch) ? pose.pitch : 0,
    roll: finite(pose.roll) ? pose.roll : 0,
    speed: finite(pose.speed) ? Math.max(0, pose.speed) : 0,
    verticalSpeed: finite(pose.verticalSpeed) ? pose.verticalSpeed : 0,
  };
}

/** Where a fed pose puts the camera `seconds` after it was fed: along its heading and climb. */
export function carryOn(pose: EarthObserverPose, seconds: number): EarthObserverPose {
  const t = Math.max(0, Math.min(OBSERVER_EXTRAPOLATE_S, seconds));
  const distance = (pose.speed ?? 0) * t;
  if (t === 0 || (distance === 0 && (pose.verticalSpeed ?? 0) === 0)) return pose;
  const lat = (pose.latitude * Math.PI) / 180;
  const north = (Math.cos(pose.heading) * distance) / EARTH_RADIUS_M;
  const east =
    (Math.sin(pose.heading) * distance) / (EARTH_RADIUS_M * Math.max(1e-6, Math.cos(lat)));
  return {
    ...pose,
    latitude: Math.max(-90, Math.min(90, pose.latitude + (north * 180) / Math.PI)),
    longitude: pose.longitude + (east * 180) / Math.PI,
    altitude: pose.altitude + (pose.verticalSpeed ?? 0) * t,
  };
}

/**
 * The camera's forward vector for a compass heading and a pitch above the horizon, in the engine's
 * frame (+X east, +Y up, +Z south).
 */
export function observerForward(heading: number, pitch: number): [number, number, number] {
  const yaw = heading - Math.PI / 2;
  return [Math.cos(pitch) * Math.cos(yaw), Math.sin(pitch), Math.cos(pitch) * Math.sin(yaw)];
}

/**
 * A camera rotation [x, y, z, w] looking along `forward`, banked by `roll` (right side down
 * positive): the camera's -Z on `forward`, its +X to the right, tipped down for a bank to the right.
 */
export function observerRotation(
  forward: [number, number, number],
  roll: number,
): [number, number, number, number] {
  const [fx, fy, fz] = forward;
  // Right = forward × up, level; straight up or down, the heading's right.
  let rx = -fz;
  let rz = fx;
  const rl = Math.hypot(rx, rz);
  if (rl < 1e-9) {
    rx = 1;
    rz = 0;
  } else {
    rx /= rl;
    rz /= rl;
  }
  let ry = 0;
  // Up = right × forward.
  let ux = ry * fz - rz * fy;
  let uy = rz * fx - rx * fz;
  let uz = rx * fy - ry * fx;
  const cos = Math.cos(roll);
  const sin = Math.sin(roll);
  // Bank: right turns down toward -up, up toward right.
  const brx = rx * cos - ux * sin;
  const bry = ry * cos - uy * sin;
  const brz = rz * cos - uz * sin;
  ux = ux * cos + rx * sin;
  uy = uy * cos + ry * sin;
  uz = uz * cos + rz * sin;
  rx = brx;
  ry = bry;
  rz = brz;
  // Columns: X = right, Y = up, Z = -forward.
  const m00 = rx;
  const m01 = ux;
  const m02 = -fx;
  const m10 = ry;
  const m11 = uy;
  const m12 = -fy;
  const m20 = rz;
  const m21 = uz;
  const m22 = -fz;
  const trace = m00 + m11 + m22;
  if (trace > 0) {
    const s = 0.5 / Math.sqrt(trace + 1);
    return [(m21 - m12) * s, (m02 - m20) * s, (m10 - m01) * s, 0.25 / s];
  }
  if (m00 > m11 && m00 > m22) {
    const s = 2 * Math.sqrt(1 + m00 - m11 - m22);
    return [0.25 * s, (m01 + m10) / s, (m02 + m20) / s, (m21 - m12) / s];
  }
  if (m11 > m22) {
    const s = 2 * Math.sqrt(1 + m11 - m00 - m22);
    return [(m01 + m10) / s, 0.25 * s, (m12 + m21) / s, (m02 - m20) / s];
  }
  const s = 2 * Math.sqrt(1 + m22 - m00 - m11);
  return [(m02 + m20) / s, (m12 + m21) / s, 0.25 * s, (m10 - m01) / s];
}

interface Shown {
  x: number;
  y: number;
  z: number;
  heading: number;
  pitch: number;
  roll: number;
}

/** The observer camera's state between frames (see the header). */
export class ObserverRig {
  private fed: { pose: EarthObserverPose; at: number } | undefined;
  /** The camera last frame, and the difference a new feed made, fading. */
  private shown: Shown | undefined;
  private offset: Shown = { x: 0, y: 0, z: 0, heading: 0, pitch: 0, roll: 0 };
  private fresh = false;
  private lastGround: number | undefined;
  /** The viewer's own turn of the head, from the fed heading and pitch (radians). */
  readonly look = { heading: 0, pitch: 0 };

  /** Feed a pose (ms on the frame clock). False, changing nothing, when it is not a place. */
  set(pose: EarthObserverPose, now: number): boolean {
    const clean = sanitizeObserverPose(pose);
    if (clean === undefined) return false;
    this.fed = { pose: clean, at: now };
    this.fresh = true;
    return true;
  }

  /** The last pose fed, or undefined before the first. */
  pose(): EarthObserverPose | undefined {
    return this.fed?.pose;
  }

  /** Where the fed pose has carried the camera at `now`, in geographic terms. */
  predicted(now: number): EarthObserverPose | undefined {
    if (this.fed === undefined) return undefined;
    return carryOn(this.fed.pose, (now - this.fed.at) / 1_000);
  }

  /** Whether the viewer has turned away from the fed view. */
  get looking(): boolean {
    return Math.abs(this.look.heading) > 1e-3 || Math.abs(this.look.pitch) > 1e-3;
  }

  /** Face the fed heading and pitch again. */
  recenter(): void {
    this.look.heading = 0;
    this.look.pitch = 0;
  }

  /** Forget where the camera was (a new metric frame): the next frame cuts to the feed. */
  invalidate(): void {
    this.shown = undefined;
  }

  /** Forget everything (the view left the mode for good, or the host cleared it). */
  clear(): void {
    this.fed = undefined;
    this.shown = undefined;
    this.recenter();
  }

  /** Turn the head by a drag of `dx`, `dy` pixels: the scene follows the pointer. */
  drag(dx: number, dy: number): void {
    if (dx !== 0)
      this.look.heading = angleDelta(0, this.look.heading - dx * OBSERVER_LOOK_SENSITIVITY);
    if (dy !== 0)
      this.look.pitch = Math.max(
        -OBSERVER_MAX_PITCH,
        Math.min(OBSERVER_MAX_PITCH, this.look.pitch + dy * OBSERVER_LOOK_SENSITIVITY),
      );
  }

  /** The camera for this frame, or undefined before the first feed. */
  frame(dt: number, now: number, environment: ObserverEnvironment): ObserverFrame | undefined {
    const at = this.predicted(now);
    if (at === undefined) return undefined;
    const [x, z] = environment.toWorld(at.latitude, at.longitude);
    const ground = environment.groundHeight(x, z);
    if (ground !== undefined) this.lastGround = ground;
    const base = ground ?? this.lastGround ?? 0;
    let y = at.datum === 'sea' ? at.altitude : base + at.altitude;
    const target: Shown = {
      x,
      y,
      z,
      heading: at.heading,
      pitch: at.pitch ?? 0,
      roll: at.roll ?? 0,
    };

    let cut = false;
    if (this.shown === undefined) {
      cut = true;
      this.offset = { x: 0, y: 0, z: 0, heading: 0, pitch: 0, roll: 0 };
    } else if (this.fresh) {
      const s = this.shown;
      const gap = Math.hypot(s.x - target.x, s.y - target.y, s.z - target.z);
      if (gap > OBSERVER_CUT_M) {
        cut = true;
        this.offset = { x: 0, y: 0, z: 0, heading: 0, pitch: 0, roll: 0 };
      } else {
        // The new feed's difference from where the camera was carried: eased out, not jumped.
        this.offset = {
          x: s.x - target.x,
          y: s.y - target.y,
          z: s.z - target.z,
          heading: angleDelta(target.heading, s.heading),
          pitch: s.pitch - target.pitch,
          roll: s.roll - target.roll,
        };
      }
    }
    this.fresh = false;
    const fade = Math.exp(-Math.max(0, dt) / OBSERVER_SETTLE_S);
    const o = this.offset;
    o.x *= fade;
    o.y *= fade;
    o.z *= fade;
    o.heading *= fade;
    o.pitch *= fade;
    o.roll *= fade;

    y = target.y + o.y;
    if (ground !== undefined) y = Math.max(y, ground + OBSERVER_CLEARANCE_M);
    const shown: Shown = {
      x: target.x + o.x,
      y,
      z: target.z + o.z,
      heading: target.heading + o.heading,
      pitch: target.pitch + o.pitch,
      roll: target.roll + o.roll,
    };
    this.shown = shown;

    const heading = shown.heading + this.look.heading;
    const pitch = Math.max(
      -OBSERVER_MAX_PITCH,
      Math.min(OBSERVER_MAX_PITCH, shown.pitch + this.look.pitch),
    );
    const direction = observerForward(heading, pitch);
    const position: [number, number, number] = [shown.x, shown.y, shown.z];
    const lookAt: [number, number, number] = [
      position[0] + direction[0],
      position[1] + direction[1],
      position[2] + direction[2],
    ];
    const banked = Math.abs(shown.roll) > BANK_EPSILON;
    return {
      position,
      lookAt,
      direction,
      ...(banked ? { rotation: observerRotation(direction, shown.roll) } : {}),
      cut,
    };
  }

  /** The camera's place last frame (world X/Y/Z) and compass heading, or undefined. */
  where(): { x: number; y: number; z: number; heading: number } | undefined {
    const s = this.shown;
    return s === undefined
      ? undefined
      : { x: s.x, y: s.y, z: s.z, heading: s.heading + this.look.heading };
  }
}
