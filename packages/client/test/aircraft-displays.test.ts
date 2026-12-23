import type {
  AircraftDisplaySpec,
  AircraftInputData,
  AircraftSpec,
  AircraftStateData,
} from '@bendyline/molen-schema';
import * as THREE from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createAircraftVisual } from '../src/aircraft';
import { engineMemos, shownEngines } from '../src/aircraft-display-pages';
import { createAircraftDisplays, displayReading } from '../src/aircraft-displays';

/** Every text drawn since the last `clear`, on any canvas. */
const written: string[] = [];

/** A 2D context that accepts any call and records the text it is given. */
function context(): unknown {
  const gradient = { addColorStop: () => undefined };
  const fields: Record<string, unknown> = {};
  return new Proxy(fields, {
    get(target, name: string) {
      if (name in target) return target[name];
      if (name === 'measureText') return (text: string) => ({ width: text.length * 6 });
      if (name.startsWith('create')) return () => gradient;
      if (name === 'fillText') return (text: string) => void written.push(text);
      return () => undefined;
    },
    set(target, name: string, value) {
      target[name] = value;
      return true;
    },
  });
}

beforeEach(() => {
  written.length = 0;
  vi.stubGlobal(
    'OffscreenCanvas',
    class {
      constructor(
        public width: number,
        public height: number,
      ) {}
      getContext = () => context();
    },
  );
});
afterEach(() => vi.unstubAllGlobals());

const screen = (over: Partial<AircraftDisplaySpec> = {}): AircraftDisplaySpec => ({
  page: 'pfd',
  style: 'garmin',
  center: [0.3, 1.1, 1.4],
  normal: [0, 0, -1],
  size: [0.2, 0.15],
  ...over,
});

const spec = (displays: AircraftDisplaySpec[]): AircraftSpec =>
  ({
    pilotEye: [0.3, 1.3, 0.7],
    engines: [{ id: 'engine-1' }, { id: 'engine-2' }],
    fuel: { capacity: 200 },
    visual: { rotors: [], gearNodes: [], flaps: [], ailerons: [], displays },
  }) as unknown as AircraftSpec;

const FLYING = { airspeed: 60, altitude: 1000, trueHeading: Math.PI / 2, grounded: 0 };

describe('createAircraftDisplays', () => {
  it('is absent for a cockpit of round gauges', () => {
    expect(createAircraftDisplays(new THREE.Group(), spec([]))).toBeUndefined();
  });

  it('paints nothing until someone is at the seat, then lays its meshes over the glasses', () => {
    const model = new THREE.Group();
    const displays = createAircraftDisplays(
      model,
      spec([screen(), screen({ page: 'mfd', center: [-0.3, 1.1, 1.4] })]),
    );
    displays?.update(FLYING, 30, 0);
    expect(displays?.meshes).toHaveLength(0);
    expect(displays?.painted).toBe(0);
    displays?.update(FLYING, 0.1, 0);
    expect(displays?.painted).toBe(2);
    // The primary page on one sheet, the other pages on a second that uploads less often.
    expect(displays?.meshes).toHaveLength(2);
    const mesh = displays?.meshes[0];
    expect(mesh?.parent).toBe(model);
    const p = mesh?.geometry.getAttribute('position') as THREE.BufferAttribute;
    expect(p.count).toBe(4);
    // The first screen's face: its declared size, just in front of the glass on the pilot's side.
    const box = new THREE.Box3().setFromArray((p.array as Float32Array).slice(0, 12));
    expect(box.getSize(new THREE.Vector3()).x).toBeCloseTo(0.2, 5);
    expect(box.getSize(new THREE.Vector3()).y).toBeCloseTo(0.15, 5);
    expect(box.getCenter(new THREE.Vector3()).x).toBeCloseTo(0.3, 5);
    expect(box.max.z).toBeCloseTo(1.3988, 5);
    // Wound to be seen from the seat, with the picture's left on the pilot's left (+X).
    const index = mesh?.geometry.index as THREE.BufferAttribute;
    const at = (i: number) => new THREE.Vector3().fromBufferAttribute(p, index.getX(i));
    const face = at(1)
      .sub(at(0))
      .cross(at(2).sub(at(0)));
    expect(face.z).toBeLessThan(0);
    const uv = mesh?.geometry.getAttribute('uv') as THREE.BufferAttribute;
    const left = p.getX(0) > p.getX(1) ? 0 : 1;
    expect(uv.getX(left)).toBeLessThan(uv.getX(1 - left));
  });

  it('shares one picture between two screens that show the same page', () => {
    const displays = createAircraftDisplays(
      new THREE.Group(),
      spec([screen(), screen({ center: [-0.3, 1.1, 1.4] })]),
    );
    displays?.update(FLYING, 0.1, 0);
    expect(displays?.painted).toBe(1);
    const uv = displays?.meshes[0]?.geometry.getAttribute('uv') as THREE.BufferAttribute;
    for (let i = 0; i < 4; i++) expect(uv.getX(i)).toBe(uv.getX(i + 4));
  });

  it('repaints the primary page and one other a tick, and nothing while time stands still', () => {
    const displays = createAircraftDisplays(
      new THREE.Group(),
      spec([
        screen(),
        screen({ page: 'nd', center: [0, 1.1, 1.4] }),
        screen({ page: 'engine', center: [-0.3, 1.1, 1.4] }),
      ]),
    );
    displays?.update(FLYING, 0.1, 10);
    expect(displays?.painted).toBe(3);
    displays?.update(FLYING, 0.1, 10);
    displays?.update(FLYING, 0.1, 10.02);
    expect(displays?.painted).toBe(3);
    displays?.update(FLYING, 0.1, 10.1);
    expect(displays?.painted).toBe(5);
    // Walking away stops the painting and keeps the last picture.
    displays?.update(FLYING, 12, 11);
    expect(displays?.painted).toBe(5);
    expect(displays?.meshes).toHaveLength(2);
  });

  it('uploads the primary sheet every tick and the other pages once a round', () => {
    const displays = createAircraftDisplays(
      new THREE.Group(),
      spec([screen(), screen({ page: 'nd', center: [0, 1.1, 1.4] })]),
    );
    displays?.update(FLYING, 0.1, 10);
    const versions = () =>
      displays?.meshes.map(
        (mesh) => (mesh.material as THREE.MeshBasicMaterial).map?.version ?? 0,
      ) ?? [];
    const [first = 0, rest = 0] = versions();
    for (let i = 1; i <= 8; i++) displays?.update(FLYING, 0.1, 10 + i * 0.1);
    expect(versions()).toEqual([first + 8, rest + 2]);
  });

  it('shows the flight: speed and altitude in the units of a cockpit', () => {
    const displays = createAircraftDisplays(new THREE.Group(), spec([screen()]));
    displays?.update({ ...FLYING, airDensity: 1.225 }, 0.1, 0);
    // 60 m/s is 117 kt; 1,000 m is 3,281 ft and reads to the nearest twenty.
    expect(written.join(' ')).toMatch(/\b117\b/);
    expect(written.join(' ')).toMatch(/\b32\d\d\b/);
  });

  it('paints every page in every style without a missing reading showing as NaN', () => {
    for (const style of [
      'garmin',
      'airbus',
      'boeing',
      'epic',
      'collins',
      'efis',
      'fighter',
      'mono',
    ] as const) {
      const pages = [
        'pfd',
        'nd',
        'mfd',
        'engine',
        'systems',
        'standby',
        'text',
        'hsd',
        'radar',
        'status',
      ] as const;
      const displays = createAircraftDisplays(
        new THREE.Group(),
        spec(pages.map((page, i) => screen({ page, style, center: [i, 1, 1], lines: ['A', 'B'] }))),
      );
      displays?.update({}, 0.1, 0);
      expect(displays?.painted).toBe(pages.length);
    }
    expect(written.length).toBeGreaterThan(100);
    expect(written.filter((text) => /NaN|undefined|Infinity/.test(text))).toEqual([]);
  });

  it('gives a chase panel the speed and altitude scales', () => {
    const displays = createAircraftDisplays(new THREE.Group(), spec([screen()]));
    const tape = displays?.tapeView('altitude');
    // Read from outside the aircraft too.
    displays?.update(FLYING, 40, 0);
    written.length = 0;
    tape?.sync();
    expect(written.length).toBeGreaterThan(0);
    expect(displays?.meshes).toHaveLength(0);
  });

  it('takes its meshes off the model when disposed, and does not come back', () => {
    const model = new THREE.Group();
    const displays = createAircraftDisplays(model, spec([screen(), screen({ page: 'mfd' })]));
    displays?.update(FLYING, 0.1, 0);
    expect(model.children).toHaveLength(2);
    displays?.dispose();
    displays?.update(FLYING, 0.1, 1);
    expect(model.children).toHaveLength(0);
  });

  it('keeps the still pictures where there is no 2D canvas', () => {
    vi.stubGlobal('OffscreenCanvas', undefined);
    const displays = createAircraftDisplays(new THREE.Group(), spec([screen()]));
    displays?.update(FLYING, 0.1, 0);
    expect(displays?.meshes).toHaveLength(0);
    expect(displays?.mapScreen()).toBeUndefined();
  });
});

describe('displayReading', () => {
  it('shows a twin helicopter two engines though its flight model joins them in one', () => {
    const one = { ...spec([]), engines: undefined, engine: {} } as unknown as AircraftSpec;
    const reading = displayReading({ ...FLYING, rpm: 0.8 }, one, 0);
    expect(shownEngines({ spec: screen({ page: 'engine' }), reading })).toHaveLength(1);
    const both = shownEngines({ spec: screen({ page: 'engine', engines: 2 }), reading });
    expect(both.map((engine) => engine.speed)).toEqual([0.8, 0.8]);
  });

  it('prints the memos of the kind of aircraft', () => {
    const reading = displayReading({ ...FLYING, gear: 1, flaps: 0 }, spec([]), 0);
    expect(engineMemos(reading, 'turbofan')).toEqual([
      'TAT +14C',
      'GEAR DOWN',
      'FLAPS 0',
      'SEAT BELTS',
    ]);
    expect(engineMemos(reading, 'fighter')).toEqual(['GEAR DOWN', 'FLAPS 0']);
    expect(engineMemos(reading, 'turboshaft')).toEqual(['OAT +14C']);
    expect(engineMemos({ ...reading, gear: 0 }, 'turboshaft')).toEqual(['OAT +14C', 'GEAR UP']);
  });

  it('gets the fuel on board from the aircraft it is fitted to, full until some has burned', () => {
    const fitted = { ...spec([screen({ page: 'engine' })]), engines: undefined };
    const visual = createAircraftVisual(new THREE.Group(), fitted);
    const share = (state: object) => {
      visual.update({ engines: {}, ...state } as AircraftStateData, {} as AircraftInputData, 0);
      return displayReading(visual.signals ?? {}, fitted, 0).fuel;
    };
    expect(share({})).toBe(1);
    expect(share({ fuel: 50 })).toBeCloseTo(0.25, 6);
    expect(share({ fuel: 0 })).toBe(0);
    visual.dispose();
    // No fuel model means it never runs down.
    expect(displayReading({}, { ...fitted, fuel: undefined }, 0).fuel).toBe(1);
  });

  it('reads the heading clockwise from north and each engine by its own signals', () => {
    const reading = displayReading(
      {
        ...FLYING,
        fuel: 50,
        'engines.engine-1.rpmNormalized': 0.9,
        'engines.engine-2.rpmNormalized': 0.2,
        'engines.engine-2.failed': 1,
      },
      spec([screen()]),
      0,
    );
    expect(reading.heading).toBeCloseTo(90, 6);
    expect(reading.fuel).toBeCloseTo(0.25, 6);
    expect(reading.engines.map((engine) => engine.speed)).toEqual([0.9, 0.2]);
    expect(reading.engines.map((engine) => engine.failed)).toEqual([false, true]);
    // The yaw convention, for a host that gives no true heading: yaw 0 looks south.
    expect(displayReading({ heading: 0 }, spec([screen()]), 0).heading).toBeCloseTo(180, 6);
  });
});
