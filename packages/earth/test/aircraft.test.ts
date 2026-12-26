import { AircraftInput, AircraftState } from '@bendyline/molen-kernel/aircraft';
import { Vehicle, vehicleRotation } from '@bendyline/molen-kernel/vehicles';
import { Transform } from '@bendyline/molen-kernel/world';
import type { AircraftStateData } from '@bendyline/molen-schema';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { EarthAircraft } from '../src/client/aircraft';
import { EarthVehicles } from '../src/client/vehicles';
import { ENTITY_TYPES } from './entity-types';

const P51 = 'molen.entities.aircraft.p51d';
const OH6 = 'molen.entities.aircraft.oh6';

/** Flat ground (at 12 m unless `ground` says otherwise), a vehicles world, and aircraft sharing it. */
function setup(
  loadModel: () => Promise<THREE.Object3D> = async () => {
    throw new Error('no models in unit tests');
  },
  ground: (x: number, z: number) => number = () => 12,
) {
  const root = new THREE.Group();
  const vehicles = new EarthVehicles({
    root,
    sampleHeight: ground,
    loadModel: async () => new THREE.Group(),
    types: ENTITY_TYPES,
  });
  const aircraft = new EarthAircraft({
    world: vehicles.world,
    root,
    sampleHeight: ground,
    loadModel,
    types: ENTITY_TYPES,
    vehicleEnvironment: vehicles.environment,
  });
  const fly = (seconds: number, controls = {}) => {
    for (let t = 0; t < seconds; t += 1 / 30) {
      aircraft.input(1 / 30, { pitch: 0, roll: 0, yaw: 0, throttle: 0, brake: false, ...controls });
      vehicles.update(1 / 30, { throttle: 0, steering: 0, brake: true });
    }
  };
  return { root, vehicles, aircraft, fly };
}

describe('earth aircraft', () => {
  it('ignores an old model load when an airport stand is evicted and recreated with the same id', async () => {
    const loads: Array<(model: THREE.Object3D) => void> = [];
    const { aircraft, vehicles } = setup(() => new Promise((resolve) => loads.push(resolve)));
    aircraft.spawn(P51, { position: [0, 12, 0], heading: 0 }, { id: 'apron:a' });
    aircraft.remove('apron:a');
    aircraft.spawn(P51, { position: [20, 12, 0], heading: 0 }, { id: 'apron:a' });
    loads[1]?.(new THREE.Group());
    await new Promise((resolve) => setTimeout(resolve, 0));
    loads[0]?.(new THREE.Group());
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(aircraft.object.children).toHaveLength(1);
    expect(aircraft.pose('apron:a')?.position).toEqual([20, 12, 0]);
    aircraft.dispose();
    vehicles.dispose();
  });
  it('stages a model ahead of its spawn, which then draws from its first frame', async () => {
    const loads: Array<(model: THREE.Object3D) => void> = [];
    const { aircraft, vehicles } = setup(() => new Promise((resolve) => loads.push(resolve)));
    expect(aircraft.stage(P51)).toBe('loading');
    // Asking again while it loads starts nothing new.
    expect(aircraft.stage(P51)).toBe('loading');
    expect(loads).toHaveLength(1);
    loads[0]?.(new THREE.Group());
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(aircraft.stage(P51)).toBe('ready');
    // Staged, not yet in the scene.
    expect(aircraft.object.children).toHaveLength(0);
    const id = aircraft.spawn(
      P51,
      { position: [0, 300, 0], heading: 0, airborne: {} },
      { staged: true },
    );
    // Drawn at once: no load of its own.
    expect(aircraft.object.children).toHaveLength(1);
    expect(loads).toHaveLength(1);
    expect(aircraft.board(id)).toBe(true);
    expect(aircraft.mountedDrawn).toBe(true);
    // The staged model was taken: the next stage of the type loads another.
    expect(aircraft.stage(P51)).toBe('loading');
    expect(loads).toHaveLength(2);
    aircraft.dispose();
    vehicles.dispose();
  });
  it('draws a staged spawn whose model was still loading once it arrives', async () => {
    const loads: Array<(model: THREE.Object3D) => void> = [];
    const { aircraft, vehicles } = setup(() => new Promise((resolve) => loads.push(resolve)));
    aircraft.stage(P51);
    const id = aircraft.spawn(P51, { position: [0, 12, 0], heading: 0 }, { staged: true });
    expect(aircraft.board(id)).toBe(true);
    // Aboard, but nothing to draw yet: the view leaves the pilot out until there is.
    expect(aircraft.mountedDrawn).toBe(false);
    expect(loads).toHaveLength(1);
    loads[0]?.(new THREE.Group());
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(aircraft.object.children).toHaveLength(1);
    expect(aircraft.mountedDrawn).toBe(true);
    aircraft.dispose();
    vehicles.dispose();
  });
  it('reports a staged model that failed, and a spawn taking it loads its own', async () => {
    let calls = 0;
    const { aircraft, vehicles } = setup(async () => {
      calls++;
      if (calls === 1) throw new Error('offline');
      return new THREE.Group();
    });
    aircraft.stage(P51);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(aircraft.stage(P51)).toBe('failed');
    aircraft.spawn(P51, { position: [0, 12, 0], heading: 0 }, { staged: true });
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(calls).toBe(2);
    expect(aircraft.object.children).toHaveLength(1);
    aircraft.dispose();
    vehicles.dispose();
  });
  it('leaves a staged model to the spawns that ask for it', async () => {
    const { aircraft, vehicles } = setup(async () => new THREE.Group());
    aircraft.stage(P51);
    await new Promise((resolve) => setTimeout(resolve, 0));
    // An airport stand's spawn loads its own and leaves the staged one for the pilot.
    aircraft.spawn(P51, { position: [0, 12, 0], heading: 0 }, { id: 'apron:a' });
    expect(aircraft.stage(P51)).toBe('ready');
    aircraft.dispose();
    vehicles.dispose();
  });
  it('keeps an airport stand’s aircraft whole while the ground under it streams in', async () => {
    let ground = 12;
    const loads: Array<(model: THREE.Object3D) => void> = [];
    const { aircraft, vehicles, fly } = setup(
      () => new Promise((resolve) => loads.push(resolve)),
      () => ground,
    );
    const id = aircraft.spawn(P51, { position: [0, 12, 0], heading: 0 }, { id: 'apron:a' });
    // Before its model arrives nothing seats it: finer terrain a metre higher, then pavement
    // gone from under it, were a step and a fall the flight model took for a crash.
    ground = 13;
    fly(1);
    ground = 11.5;
    fly(1);
    const state = vehicles.world.get(id, AircraftState);
    expect(state?.crashed).toBe(false);
    expect(state?.damage).toBeUndefined();
    // Drawn, it stands on the ground as it is now.
    loads[0]?.(new THREE.Group());
    await new Promise((resolve) => setTimeout(resolve, 0));
    aircraft.render();
    expect(aircraft.pose(id)?.position[1]).toBe(11.5);
    aircraft.dispose();
    vehicles.dispose();
  });
  it('keeps a parked aircraft on the ground as finer terrain and pavement stream in under it', () => {
    let ground = 12;
    const { aircraft, vehicles, fly } = setup(undefined, () => ground);
    // A host's aircraft, parked on coarse ground; no model drawn yet.
    const id = aircraft.spawn(P51, { position: [0, 12, 0], heading: 0 }, { id: 'a', retain: true });
    fly(1);
    aircraft.render();
    expect(vehicles.world.get(id, AircraftState)?.velocity).toEqual([0, 0, 0]);
    // Finer terrain 2 m lower: the flight model leaves an aircraft at rest alone, so it hovered.
    ground = 10;
    fly(0.5);
    aircraft.render();
    expect(aircraft.pose(id)?.position[1]).toBeCloseTo(10, 6);
    // Then something half a metre higher under it (pavement, a finer tile).
    ground = 10.5;
    aircraft.render();
    expect(aircraft.pose(id)?.position[1]).toBeCloseTo(10.5, 6);
    // Still parked and whole where it now stands.
    fly(1);
    const state = vehicles.world.get(id, AircraftState);
    expect(state?.crashed).toBe(false);
    expect(state?.damage).toBeUndefined();
    expect(aircraft.pose(id)?.position[1]).toBeCloseTo(10.5, 6);
    aircraft.dispose();
    vehicles.dispose();
  });
  it('keeps a parked aircraft whole when finer terrain streams in before its first tick', () => {
    // A TourCo base after a reload: placed on coarse terrain, then finer terrain 17 m higher
    // (or 9 m lower) before the flight model first stepped it. It was thrown into the air, or
    // dropped, and came down a wreck.
    for (const step of [17, -9]) {
      let ground = 12;
      const { aircraft, vehicles, fly } = setup(undefined, () => ground);
      const id = aircraft.spawn(
        P51,
        { position: [0, 12, 0], heading: 0 },
        { id: 'a', retain: true },
      );
      ground += step;
      fly(1);
      aircraft.render();
      fly(1);
      aircraft.render();
      const state = vehicles.world.get(id, AircraftState);
      expect(state?.crashed).toBe(false);
      expect(state?.damage).toBeUndefined();
      expect(aircraft.pose(id)?.position[1]).toBeCloseTo(ground, 6);
      aircraft.dispose();
      vehicles.dispose();
    }
  });
  it('leaves an aircraft at rest above the terrain where it stands when the terrain changes', () => {
    let ground = 12;
    const { aircraft, vehicles } = setup(undefined, () => ground);
    // A helicopter set down on a rooftop pad 9 m above the terrain: at rest, gear down.
    const id = aircraft.spawn(OH6, { position: [0, 21, 0], heading: 0 }, { id: 'h', retain: true });
    vehicles.world.patch(id, AircraftState, { gearPosition: 1 });
    aircraft.render();
    ground = 10;
    aircraft.render();
    expect(aircraft.pose(id)?.position[1]).toBe(21);
    aircraft.dispose();
    vehicles.dispose();
  });
  it('breaks the wing against streamed geometry and restores the aircraft on recovery', async () => {
    const { root, vehicles, aircraft, fly } = setup(async () => new THREE.Group());
    const wall = new THREE.Mesh(new THREE.BoxGeometry(3, 8, 0.05), new THREE.MeshBasicMaterial());
    wall.position.set(4, 32, 5);
    root.add(wall);
    root.updateMatrixWorld(true);
    const id = aircraft.spawn(P51, {
      position: [0, 30, 0],
      heading: Math.PI,
      airborne: { speed: 70 },
    });
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(aircraft.board(id)).toBe(true);
    fly(0.25);
    const state = vehicles.world.get(id, AircraftState);
    expect(
      state?.damage?.['left-wing']?.detached,
      JSON.stringify({ state, transform: vehicles.world.get(id, Transform) }),
    ).toBe(true);
    expect(state?.velocity[2]).toBeGreaterThan(30);
    expect(state?.debris?.length).toBe(1);
    expect(aircraft.recover()).toBe(true);
    expect(vehicles.world.get(id, AircraftState)?.damage).toBeUndefined();
    expect(vehicles.world.get(id, AircraftState)?.debris).toBeUndefined();
    aircraft.dispose();
    vehicles.dispose();
    wall.geometry.dispose();
    (wall.material as THREE.Material).dispose();
  });
  it('reports a wreck and repairs it where it lies, at rest with the pilot still aboard', async () => {
    const { vehicles, aircraft } = setup(async () => new THREE.Group());
    const id = aircraft.spawn(P51, { position: [0, 12, 0], heading: 0 });
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(aircraft.damage(id)).toEqual({ broken: 0, crashed: false });
    // Whole: nothing to repair.
    expect(aircraft.repair(id)).toBe(false);
    expect(aircraft.board(id)).toBe(true);
    // Down in a field on its back, a wing gone, at rest.
    const yaw = vehicles.world.get(id, AircraftState)?.yaw ?? 0;
    vehicles.world.set(id, Transform, {
      pos: [40, 13.5, 25],
      rot: vehicleRotation(yaw, 0.4, Math.PI),
    });
    vehicles.world.set(id, AircraftState, {
      ...(vehicles.world.get(id, AircraftState) as AircraftStateData),
      crashed: true,
      grounded: true,
      damage: { 'left-wing': { integrity: 0, detached: true } },
      velocity: [0, 0, 0],
    });
    expect(aircraft.damage(id)).toEqual({ broken: 1, crashed: true });
    expect(aircraft.status()?.crashed).toBe(true);
    expect(aircraft.repair(id)).toBe(true);
    expect(aircraft.damage(id)).toEqual({ broken: 0, crashed: false });
    const state = vehicles.world.get(id, AircraftState);
    expect(state?.grounded).toBe(true);
    expect(state?.debris).toBeUndefined();
    expect(state?.yaw).toBeCloseTo(yaw, 6);
    // On the ground under the wreck, where it lay, level and engine off.
    const t = vehicles.world.get(id, Transform);
    expect(t?.pos).toEqual([40, 12, 25]);
    expect(vehicles.world.get(id, AircraftInput)?.engine).toBe(false);
    expect(aircraft.mountedId).toBe(id);
    expect(aircraft.status()?.crashed).toBe(false);
    // An aircraft in flight with a part off flies on until it is down.
    const flying = aircraft.spawn(P51, { position: [0, 300, 200], heading: 0, airborne: {} });
    vehicles.world.set(flying, AircraftState, {
      ...(vehicles.world.get(flying, AircraftState) as AircraftStateData),
      damage: { 'left-wing': { integrity: 0, detached: true } },
    });
    expect(aircraft.damage(flying)).toEqual({ broken: 1, crashed: false });
    expect(aircraft.repair(flying)).toBe(false);
    expect(aircraft.damage('no-such-aircraft')).toBeUndefined();
    aircraft.dispose();
    vehicles.dispose();
  });
  it("hands back an aircraft's damage and puts it on a new one, parked or flying", async () => {
    const { vehicles, aircraft, fly } = setup(async () => new THREE.Group());
    const id = aircraft.spawn(P51, { position: [0, 12, 0], heading: 0 });
    await new Promise((resolve) => setTimeout(resolve, 0));
    // Whole: nothing to keep.
    expect(aircraft.damageState(id)).toBeUndefined();
    vehicles.world.set(id, AircraftState, {
      ...(vehicles.world.get(id, AircraftState) as AircraftStateData),
      crashed: true,
      damage: { 'left-wing': { integrity: 0, detached: true } },
    });
    const saved = aircraft.damageState(id);
    expect(saved).toEqual({
      parts: { 'left-wing': { integrity: 0, detached: true } },
      crashed: true,
    });
    // A new aircraft where the wreck lay (a reload): a wing off and down, so it stays down.
    const wreck = aircraft.spawn(P51, { position: [60, 12, 0], heading: 0 });
    expect(
      aircraft.restoreDamage(wreck, {
        ...saved,
        parts: { ...saved?.parts, 'no-such-part': { integrity: 0, detached: true } },
      }),
    ).toBe(true);
    expect(aircraft.damage(wreck)).toEqual({ broken: 1, crashed: true });
    expect(aircraft.damageState(wreck)).toEqual(saved);
    expect(aircraft.board(wreck)).toBe(true);
    fly(2, { throttle: 1 });
    expect(aircraft.damage(wreck)).toEqual({ broken: 1, crashed: true });
    expect(aircraft.status()?.crashed).toBe(true);
    // Repaired, it is whole as any other.
    expect(aircraft.repair(wreck)).toBe(true);
    expect(aircraft.damageState(wreck)).toBeUndefined();
    // In the air with a part off and not down: it flies on.
    const flying = aircraft.spawn(P51, { position: [0, 300, 200], heading: 0, airborne: {} });
    aircraft.restoreDamage(flying, { parts: { 'left-wing': { integrity: 0, detached: true } } });
    expect(aircraft.damage(flying)).toEqual({ broken: 1, crashed: false });
    expect(aircraft.restoreDamage('no-such-aircraft', {})).toBe(false);
    aircraft.dispose();
    vehicles.dispose();
  });
  it('toggles a helicopter between assisted and direct cyclic, and only a helicopter', async () => {
    const { aircraft, vehicles, fly } = setup(async () => new THREE.Group());
    const id = aircraft.spawn(OH6, { position: [0, 500, 0], heading: 0, airborne: {} });
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(aircraft.board(id)).toBe(true);
    fly(1 / 30, { cyclic: 1 });
    expect(vehicles.world.get(id, AircraftInput)?.cyclicMode).toBe('direct');
    // Full aft stick is the whole swashplate: in just over half a second the nose is past the
    // assisted cyclic's 0.65 rad limit (held for a second, the helicopter goes over backwards).
    fly(0.6, { pitch: 1 });
    expect(vehicles.world.get(id, AircraftState)?.pitch).toBeGreaterThan(0.75);
    fly(1 / 30, { cyclic: 1 });
    expect(vehicles.world.get(id, AircraftInput)?.cyclicMode).toBe('assisted');
    fly(4);
    expect(Math.abs(vehicles.world.get(id, AircraftState)?.pitch ?? 1)).toBeLessThan(0.2);
    aircraft.dispose();
    const plane = setup(async () => new THREE.Group());
    const p51 = plane.aircraft.spawn(P51, { position: [0, 500, 0], heading: 0, airborne: {} });
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(plane.aircraft.board(p51)).toBe(true);
    plane.fly(1 / 30, { cyclic: 1 });
    expect(plane.vehicles.world.get(p51, AircraftInput)?.cyclicMode).toBeUndefined();
    // An airplane with control surfaces takes the same control as its own direct mode.
    expect(plane.vehicles.world.get(p51, AircraftInput)?.controlMode).toBe('direct');
    plane.fly(1, {});
    expect(plane.vehicles.world.get(p51, AircraftState)?.elevatorTrim).toBeDefined();
    plane.fly(1 / 30, { cyclic: 1 });
    expect(plane.vehicles.world.get(p51, AircraftInput)?.controlMode).toBe('assisted');
    plane.aircraft.dispose();
    plane.vehicles.dispose();
    vehicles.dispose();
  });
  it('starts an airplane on an approach with its wheels and flaps down', async () => {
    const { vehicles, aircraft, fly } = setup(async () => new THREE.Group());
    const id = aircraft.spawn(P51, {
      position: [0, 400, 0],
      heading: 0,
      airborne: { configuration: 'landing' },
    });
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(aircraft.board(id)).toBe(true);
    const start = vehicles.world.get(id, AircraftState);
    fly(5);
    const flown = vehicles.world.get(id, AircraftState);
    expect([flown?.gearPosition, flown?.flapPosition]).toEqual([1, 1]);
    expect(flown?.verticalSpeed).toBeLessThan(-1);
    expect(flown?.verticalSpeed).toBeGreaterThan(-5);
    expect(Math.abs((flown?.airspeed ?? 0) / (start?.airspeed ?? 1) - 1)).toBeLessThan(0.08);
    aircraft.dispose();
    vehicles.dispose();
  });
  it('retains cockpit power, mixes spring-loaded axes with keyboard intent, and drives independent engines', async () => {
    const { aircraft, vehicles, fly } = setup(async () => new THREE.Group());
    const id = aircraft.spawn('molen.entities.aircraft.baron_g58', {
      position: [0, 500, 0],
      heading: 0,
      airborne: {},
    });
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(aircraft.board(id)).toBe(true);
    aircraft.view = 'cockpit';
    const session = aircraft.cockpitSession();
    if (!session) throw new Error('Expected active cockpit');
    const controls = session.cockpit.controls;
    const stick = controls.find((c) => c.action === 'stick');
    const throttles = controls.filter((c) => c.action === 'power' && c.engine);
    expect(throttles).toHaveLength(2);
    const [left, right] = throttles;
    if (!stick || !left?.engine || !right?.engine) throw new Error('Missing primary controls');
    session.change({ control: left, value: 0.9 });
    session.change({ control: right, value: 0.2 });
    session.change({ control: stick, value: 0.3, pitch: 0.2 });
    fly(0.5);
    expect(vehicles.world.get(id, AircraftInput)?.pitch).toBe(0.2);
    expect(vehicles.world.get(id, AircraftInput)?.roll).toBe(0.3);
    const engines = vehicles.world.get(id, AircraftState)?.engines;
    expect(engines?.[left.engine]?.thrust).toBeGreaterThan(
      engines?.[right.engine]?.thrust ?? Infinity,
    );
    session.release();
    fly(0.1);
    expect(vehicles.world.get(id, AircraftInput)?.pitch).toBe(0);
    expect(vehicles.world.get(id, AircraftInput)?.roll).toBe(0);
    expect(vehicles.world.get(id, AircraftInput)?.engines?.[left.engine]?.power).toBe(0.9);
    const brake = controls.find((c) => c.action === 'brake');
    if (!brake) throw new Error('Expected brake control');
    session.change({ control: brake, value: 1 });
    fly(0.1);
    expect(vehicles.world.get(id, AircraftInput)?.brake).toBe(true);
    fly(0.1, { throttle: 1 });
    expect(vehicles.world.get(id, AircraftInput)?.engines?.[left.engine]?.power).toBeUndefined();
    const mixture = controls.find((c) => c.action === 'mixture' && c.engine === left.engine);
    const propeller = controls.find((c) => c.action === 'propeller' && c.engine === right.engine);
    if (!mixture || !propeller) throw new Error('Expected independent engine controls');
    session.change({ control: mixture, value: 0 });
    session.change({ control: propeller, value: 0 });
    fly(0.2, { throttle: 1 });
    const retained = vehicles.world.get(id, AircraftInput)?.engines;
    expect(retained?.[left.engine]?.mixture).toBe(0);
    expect(retained?.[right.engine]?.propeller).toBe(0);
    expect(vehicles.world.get(id, AircraftState)?.engines?.[left.engine]?.thrust).toBe(0);
    expect(vehicles.world.get(id, AircraftState)?.engines?.[right.engine]?.thrust).toBeGreaterThan(
      0,
    );
    aircraft.view = 'chase';
    expect(aircraft.cockpitSession()).toBeUndefined();
    aircraft.dispose();
    vehicles.dispose();
  });
  it('preserves the Osprey parked vertical nacelle preset while airborne launches use forward thrust', () => {
    const { vehicles, aircraft } = setup();
    const id = aircraft.spawn('molen.entities.aircraft.mv_22b', {
      position: [0, 12, 0],
      heading: 0,
    });
    expect(vehicles.world.get(id, AircraftInput)?.thrustVector).toBe(1);
    expect(vehicles.world.get(id, AircraftState)?.thrustVectorPosition).toBe(1);
    const flying = aircraft.spawn('molen.entities.aircraft.mv_22b', {
      position: [100, 500, 0],
      heading: 0,
      airborne: { speed: 90 },
    });
    expect(vehicles.world.get(flying, AircraftInput)?.thrustVector ?? 0).toBe(0);
    expect(vehicles.world.get(flying, AircraftState)?.thrustVectorPosition ?? 0).toBe(0);
    aircraft.dispose();
    vehicles.dispose();
  });
  it('lists the flyable types in the entities pack', () => {
    const aircraft = EarthAircraft.typeIds(ENTITY_TYPES);
    expect(aircraft).toHaveLength(56);
    expect(aircraft).toEqual(
      expect.arrayContaining([
        P51,
        OH6,
        'molen.entities.aircraft.airliner',
        'molen.entities.aircraft.mv_22b',
        'molen.entities.aircraft.av_8b',
        'molen.entities.aircraft.f_16b',
        'molen.entities.aircraft.santas_sleigh',
      ]),
    );
    expect(EarthVehicles.typeIds(ENTITY_TYPES)).toContain('molen.entities.vehicle.sedan');
  });

  it('starts the sleigh in a stationary hover when launched with zero speed', () => {
    const { aircraft, vehicles, fly } = setup();
    const id = aircraft.spawn('molen.entities.aircraft.santas_sleigh', {
      position: [0, 100, 0],
      heading: 0,
      airborne: { speed: 0 },
    });
    expect(aircraft.board(id)).toBe(true);
    fly(1);
    expect(aircraft.status()).toMatchObject({
      airspeed: 0,
      grounded: false,
      stalled: false,
      gearDown: true,
    });
    expect(aircraft.position).toEqual([0, 100, 0]);
    aircraft.dispose();
    vehicles.dispose();
  });

  it('flies the sleigh on autopilot without shaking its nose or its bank', () => {
    // Ground rising a meter a second under it, so that the height always wants correcting.
    let ticks = 0;
    const { aircraft, vehicles, fly } = setup(undefined, () => ticks / 30);
    const id = aircraft.spawn('molen.entities.aircraft.santas_sleigh', {
      position: [0, 200, 0],
      heading: 0,
      airborne: { speed: 70 },
    });
    expect(aircraft.board(id)).toBe(true);
    expect(aircraft.engageAutopilot({ heading: Math.PI / 2, height: 150 })).toBe(true);
    let last = aircraft.status();
    let most = 0;
    for (; ticks < 30 * 30; ticks++) {
      fly(1 / 30);
      const now = aircraft.status();
      if (last && now)
        most = Math.max(most, Math.abs(now.pitch - last.pitch), Math.abs(now.roll - last.roll));
      last = now;
    }
    expect(most).toBeLessThan(0.03);
    expect(aircraft.autopilot).toBeDefined();
    expect(last?.heading).toBeCloseTo(Math.PI / 2, 2);
    expect(last?.altitudeAGL).toBeGreaterThan(140);
    expect(last?.altitudeAGL).toBeLessThan(160);
    aircraft.dispose();
    vehicles.dispose();
  });

  it('runs a hang glider off a slope with the stick held forward, and stands it up again', () => {
    // Downhill to the north, the way it faces, and flat from 300 m on.
    const slope = (_x: number, z: number) => 100 + Math.max(-300, Math.min(0, z)) * 0.31;
    const { aircraft, vehicles, fly } = setup(undefined, slope);
    const id = aircraft.spawn('molen.entities.aircraft.hang_glider', {
      position: [0, 100, 0],
      heading: 0,
    });
    expect(aircraft.board(id)).toBe(true);
    fly(1);
    expect(aircraft.status()).toMatchObject({ grounded: true, engine: false, airspeed: 0 });
    fly(12, { pitch: -1 });
    // Off the ground and still holding the key from the run: it does not dive back into the hill.
    expect(aircraft.status()).toMatchObject({ grounded: false, crashed: false });
    const away = aircraft.status()?.altitudeAGL ?? 0;
    expect(away).toBeGreaterThan(4);
    fly(0.1);
    fly(4, { pitch: -0.6 });
    expect(aircraft.status()?.airspeed).toBeGreaterThan(11);
    // Flown out over the flat, flared and stopped.
    for (let t = 0; t < 110; t += 1 / 30) {
      const height = aircraft.status()?.altitudeAGL ?? 0;
      fly(1 / 30, { pitch: height < 2.2 && height > 0.05 ? (2.4 - height) * 0.7 : 0 });
    }
    expect(aircraft.status()).toMatchObject({ grounded: true, crashed: false });
    expect(aircraft.status()?.airspeed).toBeLessThan(0.5);
    expect(vehicles.world.get(id, AircraftState)?.prone).toBe(0);
    aircraft.dispose();
    vehicles.dispose();
  });

  it('starts a P-51 in flight along the requested compass heading', () => {
    const { aircraft, fly } = setup();
    const id = aircraft.spawn(P51, {
      position: [0, 312, 0],
      heading: Math.PI / 2,
      airborne: {},
    });
    expect(aircraft.board(id)).toBe(true);
    fly(2);
    const status = aircraft.status();
    expect(status?.label).toMatch(/Mustang|P-51/);
    expect(status?.grounded).toBe(false);
    expect(status?.crashed).toBe(false);
    expect(status?.engine).toBe(true);
    expect(status?.gearDown).toBe(false);
    expect(status?.heading).toBeCloseTo(Math.PI / 2, 1);
    expect(status?.airspeed).toBeGreaterThan(55);
    expect(status?.altitudeAGL).toBeGreaterThan(240);
    // East is +X in the Earth frame: two seconds at ~70 m/s.
    const position = aircraft.position as [number, number, number];
    expect(position[0]).toBeGreaterThan(110);
    expect(Math.abs(position[2])).toBeLessThan(20);
  });

  it('holds an altitude above sea level over a valley and climbs by the ground only at a ridge', () => {
    // A valley floor at 12 m, then a ridge rising 590 m in a kilometre (Corcovado's north face).
    const ridge = (x: number) => (x < 1500 ? 12 : x < 2500 ? 12 + ((x - 1500) / 1000) * 590 : 602);
    // setup's ground takes no position: it is read where the airplane is.
    let at = 0;
    const { aircraft: flown, fly: flyOver } = setup(undefined, () => ridge(at));
    const id = flown.spawn(P51, { position: [0, 700, 0], heading: Math.PI / 2, airborne: {} });
    expect(flown.board(id)).toBe(true);
    expect(flown.engageAutopilot({ heading: Math.PI / 2, altitude: 700, height: 80 })).toBe(true);
    expect(flown.autopilot?.altitude).toBe(700);
    let lowest = Number.POSITIVE_INFINITY;
    let highest = Number.NEGATIVE_INFINITY;
    let clearance = Number.POSITIVE_INFINITY;
    for (let second = 0; second < 30; second++) {
      for (let tick = 0; tick < 30; tick++) {
        at = (flown.position as number[] | undefined)?.[0] ?? 0;
        flyOver(1 / 30);
      }
      const position = flown.position as number[];
      const status = flown.status();
      expect(status?.crashed).toBe(false);
      clearance = Math.min(clearance, (position[1] as number) - ridge(position[0] as number));
      if ((position[0] as number) < 1200) {
        lowest = Math.min(lowest, position[1] as number);
        highest = Math.max(highest, position[1] as number);
      }
    }
    // Level over the valley, not down at a height over its floor; never near the ridge.
    expect(lowest).toBeGreaterThan(650);
    expect(highest).toBeLessThan(760);
    expect(clearance).toBeGreaterThan(40);
    expect((flown.position as number[])[0]).toBeGreaterThan(2600);
  });

  it('starts up a hill long before its foot on autopilot, and keeps the nose steady over it', () => {
    // Level ground, then from 4 km a hill rising 250 m in a kilometre and falling as steeply.
    const hill = (x: number) => Math.max(0, 250 - Math.abs(x - 5000) / 4);
    const { aircraft: flown, fly: flyOver, vehicles } = setup(undefined, (x) => hill(x));
    const id = flown.spawn(P51, {
      position: [0, 250, 0],
      heading: Math.PI / 2,
      airborne: { speed: 130 },
    });
    expect(flown.board(id)).toBe(true);
    flown.setPower(0.7);
    expect(flown.engageAutopilot({ heading: Math.PI / 2, height: 250 })).toBe(true);
    let atFoot: number | undefined;
    let least = Number.POSITIVE_INFINITY;
    let swing = 0;
    let last = flown.status()?.pitch ?? 0;
    for (let tick = 0; tick < 30 * 46; tick++) {
      flyOver(1 / 30);
      const [x, y] = flown.position as [number, number, number];
      const pitch = flown.status()?.pitch ?? 0;
      if (x > 4000) atFoot ??= y;
      if (tick > 150) {
        least = Math.min(least, y - hill(x));
        swing = Math.max(swing, Math.abs(pitch - last) * 30);
      }
      last = pitch;
    }
    expect(flown.autopilot).toBeDefined();
    expect((flown.position as number[])[0]).toBeGreaterThan(5500);
    expect(atFoot).toBeGreaterThan(300);
    expect(least).toBeGreaterThan(225);
    // Under 4 degrees a second, where it once went through 20.
    expect(swing).toBeLessThan(0.07);
    flown.dispose();
    vehicles.dispose();
  }, 20_000); // 46 s of flight: 3 s alone, more on a loaded machine.

  it('climbs on back pressure and adds power with the throttle lever', () => {
    const { aircraft, fly } = setup();
    aircraft.board(aircraft.spawn(P51, { position: [0, 512, 0], heading: 0, airborne: {} }));
    const power = aircraft.status()?.power ?? 0;
    fly(1.5, { pitch: 1, throttle: 1 });
    const status = aircraft.status();
    expect(status?.verticalSpeed).toBeGreaterThan(1);
    expect(status?.power).toBeGreaterThan(power);
    // Heading north: -Z.
    expect((aircraft.position as number[])[2]).toBeLessThan(-60);
  });

  it('refuses a normal exit in the air, and release removes the spawned aircraft', () => {
    const { vehicles, aircraft, fly } = setup();
    const id = aircraft.spawn(OH6, { position: [100, 212, 100], heading: 0, airborne: {} });
    expect(aircraft.board(id)).toBe(true);
    fly(0.5);
    expect(aircraft.exit()).toBeUndefined();
    expect(aircraft.message).toMatch(/Land/);
    const ground = aircraft.release();
    expect(ground?.[1]).toBe(12);
    expect(aircraft.mountedId).toBeUndefined();
    expect(vehicles.world.exists(id)).toBe(false);
  });

  it('ejects in flight and leaves the aircraft flying on without a pilot', () => {
    const { vehicles, aircraft, fly } = setup();
    const id = aircraft.spawn(P51, {
      position: [0, 512, 0],
      heading: 0,
      airborne: { speed: 80 },
    });
    expect(aircraft.board(id)).toBe(true);
    fly(0.5);
    expect(aircraft.ejectable).toBe(true);
    // The HUD's status says so too, for a host's own eject control.
    expect(aircraft.status()?.ejectable).toBe(true);
    // Not a wreck: nothing to climb out of.
    expect(aircraft.climbOut()).toBeUndefined();
    const seat = aircraft.eject();
    if (seat === undefined) throw new Error('Expected the seat to fire');
    expect(seat.position[1]).toBeGreaterThan(400);
    expect(Math.hypot(...seat.velocity)).toBeGreaterThan(50);
    expect(aircraft.mountedId).toBeUndefined();
    // The aircraft stays, hands off, with its ejection mechanism (if any) run.
    expect(vehicles.world.exists(id)).toBe(true);
    const input = vehicles.world.get(id, AircraftInput);
    expect(input?.actuators?.eject).toBe(true);
    expect(input?.pitch).toBe(0);
    aircraft.dispose();
    vehicles.dispose();
  });

  it('climbs out of a wreck at rest, and of one still reporting speed on a second try', () => {
    const { vehicles, aircraft } = setup();
    const id = aircraft.spawn(P51, { position: [0, 12, 0], heading: 0 });
    expect(aircraft.board(id)).toBe(true);
    // Sliding on: the seat would fire, and climbing out waits for a second try.
    vehicles.world.patch(id, AircraftState, { crashed: true, velocity: [0, 0, 12] });
    expect(aircraft.ejectable).toBe(true);
    expect(aircraft.climbOut()).toBeUndefined();
    expect(aircraft.message).toMatch(/still moving/);
    const out = aircraft.climbOut();
    expect(out?.[1]).toBeCloseTo(vehicles.world.get(id, Transform)?.pos[1] ?? 0);
    expect(aircraft.mountedId).toBeUndefined();
    // The wreck stays where it lies, its engine cut and brakes held.
    expect(vehicles.world.exists(id)).toBe(true);
    expect(vehicles.world.get(id, AircraftInput)).toMatchObject({ engine: false, brake: true });
    // At rest it is left at once, and the seat does not fire.
    expect(aircraft.board(id)).toBe(true);
    vehicles.world.patch(id, AircraftState, { crashed: true, velocity: [0, 0, 0] });
    expect(aircraft.ejectable).toBe(false);
    expect(aircraft.status()?.ejectable).toBe(false);
    expect(aircraft.eject()).toBeUndefined();
    expect(aircraft.climbOut()).toBeDefined();
    aircraft.dispose();
    vehicles.dispose();
  });

  it('parks on the ground with the engine off and lets the pilot step out', () => {
    const { aircraft, fly } = setup();
    const id = aircraft.spawn(P51, { position: [0, 12, 0], heading: 0 });
    expect(aircraft.board(id)).toBe(true);
    fly(0.5);
    const status = aircraft.status();
    expect(status?.grounded).toBe(true);
    expect(status?.engine).toBe(false);
  });
});

describe('spawned cars', () => {
  it('finds open ground beside a structure instead of parking on it', () => {
    const root = new THREE.Group();
    // A 20 m landmark block standing where the car was asked to start.
    const block = new THREE.Mesh(new THREE.BoxGeometry(24, 20, 24), new THREE.MeshBasicMaterial());
    block.position.set(0, 10 + 10, 0);
    root.add(block);
    root.updateMatrixWorld(true);
    const vehicles = new EarthVehicles({
      root,
      sampleHeight: () => 10,
      loadModel: async () => new THREE.Group(),
      types: ENTITY_TYPES,
    });
    const id = vehicles.spawnNear('molen.entities.vehicle.sedan', 0, 0, 0) as string;
    expect(id).toBeDefined();
    const pos = vehicles.world.get(id, Transform)?.pos as [number, number, number];
    expect(pos[1]).toBe(10);
    // Clear of the block's 12 m half-width plus the car.
    expect(Math.max(Math.abs(pos[0]), Math.abs(pos[2]))).toBeGreaterThan(12);
  });

  it('settles a standing car onto finer ground that streams in after it was added', () => {
    const root = new THREE.Group();
    let ground = 10;
    const vehicles = new EarthVehicles({
      root,
      sampleHeight: () => ground,
      loadModel: async () => new THREE.Group(),
      types: ENTITY_TYPES,
    });
    const id = vehicles.spawn('molen.entities.vehicle.sedan', [0, 10, 0], 0) as string;
    ground = 14.5;
    vehicles.update(1 / 30, { throttle: 0, steering: 0, brake: true });
    expect(vehicles.world.get(id, Transform)?.pos[1]).toBeCloseTo(14.5, 6);
  });

  it('adds a car, seats the driver without walking to it, and removes it on release', () => {
    const { vehicles } = setup();
    const id = vehicles.spawn('molen.entities.vehicle.sedan', [50, 12, 50], Math.PI / 2);
    expect(id).toBeDefined();
    expect(vehicles.board(id as string)).toBe(true);
    expect(vehicles.mountedId).toBe(id);
    expect(vehicles.heading).toBeCloseTo(Math.PI / 2, 6);
    for (let i = 0; i < 60; i++)
      vehicles.update(1 / 30, { throttle: 1, steering: 0, brake: false });
    expect(vehicles.speed).toBeGreaterThan(2);
    expect((vehicles.position as number[])[0]).toBeGreaterThan(50);
    // Survives a sync that no longer sees it on any tile.
    vehicles.sync(performance.now() + 10_000);
    expect(vehicles.world.has(id as string, Vehicle)).toBe(true);
    const at = vehicles.release();
    expect(at?.[0]).toBeGreaterThan(50);
    expect(vehicles.mountedId).toBeUndefined();
    expect(vehicles.world.exists(id as string)).toBe(false);
  });
});
