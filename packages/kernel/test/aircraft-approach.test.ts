import { describe, expect, it } from 'vitest';
import {
  aircraftApproach,
  aircraftEngineRpm,
  aircraftEngines,
  IDLE_AIRCRAFT_INPUT,
  initialAircraftState,
  stepAircraft,
} from '../src/aircraft';
import { vehicleRotation } from '../src/vehicles';
import { molenAircraft } from './helpers/entities';

const named = (id: string) => molenAircraft(`molen.entities.aircraft.${id}`).spec;

/** Flown hands off down the approach for `seconds`, as an airborne start with wheels and flaps out. */
function descend(id: string, seconds: number) {
  const spec = named(id);
  const approach = aircraftApproach(spec, { altitude: 300 });
  if (!approach) throw new Error(`${id} has no approach`);
  const { speed, alpha, slope, power } = approach;
  let pose = {
    transform: {
      pos: [0, 300, 0] as [number, number, number],
      rot: vehicleRotation(0, slope - alpha, 0),
    },
    state: {
      ...initialAircraftState(),
      velocity: [0, -speed * Math.sin(slope), speed * Math.cos(slope)] as [number, number, number],
      airspeed: speed,
      pitch: alpha - slope,
      pitchTrim: alpha,
      rpm: 1,
      grounded: false,
      gearPosition: 1,
      flapPosition: 1,
      engines: Object.fromEntries(
        aircraftEngines(spec).map((engine) => [
          engine.id,
          { rpm: aircraftEngineRpm(engine, power), rotorAngle: 0, failed: false, thrust: 0 },
        ]),
      ),
    },
  };
  const input = { ...IDLE_AIRCRAFT_INPUT, engine: true, brake: false, flaps: true, power };
  for (let t = 0; t < seconds; t += 1 / 60)
    pose = stepAircraft(pose.transform, pose.state, input, spec, 1 / 60, {
      groundHeight: () => -10_000,
    }) as typeof pose;
  const [, y, z] = pose.transform.pos;
  return {
    approach,
    spec,
    airspeed: pose.state.airspeed,
    angle: Math.atan2(300 - y, z),
    state: pose.state,
  };
}

describe('aircraftApproach', () => {
  it.each([
    'boeing_737_800',
    'airbus_a320neo',
    'embraer_e175',
    'a220_300',
    'dash_8_q400',
    'king_air_350i',
    'citation_cj4',
    'cessna_208b',
    'cirrus_sr22t',
    'beech_18',
    'airliner',
    'gulfstream_g650er',
    'c_130j',
    'atr_72_600',
    'cessna_172s',
    'dhc_6',
    'dc_3',
  ])('keeps the speed and the path of %s with nobody at the controls', (id) => {
    const { approach, airspeed, angle, state } = descend(id, 10);
    expect(approach.power).toBeGreaterThan(0.1);
    expect(approach.power).toBeLessThan(0.6);
    expect(Math.abs(airspeed / approach.speed - 1)).toBeLessThan(0.05);
    expect((angle * 180) / Math.PI).toBeGreaterThan(2);
    expect((angle * 180) / Math.PI).toBeLessThan(3.2);
    expect([state.gearPosition, state.flapPosition]).toEqual([1, 1]);
  });
  it('flies faster in thin air, and at the speed asked for', () => {
    const spec = named('boeing_737_800');
    const [low, high] = [0, 3000].map((altitude) => aircraftApproach(spec, { altitude }));
    expect(high?.speed).toBeGreaterThan((low?.speed ?? 0) * 1.1);
    expect(aircraftApproach(spec, { speed: 90 })?.speed).toBe(90);
  });
  it('is only for wings', () => {
    expect(aircraftApproach(named('oh6'))).toBeUndefined();
  });
});
