import { readFileSync } from 'node:fs';
import { applyKeyframeTo, stateHash, takeKeyframe } from '@bendyline/molen-kernel';
import { createTypeLibrary } from '@bendyline/molen-kernel/content';
import {
  driveVehicle,
  installVehicles,
  Mounted,
  mountEntity,
  stepVehicle,
  unmountEntity,
  VehicleState,
  type VehicleStateData,
  vehicleBrakeApplied,
} from '@bendyline/molen-kernel/vehicles';
import { Transform, World } from '@bendyline/molen-kernel/world';
import { describe, expect, it } from 'vitest';
import { MOLEN_CYCLE_ENTITY_IDS, molenVehicle } from '../src/index';

const types = createTypeLibrary([
  JSON.parse(
    readFileSync(
      new URL('../../../content/entities/types/cycle.types.json', import.meta.url),
      'utf8',
    ),
  ),
]);
const flat = { groundHeight: () => 0 };
function setup(id: (typeof MOLEN_CYCLE_ENTITY_IDS)[number]) {
  const w = new World({ tickRate: 60, seed: 'riding' });
  installVehicles(w, flat);
  // Skis and a snowboard need snow under them: on bare ground their runners only scrape.
  if (molenVehicle(types, id).spec.runners !== undefined)
    w.spawnRaw({ weather: { snowCover: { level: -1000, transition: 0, depth: 0.4 } } }, 'weather');
  w.spawnRaw(types.components(id), 'cycle');
  w.spawnRaw({ transform: { pos: [1, 0, 0], rot: [0, 0, 0, 1] } }, 'rider');
  return w;
}

describe('rideable cycle content', () => {
  it('limits fast turns by balance, leans symmetrically and samples only its tire line', () => {
    const spec = molenVehicle(types, 'molen.entities.cycle.standard_motorcycle').spec;
    const cycle = spec.cycle;
    if (!cycle) throw new Error('Missing cycle tuning');
    const turn = (steering: number, maxLean: number) => {
      let transform = {
        pos: [0, 0, 0] as [number, number, number],
        rot: [0, 0, 0, 1] as [number, number, number, number],
      };
      let state = {
        speed: 15,
        steer: 0,
        yaw: 0,
        pitch: 0,
        roll: 0,
        vy: 0,
        wheelAngle: 0,
        grounded: true,
        waitingForTerrain: false,
      } as VehicleStateData;
      for (let i = 0; i < 120; i++) {
        const next = stepVehicle(
          transform,
          state,
          { throttle: 0.2, steering, brake: false },
          { ...spec, cycle: { ...cycle, maxLean } },
          1 / 60,
          flat,
        );
        transform = next.transform;
        state = next.state;
      }
      return { transform, state };
    };
    const right = turn(1, 0.65),
      left = turn(-1, 0.65),
      limited = turn(1, 0.15);
    expect(right.state.bodyRoll).toBeGreaterThan(0.25);
    expect(left.state.bodyRoll).toBeCloseTo(-(right.state.bodyRoll ?? 0), 8);
    expect(Math.abs(limited.state.yaw)).toBeLessThan(Math.abs(right.state.yaw));
    expect(Math.abs(limited.state.bodyRoll ?? 0)).toBeLessThan(0.17);
    expect(right.transform.rot[2]).not.toBe(0);
    const stopped = stepVehicle(
      { pos: [0, 0, 0], rot: [0, 0, 0, 1] },
      { ...right.state, speed: 0, yaw: 0, steer: 0, yawRate: 0, lateralSpeed: 0 },
      { throttle: 0, steering: 0, brake: true },
      spec,
      1 / 60,
      { groundHeight: (x) => (x === 0 ? 0 : undefined) },
    );
    expect(stopped.state.waitingForTerrain).toBe(false);
    const missing = stepVehicle(
      stopped.transform,
      stopped.state,
      { throttle: 1, steering: 0, brake: false },
      spec,
      1 / 60,
      { groundHeight: () => undefined },
    );
    expect(missing.state.waitingForTerrain).toBe(true);
    expect(missing.transform.pos).toEqual(stopped.transform.pos);
  });
  it.each(MOLEN_CYCLE_ENTITY_IDS)('%s mounts, powers, turns, brakes and dismounts', (id) => {
    const w = setup(id);
    const spec = molenVehicle(types, id).spec;
    expect(spec.cycle).toBeDefined();
    // Motor two-wheelers join traffic and parking only where a regional fleet weights them (a
    // car role of weight 0); bicycles, kick scooters and boards never do.
    const role = types.components(id).ambientRole as { role?: string; weight?: number } | undefined;
    if (role !== undefined) expect(role).toMatchObject({ role: 'car', weight: 0 });
    if (spec.cycle?.pedals !== undefined || (spec.cycle?.stance ?? 'seated') !== 'seated')
      expect(role).toBeUndefined();
    expect(mountEntity(w, 'rider', 'cycle')).toBe(true);
    driveVehicle(w, 'rider', { throttle: 1, steering: 0, brake: false });
    w.stepN(180);
    expect(w.get('cycle', Transform)?.pos[2]).toBeGreaterThan(3);
    expect(unmountEntity(w, 'rider', flat)).toBe(false);
    driveVehicle(w, 'rider', { throttle: 0, steering: 0.3, brake: false });
    w.stepN(60);
    const turning = w.get('cycle', VehicleState) as VehicleStateData;
    expect(turning.yaw).toBeLessThan(0);
    expect(turning.bodyRoll).toBeGreaterThan(0);
    expect(turning.speed).toBeGreaterThan(0);
    expect(Math.abs(turning.bodyRoll ?? 0)).toBeLessThan((spec.cycle?.maxLean ?? 0) + 0.03);
    driveVehicle(w, 'rider', { throttle: -1, steering: 0, brake: false });
    w.stepN(360);
    const paddle = spec.cycle?.paddle;
    if (paddle === undefined) expect(w.get('cycle', VehicleState)?.speed).toBe(0);
    else {
      // Stopped, held reverse walks it backward on the rider's feet; let go, they stop it.
      expect(w.get('cycle', VehicleState)?.speed).toBeCloseTo(-paddle.speed, 1);
      driveVehicle(w, 'rider', { throttle: 0, steering: 0, brake: false });
      w.stepN(120);
      expect(w.get('cycle', VehicleState)).toMatchObject({ speed: 0, paddle: 0 });
    }
    expect(Math.abs(w.get('cycle', VehicleState)?.bodyRoll ?? 1)).toBeLessThan(0.001);
    expect(unmountEntity(w, 'rider', { ...flat, canExit: () => false })).toBe(false);
    expect(unmountEntity(w, 'rider', flat)).toBe(true);
    expect(w.has('rider', Mounted)).toBe(false);
    expect(w.get('rider', Transform)?.pos[1]).toBeCloseTo(0.02);
  });

  it('pushes a skateboard off once per stride under power and finishes the push after it', () => {
    const w = setup('molen.entities.cycle.skateboard');
    const spec = molenVehicle(types, 'molen.entities.cycle.skateboard').spec;
    expect(spec.cycle).toMatchObject({ stance: 'sideways', kick: { stride: 2.2 } });
    mountEntity(w, 'rider', 'cycle');
    driveVehicle(w, 'rider', { throttle: 1, steering: 0, brake: false });
    w.stepN(60);
    const pushing = w.get('cycle', VehicleState) as VehicleStateData;
    expect(pushing.kick).toBeCloseTo(1, 8);
    expect(pushing.pedalAngle).toBeGreaterThan(0);
    driveVehicle(w, 'rider', { throttle: 0, steering: 0, brake: false });
    w.stepN(90);
    const coasting = w.get('cycle', VehicleState) as VehicleStateData;
    expect(coasting.pedalAngle).toBe(0);
    expect(coasting.kick).toBe(0);
    expect(coasting.speed).toBeGreaterThan(0.5);
    // Standing riders: a kick scooter stands up, an electric board rides sideways unpushed.
    expect(molenVehicle(types, 'molen.entities.cycle.kick_scooter').spec.cycle?.stance).toBe(
      'standing',
    );
    expect(
      molenVehicle(types, 'molen.entities.cycle.electric_skateboard').spec.cycle?.kick,
    ).toBeUndefined();
  });

  it("brakes on reverse until stopped, then walks it backward on the rider's feet", () => {
    const w = setup('molen.entities.cycle.city_bicycle');
    const paddle = molenVehicle(types, 'molen.entities.cycle.city_bicycle').spec.cycle?.paddle;
    expect(paddle).toEqual({ speed: 1 });
    mountEntity(w, 'rider', 'cycle');
    driveVehicle(w, 'rider', { throttle: 1, steering: 0, brake: false });
    w.stepN(120);
    const crank = w.get('cycle', VehicleState)?.pedalAngle;
    const reverse = { throttle: -1, steering: 0, brake: false };
    driveVehicle(w, 'rider', reverse);
    // Rolling forward, reverse is the back-pedal brake: feet on the pedals, the brake on.
    w.stepN(10);
    const braking = w.get('cycle', VehicleState) as VehicleStateData;
    expect(braking.speed).toBeGreaterThan(0.5);
    expect(braking.paddle ?? 0).toBe(0);
    expect(vehicleBrakeApplied(reverse, braking.speed, true, braking.paddle)).toBe(1);
    // Stopped, the feet come down and walk it back no faster than the rider walks.
    let slowest = 0;
    for (let i = 0; i < 240; i++) {
      w.step();
      slowest = Math.min(slowest, w.get('cycle', VehicleState)?.speed ?? 0);
    }
    const walking = w.get('cycle', VehicleState) as VehicleStateData;
    expect(walking.speed).toBeCloseTo(-1, 1);
    expect(slowest).toBeGreaterThanOrEqual(-1);
    expect(walking.paddle).toBe(1);
    expect(walking.paddleAngle).toBeGreaterThan(0);
    expect(walking.pedalAngle).toBe(crank);
    expect(vehicleBrakeApplied(reverse, walking.speed, true, walking.paddle)).toBe(0);
    // A forward press stops it and rides off, the feet back on the pedals.
    driveVehicle(w, 'rider', { throttle: 1, steering: 0, brake: false });
    w.stepN(120);
    expect(w.get('cycle', VehicleState)).toMatchObject({ paddle: 0, paddleAngle: 0 });
    expect(w.get('cycle', VehicleState)?.speed).toBeGreaterThan(1);
  });

  it('walks a motorcycle back slowly in gear, and leaves boards without paddling', () => {
    const w = setup('molen.entities.cycle.cruiser_motorcycle');
    mountEntity(w, 'rider', 'cycle');
    driveVehicle(w, 'rider', { throttle: -1, steering: 0, brake: false });
    w.stepN(30);
    // Getting a heavy machine going takes longer than a bicycle.
    expect(w.get('cycle', VehicleState)?.speed).toBeGreaterThan(-0.45);
    w.stepN(150);
    const walking = w.get('cycle', VehicleState) as VehicleStateData;
    expect(walking.speed).toBeCloseTo(-0.6, 1);
    expect(walking.speed).toBeGreaterThanOrEqual(-0.6);
    // A motorcycle has no reverse gear: the engine idles in first while the feet push.
    expect(walking.gear).toBe(1);
    const board = setup('molen.entities.cycle.skateboard');
    mountEntity(board, 'rider', 'cycle');
    driveVehicle(board, 'rider', { throttle: -1, steering: 0, brake: false });
    board.stepN(120);
    expect(board.get('cycle', VehicleState)?.speed).toBe(0);
    expect(board.get('cycle', VehicleState)?.paddle).toBeUndefined();
  });

  it('freewheels without moving the pedals and restores the exact riding state', () => {
    const w = setup('molen.entities.cycle.city_bicycle');
    mountEntity(w, 'rider', 'cycle');
    driveVehicle(w, 'rider', { throttle: 1, steering: 0.1, brake: false });
    w.stepN(120);
    const powered = w.get('cycle', VehicleState) as VehicleStateData;
    expect(powered.pedalAngle).toBeGreaterThan(0);
    driveVehicle(w, 'rider', { throttle: 0, steering: 0, brake: false });
    const snapshot = takeKeyframe(w);
    w.stepN(120);
    expect(w.get('cycle', VehicleState)?.pedalAngle).toBe(powered.pedalAngle);
    expect(w.get('cycle', VehicleState)?.wheelAngle).not.toBe(powered.wheelAngle);
    const restored = setup('molen.entities.cycle.city_bicycle');
    applyKeyframeTo(restored, snapshot);
    restored.stepN(120);
    expect(stateHash(restored)).toBe(stateHash(w));
  });

  it('stands the rider upright on exit and finishes balancing an unoccupied cycle', () => {
    const w = setup('molen.entities.cycle.city_bicycle');
    mountEntity(w, 'rider', 'cycle');
    w.patch('cycle', VehicleState, { bodyRoll: 0.3, bodyRollRate: -0.1 });
    w.step();
    expect(unmountEntity(w, 'rider', flat)).toBe(true);
    const rot = w.get('rider', Transform)?.rot;
    expect(rot?.[0]).toBe(0);
    expect(rot?.[2]).toBe(0);
    w.stepN(180);
    expect(Math.abs(w.get('cycle', VehicleState)?.bodyRoll ?? 1)).toBeLessThan(0.00001);
  });
});
