/**
 * An autopilot for an airplane: the stick and rudder that hold a heading and a height above the
 * ground.
 *
 * It flies as a pilot does, through the controls, so it works whatever the airplane and whichever
 * way its controls are set (assisted or direct): bank toward the heading, pitch for a rate of
 * climb that closes the height, rudder against the slip. It does not touch the throttle. Height
 * is traded for speed in a climb as it is for any pilot, and the autopilot gives up climbing
 * before the wing stalls.
 */

import { type AircraftStateData, boostSpeedMultiplier } from '@bendyline/molen-schema';
import { dmath as m } from './dmath';

const G = 9.81;

/** What an airplane's autopilot holds. */
export interface AircraftAutopilotTarget {
  /** The heading to hold: a yaw as `AircraftStateData.yaw` has it, radians. */
  heading: number;
  /** The height above the ground to hold, meters. */
  height: number;
}

export interface AircraftAutopilotOptions {
  /**
   * The height above the ground to steer by, meters, where the host knows better than the
   * ground under the airplane: the least clearance along the next seconds of its path, so that it
   * starts up a hillside before it is over it. Default: `state.altitudeAGL`.
   */
  clearance?: number;
  /** The steepest bank it turns with, radians (default 0.44, 25 degrees). */
  maxBank?: number;
  /** The steepest path it climbs or descends, as rise over run (default 0.12). */
  maxGrade?: number;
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
  const maxBank = options.maxBank ?? 0.44;
  const maxGrade = options.maxGrade ?? 0.12;

  // Height: a rate of climb that closes the error in a few seconds, within the path the speed
  // can hold. Near the stall the wing has nothing left to climb with: level off or sink.
  const height = options.clearance ?? state.altitudeAGL;
  const reach = m.max(1.5, speed * maxGrade);
  let climb = m.clamp((target.height - height) * 0.25, -reach, reach);
  const buffet = state.buffet ?? 0;
  if (state.stalled) climb = m.min(climb, -reach * 0.5);
  else if (buffet > 0) climb = m.min(climb, reach * (1 - m.min(1, buffet * 4)));
  const pitch = unit((climb - rising) * 0.06 - state.pitchRate * 0.8);

  // Heading: yaw grows as the nose swings left, so a heading to the left wants a left bank.
  const off = wrapAngle(target.heading - state.yaw);
  const bank = -m.clamp(off * 1.2, -maxBank, maxBank);
  const roll = unit((bank - state.roll) * 2 - state.rollRate * 0.5);

  // Rudder: against the slip, and against any swing of the nose the turn does not account for.
  const turning = (-G * m.tan(m.clamp(state.roll, -1.2, 1.2))) / speed;
  const yaw = unit(((state.yawRate ?? turning) - turning) * 0.5 - (state.sideslip ?? 0) * 3);

  return { pitch, roll, yaw };
}
