/**
 * Sail trim from the wind: where a sailboat's sails stand and how full they are. A rudimentary
 * sailor's rule, for the eye rather than for the hull: it moves no boat.
 *
 * Everything follows the apparent wind, the true wind less the boat's own motion, as it comes over
 * the bow. The sails stand to leeward, the boom eased about half the apparent wind's angle off the
 * bow (from a few degrees close-hauled to {@link MAIN_MAX} on a run) and the self-tacking jib
 * less. Their fullness says how the cloth is drawing:
 *
 * - `slack`: too little apparent wind to fill them; they hang.
 * - `luffing`: head to wind (inside about 25° of it), they flog on the centerline, and fill again
 *   on either tack as the bow falls off past about 42°.
 * - `drawing`: filled, the belly growing with the wind's strength.
 * - `full`: filled hard in a fresh breeze.
 *
 * Dead downwind the main blankets the jib, which collapses and flogs. {@link SailTrimmer} eases
 * the rig toward its target: the boom swings across in a tack or gybe, and the belly passes
 * through flat as it turns to the other side.
 *
 * {@link earthPrevailingWind} is the breeze a view sails by when the host gives no weather wind:
 * the planet's prevailing winds by latitude (trades, westerlies, polar easterlies).
 *
 * Related: vehicles.ts (the driven boat's `sail-main` and `sail-jib` rig), harbors.ts (boats
 * under way).
 */

/** How a boat's sails are drawing (see the module comment); `furled` when they are not set. */
export type SailState = 'furled' | 'slack' | 'luffing' | 'drawing' | 'full';

/** The rig's target for a wind: angles in radians, fullness 0 (flat) to about 1.1 (pressed). */
export interface SailTrimTarget {
  /**
   * Apparent wind angle off the bow, radians: 0 head to wind, ±π dead downwind, positive when it
   * comes over the port side (the model's +x).
   */
  apparentAngle: number;
  /** Apparent wind speed, m/s. */
  apparentSpeed: number;
  /** The side the sails stand on: +1 to port (+x), -1 to starboard. */
  side: 1 | -1;
  /** The boom's angle off the centerline and the jib's, radians, both 0 or more. */
  main: number;
  jib: number;
  /** Camber, 0 flat to about 1.1. */
  mainFullness: number;
  jibFullness: number;
  /** How hard the cloth flogs, 0 to 1. */
  mainFlog: number;
  jibFlog: number;
  state: Exclude<SailState, 'furled'>;
}

const DEG = Math.PI / 180;
/** The boom eased right out (a run), and the self-tacking jib's track end, radians. */
const MAIN_MAX = 75 * DEG;
const JIB_MAX = 22 * DEG;
/** The least each is sheeted off the centerline, radians. */
const SHEETED = 4 * DEG;
/** Inside this apparent angle the sails luff; past the second they draw. */
const LUFF_ANGLE = 25 * DEG;
const DRAW_ANGLE = 42 * DEG;
/** Apparent wind (m/s) below which the sails hang slack, and at which they are full. */
const SLACK_WIND = 0.7;
const FULL_WIND = 5;

const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));
/** 0 below `a`, 1 above `b`, smooth between. */
function smoothstep(a: number, b: number, v: number): number {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * The trim for a boat heading `yaw` (the kernel's: 0 faces +Z), moving at `velocity` [x, z] m/s
 * through air moving at `wind` [x, z] m/s (world X east, Z south).
 */
export function sailTrimTarget(
  wind: readonly [number, number],
  velocity: readonly [number, number],
  yaw: number,
): SailTrimTarget {
  // The air over the deck, and where it comes from in the boat's frame.
  const ax = wind[0] - velocity[0];
  const az = wind[1] - velocity[1];
  const apparentSpeed = Math.hypot(ax, az);
  const fx = Math.sin(yaw);
  const fz = Math.cos(yaw);
  // A model's +x (port) is the world's (cos yaw, -sin yaw).
  const ahead = -(ax * fx + az * fz);
  const port = -(ax * fz - az * fx);
  const apparentAngle = apparentSpeed > 1e-6 ? Math.atan2(port, ahead) : 0;
  const off = Math.abs(apparentAngle);
  // Wind over the port side puts the sails to starboard.
  const side: 1 | -1 = port > 0 ? -1 : 1;
  const main = clamp((off - 20 * DEG) * 0.5 + SHEETED, SHEETED, MAIN_MAX);
  const jib = clamp((off - 20 * DEG) * 0.3 + SHEETED, SHEETED, JIB_MAX);
  const breeze = smoothstep(SLACK_WIND, 2.5, apparentSpeed);
  const fill =
    0.35 +
    0.65 * smoothstep(SLACK_WIND, FULL_WIND, apparentSpeed) +
    0.1 * smoothstep(8, 12, apparentSpeed);
  const drawing = smoothstep(LUFF_ANGLE, DRAW_ANGLE, off);
  // Dead downwind the main takes the jib's wind.
  const blanketed = smoothstep(150 * DEG, 172 * DEG, off);
  const slack = apparentSpeed < SLACK_WIND;
  const mainFullness = slack ? 0.12 : fill * (0.15 + 0.85 * drawing);
  const jibFullness = slack ? 0.12 : mainFullness * (1 - 0.7 * blanketed);
  const mainFlog = slack ? 0 : (1 - drawing) * breeze;
  const jibFlog = slack ? 0 : Math.max(mainFlog, 0.6 * blanketed * breeze);
  const state: SailTrimTarget['state'] = slack
    ? 'slack'
    : drawing < 0.5
      ? 'luffing'
      : mainFullness >= 0.85
        ? 'full'
        : 'drawing';
  return {
    apparentAngle,
    apparentSpeed,
    side,
    // Luffing, the sails weathercock onto the centerline.
    main: SHEETED + (main - SHEETED) * drawing,
    jib: SHEETED + (jib - SHEETED) * drawing,
    mainFullness,
    jibFullness,
    mainFlog,
    jibFlog,
    state,
  };
}

/** The rig's pose: signed angles (+ to port) and signed camber (+ bellied to port). */
export interface SailPose {
  main: number;
  jib: number;
  mainCamber: number;
  jibCamber: number;
}

/** How fast the boom swings across (rad/s), and how quickly the cloth fills (1/s). */
const SWING_RATE = 1.4;
const FILL_RATE = 3;

/**
 * Eases a rig toward its {@link sailTrimTarget}, one per boat: the boom swings across at a
 * sailor's pace, the cloth fills and empties, and flogging shakes it.
 */
export class SailTrimmer {
  private main = 0;
  private jib = 0;
  private mainCamber = 0;
  private jibCamber = 0;
  private started = false;

  /** The pose after `dt` seconds toward `target` (furled: undefined, the boom on the centerline). */
  update(target: SailTrimTarget | undefined, dt: number, time: number): SailPose {
    const step = clamp(dt, 0, 0.1);
    const side = target?.side ?? 1;
    const goal = {
      main: target === undefined ? 0 : side * target.main,
      jib: target === undefined ? 0 : side * target.jib,
      mainCamber: target === undefined ? 0 : side * target.mainFullness,
      jibCamber: target === undefined ? 0 : side * target.jibFullness,
    };
    if (!this.started) {
      // A boat first seen already sailing is already trimmed.
      this.started = true;
      this.main = goal.main;
      this.jib = goal.jib;
      this.mainCamber = goal.mainCamber;
      this.jibCamber = goal.jibCamber;
    } else {
      const swing = SWING_RATE * step;
      this.main += clamp(goal.main - this.main, -swing, swing);
      this.jib += clamp(goal.jib - this.jib, -swing, swing);
      const fill = 1 - Math.exp(-FILL_RATE * step);
      this.mainCamber += (goal.mainCamber - this.mainCamber) * fill;
      this.jibCamber += (goal.jibCamber - this.jibCamber) * fill;
    }
    // Flogging: the cloth snaps from side to side, the boom and clew shake.
    const mainFlog = target?.mainFlog ?? 0;
    const jibFlog = target?.jibFlog ?? 0;
    return {
      main: this.main + mainFlog * 0.05 * Math.sin(time * 5.3),
      jib: this.jib + jibFlog * 0.07 * Math.sin(time * 6.1 + 1),
      mainCamber: this.mainCamber + mainFlog * 0.45 * Math.sin(time * 9.7),
      jibCamber: this.jibCamber + jibFlog * 0.5 * Math.sin(time * 11.3 + 2),
    };
  }
}

/**
 * The planet's prevailing surface wind at `latitude` (degrees), as air velocity [x, y, z] m/s in
 * a metric frame with +X east and +Z south: trade winds from the east-northeast (east-southeast
 * south of the equator) within 30°, westerlies to 60°, polar easterlies beyond, veering and
 * strengthening a little over minutes of `seconds`. What a view sails by when its host sets no
 * weather wind; not weather.
 */
export function earthPrevailingWind(latitude: number, seconds: number): [number, number, number] {
  const veer = 12 * Math.sin(seconds / 47) + 5 * Math.sin(seconds / 13 + 1.3);
  return prevailing(latitude, veer, 1 + 0.12 * Math.sin(seconds / 31 + 0.4));
}

/**
 * The prevailing wind's mean at `latitude`, without its veering: a weather's mean wind
 * (`atmosphere.windVelocity`), whose gusts and turbulence the weather's `wind` adds. Weather
 * clouds drift on it, so it must not swing as the breeze a view sails by does.
 */
export function earthPrevailingMeanWind(latitude: number): [number, number, number] {
  return prevailing(latitude, 0, 1);
}

function prevailing(latitude: number, veer: number, gain: number): [number, number, number] {
  const north = latitude >= 0;
  const band = Math.abs(latitude);
  // Compass bearing the wind blows from, degrees, and its mean speed.
  const [from, speed] =
    band < 30
      ? [north ? 60 : 120, 6.5]
      : band < 60
        ? [north ? 250 : 290, 7]
        : [north ? 80 : 100, 5];
  const strength = speed * gain;
  const bearing = (from + veer) * DEG;
  // Air moves toward the opposite bearing: east is +X, north is -Z.
  return [-Math.sin(bearing) * strength, 0, Math.cos(bearing) * strength];
}
