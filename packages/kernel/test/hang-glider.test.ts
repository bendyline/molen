import type { AircraftInputData, AircraftStateData } from '@bendyline/molen-schema';
import { aircraftPilotEye } from '@bendyline/molen-schema';
import { describe, expect, it } from 'vitest';
import {
  type AircraftEnvironment,
  aircraftEngines,
  IDLE_AIRCRAFT_INPUT,
  initialAircraftState,
  levelFlightAngleOfAttack,
  stepAircraft,
} from '../src/aircraft';
import type { TransformData } from '../src/component';
import { molenAircraft } from './helpers/entities';

const { spec } = molenAircraft('molen.entities.aircraft.hang_glider');
type Flight = { transform: TransformData; state: AircraftStateData };
type Controls = (state: AircraftStateData, time: number, at: TransformData) => object;

const wind = (z: number, terrain = 0): Partial<AircraftEnvironment> => ({
  weather: { atmosphere: { windVelocity: [0, 0, z] }, wind: { terrain } },
});
function fly(
  start: Flight,
  seconds: number,
  controls: Controls = () => ({}),
  env: Partial<AircraftEnvironment> = {},
  watch: (flight: Flight, time: number) => void = () => {},
): Flight {
  let flight = start;
  for (let tick = 0; tick < seconds * 60; tick++) {
    const input: AircraftInputData = {
      ...IDLE_AIRCRAFT_INPUT,
      brake: false,
      ...controls(flight.state, tick / 60, flight.transform),
    };
    flight = stepAircraft(flight.transform, flight.state, input, spec, 1 / 60, {
      groundHeight: () => 0,
      time: tick / 60,
      ...env,
    });
    watch(flight, tick / 60);
  }
  return flight;
}
/** Gliding ahead (+Z) at `speed`, `height` up. */
function gliding(speed: number, height = 400): Flight {
  const a = levelFlightAngleOfAttack(spec, speed);
  return {
    transform: { pos: [0, height, 0], rot: [-Math.sin(a / 2), 0, 0, Math.cos(a / 2)] },
    state: {
      ...initialAircraftState(),
      velocity: [0, 0, speed],
      airspeed: speed,
      pitch: a,
      grounded: false,
      altitudeAGL: height,
    },
  };
}
const standing = (z = 0, y = 0): Flight => ({
  transform: { pos: [0, y, z], rot: [0, 0, 0, 1] },
  state: initialAircraftState(),
});
/** Speed and sink over the last 20 of 60 seconds. */
function settled(controls: Controls) {
  const early = fly(gliding(10), 40, controls);
  const late = fly(early, 20, controls);
  return {
    speed: late.state.airspeed,
    sink: (early.transform.pos[1] - late.transform.pos[1]) / 20,
    late,
  };
}

describe('hang glider', () => {
  it('has no engine', () => {
    expect(aircraftEngines(spec)).toEqual([]);
  });

  it('settles into a glide of eight or nine to one with nobody touching the bar', () => {
    const { speed, sink, late } = settled(() => ({}));
    expect(speed).toBeGreaterThan(9);
    expect(speed).toBeLessThan(10.5);
    expect(speed / sink).toBeGreaterThan(7.5);
    expect(speed / sink).toBeLessThan(10);
    expect(late.state.stalled).toBe(false);
    // The power lever is the pilot's legs, which are off the ground.
    expect(settled(() => ({ power: 1 })).sink).toBeCloseTo(sink, 6);
  });

  it('flies faster and sinks faster with the bar pulled in, and slower with it pushed out', () => {
    const trim = settled(() => ({}));
    const fast = settled(() => ({ pitch: -0.6 }));
    const slow = settled(() => ({ pitch: 0.5 }));
    expect(fast.speed).toBeGreaterThan(trim.speed + 2);
    expect(fast.sink).toBeGreaterThan(trim.sink + 0.2);
    expect(slow.speed).toBeLessThan(trim.speed - 0.5);
    expect(slow.late.state.stalled).toBe(false);
  });

  it('launches on foot down a slope into the wind', () => {
    const slope = (_x: number, z: number) => (z < 0 ? 0 : -z * Math.tan(0.3));
    let airborne: number | undefined;
    const flown = fly(
      standing(-2),
      25,
      (state, time) => ({ power: time > 1 ? 1 : 0, pitch: state.grounded ? 0.15 : 0 }),
      { groundHeight: slope, ...wind(-3) },
      ({ state }, time) => {
        if (state.altitudeAGL > 2) airborne ??= time;
      },
    );
    expect(airborne).toBeGreaterThan(2);
    expect(airborne).toBeLessThan(9);
    expect(flown.state.crashed).toBe(false);
    expect(flown.state.altitudeAGL).toBeGreaterThan(10);
  });

  it('cannot be run into the air from flat ground in a calm', () => {
    const flown = fly(standing(), 20, () => ({ power: 1, pitch: 0.4 }));
    expect(flown.state.altitudeAGL).toBeLessThan(0.3);
    const run = Math.hypot(flown.state.velocity[0], flown.state.velocity[2]);
    expect(run).toBeGreaterThan(5);
    expect(run).toBeLessThanOrEqual(7.2);
  });

  it('stands still on a slope with the brakes on', () => {
    const slope = (_x: number, z: number) => -z * Math.tan(0.3);
    const flown = fly(standing(10, slope(0, 10)), 4, () => ({ brake: true }), {
      groundHeight: slope,
      ...wind(-3),
    });
    expect(Math.hypot(flown.transform.pos[0], flown.transform.pos[2] - 10)).toBeLessThan(1);
  });

  it('is flared onto its feet, and its pilot stands up for it', () => {
    let lying = 0;
    const landed = fly(
      gliding(10, 30),
      45,
      (state) => ({
        pitch:
          !state.grounded && state.altitudeAGL < 2.2
            ? Math.min(1, (2.4 - state.altitudeAGL) * 0.7)
            : 0,
        brake: state.grounded,
      }),
      {},
      ({ state }) => {
        lying = Math.max(lying, state.prone ?? 0);
      },
    );
    expect(landed.state).toMatchObject({ grounded: true, crashed: false, prone: 0 });
    expect(landed.state.airspeed).toBeLessThan(0.5);
    expect(lying).toBe(1);
    expect(aircraftPilotEye(spec, { prone: 0 })).toEqual(spec.pilotEye);
    expect(aircraftPilotEye(spec, { prone: 1 })).toEqual(spec.harness?.eye);
  });

  it('climbs in the lift along a ridge', () => {
    // A 25 degree face 300 m high with 6 m/s blowing square onto it, flown back and forth.
    const face = (_x: number, z: number) => (z > 0 ? 300 - Math.min(300, z * Math.tan(0.44)) : 300);
    const start: Flight = {
      transform: { pos: [0, 310, 60], rot: [0, Math.sin(0.6), 0, Math.cos(0.6)] },
      state: { ...gliding(10).state, yaw: 1.2, velocity: [9.3, 0, 3.6] },
    };
    const end = fly(
      start,
      120,
      (state, time, at) => {
        const east = Math.floor(time / 40) % 2 === 0 ? 1 : -1;
        const drift = Math.max(-0.5, Math.min(0.5, (90 - at.pos[2]) * 0.01));
        const heading = east * (Math.PI / 2 - 0.65 - drift);
        const error = Math.atan2(Math.sin(heading - state.yaw), Math.cos(heading - state.yaw));
        return { roll: Math.max(-1, Math.min(1, (-error * 0.9 - state.roll) * 2.5)) };
      },
      { groundHeight: face, ...wind(-6, 1) },
    );
    expect(end.state.crashed).toBe(false);
    expect(end.transform.pos[1]).toBeGreaterThan(350);
  });
});
