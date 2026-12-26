/**
 * An autopilot for an airplane: the stick and rudder that hold a heading and a height above the
 * ground.
 *
 * It flies as a pilot does, through the controls, so it works whatever the airplane and whichever
 * way its controls are set (assisted or direct): bank toward the heading, pitch for a rate of
 * climb that closes the height, rudder against the slip. It does not touch the throttle. Height
 * is traded for speed in a climb as it is for any pilot, and the autopilot gives up climbing
 * before the wing stalls.
 *
 * Told the ground ahead (`options.ahead`, read by `aircraftGroundAhead`), it flies a string pulled
 * tight over the hills: at every moment the shallowest path that passes over all of the ground in
 * the next half minute at its height. So it starts up a ridge from far off, at the one steady grade
 * that reaches the top, crosses a narrow valley level instead of diving into it, and starts down
 * as soon as the last crest lets it. Steered by the least clearance of the next few seconds, as it
 * once was, it learned of a hill at its foot, pulled up at the steepest climb it was allowed,
 * pushed over the top, and pitched ten degrees either way over any hilly country.
 *
 * Told the airplane (`options.spec`), it works the stick by what the wing gives for it at this
 * speed. That grows with the square of the speed: one stick that suits an airplane at 55 m/s is six
 * times too much of it at 140.
 *
 * An aircraft that flies by guidance instead of a wing (`spec.guidedFlight`, Santa's Sleigh) takes
 * its stick differently: the nose, the bank and the climb go where the stick is, at once. Flown by
 * the airplane's rules, which wait for a wing to answer and damp its swing, it threw its nose and
 * its bank the other way every tick. It has rules of its own (`guidedAutopilot`), chosen by
 * `options.guided`.
 */

import {
  type AircraftSpec,
  type AircraftStateData,
  boostSpeedMultiplier,
} from '@bendyline/molen-schema';
import {
  GUIDED_BANK,
  GUIDED_PITCH,
  GUIDED_TURN,
  type GuidedFlight,
  guidedClimb,
  guidedSpeed,
  guidedTurnDivisor,
} from './aircraft-guided';
import { dmath as m } from './dmath';

const G = 9.81;
/** The steepest bank it turns with by default, radians, and the bank for each radian off its heading. */
const MAX_BANK = 0.44;
const BANK_GAIN = 1.2;
/** Seconds⁻¹: how hard a guided aircraft closes a heading error. */
const GUIDED_HEADING_GAIN = 0.5;
/** Share of the way to the attitude it wants that a guided aircraft goes each tick: about half a
 * second, so a crest coming into sight ahead or a new heading starts as a lean, not a jolt. */
const GUIDED_EASE = 0.06;
/** Seconds ahead along its path that the ground is read, and how many places it is read at. */
const LOOK_AHEAD = 25;
const LOOK_AHEAD_STEPS = 100;
/** Seconds of flight in which height that is short, or to spare, is made up, at the soonest. */
const REGAIN = 5;
const SETTLE = 12;
/** Seconds⁻¹: how hard the rate of climb is brought to the one wanted. */
const CLIMB_GAIN = 0.7;
/** The vertical acceleration it uses, m/s²: a gentle ride, and what it will pull to clear a hill. */
const RIDE = 1.5;
const PULL = 6;
/** The steepest it climbs to keep half its height over a hill, as a multiple of `maxGrade`. */
const STEEPEST = 2;

/** What an airplane's autopilot holds. */
export interface AircraftAutopilotTarget {
  /** The heading to hold: a yaw as `AircraftStateData.yaw` has it, radians. */
  heading: number;
  /** The height above the ground to hold, meters. */
  height: number;
}

/** The ground at one place on the path ahead ({@link aircraftGroundAhead}). */
export interface AircraftGroundAhead {
  /** Meters to it along the path. */
  distance: number;
  /** How far the airplane is now above the height of the ground there, meters. */
  clearance: number;
}

export interface AircraftAutopilotOptions {
  /**
   * The height above the ground to steer by, meters, where the host knows better than the
   * ground under the airplane. Default: `state.altitudeAGL`.
   */
  clearance?: number;
  /**
   * The ground along the path ahead, in any order ({@link aircraftGroundAhead} reads it). With it
   * the airplane climbs and descends ahead of the hills, on the steadiest path over them.
   */
  ahead?: readonly AircraftGroundAhead[];
  /**
   * How far the airplane is above an altitude it holds, meters (negative below it). Given, it
   * flies level at that altitude, and `target.height` is the least room it keeps over the ground.
   */
  aboveAltitude?: number;
  /** The airplane flown: its stick is then worked by what its wing gives at each speed. */
  spec?: AircraftSpec;
  /** The steepest bank it turns with, radians (default 0.44, 25 degrees). */
  maxBank?: number;
  /** The steepest path it climbs or descends, as rise over run (default 0.12). */
  maxGrade?: number;
  /**
   * For an aircraft with `spec.guidedFlight`: that block, and the power it is flying at (0..1).
   * Its stick sets the nose, bank and climb directly, so it must be flown by its own rules.
   */
  guided?: { flight: GuidedFlight; power: number };
}

/** The stick and rudder an autopilot asks for, each -1..1 as `AircraftInputData` has them. */
export interface AircraftAutopilotControls {
  pitch: number;
  roll: number;
  yaw: number;
}

const unit = (value: number): number => m.clamp(value, -1, 1);

/** An angle brought into -π..π. */
function wrapAngle(angle: number): number {
  const turn = 2 * m.PI;
  return angle - turn * m.round(angle / turn);
}

/**
 * The stick and rudder that take an airplane to `target` and hold it there, from its state this
 * tick. Call it every tick and put the result in the airplane's input; everything else the pilot
 * set (power, gear, flaps) stays theirs.
 */
export function aircraftAutopilot(
  state: AircraftStateData,
  target: AircraftAutopilotTarget,
  options: AircraftAutopilotOptions = {},
): AircraftAutopilotControls {
  // A boosted airplane reports four times the speed it handles at: it is flown by the speed its
  // wing feels, as the solver flies it.
  const travel = boostSpeedMultiplier(state.boosted);
  const speed = m.max(state.airspeed / travel, 1);
  const rising = state.verticalSpeed / travel;
  const maxBank = options.maxBank ?? MAX_BANK;
  // Hovering or nearly, it goes up and down at a walking pace whatever the grade.
  const reach = m.max(1.5, speed * (options.maxGrade ?? 0.12));

  const off = wrapAngle(target.heading - state.yaw);
  const path = climbPath(state, target.height, options, speed, travel, reach / speed);
  let climb = path.grade * speed;
  if (options.guided) return guidedAutopilot(state, options.guided, { speed, climb, off, maxBank });
  // Near the stall the wing has nothing left to climb with: level off or sink.
  const buffet = state.buffet ?? 0;
  if (state.stalled) climb = m.min(climb, -reach * 0.5);
  else if (buffet > 0) climb = m.min(climb, reach * (1 - m.min(1, buffet * 4)));
  const pull = m.clamp((climb - rising) * CLIMB_GAIN, -path.pull, path.pull);
  // Banked, the wing has to carry more than the weight to keep the path level. The assist trims it
  // to the share of the weight that lies along its lift, direct controls to the whole of it.
  const upright = m.cos(m.clamp(state.roll, -1.2, 1.2));
  const trimmed = state.elevatorTrim === undefined ? upright : 1;
  const lift = (G + pull) / upright - G * trimmed;
  const pitch = unit(lift / stickAcceleration(state, options.spec, speed) - state.pitchRate * 0.4);

  // Heading: yaw grows as the nose swings left, so a heading to the left wants a left bank.
  const bank = -m.clamp(off * BANK_GAIN, -maxBank, maxBank);
  const roll = unit((bank - state.roll) * 2 - state.rollRate * 0.5);

  // Rudder: against the slip, and against any swing of the nose the turn does not account for.
  const turning = (-G * m.tan(m.clamp(state.roll, -1.2, 1.2))) / speed;
  const yaw = unit(((state.yawRate ?? turning) - turning) * 0.5 - (state.sideslip ?? 0) * 3);

  return { pitch, roll, yaw };
}

/**
 * The path to fly for the height wanted, as rise over run, and the vertical acceleration it may use
 * to get onto it: the least grade that passes over all the ground ahead at `height`.
 */
function climbPath(
  state: AircraftStateData,
  height: number,
  options: AircraftAutopilotOptions,
  speed: number,
  travel: number,
  maxGrade: number,
): { grade: number; pull: number } {
  const regain = speed * travel * REGAIN;
  const settle = speed * travel * SETTLE;
  // Short of its height, the climb that has it by there; with height to spare, a descent that
  // closes on it slowly, and never sooner than the ground ahead allows.
  const gradeFor = (short: number, distance: number): number =>
    short / m.max(regain, short > 0 ? distance : m.min(distance, settle));
  const here = options.clearance ?? state.altitudeAGL;
  let grade = gradeFor(height - here, here < height ? 0 : settle);
  let needed = gradeFor(height / 2 - here, 0);
  for (const { distance, clearance } of options.ahead ?? []) {
    grade = m.max(grade, gradeFor(height - clearance, distance));
    needed = m.max(needed, gradeFor(height / 2 - clearance, distance));
  }
  if (options.aboveAltitude !== undefined)
    grade = m.max(grade, gradeFor(-options.aboveAltitude, settle));
  // It keeps to its grade as long as that leaves half its height over the hills, and climbs
  // harder, and pulls harder for it, only where it does not.
  const climbing = maxGrade * speedToSpare(state, options.spec, speed);
  const steep = m.min(needed, maxGrade * STEEPEST);
  return {
    grade: m.max(m.clamp(grade, -maxGrade, climbing), steep),
    pull: RIDE + (PULL - RIDE) * m.clamp(needed / maxGrade, 0, 1),
  };
}

/** The air speed the wing feels at sea level's density, m/s, boost aside. */
function feltAirspeed(state: AircraftStateData, speed: number): number {
  const travel = boostSpeedMultiplier(state.boosted);
  return m.max(1, state.equivalentAirspeed ? state.equivalentAirspeed / travel : speed);
}

/**
 * How much of its climb an airplane has the speed for, 0..1: all of it from 1.6 times the speed
 * its wing stalls at, none at 1.2. A climb the engine cannot hold is paid for in speed, so asking
 * for less of one as it slows settles it where the power carries it, not hanging on its propeller
 * with the nose in the sky. An airplane its engines hold up is not held to its wing's speeds.
 */
function speedToSpare(
  state: AircraftStateData,
  spec: AircraftSpec | undefined,
  speed: number,
): number {
  const wing = spec?.airplane;
  if (!spec || !wing || spec.poweredLift || spec.guidedFlight) return 1;
  const most = 0.5 * 1.225 * wing.wingArea * m.max(0.05, wing.stallAngle * wing.liftSlope);
  const stall = m.sqrt((spec.mass * G) / most);
  return m.clamp((feltAirspeed(state, speed) / stall - 1.2) / 0.4, 0, 1);
}

/**
 * The upward acceleration the airplane answers full stick with at this speed, m/s²: the angle of
 * attack it commands and the lift that brings (aircraft.ts, "Pitch").
 */
function stickAcceleration(
  state: AircraftStateData,
  spec: AircraftSpec | undefined,
  speed: number,
): number {
  const wing = spec?.airplane;
  if (!spec || !wing) return CLIMB_GAIN / 0.06;
  const felt = feltAirspeed(state, speed);
  const angle = wing.pitchAuthority * m.min(1, (felt / wing.controlAuthoritySpeed) ** 2);
  const lift = 0.5 * 1.225 * felt * felt * wing.wingArea * wing.liftSlope;
  return m.max(2, (angle * lift) / spec.mass);
}

/**
 * The ground along the path an airplane on `target.heading` will fly, for
 * `AircraftAutopilotOptions.ahead`: 25 seconds of it, round the turn it is making and then
 * straight on. `heightAt` gives the ground's height at a place in the airplane's own frame, or
 * undefined where it is not known.
 */
export function aircraftGroundAhead(
  state: AircraftStateData,
  position: readonly [number, number, number],
  target: Pick<AircraftAutopilotTarget, 'heading'>,
  heightAt: (x: number, z: number) => number | undefined,
  options: Pick<AircraftAutopilotOptions, 'maxBank'> = {},
): AircraftGroundAhead[] {
  const [vx, , vz] = state.velocity;
  const pace = m.hypot(vx, vz);
  if (pace < 1) return [];
  const step = LOOK_AHEAD / LOOK_AHEAD_STEPS;
  const felt = m.max(1, pace / boostSpeedMultiplier(state.boosted));
  const maxBank = options.maxBank ?? MAX_BANK;
  let [x, , z] = position;
  let heading = m.atan2(vx, vz);
  const ahead: AircraftGroundAhead[] = [];
  for (let i = 1; i <= LOOK_AHEAD_STEPS; i++) {
    const bank = m.clamp(wrapAngle(target.heading - heading) * BANK_GAIN, -maxBank, maxBank);
    heading += ((G * m.tan(bank)) / felt) * step;
    x += m.sin(heading) * pace * step;
    z += m.cos(heading) * pace * step;
    const ground = heightAt(x, z);
    if (ground !== undefined)
      ahead.push({ distance: i * step * pace, clearance: position[1] - ground });
  }
  return ahead;
}

/**
 * Fly guidance by its own law (aircraft-guided.ts): the stick that gives the climb and the turn
 * wanted, worked back from what a stick gives, and eased into from the attitude it has now. That
 * attitude is where the last tick's stick put it, so nothing has to be remembered between ticks.
 */
function guidedAutopilot(
  state: AircraftStateData,
  { flight, power }: NonNullable<AircraftAutopilotOptions['guided']>,
  want: { speed: number; climb: number; off: number; maxBank: number },
): AircraftAutopilotControls {
  const ease = (from: number, to: number): number => unit(from + (to - from) * GUIDED_EASE);
  const authority = guidedClimb(flight, guidedSpeed(flight, m.clamp(power, 0, 1)));
  // Yaw grows as the nose swings left, so a heading to the left wants a left bank. It turns more
  // slowly the faster it goes, and banks further to turn as briskly.
  const turn = want.off * GUIDED_HEADING_GAIN;
  const bank = m.clamp(
    (-turn * guidedTurnDivisor(want.speed)) / GUIDED_TURN,
    -want.maxBank,
    want.maxBank,
  );
  return {
    pitch: ease(state.pitch / GUIDED_PITCH, unit(want.climb / authority)),
    roll: ease(state.roll / GUIDED_BANK, unit(bank / GUIDED_BANK)),
    // Guidance does not slip: there is nothing for the rudder to do.
    yaw: 0,
  };
}
