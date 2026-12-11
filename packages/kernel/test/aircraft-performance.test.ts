import type { AircraftInputData, AircraftSpec, AircraftStateData } from '@bendyline/molen-schema';
import { describe, expect, it } from 'vitest';
import { IDLE_AIRCRAFT_INPUT, initialAircraftState, stepAircraft } from '../src/aircraft';
import type { TransformData } from '../src/component';
import { vehicleLocalPoint, vehicleRotation } from '../src/vehicles';
import { molenAircraft } from './helpers/entities';

const mustang = molenAircraft('molen.entities.aircraft.p51d').spec;
const mustangEngine = mustang.engine;
if (!mustangEngine || !mustang.airplane) throw new Error('Missing Mustang engine');
// A propeller makes left and right turns differ; mirror-image checks fly without its effects.
const symmetric: AircraftSpec = {
  ...mustang,
  airplane: { ...mustang.airplane, propellerEffects: 0 },
};
const helicopter = molenAircraft('molen.entities.aircraft.oh6').spec;
const flat = { groundHeight: () => 0 };
const clean: AircraftInputData = {
  ...IDLE_AIRCRAFT_INPUT,
  engine: true,
  power: 1,
  brake: false,
  gear: false,
};
const clamp = (value: number) => Math.max(-1, Math.min(1, value));
function airborne(overrides: Partial<AircraftStateData> = {}) {
  const state = {
    ...initialAircraftState(),
    grounded: false,
    rpm: 1,
    velocity: [0, 0, 60] as [number, number, number],
    ...overrides,
  };
  const transform: TransformData = {
    pos: [0, 1000, 0],
    rot: vehicleRotation(state.yaw, -state.pitch, state.roll),
  };
  return { transform, state };
}
function fly(
  seconds: number,
  controls: (state: AircraftStateData, seconds: number) => AircraftInputData,
  start = airborne(),
  hz = 60,
  spec = mustang,
) {
  let result = start;
  for (let i = 0; i < seconds * hz; i++) {
    result = stepAircraft(
      result.transform,
      result.state,
      controls(result.state, i / hz),
      spec,
      1 / hz,
      flat,
    );
  }
  return result;
}
/**
 * A pilot holding a bank angle (wings level by default) and zero vertical speed, damping with
 * the rate the pitch attitude changes (body pitch rate is nonzero throughout a level turn).
 */
const hold =
  (bank = 0) =>
  (state: AircraftStateData): AircraftInputData => ({
    ...clean,
    pitch: clamp(
      -state.verticalSpeed * 0.08 -
        (state.pitchRate * Math.cos(state.roll) + (state.yawRate ?? 0) * Math.sin(state.roll)) *
          0.8,
    ),
    roll: clamp((bank - state.roll) * 2 - state.rollRate * 0.5),
  });
const level = hold();
function sideslip(result: ReturnType<typeof airborne>) {
  const left = vehicleLocalPoint({ ...result.transform, pos: [0, 0, 0] }, [1, 0, 0]);
  return Math.asin(
    left.reduce((sum, value, i) => sum + value * (result.state.velocity[i] ?? 0), 0) /
      Math.hypot(...result.state.velocity),
  );
}

describe('aircraft performance and recovery envelope', () => {
  it('rotates with a held pitch key and climbs without an immediate stall on key release', () => {
    let stalled = false;
    const result = fly(
      35,
      (state) => {
        stalled ||= state.stalled;
        return {
          ...clean,
          gear: true,
          flaps: true,
          pitch: state.grounded && state.airspeed >= 42 ? 1 : 0,
          // Right aileron against the propeller's torque once off the ground.
          roll: state.grounded ? 0 : clamp(-state.roll * 2 - state.rollRate * 0.5),
        };
      },
      { transform: { pos: [0, 0, 0], rot: [0, 0, 0, 1] }, state: initialAircraftState() },
    );
    expect(stalled).toBe(false);
    expect(result.state.crashed).toBe(false);
    expect(result.state.grounded).toBe(false);
    expect(result.transform.pos[1]).toBeGreaterThan(20);
    // Climbing away with speed in hand over its flaps-down stall (about 41 m/s).
    expect(result.state.airspeed).toBeGreaterThan(50);
  });

  it('accelerates the clean Mustang past 300 kt while maintaining altitude, with useful cruise throttle', () => {
    const full = fly(120, level);
    const cruise = fly(120, (state) => ({ ...level(state), power: 0.65 }));
    const dirty = fly(120, (state) => ({ ...level(state), gear: true, flaps: true }));
    expect(full.state.airspeed * 1.94384).toBeGreaterThan(300);
    expect(full.state.airspeed * 1.94384).toBeLessThan(335);
    expect(cruise.state.airspeed * 1.94384).toBeGreaterThan(250);
    expect(cruise.state.airspeed).toBeLessThan(full.state.airspeed);
    expect(dirty.state.airspeed).toBeLessThan(full.state.airspeed * 0.75);
    for (const result of [full, cruise, dirty]) {
      expect(Math.abs(result.transform.pos[1] - 1000)).toBeLessThan(10);
      expect(Math.abs(result.state.verticalSpeed)).toBeLessThan(0.1);
      expect(result.state.stalled).toBe(false);
      expect(result.state.crashed).toBe(false);
    }
  }, 30_000); // Three two-minute flights: 1.6 s alone, near 6 s on a loaded machine.

  it('delivers proportional steady throttle power while retaining engine spool-up', () => {
    const run = (power: number, rpm: number) => {
      const start = airborne({ rpm });
      return stepAircraft(start.transform, start.state, { ...clean, power }, mustang, 1 / 120, flat)
        .state;
    };
    const thrust = (power: number, rpm: number) => run(power, rpm).engines?.main?.thrust ?? 0;
    // The governed propeller can already be at full RPM when the throttle is reduced.
    const half = thrust(0.5, 1);
    const full = thrust(1, 1);
    const shaft = (power: number) => run(power, 1).engines?.main?.shaftPower ?? 0;
    expect(shaft(0.5) / shaft(1)).toBeCloseTo(0.5, 6);
    // Half the power makes a little more than half the thrust: a slower slipstream wastes less.
    expect(half / full).toBeGreaterThan(0.5);
    expect(half / full).toBeLessThan(0.6);
    // Thrust follows the engine, not the lever: opened from a standstill it has made almost none
    // a step later.
    expect(thrust(1, 0)).toBeGreaterThanOrEqual(0);
    expect(thrust(1, 0)).toBeLessThan(full * 0.01);
    // Closed, the idling propeller brakes: the airflow drives it.
    const idle = thrust(0, mustangEngine.idleRpm);
    expect(idle).toBeLessThan(0);
    expect(idle).toBeGreaterThan(-0.3 * full);
  });

  it('crosses the stall angle without a drag discontinuity and does not stall solely on low airspeed', () => {
    const wing = mustang.airplane;
    if (!wing) throw new Error('Missing wing');
    const sample = (pitch: number, speed = 60) => {
      const start = airborne({ pitch, velocity: [0, 0, speed] });
      return stepAircraft(
        start.transform,
        start.state,
        { ...clean, engine: false },
        mustang,
        1 / 120,
        flat,
      );
    };
    const before = sample(wing.stallAngle - wing.camberAngle - 0.00001);
    const after = sample(wing.stallAngle - wing.camberAngle + 0.00001);
    expect(before.state.stalled).toBe(false);
    expect(after.state.stalled).toBe(true);
    expect(Math.abs(after.state.velocity[2] - before.state.velocity[2]) * 120).toBeLessThan(0.01);
    expect(sample(0, 20).state.stalled).toBe(false);
    expect(sample(0.5, 100).state.stalled).toBe(true);
  });

  it('applies authored thrust direction without exceeding available propeller power', () => {
    const spec: AircraftSpec = { ...mustang, engine: { ...mustangEngine, thrustAxis: [2, 0, 0] } };
    const start = airborne({ velocity: [100, 0, 0] });
    const on = stepAircraft(start.transform, start.state, clean, spec, 1 / 120, flat);
    const off = stepAircraft(
      start.transform,
      start.state,
      { ...clean, engine: false },
      spec,
      1 / 120,
      flat,
    );
    const thrust = (on.state.velocity[0] - off.state.velocity[0]) * 120 * spec.mass;
    expect(thrust).toBeGreaterThan(0);
    // Thrust times speed is the power the blades deliver, less what the slipstream carries off.
    const delivered = mustangEngine.power * (spec.airplane?.propellerEfficiency ?? 0);
    expect(thrust * 100).toBeLessThan(delivered);
    expect(thrust * 100).toBeGreaterThan(delivered * 0.9);
    expect(on.state.velocity[2]).toBeCloseTo(off.state.velocity[2], 10);
  });

  it('does not turn the flight path when the wing produces no lift', () => {
    if (!mustang.airplane) throw new Error('Missing wing');
    const spec: AircraftSpec = {
      ...mustang,
      airplane: {
        ...mustang.airplane,
        liftSlope: 0,
        postStallLift: 0,
        lateralDamping: 0,
        ...(mustang.airplane.surfaces
          ? { surfaces: { ...mustang.airplane.surfaces, sideForce: 0 } }
          : {}),
      },
    };
    // The banked, pitched airframe still rotates under its own stability, but with no lift
    // and no side force nothing pushes the airplane sideways.
    const result = fly(
      1,
      () => ({ ...clean, engine: false }),
      airborne({ roll: 1, pitch: 0.5 }),
      60,
      spec,
    );
    expect(result.state.velocity[0]).toBeCloseTo(0, 12);
  });

  it.each([
    -0.7, 0, 0.7, 1.2,
  ])('recovers a stall at %s radians bank by unloading, leveling wings, then gently pulling out', (roll) => {
    const start = airborne({ roll, pitch: 0.55, velocity: [4, 0, 38] });
    const initial = stepAircraft(start.transform, start.state, clean, mustang, 1 / 60, flat);
    expect(initial.state.stalled).toBe(true);
    const recovery = (state: AircraftStateData, seconds: number): AircraftInputData => ({
      ...clean,
      pitch: clamp(((seconds < 5 ? -0.18 : 0.04) - state.pitch) * 2 - state.pitchRate),
      roll: clamp(-state.roll * 3 - state.rollRate),
    });
    const unloaded = fly(5, recovery, start);
    expect(unloaded.state.stalled).toBe(false);
    expect(unloaded.state.airspeed).toBeGreaterThan(55);
    const result = fly(20, recovery, start);
    expect(result.state.stalled).toBe(false);
    expect(result.state.crashed).toBe(false);
    expect(result.state.verticalSpeed).toBeGreaterThan(0);
    expect(result.transform.pos[1]).toBeGreaterThan(840);
    expect(Math.abs(result.state.roll)).toBeLessThan(0.01);
    expect(Math.abs(sideslip(result))).toBeLessThan(0.01);
  });

  it.each([-1, 1])('unloads a %s-sign stall toward attached flow with neutral elevator', (sign) => {
    const result = fly(0.25, () => ({ ...clean, engine: false }), airborne({ pitch: sign * 0.6 }));
    expect(result.state.pitchRate * sign).toBeLessThan(0);
    expect(Math.abs(result.state.pitch)).toBeLessThan(0.6);
  });

  it('makes symmetric coordinated banked turns without accumulating sideslip', () => {
    const turns = [-0.45, 0.45].map((roll) =>
      fly(15, hold(roll), airborne({ roll, velocity: [0, 0, 100] }), 60, symmetric),
    );
    const [left, right] = turns;
    if (!left || !right) throw new Error('Missing turn result');
    expect(left.state.yaw).toBeGreaterThan(0.4);
    expect(right.state.yaw).toBeLessThan(-0.4);
    expect(left.state.yaw).toBeCloseTo(-right.state.yaw, 8);
    for (const result of turns) {
      expect(Math.abs(sideslip(result))).toBeLessThan(0.02);
      expect(Math.abs(result.transform.pos[1] - 1000)).toBeLessThan(10);
    }
  });

  it('dissipates energy in an unpowered slipping descent', () => {
    const start = airborne({ pitch: 0.3, roll: 0.5, velocity: [15, -5, 80] });
    const energy = (result: ReturnType<typeof airborne>) =>
      9.81 * result.transform.pos[1] + 0.5 * Math.hypot(...result.state.velocity) ** 2;
    const result = fly(5, () => ({ ...clean, engine: false }), start);
    expect(energy(result)).toBeLessThan(energy(start));
  });

  it('preserves the flight path across 30, 60, and 120 Hz hosts', () => {
    const controls = (): AircraftInputData => ({ ...clean, pitch: 0.02, roll: 0.03 });
    const runs = [30, 60, 120].map((hz) =>
      fly(10, controls, airborne({ velocity: [0, 0, 100] }), hz),
    );
    const reference = runs[0];
    if (!reference) throw new Error('Missing reference flight');
    for (const result of runs.slice(1)) {
      for (const axis of [0, 1, 2] as const) {
        expect(result.transform.pos[axis]).toBeCloseTo(reference.transform.pos[axis], 2);
      }
      expect(result.state.yaw).toBeCloseTo(reference.state.yaw, 4);
    }
  });

  it.each([mustang, helicopter])('uses air-relative forces in moving air for $label', (spec) => {
    const calm = airborne({ velocity: [0, 0, 10] });
    const wind = airborne({ velocity: [0, 0, 0] });
    // The bare aircraft: a helicopter's assist holds its hover over the ground, by eye, which
    // is the one thing here that knows the ground is moving.
    const bare = { ...clean, cyclicMode: 'direct' as const };
    const a = stepAircraft(calm.transform, calm.state, bare, spec, 1 / 60, flat);
    const b = stepAircraft(wind.transform, wind.state, bare, spec, 1 / 60, {
      ...flat,
      wind: [0, 0, -10],
    });
    expect(a.state.velocity[0]).toBeCloseTo(b.state.velocity[0], 10);
    expect(a.state.velocity[1]).toBeCloseTo(b.state.velocity[1], 10);
    expect(a.state.velocity[2] - 10).toBeCloseTo(b.state.velocity[2], 10);
  });
});
