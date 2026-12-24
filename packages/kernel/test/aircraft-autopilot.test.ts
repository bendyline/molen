import type { AircraftInputData, AircraftSpec } from '@bendyline/molen-schema';
import { describe, expect, it } from 'vitest';
import { aircraftAutopilot, initialAircraftState, stepAircraft } from '../src/aircraft';
import {
  airborneAircraft,
  FLIGHT_TRIAL_INPUT,
  type FlightTrialPose,
  flightTrial,
  leanedMixture,
} from '../src/trials/flight';
import { molenAircraft } from './helpers/entities';

const mustang = molenAircraft('molen.entities.aircraft.p51d').spec;
const airliner = molenAircraft('molen.entities.aircraft.airliner').spec;
const sleigh = molenAircraft('molen.entities.aircraft.santas_sleigh').spec;

interface Flown {
  end: FlightTrialPose;
  /** Least and greatest height above the ground after `settle` seconds. */
  low: number;
  high: number;
  /** Greatest bank on the way, radians. */
  bank: number;
  crashed: boolean;
  /** Whether the wing stalled at any time, and the least airspeed, m/s. */
  stalled: boolean;
  slowest: number;
}

/** Fly `spec` on the autopilot from level flight heading +Z, over `ground`. */
function fly(
  spec: AircraftSpec,
  {
    speed,
    altitude,
    power,
    heading,
    height,
    seconds,
    settle = 0,
    ground = () => 0,
    lookAhead = false,
    direct = false,
  }: {
    speed: number;
    altitude: number;
    power: number;
    heading: number;
    height: number;
    seconds: number;
    settle?: number;
    ground?: (x: number, z: number) => number;
    /** Steer by the least clearance over the next seconds of the path, as a host does. */
    lookAhead?: boolean;
    direct?: boolean;
  },
): Flown {
  const mixture = leanedMixture(spec, altitude, {});
  let low = Number.POSITIVE_INFINITY;
  let high = Number.NEGATIVE_INFINITY;
  let bank = 0;
  let crashed = false;
  let stalled = false;
  let slowest = Number.POSITIVE_INFINITY;
  const base: AircraftInputData = {
    ...FLIGHT_TRIAL_INPUT,
    power,
    mixture,
    ...(direct ? { controlMode: 'direct' as const } : {}),
  };
  const end = flightTrial(spec, airborneAircraft(spec, { speed, altitude, power, direct }), {
    seconds,
    environment: { groundHeight: ground },
    controls: (state, _seconds, transform) => {
      let clearance: number | undefined;
      if (lookAhead) {
        clearance = state.altitudeAGL;
        const [x, y, z] = transform.pos;
        for (const t of [1.5, 3, 4.5, 6]) {
          const ahead = y - ground(x + state.velocity[0] * t, z + state.velocity[2] * t);
          clearance = Math.min(clearance, ahead);
        }
      }
      return {
        ...base,
        ...aircraftAutopilot(
          state,
          { heading, height },
          clearance === undefined ? {} : { clearance },
        ),
      };
    },
    watch: (pose, at) => {
      crashed ||= pose.state.crashed;
      stalled ||= pose.state.stalled;
      slowest = Math.min(slowest, pose.state.airspeed);
      bank = Math.max(bank, Math.abs(pose.state.roll));
      if (at >= settle) {
        low = Math.min(low, pose.state.altitudeAGL);
        high = Math.max(high, pose.state.altitudeAGL);
      }
      return crashed;
    },
  });
  return { end, low, high, bank, crashed, stalled, slowest };
}

const turn = (a: number, b: number): number => {
  const d = a - b;
  return Math.abs(d - 2 * Math.PI * Math.round(d / (2 * Math.PI)));
};

describe('aircraftAutopilot', () => {
  it('turns a fighter onto a heading and brings it down to a height, and holds both', () => {
    const run = fly(mustang, {
      speed: 110,
      altitude: 400,
      power: 0.55,
      heading: Math.PI / 2,
      height: 150,
      seconds: 90,
      settle: 60,
    });
    expect(run.crashed).toBe(false);
    expect(turn(run.end.state.yaw, Math.PI / 2)).toBeLessThan(0.03);
    // The path follows the nose: it is flying where it points.
    const [vx, , vz] = run.end.state.velocity;
    expect(turn(Math.atan2(vx, vz), Math.PI / 2)).toBeLessThan(0.05);
    expect(run.low).toBeGreaterThan(140);
    expect(run.high).toBeLessThan(160);
    expect(run.bank).toBeLessThan(0.55);
    expect(Math.abs(run.end.state.roll)).toBeLessThan(0.03);
  });

  it('takes the short way round to a heading on the other side', () => {
    const left = fly(mustang, {
      speed: 110,
      altitude: 300,
      power: 0.55,
      heading: 2.6,
      height: 300,
      seconds: 100,
    });
    const right = fly(mustang, {
      speed: 110,
      altitude: 300,
      power: 0.55,
      heading: -2.6,
      height: 300,
      seconds: 100,
    });
    expect(turn(left.end.state.yaw, 2.6)).toBeLessThan(0.05);
    expect(turn(right.end.state.yaw, -2.6)).toBeLessThan(0.05);
    // Each turned its own way: one ended east of where it began, the other west.
    expect(left.end.transform.pos[0] * right.end.transform.pos[0]).toBeLessThan(0);
  }, 30_000); // Two 100 s flights: near 4 s on a loaded machine, against a 5 s default.

  it('holds the same with the controls direct, where the pilot would trim and work the rudder', () => {
    const run = fly(mustang, {
      speed: 110,
      altitude: 400,
      power: 0.55,
      heading: -1,
      height: 200,
      seconds: 120,
      settle: 90,
      direct: true,
    });
    expect(run.crashed).toBe(false);
    expect(turn(run.end.state.yaw, -1)).toBeLessThan(0.05);
    expect(run.low).toBeGreaterThan(185);
    expect(run.high).toBeLessThan(215);
  });

  it('flies an airliner as it flies a fighter', () => {
    const run = fly(airliner, {
      speed: 130,
      altitude: 700,
      power: 0.6,
      heading: 1.2,
      height: 450,
      seconds: 150,
      settle: 110,
    });
    expect(run.crashed).toBe(false);
    expect(turn(run.end.state.yaw, 1.2)).toBeLessThan(0.05);
    expect(run.low).toBeGreaterThan(430);
    expect(run.high).toBeLessThan(470);
    expect(run.bank).toBeLessThan(0.55);
  });

  it('follows rolling ground at its height, and climbs a hillside it is told is coming', () => {
    // Hills 60 m high and 1.8 km from crest to crest, crossed at an angle.
    const ground = (x: number, z: number): number =>
      30 + 30 * Math.sin(x / 290) * Math.cos(z / 410);
    const run = fly(mustang, {
      speed: 100,
      altitude: 250,
      power: 0.6,
      heading: 0.6,
      height: 120,
      seconds: 180,
      settle: 30,
      ground,
      lookAhead: true,
    });
    expect(run.crashed).toBe(false);
    // Steering by the least clearance ahead keeps it at or above its height over the crests and
    // lets it ride higher over the hollows between them.
    expect(run.low).toBeGreaterThan(100);
    expect(run.high).toBeLessThan(200);
  });

  it('does not pull an airplane into a stall to reach a height it has not the power for', () => {
    // A third of its power, slow, and asked for a height 750 m above it: more climb than it has.
    const run = fly(mustang, {
      speed: 70,
      altitude: 150,
      power: 0.3,
      heading: 0,
      height: 900,
      seconds: 120,
    });
    expect(run.crashed).toBe(false);
    expect(run.stalled).toBe(false);
    // It climbs as the power allows, under way and wings level.
    expect(run.slowest).toBeGreaterThan(45);
    expect(run.end.state.altitudeAGL).toBeGreaterThan(200);
    expect(Math.abs(run.end.state.roll)).toBeLessThan(0.05);
  });

  it('flies a boosted airplane by the speed its wing feels', () => {
    // Boost mode reports four times the speed the solver flies the airplane at: the same
    // moment asks for the same stick and rudder either way.
    const { state } = airborneAircraft(mustang, { speed: 110, altitude: 300, power: 0.7 });
    const banked = { ...state, altitudeAGL: 300, roll: 0.3, verticalSpeed: -2, yawRate: -0.02 };
    const target = { heading: 0.8, height: 400 };
    const boosted = {
      ...banked,
      boosted: true,
      airspeed: banked.airspeed * 4,
      verticalSpeed: banked.verticalSpeed * 4,
      velocity: banked.velocity.map((v) => v * 4) as [number, number, number],
    };
    expect(aircraftAutopilot(boosted, target)).toEqual(aircraftAutopilot(banked, target));
  });

  // The sleigh's stick sets its nose, bank and climb directly (spec.guidedFlight). Flown by the
  // rules for a wing, it threw its nose 2.3 degrees and its bank 3.4 the other way every tick, and
  // never came round to its heading.
  it.each([
    ['hovering', 0],
    ['at a trot', 0.2],
    ['at 160 mph', 0.4],
    ['at 1,000 mph', 1],
  ])('flies a guided aircraft smoothly over rolling ground, %s', (_name, power) => {
    const flight = sleigh.guidedFlight;
    if (!flight) throw new Error('the sleigh flies by guidance');
    const ground = (x: number, z: number): number =>
      60 * Math.sin(x / 900) + 45 * Math.sin(z / 700 + 1) + 12 * Math.sin((x + z) / 170);
    const speed = flight.maxSpeed * power * power;
    const heading = -Math.PI / 2;
    const input = { ...FLIGHT_TRIAL_INPUT, power, gear: true };
    let pose: FlightTrialPose = {
      transform: { pos: [0, ground(0, 0) + 300, 0], rot: [0, 0, 0, 1] },
      state: {
        ...initialAircraftState(0),
        velocity: [0, 0, speed],
        airspeed: speed,
        rpm: 1,
        grounded: false,
        altitudeAGL: 300,
      },
    };
    let nose = 0;
    let bank = 0;
    let reversals = 0;
    let swing = 0;
    let low = Number.POSITIVE_INFINITY;
    const seconds = 60;
    for (let tick = 0; tick < seconds * 30; tick++) {
      const { state, transform } = pose;
      const [x, y, z] = transform.pos;
      let clearance = state.altitudeAGL;
      for (const t of [1.5, 3, 4.5, 6])
        clearance = Math.min(
          clearance,
          y - ground(x + state.velocity[0] * t, z + state.velocity[2] * t),
        );
      const stick = aircraftAutopilot(
        state,
        { heading, height: 300 },
        { clearance, guided: { flight, power } },
      );
      pose = stepAircraft(transform, state, { ...input, ...stick }, sleigh, 1 / 30, {
        groundHeight: ground,
      });
      const pitched = pose.state.pitch - state.pitch;
      nose = Math.max(nose, Math.abs(pitched));
      bank = Math.max(bank, Math.abs(pose.state.roll - state.roll));
      if (Math.abs(pitched) > 1e-5) {
        if (swing !== 0 && Math.sign(pitched) !== swing) reversals++;
        swing = Math.sign(pitched);
      }
      low = Math.min(low, pose.state.altitudeAGL);
    }
    expect(pose.state.crashed).toBe(false);
    // Under half a degree of nose a tick and a degree and a half of bank as it leans into the turn.
    expect(nose).toBeLessThan(0.009);
    expect(bank).toBeLessThan(0.027);
    expect(reversals / seconds).toBeLessThan(2);
    expect(turn(pose.state.yaw, heading)).toBeLessThan(0.01);
    expect(Math.abs(pose.state.roll)).toBeLessThan(0.01);
    expect(low).toBeGreaterThan(270);
  });
});
