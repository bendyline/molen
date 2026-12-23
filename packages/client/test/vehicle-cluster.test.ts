import type { VehiclePowertrainSpec } from '@bendyline/molen-schema';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { speedometerAngle, speedometerScale } from '../src/speedometer';
import { castOnly } from '../src/three/shadow-only';
import {
  createVehicleClusterGauges,
  findVehicleCluster,
  speedometerDial,
  tachometerDial,
} from '../src/vehicle-cluster';

/** The driver sits at x 0.4 looking along +Z; the cluster's faces lie at z 0.376. */
const EYE: [number, number, number] = [0.4, 1.16, 0];
const FACE_Z = 0.376;
const ink = new THREE.MeshStandardMaterial({ name: 'display-graphics' });

/**
 * A dial as `panelTools().gauge` draws one: a 32-segment face toward the driver, a metal can
 * behind it, thirteen ticks 2 mm proud and a printed pointer 7 mm proud (unless `pointer` is off).
 */
function dial(x: number, y: number, radius: number, pointer = true): THREE.BufferGeometry[] {
  const parts = [
    new THREE.CircleGeometry(radius, 32).rotateY(Math.PI).translate(x, y, FACE_Z),
    new THREE.CylinderGeometry(radius * 1.1, radius * 1.1, 0.018, 24)
      .rotateX(Math.PI / 2)
      .translate(x, y, FACE_Z + 0.011),
  ];
  for (let i = 0; i < 13; i++) {
    const a = Math.PI * (-0.25 + (i * 1.5) / 12);
    parts.push(
      new THREE.BoxGeometry(0.002, 0.007, 0.002).translate(
        x + Math.cos(a) * radius * 0.84,
        y + Math.sin(a) * radius * 0.84,
        FACE_Z - 0.002,
      ),
    );
  }
  if (pointer)
    parts.push(
      new THREE.BoxGeometry(0.03, 0.002, 0.002).translate(x + 0.01, y - 0.01, FACE_Z - 0.006),
    );
  return parts;
}

/** The live needle the generators give the speedometer, 11 mm in front of its face. */
function needle(x: number, y: number, radius: number): THREE.Group {
  const pivot = new THREE.Group();
  pivot.name = 'speed-needle';
  pivot.position.set(x, y, FACE_Z - 0.011);
  pivot.add(
    new THREE.Mesh(
      new THREE.BoxGeometry(radius * 0.7, 0.003, 0.003).translate(radius * 0.35, 0, 0),
      new THREE.MeshStandardMaterial({ name: 'needle-red' }),
    ),
  );
  return pivot;
}

/** A cabin of `dials` merged into one mesh as the generators batch them, plus the needle. */
function cabin(parts: THREE.BufferGeometry[], live?: THREE.Group): THREE.Group {
  const model = new THREE.Group();
  const merged = new THREE.Mesh(mergeGeometries(parts.map((g) => g.toNonIndexed())), ink);
  merged.name = 'cabin-display-graphics';
  model.add(merged);
  if (live) model.add(live);
  return model;
}

/**
 * The common two-dial cluster: its live needle on the driver's right dial (model -X), the other
 * dial's pointer printed.
 */
function pair(): THREE.Group {
  return cabin(
    [...dial(0.3375, 0.95, 0.053, false), ...dial(0.4625, 0.95, 0.053)],
    needle(0.3375, 0.95, 0.053),
  );
}

describe('findVehicleCluster', () => {
  it("moves the speedometer to the left of a pair and gives the needle's dial the tachometer", () => {
    const cluster = findVehicleCluster(pair(), { eye: EYE });
    expect(cluster?.kind).toBe('dials');
    if (cluster?.kind !== 'dials') return;
    // +X is the driver's left.
    expect(cluster.speedometer.center[0]).toBeCloseTo(0.4625, 3);
    expect(cluster.tachometer?.center[0]).toBeCloseTo(0.3375, 3);
    expect(cluster.speedometer.radius).toBeCloseTo(0.053, 3);
    expect(cluster.speedometer.normal[2]).toBeCloseTo(-1, 6);
    expect(cluster.speedometer.center[2]).toBeCloseTo(FACE_Z, 4);
    // Deep enough to cover the printed pointer; the hidden needle (11 mm) is not counted.
    expect(cluster.speedometer.relief).toBeGreaterThan(0.007);
    expect(cluster.tachometer?.relief).toBeLessThan(0.005);
    expect(cluster.needle.name).toBe('speed-needle');
  });

  it('keeps a large speedometer where it is, its tachometer the larger of the smaller dials', () => {
    const model = cabin(
      [
        ...dial(0.42, 0.95, 0.056, false),
        ...dial(0.31, 0.94, 0.042),
        // Too small to be a tachometer: a fuel gauge.
        ...dial(0.53, 0.94, 0.03),
      ],
      needle(0.42, 0.95, 0.056),
    );
    const cluster = findVehicleCluster(model, { eye: EYE });
    if (cluster?.kind !== 'dials') throw new Error('no dials');
    expect(cluster.speedometer.center[0]).toBeCloseTo(0.42, 3);
    expect(cluster.tachometer?.center[0]).toBeCloseTo(0.31, 3);
    // A single dial is the speedometer alone.
    const alone = findVehicleCluster(
      cabin(dial(0.4, 0.95, 0.083, false), needle(0.4, 0.95, 0.083)),
    );
    expect(alone?.kind === 'dials' && alone.tachometer).toBe(undefined);
  });

  it("takes the display a digital cluster's needle sweeps, its depth the printed marks alone", () => {
    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(0.27, 0.115, 0.004).translate(0.42, 0.95, FACE_Z + 0.002),
      new THREE.MeshStandardMaterial({ name: 'display-glass' }),
    );
    const marks = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.002, 0.001).translate(0.42, 0.93, FACE_Z - 0.001),
      ink,
    );
    // The wheel's rim passes 2 cm in front of the display.
    const wheel = new THREE.Group();
    wheel.name = 'steering-wheel';
    wheel.add(
      new THREE.Mesh(
        new THREE.BoxGeometry(0.02, 0.02, 0.01).translate(0.42, 0.95, FACE_Z - 0.008),
        ink,
      ),
    );
    // As does the car's shadow caster, one shape of the whole cabin that no view draws.
    const caster = (wheel.children[0] as THREE.Mesh).clone();
    castOnly(caster);
    const model = new THREE.Group().add(glass, marks, wheel, caster, needle(0.49, 0.95, 0.04));
    const cluster = findVehicleCluster(model, { eye: EYE });
    expect(cluster?.kind).toBe('screen');
    if (cluster?.kind !== 'screen') return;
    expect(cluster.display.width).toBeCloseTo(0.27, 4);
    expect(cluster.display.relief).toBeLessThan(0.003);
    expect(cluster.needle?.name).toBe('speed-needle');
    // Without a needle, the display straight ahead of the driver; the centre screen is not it.
    const centre = new THREE.Mesh(
      new THREE.BoxGeometry(0.25, 0.145, 0.004).translate(0, 1, 0.4),
      new THREE.MeshStandardMaterial({ name: 'display-glass' }),
    );
    const digital = new THREE.Group().add(glass.clone(), centre);
    const found = findVehicleCluster(digital, { eye: EYE });
    expect(found?.kind === 'screen' && found.display.center[0]).toBeCloseTo(0.42, 4);
    expect(found?.kind === 'screen' && found.needle).toBe(undefined);
    expect(findVehicleCluster(digital)).toBeUndefined();
    expect(findVehicleCluster(new THREE.Group().add(centre.clone()), { eye: EYE })).toBeUndefined();
  });
});

const petrol: VehiclePowertrainSpec = {
  power: 150_000,
  peakPowerRpm: 6000,
  gears: [14, 9, 6.5, 5, 4, 3.3],
};

describe('cluster scales', () => {
  it("numbers a speedometer as the console kit's and a tachometer past its redline", () => {
    expect(speedometerDial(50, 'km/h')).toMatchObject({
      ...speedometerScale(50, 'km/h'),
      divisor: 1,
      label: 'km/h',
    });
    // Redline 1.1 × 6,000 rev/min: the dial to 8,000, red from 6,600.
    const tach = tachometerDial(petrol);
    expect(tach).toMatchObject({
      full: 8000,
      step: 1000,
      minor: 500,
      divisor: 1000,
      label: '×1000 r/min',
    });
    expect(tach.red).toBeCloseTo(6600, 6);
    expect(tachometerDial({ ...petrol, curve: 'diesel', redline: 4500 })).toMatchObject({
      full: 6000,
      minor: 250,
      red: 4500,
    });
    // An electric motor has a power meter: 150 kW on a dial to 160 in twenties.
    expect(tachometerDial({ ...petrol, curve: 'electric' })).toEqual({
      full: 160,
      step: 20,
      minor: 10,
      divisor: 1,
      label: 'kW',
    });
  });
});

/** A 2D canvas that takes any drawing and keeps what was printed. */
class FakeCanvas {
  static printed: string[] = [];
  constructor(
    public width: number,
    public height: number,
  ) {}
  getContext(): unknown {
    return new Proxy(
      { canvas: this, measureText: (text: string) => ({ width: text.length * 10 }) },
      {
        get: (target, key) =>
          key in target
            ? target[key as keyof typeof target]
            : (...args: unknown[]) => {
                if (key === 'fillText') FakeCanvas.printed.push(String(args[0]));
              },
        set: () => true,
      },
    );
  }
}

describe('createVehicleClusterGauges', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    FakeCanvas.printed = [];
  });

  it('is undefined where the platform has no 2D canvas', () => {
    const model = pair();
    const cluster = findVehicleCluster(model, { eye: EYE });
    if (cluster === undefined) throw new Error('no cluster');
    expect(
      createVehicleClusterGauges(model, cluster, { maxSpeed: 50, unit: 'km/h' }),
    ).toBeUndefined();
    expect(model.getObjectByName('speed-needle')?.visible).toBe(true);
  });

  it('lays numbered dials on, turns their needles and takes them off again', () => {
    vi.stubGlobal('OffscreenCanvas', FakeCanvas);
    const model = pair();
    const cluster = findVehicleCluster(model, { eye: EYE });
    if (cluster === undefined) throw new Error('no cluster');
    const gauges = createVehicleClusterGauges(model, cluster, {
      maxSpeed: 50,
      unit: 'km/h',
      powertrain: petrol,
    });
    if (gauges === undefined) throw new Error('no gauges');
    const speed = model.getObjectByName('vehicle-cluster-speedometer');
    const tach = model.getObjectByName('vehicle-cluster-tachometer');
    expect(speed).toBeDefined();
    expect(tach).toBeDefined();
    // Numbered: the speedometer in km/h (to 210 in thirties for a 50 m/s car), the tachometer
    // in thousands with its units.
    expect(FakeCanvas.printed).toEqual(
      expect.arrayContaining(['0', '30', '210', 'km/h', '7', '×1000 r/min']),
    );
    // The model's own needle is hidden while the gauges are on.
    expect(model.getObjectByName('speed-needle')?.visible).toBe(false);
    // On the speedometer's face, 8 mm in front of it: the slab covers the printed pointer.
    const at = new THREE.Vector3();
    speed?.getWorldPosition(at);
    expect(at.x).toBeCloseTo(0.4625, 3);
    expect(at.z).toBeCloseTo(FACE_Z, 4);
    gauges.update({ speed: -80 / 3.6, rpm: 3000, gear: 3 });
    const turned = (object: THREE.Object3D | undefined): number =>
      object?.getObjectByName('vehicle-cluster-needle')?.rotation.z ?? Number.NaN;
    expect(turned(speed)).toBeCloseTo(-speedometerAngle(80, gauges.speedometer.full), 6);
    expect(turned(tach)).toBeCloseTo(-speedometerAngle(3000, 8000), 6);
    expect(FakeCanvas.printed).toEqual(expect.arrayContaining(['80', '3']));
    gauges.update({ speed: 0, rpm: 800, gear: -1 });
    expect(FakeCanvas.printed).toContain('R');
    gauges.dispose();
    expect(model.getObjectByName('vehicle-cluster-speedometer')).toBeUndefined();
    expect(model.getObjectByName('vehicle-cluster-tachometer')).toBeUndefined();
    expect(model.getObjectByName('speed-needle')?.visible).toBe(true);
    // Without an engine to read, the speedometer alone.
    const bare = createVehicleClusterGauges(model, cluster, { maxSpeed: 50, unit: 'mph' });
    expect(bare?.tachometer).toBeUndefined();
    expect(model.getObjectByName('vehicle-cluster-tachometer')).toBeUndefined();
    bare?.dispose();
  });

  it("paints a digital cluster's pair of dials from the seat, at most 30 times a second", () => {
    vi.stubGlobal('OffscreenCanvas', FakeCanvas);
    let now = 0;
    vi.spyOn(performance, 'now').mockImplementation(() => now);
    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(0.27, 0.115, 0.004).translate(0.42, 0.95, FACE_Z + 0.002),
      new THREE.MeshStandardMaterial({ name: 'display-glass' }),
    );
    const model = new THREE.Group().add(glass);
    const cluster = findVehicleCluster(model, { eye: EYE });
    if (cluster === undefined) throw new Error('no cluster');
    const gauges = createVehicleClusterGauges(model, cluster, {
      maxSpeed: 50,
      unit: 'mph',
      powertrain: { ...petrol, continuous: true },
    });
    if (gauges === undefined) throw new Error('no gauges');
    expect(model.getObjectByName('vehicle-screen')).toBeDefined();
    expect(FakeCanvas.printed).toEqual(expect.arrayContaining(['mph', '×1000 r/min']));
    FakeCanvas.printed = [];
    gauges.update({ speed: 0, rpm: 800, gear: 1 }, false);
    expect(FakeCanvas.printed).toEqual([]);
    gauges.update({ speed: 26.8224, rpm: 2500, gear: 1 });
    // 60 mph, and a continuously variable gearbox reads D.
    expect(FakeCanvas.printed).toEqual(['60', 'D']);
    now = 20;
    gauges.update({ speed: 30, rpm: 2500, gear: 1 });
    expect(FakeCanvas.printed).toEqual(['60', 'D']);
    gauges.dispose();
    expect(model.getObjectByName('vehicle-screen')).toBeUndefined();
  });
});
