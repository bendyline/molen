import type { VehicleSpec } from '@bendyline/molen-schema';
import { beforeEach, describe, expect, it } from 'vitest';
import { Transform } from '../src/component';
import { TrackNetwork } from '../src/track-network';
import {
  Coupled,
  consistOffsets,
  driveVehicle,
  initialVehicleState,
  installVehicles,
  Mounted,
  RAIL_COUPLING_SPEED,
  RAIL_END_SPEED,
  railCarTurned,
  railConsist,
  railCurveSpeed,
  railHazard,
  railSpeedLimit,
  rerailVehicles,
  settleRailConsist,
  type TrackGuide,
  uncoupleRail,
  unmountEntity,
  type VehicleEnvironment,
  VehicleState,
  vehicleRotation,
} from '../src/vehicles';
import { World } from '../src/world';

const LOCO: VehicleSpec = {
  label: 'Test locomotive',
  bodyStyle: 'locomotive',
  width: 3.1,
  length: 22,
  height: 4.7,
  centerOfMass: [0, 1.8, 0],
  wheelbase: 16,
  wheelTrack: 1.5,
  wheelRadius: 0.53,
  mass: 195_000,
  engineForce: 880_000,
  maxSpeed: 33,
  reverseSpeed: 20,
  brakeDeceleration: 0.6,
  maxSteer: 0,
  grip: 3,
  driverEye: [-0.7, 3.6, 8],
  steeringRate: 1,
  steeringFadeSpeed: 18,
  rollingResistance: 0.012,
  aerodynamicResistance: 3e-5,
  terrainAlignRate: 2,
  supportTolerance: 0.1,
  maxStepHeight: 0.4,
  maxSlope: 0.07,
  drive: 'all',
  rail: { truckCenters: 16, couplerLength: 22.3, power: 3.1e6, gauge: 1.435 },
};
const CAR: VehicleSpec = {
  ...LOCO,
  label: 'Test hopper',
  bodyStyle: 'freight-car',
  length: 17.5,
  wheelbase: 13,
  wheelRadius: 0.457,
  mass: 110_000,
  engineForce: 1,
  brakeDeceleration: 0.45,
  aerodynamicResistance: 1e-5,
  rail: { truckCenters: 13, couplerLength: 18, power: 0 },
};
const LOCO_HALF = 11.15;
const CAR_HALF = 9;

function line(a: [number, number], b: [number, number], step = 20): [number, number][] {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = Math.max(1, Math.ceil(length / step));
  return Array.from({ length: n + 1 }, (_, i) => [
    a[0] + ((b[0] - a[0]) * i) / n,
    a[1] + ((b[1] - a[1]) * i) / n,
  ]);
}

/** A main line up the Z axis with a siding leaving it at z = 0 to the left, 5 m over. */
function yard(): TrackNetwork {
  const network = new TrackNetwork();
  network.set('tile', [
    { points: line([0, -6000], [0, 6000]) },
    { points: [[0, 0], [1.2, 30], [3.8, 60], [5, 90], ...line([5, 110], [5, 400])] },
  ]);
  return network;
}

let w: World;
let env: VehicleEnvironment;
let events: { type: string; data: Record<string, unknown> }[];

beforeEach(() => {
  w = new World({ tickRate: 60 });
  env = { groundHeight: () => 0, track: yard() };
  installVehicles(w, env);
  events = [];
  for (const type of ['rail-coupled', 'rail-uncoupled', 'rail-struck', 'rail-derailed'])
    w.on(type, (event) => {
      events.push({ type, data: event.payload as Record<string, unknown> });
    });
});

const heard = (type: string): number => events.filter((event) => event.type === type).length;

/** A train standing with its leader's centre at z (and x), `yaw` the way it faces. */
function stand(
  specs: readonly VehicleSpec[],
  z: number,
  { name, x = 0, yaw = 0, speed = 0 }: { name: string; x?: number; yaw?: number; speed?: number },
): string[] {
  const offsets = consistOffsets(specs);
  const ids = specs.map((spec, i) => {
    const id = `${name}-${i}`;
    w.spawnRaw(
      {
        transform: {
          pos: [x, 0, z - Math.cos(yaw) * (offsets[i] ?? 0)],
          rot: vehicleRotation(yaw),
        },
        vehicle: {
          kind: 'test',
          color: '#336699',
          spec,
          visual: { wheelNodes: ['a'], frontWheelNodes: ['a'], paintMaterial: 'p' },
        },
        vehicleState: initialVehicleState(yaw),
        vehicleInput: { throttle: 0, steering: 0, brake: true },
        mountable: {
          seats: [{ id: 'driver', role: 'driver', position: [-0.7, 3.6, 8] }],
          exits: [[2.5, 0, 8]],
          reach: 30,
        },
      },
      id,
    );
    if (i > 0) w.set(id, Coupled, { leader: `${name}-0`, offset: offsets[i] ?? 0 });
    return id;
  });
  expect(settleRailConsist(w, `${name}-0`, env)).toBe(true);
  if (speed) w.patch(`${name}-0`, VehicleState, { speed });
  return ids;
}

function man(id: string, actor = 'engineer'): void {
  w.spawnRaw({ transform: { pos: [...at(id)], rot: [0, 0, 0, 1] } }, actor);
  // Seated directly: nobody boards a moving train.
  w.set(actor, Mounted, { vehicle: id, seat: 'driver' });
}

function at(id: string): [number, number, number] {
  return w.get(id, Transform)?.pos as [number, number, number];
}
const speedOf = (id: string): number => w.get(id, VehicleState)?.speed ?? Number.NaN;
const derailed = (id: string): boolean => w.get(id, VehicleState)?.derailed !== undefined;

/** Run for `seconds`, driving (or coasting, with no throttle) if anyone is at the controls. */
function run(seconds: number, throttle = 0, brake = false): void {
  for (let i = 0; i < seconds * 60; i++) {
    driveVehicle(w, 'engineer', { throttle, steering: 0, brake });
    w.step();
  }
}

/** Creep along at walking pace, driving `id`. */
function creep(seconds: number, id: string, throttle: number): void {
  for (let i = 0; i < seconds * 60; i++) {
    const over = Math.abs(speedOf(id)) > 1.5;
    driveVehicle(w, 'engineer', { throttle: over ? 0 : throttle, steering: 0, brake: over });
    w.step();
  }
}

/** Couplers of a train meet: each car stands its coupled length behind the one before. */
function expectClosedUp(id: string): void {
  const ids = railConsist(w, id);
  for (let i = 1; i < ids.length; i++) {
    const a = at(ids[i - 1] as string),
      b = at(ids[i] as string);
    const half = (car: string): number =>
      (w.get(car, { name: 'vehicle' }) as { spec: VehicleSpec }).spec.rail?.couplerLength as number;
    expect(Math.hypot(a[0] - b[0], a[2] - b[2])).toBeCloseTo(
      (half(ids[i - 1] as string) + half(ids[i] as string)) / 2,
      1,
    );
  }
}

describe('coupling', () => {
  it('couples a locomotive that noses gently onto standing cars, and pushes them', () => {
    stand([LOCO], 0, { name: 'loco', speed: 2 });
    man('loco-0');
    stand([CAR, CAR], 0 + LOCO_HALF + 10 + CAR_HALF + 18, { name: 'cut' });
    run(8);
    // The foremost car leads; the locomotive drives from the rear.
    expect(railConsist(w, 'loco-0')).toEqual(['cut-0', 'cut-1', 'loco-0']);
    expect(heard('rail-coupled')).toBe(1);
    expect(heard('rail-derailed')).toBe(0);
    expectClosedUp('loco-0');
    // Momentum shared: slower than it came, still rolling forward.
    expect(speedOf('cut-0')).toBeGreaterThan(0.3);
    expect(speedOf('cut-0')).toBeLessThan(1.2);
    const before = at('cut-0')[2];
    run(20, 1);
    expect(at('cut-0')[2]).toBeGreaterThan(before + 60);
    expectClosedUp('loco-0');
    run(60, 0, true);
    expect(speedOf('loco-0')).toBe(0);
  });

  it('backs onto cars and pulls them away', () => {
    stand([LOCO, CAR], 0, { name: 'train', speed: -2 });
    man('train-0');
    const tail = -(LOCO_HALF + CAR_HALF * 2 + LOCO_HALF - LOCO_HALF);
    stand([CAR], tail - 10 - CAR_HALF, { name: 'cut' });
    run(10);
    expect(railConsist(w, 'cut-0')).toEqual(['train-0', 'train-1', 'cut-0']);
    run(20, 1);
    expect(speedOf('cut-0')).toBeGreaterThan(3);
    expectClosedUp('cut-0');
  });

  it('couples cars that face the other way, turning their speeds with them', () => {
    stand([LOCO], 0, { name: 'loco', speed: 2 });
    man('loco-0');
    // Facing the locomotive: its leader is the near car.
    stand([CAR, CAR], LOCO_HALF + 6 + CAR_HALF, { name: 'cut', yaw: Math.PI });
    run(6);
    expect(railConsist(w, 'loco-0')).toEqual(['cut-1', 'cut-0', 'loco-0']);
    expect(railCarTurned(w, 'cut-1')).toBe(true);
    expect(railCarTurned(w, 'cut-0')).toBe(true);
    expect(railCarTurned(w, 'loco-0')).toBe(false);
    const before = at('cut-1')[2];
    run(10, 1);
    expect(at('cut-1')[2]).toBeGreaterThan(before + 10);
    expect(speedOf('cut-1')).toBeLessThan(-1);
    expect(speedOf('cut-0')).toBeCloseTo(speedOf('cut-1'), 6);
    expect(speedOf('loco-0')).toBeCloseTo(-speedOf('cut-1'), 6);
    expectClosedUp('loco-0');
    // And backs the whole train the other way.
    run(40, -1);
    expect(speedOf('loco-0')).toBeLessThan(-2);
    expectClosedUp('loco-0');
  });

  it('bumps cars hit too fast to couple, and they roll away to a stand', () => {
    stand([LOCO], 0, { name: 'loco', speed: 6 });
    man('loco-0');
    stand([CAR], LOCO_HALF + 6 + CAR_HALF, { name: 'cut' });
    run(3, 0, true);
    expect(heard('rail-struck')).toBe(1);
    expect(heard('rail-coupled')).toBe(0);
    expect(speedOf('cut-0')).toBeGreaterThan(RAIL_COUPLING_SPEED);
    expect(railConsist(w, 'loco-0')).toEqual(['loco-0']);
    run(120, 0, true);
    expect(speedOf('cut-0')).toBe(0);
    expect(derailed('cut-0')).toBe(false);
  });

  it('gathers up cars standing one behind another', () => {
    stand([LOCO], 0, { name: 'loco' });
    man('loco-0');
    for (let i = 0; i < 4; i++)
      stand([CAR], LOCO_HALF + CAR_HALF + 4 + i * (18 + 3), { name: `c${i}` });
    // Creep up on each.
    creep(60, 'loco-0', 0.12);
    expect(railConsist(w, 'loco-0')).toHaveLength(5);
    expectClosedUp('loco-0');
  });

  it('keeps a train on its own track past cars on the siding beside it', () => {
    stand([LOCO], 60, { name: 'loco', speed: 10 });
    man('loco-0');
    stand([CAR, CAR], 200, { name: 'siding', x: 5 });
    run(30, 0.5);
    expect(at('loco-0')[2]).toBeGreaterThan(300);
    expect(events).toEqual([]);
  });
});

describe('uncoupling', () => {
  it('drops the rear of a train, which rolls to a stand behind it', () => {
    stand([LOCO, CAR, CAR], 0, { name: 'train', speed: 4 });
    man('train-0');
    run(1);
    expect(uncoupleRail(w, 'train-0', 'rear')).toBe('train-1');
    expect(uncoupleRail(w, 'train-0', 'rear')).toBeUndefined();
    expect(railConsist(w, 'train-0')).toEqual(['train-0']);
    expect(railConsist(w, 'train-2')).toEqual(['train-1', 'train-2']);
    expect(speedOf('train-1')).toBeGreaterThan(3);
    run(90, 1);
    expect(speedOf('train-0')).toBeGreaterThan(10);
    expect(speedOf('train-1')).toBe(0);
    expect(w.get('train-1', VehicleState)?.uncoupledFrom).toBeUndefined();
    expect(at('train-0')[2] - at('train-1')[2]).toBeGreaterThan(200);
    expect(heard('rail-coupled')).toBe(0);
  });

  it('lets cars be kicked: pushed on after uncoupling, then let go', () => {
    stand([CAR, CAR, LOCO], 0, { name: 'train' });
    man('train-2');
    expect(uncoupleRail(w, 'train-2', 'front')).toBe('train-2');
    run(15, 0.6);
    const pace = speedOf('train-0');
    expect(pace).toBeGreaterThan(2);
    // Pushed, not coupled, and never through one another.
    expect(railConsist(w, 'train-0')).toEqual(['train-0', 'train-1']);
    expect(at('train-1')[2] - at('train-2')[2]).toBeCloseTo(LOCO_HALF + CAR_HALF, 1);
    run(20, 0, true);
    expect(speedOf('train-2')).toBe(0);
    expect(at('train-1')[2] - at('train-2')[2]).toBeGreaterThan(LOCO_HALF + CAR_HALF + 10);
    expect(speedOf('train-0')).toBeGreaterThan(0);
  });

  it('couples again once the cars have stood apart', () => {
    stand([LOCO, CAR], 0, { name: 'train' });
    man('train-0');
    uncoupleRail(w, 'train-0', 'rear');
    run(5, 0.5);
    run(20, 0, true);
    expect(speedOf('train-0')).toBe(0);
    creep(90, 'train-0', -0.2);
    expect(railConsist(w, 'train-0')).toEqual(['train-0', 'train-1']);
  });

  it('opens the coupler at the end the car itself calls its front', () => {
    stand([LOCO, CAR, CAR], 0, { name: 'train' });
    w.patch('train-1', Coupled, { turned: true });
    // Turned round, its front is toward the rear of the train.
    expect(uncoupleRail(w, 'train-1', 'front')).toBe('train-2');
    expect(railConsist(w, 'train-0')).toEqual(['train-0', 'train-1']);
  });
});

describe('collisions', () => {
  it('derails cars hit at speed, which slide to rest beside each other', () => {
    stand([LOCO, CAR, CAR], 0, { name: 'train', speed: 22 });
    man('train-0');
    stand([CAR, CAR, CAR], 200, { name: 'cut' });
    run(9, 1);
    expect(derailed('cut-2')).toBe(true);
    expect(derailed('train-0')).toBe(true);
    expect(heard('rail-derailed')).toBeGreaterThan(3);
    run(60);
    for (const id of ['train-0', 'train-1', 'train-2', 'cut-0', 'cut-1', 'cut-2']) {
      const pos = at(id);
      expect(pos.every(Number.isFinite)).toBe(true);
      expect(Math.hypot(speedOf(id), w.get(id, VehicleState)?.lateralSpeed ?? 0)).toBe(0);
      expect(Math.abs(pos[0])).toBeLessThan(40);
      expect(Math.abs(pos[1])).toBeLessThan(3);
    }
    // A derailed car is in no train, and no train hangs on one.
    for (const [id, coupled] of w.query(Coupled)) {
      expect(derailed(id)).toBe(false);
      expect(derailed(coupled.leader)).toBe(false);
    }
    // Nothing lies inside anything else.
    const ids = ['train-0', 'train-1', 'train-2', 'cut-0', 'cut-1', 'cut-2'];
    for (const [i, a] of ids.entries())
      for (const b of ids.slice(i + 1))
        expect(Math.hypot(at(a)[0] - at(b)[0], at(a)[2] - at(b)[2])).toBeGreaterThan(2.5);
    // The engineer can climb out of the wreck.
    expect(unmountEntity(w, 'engineer', env)).toBe(true);
    expect(w.has('engineer', Mounted)).toBe(false);
  });

  it('brakes what is left on the rails in emergency', () => {
    stand([LOCO, CAR, CAR, CAR, CAR], 0, { name: 'train', speed: 9 });
    man('train-0');
    stand([CAR], 60, { name: 'cut' });
    run(5, 1);
    expect(derailed('cut-0')).toBe(true);
    expect(derailed('train-0')).toBe(false);
    run(30);
    expect(speedOf('train-0')).toBe(0);
    expect(w.get('train-0', VehicleState)?.track?.emergency).toBeUndefined();
    // Stopped by the wreck and its brakes, not through it.
    expect(at('train-0')[2]).toBeLessThan(at('cut-0')[2]);
  });

  it('piles the rest of a fast train up against its wreck', () => {
    const ids = stand([LOCO, ...Array.from({ length: 8 }, () => CAR)], 0, { name: 'train' });
    w.patch('train-0', VehicleState, { speed: 25 });
    man('train-0');
    stand([CAR, CAR, CAR, CAR], 200, { name: 'cut' });
    run(60);
    const rest = ids.filter((id) => !derailed(id));
    expect(rest.length).toBeGreaterThan(0);
    expect(rest.length).toBeLessThan(6);
    // Torn-up track stops it: it does not run on between the cars it threw off.
    const wrecks = ids.filter(derailed).map((id) => at(id)[2]);
    for (const id of rest) expect(at(id)[2]).toBeLessThan(Math.min(...wrecks));
  });

  it('counts both speeds of trains meeting head on', () => {
    stand([LOCO], 0, { name: 'up', speed: 5 });
    man('up-0');
    stand([LOCO], 60, { name: 'down', yaw: Math.PI, speed: 5 });
    man('down-0', 'other');
    for (let i = 0; i < 60 * 8; i++) {
      for (const actor of ['engineer', 'other'])
        driveVehicle(w, actor, { throttle: 0.3, steering: 0, brake: false });
      w.step();
    }
    expect(heard('rail-derailed')).toBeGreaterThan(0);
  });

  it('strikes a car fouling the switch from the side', () => {
    stand([LOCO], -80, { name: 'loco', speed: 12 });
    man('loco-0');
    // Its tail still over the points.
    stand([CAR], 32, { name: 'cut', x: 1.3 });
    const yaw = w.get('cut-0', VehicleState)?.yaw ?? 0;
    expect(yaw).toBeGreaterThan(0.01);
    run(10, 0.2);
    expect(derailed('cut-0')).toBe(true);
    expect(derailed('loco-0')).toBe(true);
  });

  it('repeats exactly from the same start', () => {
    const wreck = (): string => {
      w = new World({ tickRate: 60 });
      installVehicles(w, env);
      stand([LOCO, CAR, CAR], 0, { name: 'train', speed: 25 });
      man('train-0');
      stand([CAR, CAR, CAR], 200, { name: 'cut' });
      run(20, 1);
      return JSON.stringify(
        ['train-0', 'train-1', 'train-2', 'cut-0', 'cut-1', 'cut-2'].map((id) => [
          w.get(id, Transform),
          w.get(id, VehicleState),
        ]),
      );
    };
    expect(wreck()).toBe(wreck());
  });
});

describe('re-railing', () => {
  it('lifts a wreck back onto free track, clear of the train standing there', () => {
    stand([LOCO, CAR], 0, { name: 'train', speed: 22 });
    man('train-0');
    stand([CAR, CAR, CAR], 150, { name: 'cut' });
    run(50, 1);
    const ids = ['train-0', 'train-1', 'cut-0', 'cut-1', 'cut-2'];
    const lying = ids.filter(derailed);
    expect(lying.length).toBeGreaterThan(2);
    expect(rerailVehicles(w, ids, env)).toEqual(lying);
    for (const [i, a] of ids.entries()) {
      expect(derailed(a)).toBe(false);
      expect(Math.min(Math.abs(at(a)[0]), Math.abs(at(a)[0] - 5))).toBeLessThan(5);
      expect(w.get(a, VehicleState)?.roll).toBe(0);
      for (const b of ids.slice(i + 1))
        expect(Math.hypot(at(a)[0] - at(b)[0], at(a)[2] - at(b)[2])).toBeGreaterThan(4);
    }
    // And the locomotive drives again.
    const before = at('train-0')[2];
    run(10, -1);
    expect(Math.abs(at('train-0')[2] - before)).toBeGreaterThan(3);
  });
});

/** Lay other track under a fresh world. */
function lay(track: TrackGuide): void {
  w = new World({ tickRate: 60 });
  env = { groundHeight: () => 0, track };
  installVehicles(w, env);
  events = [];
  for (const type of ['rail-derailed', 'vehicle-impact'])
    w.on(type, (event) => {
      events.push({ type, data: event.payload as Record<string, unknown> });
    });
}

describe('the end of the track', () => {
  const spur = (): TrackNetwork => {
    const network = new TrackNetwork();
    network.set('spur', [{ points: line([0, -900], [0, 0]) }]);
    return network;
  };

  it('holds a train that comes up to it slowly, by either end', () => {
    lay(spur());
    stand([LOCO, CAR], -60, { name: 'train', speed: RAIL_END_SPEED - 1 });
    man('train-0');
    run(20);
    expect(heard('rail-derailed')).toBe(0);
    expect(at('train-0')[2]).toBeCloseTo(-LOCO_HALF, 2);
    expect(speedOf('train-0')).toBe(0);

    lay(spur());
    const tail = LOCO_HALF + CAR_HALF * 2;
    stand([LOCO, CAR], -900 + tail + 30, { name: 'train', speed: 1 - RAIL_END_SPEED });
    man('train-0');
    run(20);
    expect(heard('rail-derailed')).toBe(0);
    expect(at('train-0')[2]).toBeCloseTo(-900 + tail, 1);
  });

  it('lets a fast train run off it, a car at a time, until the rest can stop', () => {
    lay(spur());
    const ids = stand([LOCO, ...Array<VehicleSpec>(8).fill(CAR)], -200, {
      name: 'train',
      speed: 20,
    });
    man('train-0');
    run(40);
    const off = ids.filter(derailed);
    expect(off[0]).toBe('train-0');
    expect(off.length).toBeGreaterThan(1);
    expect(off.length).toBeLessThan(ids.length);
    // It lies past the end; what is still on the rails is a train of its own, standing.
    expect(at('train-0')[2]).toBeGreaterThan(10);
    const rest = ids.filter((id) => !derailed(id));
    expect(railConsist(w, rest[0] as string)).toEqual(rest);
    for (const id of ids) expect(speedOf(id)).toBe(0);
    for (const id of rest) expect(at(id)[2]).toBeLessThanOrEqual(-CAR_HALF + 0.01);
  });

  it('runs off backwards too', () => {
    lay(spur());
    const ids = stand([LOCO, CAR, CAR], -780, { name: 'train', speed: -12 });
    man('train-0');
    run(30);
    expect(derailed(ids[2] as string)).toBe(true);
    expect(at(ids[2] as string)[2]).toBeLessThan(-900);
  });

  it('keeps a train on track that holds its cars', () => {
    lay(Object.assign(spur(), { captive: () => true }));
    stand([LOCO], -100, { name: 'train', speed: 20 });
    man('train-0');
    run(20);
    expect(heard('rail-derailed')).toBe(0);
    expect(at('train-0')[2]).toBeCloseTo(-LOCO_HALF, 2);
  });

  it('sets a car that ran off back with all of it on the rails', () => {
    lay(spur());
    stand([LOCO], -100, { name: 'train', speed: 14 });
    man('train-0');
    run(25);
    expect(derailed('train-0')).toBe(true);
    expect(rerailVehicles(w, ['train-0'], env)).toEqual(['train-0']);
    expect(at('train-0')[2]).toBeLessThanOrEqual(-LOCO_HALF + 0.2);
    expect(at('train-0')[0]).toBeCloseTo(0, 2);
  });
});

describe('curves', () => {
  const RADIUS = 150;
  const TALL: VehicleSpec = { ...CAR, label: 'Test autorack', centerOfMass: [0, 2.5, 0] };
  /** Straight up the Z axis to z = 0, a half circle to the left (+X), and back down. */
  const bend = (radius: number, step = 8): TrackNetwork => {
    const network = new TrackNetwork();
    const n = Math.round((Math.PI * radius) / step);
    const arc = Array.from({ length: n + 1 }, (_, i): [number, number] => {
      const a = (Math.PI * i) / n;
      return [radius - radius * Math.cos(a), radius * Math.sin(a)];
    });
    network.set('bend', [
      {
        points: [
          ...line([0, -1500], [0, -20]),
          ...arc,
          ...line([2 * radius, -20], [2 * radius, -1500]),
        ],
      },
    ]);
    return network;
  };
  const limit = railCurveSpeed(LOCO, RADIUS);

  it('holds a train under the speed the curve can be taken at', () => {
    lay(bend(RADIUS));
    const ids = stand([LOCO, CAR, CAR, CAR], -40, { name: 'train', speed: limit * 0.93 });
    man('train-0');
    let least = Number.POSITIVE_INFINITY;
    for (let i = 0; i < 60 * 8; i++) {
      run(1 / 60);
      least = Math.min(least, railSpeedLimit(w, 'train-0', env.track as TrackGuide));
    }
    expect(ids.some(derailed)).toBe(false);
    // What the train is told it may do is what the curve's radius gives.
    expect(least).toBeGreaterThan(limit * 0.96);
    expect(least).toBeLessThan(limit * 1.03);
  });

  it('throws a train that takes it too fast off to the outside, onto its side', () => {
    lay(bend(RADIUS));
    const ids = stand([LOCO, CAR, CAR, CAR, CAR, CAR], -60, { name: 'train', speed: limit * 1.2 });
    man('train-0');
    run(80);
    expect(derailed('train-0')).toBe(true);
    // Outside the circle the curve runs on, its right side down after a turn to the left.
    const [x, , z] = at('train-0');
    expect(Math.hypot(x - RADIUS, z)).toBeGreaterThan(RADIUS + 4);
    expect(w.get('train-0', VehicleState)?.roll).toBeGreaterThan(1);
    for (const id of ids) expect(speedOf(id)).toBe(0);
  });

  it('tips the car that stands highest first, and parts the train there', () => {
    lay(bend(RADIUS));
    const between = (limit + railCurveSpeed(TALL, RADIUS)) / 2;
    stand([LOCO, CAR, TALL, CAR], -40, { name: 'train', speed: between });
    man('train-0');
    for (let i = 0; i < 60 * 10 && heard('rail-derailed') === 0; i++) run(1 / 60);
    expect(events.find((event) => event.type === 'rail-derailed')?.data.entity).toBe('train-2');
    expect(railConsist(w, 'train-0')).toEqual(['train-0', 'train-1']);
    expect(w.get('train-0', VehicleState)?.track?.emergency).toBe(true);
  });

  it('goes over the same way backing round it', () => {
    lay(bend(RADIUS));
    // Its rear to the curve: it backs up the Z axis and round to the left as it goes.
    const back: VehicleSpec = { ...LOCO, reverseSpeed: 33 };
    stand([back], -60, { name: 'train', yaw: Math.PI, speed: -limit * 1.2 });
    man('train-0');
    run(20);
    const [x, , z] = at('train-0');
    expect(derailed('train-0')).toBe(true);
    expect(Math.hypot(x - RADIUS, z)).toBeGreaterThan(RADIUS + 4);
    // It faces the way it came, so its left side is the one on the outside.
    expect(w.get('train-0', VehicleState)?.roll).toBeLessThan(-1);
  });

  it('is not thrown by the corners and faults of mapped track', () => {
    // A gentle curve drawn with a corner every 45 m, at full speed.
    lay(bend(350, 45));
    const ids = stand([LOCO, CAR, CAR, CAR], -40, { name: 'train', speed: 33 });
    man('train-0');
    run(20);
    expect(ids.some(derailed)).toBe(false);
    // A line that doubles back on itself and runs on, as a few in the map do.
    const network = new TrackNetwork();
    network.set('fold', [
      { points: [...line([0, -600], [0, 0]), [0.6, -5], [1.2, 0], ...line([1.2, 20], [1.2, 600])] },
    ]);
    lay(network);
    stand([LOCO], -60, { name: 'train', speed: 20 });
    man('train-0');
    run(8);
    expect(derailed('train-0')).toBe(false);
  });

  it('warns of a curve or an end of track the train is too fast for', () => {
    lay(bend(RADIUS));
    const track = env.track as TrackGuide;
    stand([LOCO, CAR], -400, { name: 'train', speed: limit * 1.1 });
    const curve = railHazard(w, 'train-0', track, 1000);
    expect(curve?.kind).toBe('curve');
    expect(curve?.speed).toBeLessThan(limit * 1.1);
    expect(curve?.distance).toBeGreaterThan(400 - LOCO_HALF - 15);
    expect(curve?.distance).toBeLessThan(400 - LOCO_HALF + 40);
    expect(railHazard(w, 'train-0', track, 200)).toBeUndefined();
    w.patch('train-0', VehicleState, { speed: limit * 0.9 });
    expect(railHazard(w, 'train-0', track, 1000)).toBeUndefined();
    // Backing, the line ends 1100 m behind it.
    w.patch('train-0', VehicleState, { speed: -10 });
    const end = railHazard(w, 'train-0', track, 2000);
    expect(end?.kind).toBe('end');
    expect(end?.distance).toBeCloseTo(1100 - LOCO_HALF - CAR_HALF * 2, 0);
    expect(end?.speed).toBe(RAIL_END_SPEED);
  });
});
