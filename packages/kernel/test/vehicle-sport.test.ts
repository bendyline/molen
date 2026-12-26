import type { VehicleSpec } from '@bendyline/molen-schema';
import { describe, expect, it } from 'vitest';
import type { TransformData } from '../src/component';
import {
  driveVehicle,
  initialVehicleState,
  installVehicles,
  mountEntity,
  placeVehicle,
  stepVehicle,
  VEHICLE_SURFACES,
  type VehicleEnvironment,
  VehicleInput,
  type VehicleInputData,
  VehicleState,
  type VehicleStateData,
  vehicleMounts,
  vehicleSurface,
} from '../src/vehicles';
import { World } from '../src/world';
import { molenVehicle } from './helpers/entities';

const sedan = molenVehicle('molen.entities.vehicle.sedan').spec;
const mustang = molenVehicle('molen.entities.vehicle.ford_mustang_2024').spec;
const flat: VehicleEnvironment = { groundHeight: () => 0 };
const DEGREES = 180 / Math.PI;

interface Run {
  transform: TransformData;
  state: VehicleStateData;
  /** The most the car pointed away from where it went, degrees, and where that ended up. */
  slid: number;
  sliding: number;
  /** The fastest a front and a rear tire slid, m/s. */
  front: number;
  rear: number;
}
/** Drive for some seconds from a speed and a mode, by controls given the time and state. */
function drive(
  spec: VehicleSpec,
  controlMode: VehicleInputData['controlMode'],
  speed: number,
  seconds: number,
  controls: (time: number, state: VehicleStateData) => Partial<VehicleInputData>,
  env: VehicleEnvironment = flat,
): Run {
  const run: Run = {
    transform: { pos: [0, 0, 0], rot: [0, 0, 0, 1] },
    state: { ...initialVehicleState(), speed },
    slid: 0,
    sliding: 0,
    front: 0,
    rear: 0,
  };
  for (let tick = 0; tick < Math.round(seconds * 60); tick++) {
    const input = {
      throttle: 0,
      steering: 0,
      brake: false,
      ...(controlMode === undefined ? {} : { controlMode }),
      ...controls(tick / 60, run.state),
    };
    const next = stepVehicle(run.transform, run.state, input, spec, 1 / 60, env);
    run.transform = next.transform;
    run.state = next.state;
    const { lateralSpeed = 0, speed: along, wheelSlide = [0, 0, 0, 0] } = next.state;
    run.sliding = Math.abs(Math.atan2(lateralSpeed, Math.max(1, Math.abs(along)))) * DEGREES;
    run.slid = Math.max(run.slid, run.sliding);
    run.front = Math.max(run.front, wheelSlide[0], wheelSlide[1]);
    run.rear = Math.max(run.rear, wheelSlide[2], wheelSlide[3]);
  }
  return run;
}

describe('a car driven in sport', () => {
  it('spins a fast car’s driven wheels off the line, and costs it little of its pace', () => {
    const go = () => ({ throttle: 1 });
    const sport = drive(mustang, 'sport', 0, 2, go);
    const assisted = drive(mustang, 'assisted', 0, 2, go);
    expect(sport.rear).toBeGreaterThan(2.5);
    expect(sport.front).toBe(0);
    expect(assisted.rear).toBe(0);
    expect(assisted.state.wheelSlide).toBeUndefined();
    expect(sport.state.speed).toBeGreaterThan(0.93 * assisted.state.speed);
    expect(sport.transform.pos[0]).toBeCloseTo(0, 6);
    // A family car has not the power to: it chirps a tire at most.
    expect(drive(sedan, 'sport', 0, 2, go).front).toBeLessThan(0.6);
  });

  it('grips on a light foot: cruising leaves nothing behind', () => {
    const cruise = drive(mustang, 'sport', 25, 3, () => ({ throttle: 0.3 }));
    expect(Math.max(cruise.front, cruise.rear)).toBe(0);
    expect(cruise.state.wheelSlide).toBeUndefined();
  });

  it('stops about a tenth shorter on a held S, its tires squealing just past their peak', () => {
    const slowing = (_: number, state: VehicleStateData) => ({
      throttle: state.speed > 0.2 ? -1 : 0,
    });
    const sport = drive(sedan, 'sport', 27.78, 5, slowing);
    const assisted = drive(sedan, 'assisted', 27.78, 5, slowing);
    expect(sport.state.speed).toBeCloseTo(0, 3);
    expect(sport.transform.pos[2]).toBeLessThan(0.93 * assisted.transform.pos[2]);
    // Road tires, not slicks: about 1.1 g.
    expect(27.78 ** 2 / (2 * sport.transform.pos[2])).toBeLessThan(1.2 * 9.81);
    // The anti-lock keeps them turning: sliding a little, nowhere near the road's own speed.
    expect(sport.front).toBeGreaterThan(1);
    expect(sport.front).toBeLessThan(5);
    expect(sport.slid).toBeLessThan(1);
  });

  it('brakes as hard as a stick is held against the way it rolls', () => {
    const over = (throttle: number) => drive(sedan, 'sport', 25, 1, () => ({ throttle })).state;
    expect(25 - over(-0.3).speed).toBeLessThan(0.6 * (25 - over(-1).speed));
    expect(over(-0.3).speed).toBeLessThan(over(0).speed - 1);
  });

  it('hangs its tail out on the throttle and holds it there', () => {
    const turn = (time: number) => ({ throttle: time > 0.8 ? 1 : 0.3, steering: 1 });
    const sport = drive(mustang, 'sport', 14, 4, turn);
    expect(sport.slid).toBeGreaterThan(15);
    expect(sport.sliding).toBeGreaterThan(10);
    // Held, not lost: still going the way it was sent, round about a third of a circle.
    expect(sport.slid).toBeLessThan(45);
    expect(sport.state.speed).toBeGreaterThan(12);
    expect(sport.rear).toBeGreaterThan(5);
    expect(drive(mustang, 'assisted', 14, 4, turn).slid).toBeLessThan(8);
  });

  it('steps out on a tap of the handbrake and comes back, and spins on a held one', () => {
    const pull = (until: number) => (time: number) => ({
      steering: time < until + 0.3 ? 1 : 0,
      handbrake: time > 0.5 && time < until,
    });
    const tap = drive(mustang, 'sport', 17, 4, pull(0.8));
    expect(tap.slid).toBeGreaterThan(10);
    expect(tap.sliding).toBeLessThan(2);
    expect(tap.state.speed).toBeGreaterThan(8);
    const spin = drive(sedan, 'sport', 17, 3, pull(1.5));
    expect(Math.abs(spin.state.yaw) * DEGREES).toBeGreaterThan(120);
    expect(spin.rear).toBeGreaterThan(10);
  });

  it('spins its rear wheels on the spot with brake and throttle together', () => {
    const both = () => ({ throttle: 1, brake: true });
    const burnout = drive(mustang, 'sport', 0, 2, both);
    expect(burnout.rear).toBeGreaterThan(10);
    expect(burnout.front).toBe(0);
    expect(Math.hypot(burnout.transform.pos[0], burnout.transform.pos[2])).toBeLessThan(0.3);
    // Let off the throttle and it stands on its brakes again.
    const after = stepVehicle(
      burnout.transform,
      burnout.state,
      { throttle: 0, steering: 0, brake: true, controlMode: 'sport' },
      mustang,
      0.5,
      flat,
    );
    expect(after.state.wheelSlide).toBeUndefined();
    // Not a car whose driven wheels are the ones its brakes hold, nor one in line.
    expect(drive(sedan, 'sport', 0, 2, both).front).toBe(0);
    expect(drive(mustang, 'assisted', 0, 2, both).rear).toBe(0);
  });

  it('is still while it waits for ground to drive on, its tires too', () => {
    const edge = { groundHeight: (_x: number, z: number) => (z < 6 ? 0 : undefined) };
    const held = drive(mustang, 'sport', 0, 3, () => ({ throttle: 1 }), edge);
    expect(held.rear).toBeGreaterThan(1);
    expect(held.state).toMatchObject({ waitingForTerrain: true, speed: 0, skid: 0 });
    expect(held.state.wheelSlide).toBeUndefined();
  });

  it('is an assisted vehicle where it does not stand on struts', () => {
    const { wheels: _wheels, ...plain } = mustang;
    const turn = (time: number) => ({ throttle: time > 0.8 ? 1 : 0.3, steering: 1 });
    const sport = drive(plain as VehicleSpec, 'sport', 14, 3, turn);
    const assisted = drive(plain as VehicleSpec, 'assisted', 14, 3, turn);
    expect(sport.transform).toEqual(assisted.transform);
    expect(sport.state).toEqual(assisted.state);
  });
});

describe('loose ground', () => {
  it('names how loose and how bumpy each stock surface is, and pavement neither', () => {
    for (const paved of ['asphalt', 'concrete', 'paved', 'stone', 'wood', 'metal'])
      expect(VEHICLE_SURFACES[paved]?.loose, paved).toBeUndefined();
    for (const soft of ['gravel', 'dirt', 'lawn', 'grass', 'field', 'scrub', 'leaves', 'sand'])
      expect(VEHICLE_SURFACES[soft]?.loose, soft).toBeGreaterThan(0);
    for (const [name, surface] of Object.entries(VEHICLE_SURFACES))
      if (surface.roughness > 0) expect(surface.bumpLength, name).toBeGreaterThan(0.5);
  });

  it('shakes a car by its own bumps: a washboard is not a meadow', () => {
    const shaken = (length: number): number => {
      let sum = 0;
      drive(
        sedan,
        'assisted',
        15,
        2,
        (_, state) => {
          sum += Math.abs(state.wheelTravel?.[0] ?? 0);
          return { throttle: 0.3 };
        },
        { ...flat, surface: () => ({ grip: 1, drag: 0, roughness: 1, bumpLength: length }) },
      );
      return sum / 120;
    };
    const close = shaken(1.6);
    const long = shaken(8);
    expect(close).toBeGreaterThan(0.0005);
    expect(long).toBeGreaterThan(0.0005);
    expect(close).not.toBeCloseTo(long, 4);
  });

  it('pulls a car toward the side whose wheels are in the soft ground', () => {
    const coast = (surface: VehicleEnvironment['surface']) =>
      drive(sedan, 'assisted', 20, 1, () => ({}), { ...flat, ...(surface ? { surface } : {}) });
    // The car faces +Z, so +X is its left.
    const left = coast((x) => vehicleSurface(x > 0 ? 'sand' : 'paved'));
    const right = coast((x) => vehicleSurface(x < 0 ? 'sand' : 'paved'));
    expect(left.transform.pos[0]).toBeGreaterThan(0.1);
    expect(right.transform.pos[0]).toBeCloseTo(-left.transform.pos[0], 1);
    // Half in, it is slowed by less than all in.
    const all = coast(() => vehicleSurface('sand')).state.speed;
    expect(left.state.speed).toBeGreaterThan(all + 0.3);
    expect(left.state.speed).toBeLessThan(coast(undefined).state.speed - 0.3);
  });

  it('drives on flat out with nobody steering, where a tail let go would bring it round', () => {
    const pickup = molenVehicle('molen.entities.vehicle.ford_f_150_2025').spec;
    for (const [name, spec] of Object.entries({ mustang, pickup }))
      for (const mode of ['assisted', 'sport'] as const)
        for (const kind of ['dirt', 'gravel', 'snow']) {
          // A nudge of the wheel on the way, then hands off.
          const run = drive(
            spec,
            mode,
            0,
            15,
            (time) => ({ throttle: 1, steering: time > 2 && time < 2.2 ? 1 : 0 }),
            { ...flat, surface: () => vehicleSurface(kind) },
          );
          expect(run.slid, `${name} ${mode} on ${kind}`).toBeLessThan(8);
          expect(run.state.speed, `${name} ${mode} on ${kind}`).toBeGreaterThan(14);
        }
  });

  it('digs in with its front tires on sand sooner than on a road', () => {
    const turn = () => ({ throttle: 0.4, steering: 1 });
    const on = (kind: string) =>
      drive(sedan, 'sport', 14, 2, turn, { ...flat, surface: () => vehicleSurface(kind) });
    expect(Math.abs(on('sand').state.yaw)).toBeLessThan(0.9 * Math.abs(on('paved').state.yaw));
    expect(on('sand').front).toBeGreaterThan(1);
  });
});

describe('a car driven by its driver’s commands', () => {
  it('passes the handling and the brake pedal on, and is set down with still tires', () => {
    const world = new World({ tickRate: 60 });
    installVehicles(world, flat);
    world.spawnRaw(
      {
        transform: { pos: [0, 0, 0], rot: [0, 0, 0, 1] },
        vehicle: molenVehicle('molen.entities.vehicle.ford_mustang_2024'),
        vehicleState: initialVehicleState(),
        mountable: vehicleMounts(mustang),
      },
      'car',
    );
    world.spawnRaw({ transform: { pos: [-1.3, 0, 0.25], rot: [0, 0, 0, 1] } }, 'driver');
    expect(mountEntity(world, 'driver', 'car')).toBe(true);
    driveVehicle(world, 'driver', {
      throttle: 1,
      steering: 0,
      brake: false,
      brakePedal: 3,
      controlMode: 'sport',
    });
    expect(world.get('car', VehicleInput)).toMatchObject({ controlMode: 'sport', brakePedal: 1 });
    world.stepN(60);
    expect(world.get('car', VehicleState)?.wheelSlide?.[2]).toBeGreaterThan(1);
    // Another command without a mode is an assisted one again.
    driveVehicle(world, 'driver', { throttle: 0, steering: 0, brake: true });
    expect(world.get('car', VehicleInput)?.controlMode).toBeUndefined();
    world.stepN(240);
    expect(placeVehicle(world, 'car', flat, 5, 5, 0)).toBe(true);
    expect(world.get('car', VehicleState)?.wheelSlide).toBeUndefined();
  });
});
