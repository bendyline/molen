import { idleNavigationInput, NavigationInputSource } from '@bendyline/molen-client/navigation';
import { EarthVehicles } from '@bendyline/molen-earth/client';
import { AircraftInput, AircraftState } from '@bendyline/molen-kernel/aircraft';
import type { TypeLibrary } from '@bendyline/molen-kernel/content';
import { Transform } from '@bendyline/molen-kernel/world';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import type { AirportStart } from './airport-start';
import { ENTITY_TYPES, lazyEntityTypes } from './test-content';
import { aircraftBlocks, WorldAircraft } from './world-aircraft';

function controls(keys: string[] = []) {
  const input = idleNavigationInput();
  input.move.forward = Number(keys.includes('KeyW')) - Number(keys.includes('KeyS'));
  input.pilot = {
    throttle: Number(keys.includes('ShiftLeft')),
    yaw: 0,
    engine: 0,
    gear: 0,
    flaps: 0,
    recover: 0,
  };
  return input;
}

async function setup(
  loadModel: (id: string) => Promise<THREE.Object3D> = async () => new THREE.Group(),
  terrainHeight: () => number | undefined = () => 0,
  airfield: AirportStart | 'practice' = 'practice',
  canPlace?: () => boolean,
  types: TypeLibrary = ENTITY_TYPES,
) {
  const root = new THREE.Group();
  let flight: WorldAircraft;
  const vehicles: EarthVehicles = new EarthVehicles({
    root,
    sampleHeight: (x, z) => flight?.groundHeight(x, z) ?? 0,
    loadModel: async () => new THREE.Group(),
    types,
    obstacles: (box, except) => aircraftBlocks(vehicles.world, box, except),
  });
  flight = new WorldAircraft(
    vehicles.world,
    root,
    terrainHeight,
    [10000, 50, 20000],
    loadModel,
    types,
    undefined,
    airfield,
    canPlace,
  );
  flight.sync();
  await new Promise((resolve) => setTimeout(resolve, 0));
  return { root, vehicles, flight };
}
describe('world aircraft', () => {
  it('uses real runway height, heading and rotated boarding points without a practice island', async () => {
    let height: number | undefined;
    let terrainReady = false;
    const start: AirportStart = { label: 'Airport', position: [100, 200], yaw: Math.PI / 2 };
    const { flight, vehicles } = await setup(
      async () => new THREE.Group(),
      () => height,
      start,
      () => terrainReady,
    );
    await flight.request('p51d');
    expect(flight.ready).toBe(false);
    expect(flight.has('p51d')).toBe(false);
    height = 17;
    flight.sync();
    expect(flight.ready).toBe(false);
    expect(flight.has('p51d')).toBe(false);
    terrainReady = true;
    flight.sync();
    await flight.request('p51d');
    expect(flight.center).toEqual([100, 200]);
    expect(flight.spawnPosition('p51d')).toEqual([100, 17, 200]);
    expect(flight.groundHeight(100, 200)).toBe(17);
    expect(flight.object.getObjectByName('practice-airfield')).toBeUndefined();
    const transform = vehicles.world.get('aircraft-p51d', Transform);
    expect(transform?.rot).toEqual([0, Math.sin(Math.PI / 4), 0, Math.cos(Math.PI / 4)]);
    expect(flight.enter(flight.visitPosition('p51d'))).toBe(true);
    expect(flight.state?.yaw).toBeCloseTo(Math.PI / 2);
    vehicles.world.patch('aircraft-p51d', AircraftState, { crashed: true });
    flight.key('Backspace');
    expect(flight.state?.yaw).toBeCloseTo(Math.PI / 2);
    expect(flight.state?.crashed).toBe(false);
    height = 19;
    flight.render();
    expect(vehicles.world.get('aircraft-p51d', Transform)?.pos[1]).toBe(19);
    flight.dispose();
    vehicles.dispose();
  });

  it('keeps only the selected airport aircraft on the runway', async () => {
    const { flight, vehicles } = await setup(
      async () => new THREE.Group(),
      () => 12,
      {
        label: 'Airport',
        position: [100, 200],
        yaw: 0.7,
      },
    );
    expect(vehicles.world.query({ name: 'aircraft' }).count()).toBe(0);
    for (const kind of ['p51d', 'oh6', 'airliner', 'f_16b']) {
      await flight.request(kind);
      expect(flight.has(kind)).toBe(true);
      expect(vehicles.world.query({ name: 'aircraft' }).count()).toBe(1);
      expect(flight.spawnPosition(kind)).toEqual([100, 12, 200]);
    }
    flight.dispose();
    vehicles.dispose();
  });
  it('names aircraft from the catalog and reads a type before building its aircraft', async () => {
    // As the explorer reads them: each heavy aircraft's definition waits for `ensure`.
    const types = await lazyEntityTypes();
    const p51d = 'molen.entities.aircraft.p51d';
    const airliner = 'molen.entities.aircraft.airliner';
    expect(types.isLoaded(p51d)).toBe(false);
    expect(types.isLoaded(airliner)).toBe(false);
    const start: AirportStart = { label: 'Airport', position: [100, 200], yaw: 0 };
    const { flight, vehicles } = await setup(
      async () => new THREE.Group(),
      () => 12,
      start,
      undefined,
      types,
    );
    const label = ENTITY_TYPES.component<import('@bendyline/molen-schema').AircraftData>(
      p51d,
      'aircraft',
    ).spec.label;
    expect(flight.choices).toContainEqual({ kind: 'p51d', label });
    expect(flight.label('p51d')).toBe(label);
    await flight.request('p51d');
    expect(types.isLoaded(p51d)).toBe(true);
    expect(flight.has('p51d')).toBe(true);
    expect(vehicles.world.exists('aircraft-p51d')).toBe(true);
    // An airport stand's aircraft is read the same way.
    expect(await flight.spawnApron('stand-1', airliner, 120, 220, 0)).toBe(true);
    expect(types.isLoaded(airliner)).toBe(true);
    expect(vehicles.world.exists('aircraft-stand-1')).toBe(true);
    flight.dispose();
    vehicles.dispose();
  });
  it('settles apron aircraft onto refined ground and hides other cockpits until approached', async () => {
    let height = 12;
    const type = 'molen.entities.aircraft.cessna_172s';
    const data = ENTITY_TYPES.component<import('@bendyline/molen-schema').AircraftData>(
      type,
      'aircraft',
    );
    const cabinName = data.spec.visual.interior?.nodes?.[0];
    if (!cabinName) throw new Error('Missing cockpit');
    const cabin = new THREE.Group();
    cabin.name = cabinName;
    const { flight, vehicles } = await setup(
      async (id) => {
        const model = new THREE.Group();
        if (id === type) model.add(cabin);
        return model;
      },
      () => height,
    );
    await flight.spawnApron('apron:a', type, 0, 0, 0);
    height = 18;
    flight.render([100, 20, 0]);
    expect(flight.apronPose('apron:a')?.position[1]).toBe(18);
    expect(cabin.visible).toBe(false);
    flight.render([0, 20, 0]);
    expect(cabin.visible).toBe(true);
    vehicles.world.patch('aircraft-apron:a', AircraftState, { grounded: false });
    height = 30;
    flight.render([0, 20, 0]);
    expect(flight.apronPose('apron:a')?.position[1]).toBe(18);
    flight.dispose();
    vehicles.dispose();
  });
  it('boards and flies one of two apron aircraft of the same type without moving the other', async () => {
    const { flight, vehicles, root } = await setup();
    const type = 'molen.entities.aircraft.cessna_172s';
    await flight.spawnApron('apron:a', type, 0, 0, Math.PI);
    await flight.spawnApron('apron:b', type, 100, 0, Math.PI);
    const mountable = ENTITY_TYPES.components(type).mountable as {
      entries: [number, number, number][];
    };
    const entry = mountable.entries[0] as [number, number, number];
    const pavement = new THREE.Mesh(
      new THREE.BoxGeometry(80, 0.12, 80),
      new THREE.MeshBasicMaterial(),
    );
    pavement.position.y = 0.06;
    root.add(pavement);
    expect(flight.enter([entry[0], 1.7, entry[2]])).toBe(true);
    expect(flight.mountedKind).toBe('apron:a');
    expect(flight.label('apron:a')).toContain('172');
    flight.key('KeyI');
    for (let n = 0; n < 3600 && (flight.state?.grounded ?? true); n++) {
      const input = controls([
        'ShiftLeft',
        ...((flight.state?.airspeed ?? 0) > 32 ? ['KeyS'] : []),
      ]);
      flight.input(1 / 60, input);
      vehicles.world.step();
    }
    expect(flight.apronPose('apron:a')?.position[2]).toBeGreaterThan(100);
    expect(flight.state?.grounded, JSON.stringify(flight.state)).toBe(false);
    expect(flight.apronPose('apron:b')?.position).toEqual([100, 0, 0]);
    flight.removeApron('apron:a');
    expect(flight.apronPose('apron:a')).toBeDefined();
    flight.dispose();
    vehicles.dispose();
    pavement.geometry.dispose();
    (pavement.material as THREE.Material).dispose();
  });
  it('uses contact normals at the practice runway instead of freezing on a wing strike', async () => {
    const { root, vehicles, flight } = await setup();
    flight.enter(flight.visitPosition('p51d'));
    vehicles.world.patch('aircraft-p51d', Transform, { pos: [0, 30, 0], rot: [0, 0, 0, 1] });
    vehicles.world.patch('aircraft-p51d', AircraftState, {
      grounded: false,
      velocity: [0, 0, 70],
      gearPosition: 1,
    });
    const wall = new THREE.Mesh(new THREE.BoxGeometry(3, 8, 0.05), new THREE.MeshBasicMaterial());
    wall.position.set(4, 32, 5);
    root.add(wall);
    root.updateMatrixWorld(true);
    for (let i = 0; i < 12; i++) {
      flight.input(1 / 60, controls());
      vehicles.world.step();
    }
    expect(flight.state?.damage?.['left-wing']?.detached).toBe(true);
    expect(flight.state?.velocity[2]).toBeGreaterThan(30);
    expect(flight.status()).toContain('left wing');
    flight.dispose();
    vehicles.dispose();
    wall.geometry.dispose();
    (wall.material as THREE.Material).dispose();
  });
  it('preserves cockpit controls while keyboard or joystick axes override their movement', async () => {
    const { vehicles, flight } = await setup();
    flight.enter(flight.visitPosition('p51d'));
    const session = flight.cockpitSession();
    expect(session).toBeDefined();
    session?.change({
      control: { id: 'stick', label: 'Stick', action: 'stick', nodes: [] },
      value: 0.4,
      pitch: 0.3,
    });
    session?.change({
      control: { id: 'brake', label: 'Brake', action: 'brake', nodes: [] },
      value: 1,
    });
    flight.input(1 / 60, controls());
    expect(vehicles.world.get('aircraft-p51d', AircraftInput)).toMatchObject({
      pitch: 0.3,
      roll: 0.4,
      brake: true,
    });
    const axes = controls();
    axes.move = { forward: -0.7, right: -0.2, up: 0 };
    flight.input(1 / 60, axes);
    expect(vehicles.world.get('aircraft-p51d', AircraftInput)).toMatchObject({
      pitch: 0.7,
      roll: -0.2,
      brake: true,
    });
    session?.release();
    session?.change({
      control: { id: 'brake', label: 'Brake', action: 'brake', nodes: [] },
      value: 0,
    });
    flight.input(1 / 60, controls());
    expect(vehicles.world.get('aircraft-p51d', AircraftInput)).toMatchObject({
      pitch: 0,
      roll: 0,
      brake: false,
    });
    flight.dispose();
    vehicles.dispose();
  });
  it('uses raw joystick axes for proportional flight and an absolute throttle lever', async () => {
    const { vehicles, flight } = await setup();
    flight.enter(flight.visitPosition('p51d'));
    const pad = {
      id: 'Flight stick',
      index: 0,
      connected: true,
      mapping: '',
      axes: [0.44, 0.66, -0.44, -1],
      buttons: [],
    };
    const source = new NavigationInputSource({
      element: { addEventListener() {}, removeEventListener() {} },
      profile: 'pilot',
      getGamepads: () => (pad.connected ? [pad] : []),
    });
    const profile = source.map.getProfile();
    profile.axes = [
      { axis: 0, action: 'nav-right' },
      { axis: 1, action: 'nav-back' },
      { axis: 2, action: 'nav-yaw-right' },
      { axis: 3, action: 'nav-power', mode: 'unit', invert: true },
    ];
    source.map.defineProfile('pilot', profile);
    flight.input(1 / 60, source.read(1 / 60));
    expect(vehicles.world.get('aircraft-p51d', AircraftInput)).toMatchObject({
      roll: (0.44 - 0.12) / 0.88,
      pitch: (0.66 - 0.12) / 0.88,
      yaw: -(0.44 - 0.12) / 0.88,
      power: 1,
    });
    pad.axes[3] = 1;
    flight.input(1 / 60, source.read(1 / 60));
    expect(flight.power).toBe(0);
    pad.axes[3] = 0;
    flight.input(1 / 60, source.read(1 / 60));
    expect(flight.power).toBe(0.5);
    pad.connected = false;
    flight.input(1 / 60, source.read(1 / 60));
    expect(vehicles.world.get('aircraft-p51d', AircraftInput)).toMatchObject({
      roll: 0,
      pitch: 0,
      yaw: 0,
      power: 0.5,
    });
    source.dispose();
    flight.dispose();
    vehicles.dispose();
  });
  it('boards the sleigh at the bench, lifts from rest and comes back to hover', async () => {
    const { flight, vehicles } = await setup();
    const kind = 'santas_sleigh';
    expect(flight.choices).toContainEqual({ kind, label: "Santa's Sleigh" });
    await flight.request(kind);
    expect(flight.enter(flight.visitPosition(kind))).toBe(true);
    expect(flight.help).toContain('S lift');
    flight.key('KeyI');
    const advance = (keys: string[]) => {
      for (let tick = 0; tick < 60; tick++) {
        flight.input(1 / 60, controls(keys));
        vehicles.update(1 / 60, { throttle: 0, steering: 0, brake: false });
      }
    };
    advance(['KeyS']);
    expect(flight.state?.altitudeAGL).toBeGreaterThan(3);
    advance([]);
    expect(flight.status()).toContain('0 mph');
    expect(flight.status()).toContain('Hovering');
    expect(flight.state).toMatchObject({
      grounded: false,
      stalled: false,
      crashed: false,
      airspeed: 0,
    });
    flight.dispose();
    vehicles.dispose();
  });
  it('loads the selected catalog aircraft only, evicts the previous addition and boards it', async () => {
    const loads: string[] = [];
    const { vehicles, flight } = await setup(async (id) => {
      loads.push(id);
      return new THREE.Group();
    });
    expect(flight.choices).toHaveLength(55);
    expect(loads).toHaveLength(3);
    await flight.request('f_16b');
    await flight.request('f_16b');
    expect(loads).toHaveLength(4);
    expect(flight.has('f_16b')).toBe(true);
    await flight.request('av_8b');
    expect(flight.has('f_16b')).toBe(false);
    expect(vehicles.world.exists('aircraft-f_16b')).toBe(false);
    expect(vehicles.world.query({ name: 'aircraft' }).count()).toBe(4);
    expect(flight.enter(flight.visitPosition('av_8b'))).toBe(true);
    expect(flight.mountedKind).toBe('av_8b');
    flight.key('KeyJ');
    flight.input(1 / 60, controls());
    vehicles.update(1 / 60, { throttle: 0, steering: 0, brake: false });
    expect(flight.state?.thrustVectorPosition).toBeGreaterThan(0);
    flight.dispose();
    vehicles.dispose();
  });
  it('coalesces rapid catalog changes to one download at a time and drops stale results', async () => {
    const loads: string[] = [];
    let release: ((model: THREE.Object3D) => void) | undefined;
    const { vehicles, flight } = await setup(async (id) => {
      loads.push(id);
      if (id.endsWith('.f_16b'))
        return new Promise((resolve) => {
          release = resolve;
        });
      return new THREE.Group();
    });
    const first = flight.request('f_16b'),
      second = flight.request('c_17a'),
      last = flight.request('mv_22b');
    expect(loads).toHaveLength(4);
    release?.(new THREE.Group());
    await Promise.all([first, second, last]);
    expect(loads.map((id) => id.split('.').at(-1))).toEqual([
      'p51d',
      'oh6',
      'airliner',
      'f_16b',
      'mv_22b',
    ]);
    expect(flight.has('f_16b')).toBe(false);
    expect(flight.has('mv_22b')).toBe(true);
    expect(vehicles.world.query({ name: 'aircraft' }).count()).toBe(4);
    flight.dispose();
    vehicles.dispose();
  });
  it('boards the airliner at its ground entry and takes off within the practice runway', async () => {
    const { vehicles, flight } = await setup();
    expect(flight.enter(flight.visitPosition('airliner'))).toBe(true);
    expect(flight.mountedKind).toBe('airliner');
    flight.key('KeyI');
    flight.key('KeyF');
    const start = vehicles.world.get('aircraft-airliner', Transform)?.pos[2] ?? 0;
    for (let i = 0; i < 3600 && (flight.state?.grounded ?? true); i++) {
      const keys = new Set(['ShiftLeft']);
      if ((flight.state?.airspeed ?? 0) >= 65) keys.add('KeyS');
      flight.input(1 / 60, controls([...keys]));
      vehicles.update(1 / 60, { throttle: 0, steering: 0, brake: false });
    }
    expect(flight.state?.crashed).toBe(false);
    expect(flight.state?.grounded).toBe(false);
    const end = vehicles.world.get('aircraft-airliner', Transform)?.pos[2] ?? 0;
    // At the authored 42 t operating mass, static jet thrust and the revised flap lift
    // shorten the ground roll relative to the former propeller-power approximation.
    expect(end - start).toBeGreaterThan(500);
    expect(end - start).toBeLessThan(1600);
    flight.dispose();
    vehicles.dispose();
  });
  it('creates registered aircraft once, boards, follows flight through origin shifts, and preserves residency', async () => {
    const { root, vehicles, flight } = await setup();
    expect(flight.ready).toBe(true);
    expect(vehicles.world.query({ name: 'aircraft' }).count()).toBe(3);
    expect(flight.enter(flight.visitPosition('oh6'))).toBe(true);
    flight.key('KeyI');
    const run = (keys: string[], count: number): void => {
      for (let i = 0; i < count; i++) {
        flight.input(1 / 60, controls(keys));
        vehicles.update(1 / 60, { throttle: 0, steering: 0, brake: false });
        flight.render();
      }
    };
    run(['ShiftLeft'], 160);
    run([], 600);
    expect(flight.state?.altitudeAGL).toBeGreaterThan(2);
    expect(flight.state?.crashed).toBe(false);
    expect(vehicles.exit()).toBeUndefined();
    const pose = flight.cameraPose('cockpit', 0, 0);
    root.position.set(-10000, 0, -20000);
    root.updateMatrixWorld(true);
    expect(flight.cameraPose('cockpit', 0, 0)).toEqual(pose);
    flight.sync();
    vehicles.sync(1000);
    expect(vehicles.world.query({ name: 'aircraft' }).count()).toBe(3);
    flight.dispose();
    vehicles.dispose();
    expect(root.children).toHaveLength(0);
  });
  it('ejects in flight and leaves the aircraft flying on hands-off', async () => {
    const { vehicles, flight } = await setup();
    flight.enter(flight.visitPosition('p51d'));
    expect(flight.bailOut()).toBeUndefined();
    // Parked, the exit key's hint has nothing to say about the seat.
    flight.exitHint();
    expect(flight.message).not.toContain('Ctrl+J');
    flight.key('KeyI');
    const pos = vehicles.world.get('aircraft-p51d', Transform)?.pos;
    if (!pos) throw new Error('Aircraft transform disappeared');
    vehicles.world.patch('aircraft-p51d', Transform, {
      pos: [pos[0], 400, pos[2]],
      rot: [0, 0, 0, 1],
    });
    vehicles.world.patch('aircraft-p51d', AircraftState, {
      grounded: false,
      velocity: [0, 0, 90],
      gearPosition: 0,
    });
    flight.input(1 / 60, controls(['KeyW', 'ShiftLeft']));
    expect(vehicles.exit()).toBeUndefined();
    // Leaving for another mode never fires the seat, and nor does the exit key (R): its hint
    // names the chord that does.
    expect(flight.bailOut(false)).toBeUndefined();
    expect(flight.mountedKind).toBe('p51d');
    flight.exitHint();
    expect(flight.message).toContain('Ctrl+J ejects');
    const leaving = flight.bailOut();
    if (!leaving || !('ejection' in leaving)) throw new Error('Expected an ejection');
    expect(leaving.ejection.velocity).toEqual([0, 0, 90]);
    expect(leaving.ejection.position[1]).toBeGreaterThan(400);
    expect(flight.mountedKind).toBeUndefined();
    const input = vehicles.world.get('aircraft-p51d', AircraftInput);
    expect(input?.engine).toBe(true);
    expect(input?.power).toBeGreaterThan(0);
    expect([input?.pitch, input?.roll, input?.yaw]).toEqual([0, 0, 0]);
    for (let i = 0; i < 60; i++) {
      flight.input(1 / 60, controls());
      vehicles.world.step();
    }
    expect(vehicles.world.get('aircraft-p51d', Transform)?.pos[2]).toBeGreaterThan(pos[2] + 60);
    expect(flight.state).toBeUndefined();
    flight.dispose();
    vehicles.dispose();
  });
  it('ejects from a wreck still moving and climbs out of one at rest, however it lies', async () => {
    const { vehicles, flight } = await setup();
    flight.enter(flight.visitPosition('p51d'));
    flight.key('KeyI');
    // Upside down, engine still running, sliding on down the runway: the seat fires.
    vehicles.world.patch('aircraft-p51d', Transform, { rot: [0, 0, 1, 0] });
    vehicles.world.patch('aircraft-p51d', AircraftState, {
      crashed: true,
      grounded: true,
      rpm: 0.8,
      velocity: [0, 0, 30],
    });
    expect(vehicles.exit()).toBeUndefined();
    expect(flight.status()).toContain('Backspace recover · Ctrl+J eject');
    // Come to rest on a roof, far above the terrain: climbed out of, not ejected from.
    vehicles.world.patch('aircraft-p51d', AircraftState, {
      grounded: false,
      altitudeAGL: 40,
      velocity: [0, 0, 1],
    });
    expect(vehicles.exit()).toBeUndefined();
    expect(flight.status()).toContain('Backspace recover · R climb out');
    const leaving = flight.bailOut();
    if (!leaving || !('wreck' in leaving)) throw new Error('Expected to climb out');
    const pos = vehicles.world.get('aircraft-p51d', Transform)?.pos ?? [0, 0, 0];
    expect(Math.hypot(leaving.wreck[0] - pos[0], leaving.wreck[2] - pos[2])).toBeLessThan(5);
    expect(leaving.wreck[1]).toBe(pos[1]);
    expect(flight.mountedKind).toBeUndefined();
    expect(vehicles.world.get('aircraft-p51d', AircraftInput)?.engine).toBe(false);
    flight.dispose();
    vehicles.dispose();
  });
  it('sets power with Z/C or numpad −/+ and ignores Ctrl', async () => {
    const { vehicles, flight } = await setup();
    expect(flight.enter(flight.visitPosition('oh6'))).toBe(true);
    const listeners = new Map<string, Set<(event: Event) => void>>();
    const source = new NavigationInputSource({
      element: {
        addEventListener(type, listener) {
          listeners.set(type, (listeners.get(type) ?? new Set()).add(listener));
        },
        removeEventListener(type, listener) {
          listeners.get(type)?.delete(listener);
        },
      },
      profile: 'pilot',
      getGamepads: () => [],
    });
    const emit = (type: string, event: object): void => {
      for (const listener of listeners.get(type) ?? []) listener(event as Event);
    };
    const hold = (code: string): number => {
      emit('keydown', { code, ctrlKey: code.startsWith('Control') });
      flight.input(0.1, source.read(0.1));
      emit('keyup', { code });
      return flight.power;
    };
    const start = flight.power;
    const raised = hold('KeyC');
    expect(raised).toBeGreaterThan(start);
    expect(hold('ControlLeft')).toBe(raised);
    const lowered = hold('KeyZ');
    expect(lowered).toBeLessThan(raised);
    expect(hold('NumpadAdd')).toBeGreaterThan(lowered);
    expect(hold('NumpadSubtract')).toBeCloseTo(lowered);
    // − and = zoom the view, not the power.
    const held = flight.power;
    expect(hold('Equal')).toBe(held);
    expect(hold('Minus')).toBe(held);
    source.dispose();
    flight.dispose();
    vehicles.dispose();
  });
  it('recovers only after an impact and respects missing terrain before spawning', async () => {
    const { vehicles, flight } = await setup();
    flight.enter(flight.visitPosition('p51d'));
    const pos = vehicles.world.get('aircraft-p51d', Transform)?.pos;
    if (!pos) throw new Error('Aircraft transform disappeared');
    vehicles.world.patch('aircraft-p51d', Transform, { pos: [pos[0], pos[1] + 50, pos[2]] });
    flight.key('Backspace');
    expect(vehicles.world.get('aircraft-p51d', Transform)?.pos[1]).toBe(pos[1] + 50);
    vehicles.world.patch('aircraft-p51d', AircraftState, { crashed: true });
    flight.key('Backspace');
    expect(vehicles.world.get('aircraft-p51d', Transform)?.pos).toEqual(pos);
    expect(flight.state?.crashed).toBe(false);
    flight.dispose();
    vehicles.dispose();
    const root = new THREE.Group(),
      empty = new EarthVehicles({
        root,
        sampleHeight: () => undefined,
        loadModel: async () => new THREE.Group(),
        types: ENTITY_TYPES,
      });
    const delayed = new WorldAircraft(
      empty.world,
      root,
      () => undefined,
      [0, 0, 0],
      async () => new THREE.Group(),
      ENTITY_TYPES,
    );
    delayed.sync();
    expect(delayed.ready).toBe(false);
    expect(empty.world.query({ name: 'aircraft' }).count()).toBe(0);
    delayed.dispose();
    empty.dispose();
  });
  it('sinks the cockpit eye into the seat in a pull, and holds it still with pilot motion off', async () => {
    const { vehicles, flight } = await setup();
    const id = 'aircraft-p51d';
    flight.enter(flight.visitPosition('p51d'));
    flight.key('KeyI');
    const eye = ENTITY_TYPES.component<{ spec: { pilotEye: [number, number, number] } }>(
      'molen.entities.aircraft.p51d',
      'aircraft',
    ).spec.pilotEye;
    const start = vehicles.world.get(id, Transform)?.pos;
    if (!start) throw new Error('Aircraft transform disappeared');
    vehicles.world.patch(id, Transform, { pos: [start[0], 1500, start[2]], rot: [0, 0, 0, 1] });
    vehicles.world.patch(id, AircraftState, {
      grounded: false,
      velocity: [0, 0, 130],
      gearPosition: 0,
    });
    /** How far the camera sits above the authored eye point, along the airframe's own up. */
    const rise = (): number => {
      const pose = flight.cameraPose('cockpit', 0, 0);
      const t = vehicles.world.get(id, Transform);
      if (!pose || !t) throw new Error('No cockpit view');
      const q = new THREE.Quaternion().fromArray(t.rot);
      const seat = new THREE.Vector3()
        .fromArray(eye)
        .applyQuaternion(q)
        .add(new THREE.Vector3().fromArray(t.pos));
      return new THREE.Vector3()
        .fromArray(pose.position)
        .sub(seat)
        .dot(new THREE.Vector3(0, 1, 0).applyQuaternion(q));
    };
    // Boarded and placed: settled at the eye point.
    expect(rise()).toBeCloseTo(0, 6);
    // Half stick: a firm pull short of the buffet, which shakes the same eye.
    const pull = controls(['ShiftLeft']);
    pull.move.forward = -0.5;
    let lowest = 0;
    let peak = 0;
    let buffet = 0;
    for (let i = 0; i < 90; i++) {
      flight.input(1 / 60, pull);
      vehicles.world.step();
      lowest = Math.min(lowest, rise());
      peak = Math.max(peak, flight.state?.loadFactor ?? 0);
      buffet = Math.max(buffet, flight.state?.buffet ?? 0);
    }
    // Measured: 4.3 g at the peak, the eye 2.3 cm down, no buffet.
    expect(buffet).toBe(0);
    expect(peak).toBeGreaterThan(3);
    expect(lowest).toBeLessThan(-0.015);
    expect(lowest).toBeGreaterThan(-0.035);
    expect(flight.pilotMotion.load[1]).toBeGreaterThan(2);
    flight.pilotMotion.configure(false);
    for (let i = 0; i < 10; i++) {
      flight.input(1 / 60, pull);
      vehicles.world.step();
      expect(rise()).toBeCloseTo(0, 6);
    }
    flight.dispose();
    vehicles.dispose();
  });
});
