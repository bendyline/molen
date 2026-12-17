import type { LampFieldBeam, LampFieldView } from '@bendyline/molen-client';
import type { AircraftLightsVisual } from '@bendyline/molen-client/aircraft';
import { World } from '@bendyline/molen-kernel/world';
import {
  type AircraftLightSpec,
  type AircraftSpec,
  resolveAircraftLights,
} from '@bendyline/molen-schema';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { type EarthLampField, EarthNightLighting } from '../src/client/night-lighting';

const LIGHTS: AircraftLightSpec[] = [
  { id: 'land-left', kind: 'landing', position: [2, 1, 1] },
  { id: 'land-right', kind: 'landing', position: [-2, 1, 1] },
  { id: 'taxi', kind: 'taxi', position: [0, 0.6, 2.5], withGear: true },
  { id: 'strobe-left', kind: 'strobe', position: [6.7, 1.5, 0] },
  { id: 'strobe-right', kind: 'strobe', position: [-6.7, 1.5, 0] },
  { id: 'beacon', kind: 'beacon', position: [0, 2.5, -3] },
  { id: 'flood', kind: 'cockpit', position: [0.3, 2.1, 0.4] },
  { id: 'nav-left', kind: 'navLeft', position: [6.7, 1.5, 0] },
];
const SPEC = {
  label: 'Test twin',
  model: 'airplane',
  span: 13.5,
  length: 8.6,
  height: 2.5,
  pilotEye: [0.3, 1.75, 0.35],
  visual: { rotors: [], gearNodes: [], flaps: [], ailerons: [], lights: LIGHTS },
} as unknown as AircraftSpec;

/** The glow's lamps as drawn: `levels` set per test. */
function drawn(): AircraftLightsVisual {
  const lights = resolveAircraftLights(SPEC);
  return {
    object: new THREE.Mesh(),
    lights,
    levels: new Float32Array(lights.length),
    update() {},
  };
}
const index = (visual: AircraftLightsVisual, id: string) =>
  visual.lights.findIndex((light) => light.id === id);

function recordingField() {
  const record = { beams: [] as LampFieldBeam[], view: undefined as LampFieldView | undefined };
  const field: EarthLampField = {
    fadeTo: 300,
    focusWeight: 1.2,
    setLamps() {},
    setView(view) {
      record.view = view;
    },
    setBeams(beams) {
      record.beams = beams.filter((beam) => beam.intensity > 0);
    },
    clear() {
      record.beams = [];
    },
  };
  return { field, record };
}

function scene() {
  const world = new World();
  world.spawnRaw(
    {
      transform: { pos: [1000, 100, 2000], rot: [0, 0, 0, 1] },
      aircraft: { kind: 'test.twin', spec: SPEC },
    },
    'plane',
  );
  const visual = drawn();
  const { field, record } = recordingField();
  const lighting = new EarthNightLighting({
    root: new THREE.Group(),
    world,
    sampleHeight: () => 0,
    lampField: field,
    surface: { visitStreetLights: () => {} },
    aircraftLights: (id) => (id === 'plane' ? visual : undefined),
  });
  return { world, visual, record, lighting };
}

const chase = {
  camera: [1000, 104, 1985],
  direction: [0, -0.1, 1],
  factor: 1,
  drivenVehicleId: 'plane',
} as const;

describe('aircraft light on the world', () => {
  it('merges the landing lights into one beam from between them, aimed ahead', () => {
    const { visual, record, lighting } = scene();
    visual.levels[index(visual, 'land-left')] = 1;
    visual.levels[index(visual, 'land-right')] = 1;
    lighting.update(chase);
    expect(record.beams).toHaveLength(1);
    const [beam] = record.beams;
    expect(beam?.position).toEqual([1000, 101, 2001]);
    expect(beam?.direction[2]).toBeGreaterThan(0.99);
    expect(beam?.intensity).toBeCloseTo(2 * 2600, 6);
    expect(beam?.reach).toBe(420);
    expect(beam?.cone).toBeCloseTo(Math.cos((13 * Math.PI) / 180), 9);
    expect(beam?.near).toBe(22);
    lighting.dispose();
  });

  it('flashes strobe light on the wings with the glow, each side its own beam', () => {
    const { visual, record, lighting } = scene();
    lighting.update(chase);
    expect(record.beams).toHaveLength(0);
    visual.levels[index(visual, 'strobe-left')] = 1;
    visual.levels[index(visual, 'strobe-right')] = 1;
    lighting.update(chase);
    expect(record.beams).toHaveLength(2);
    // All round, a cool white.
    for (const beam of record.beams) {
      expect(beam.cone).toBe(-1);
      expect(beam.color?.[0]).toBeGreaterThan(0.8);
      expect(beam.color?.[2]).toBeGreaterThanOrEqual(beam.color?.[0] ?? 1);
    }
    const red = drawn().lights.find((light) => light.id === 'beacon');
    expect(red?.beam?.cone).toBe(180);
    lighting.dispose();
  });

  it('floods the flight deck only for a camera at the pilot’s seat', () => {
    const { visual, record, lighting } = scene();
    visual.levels[index(visual, 'flood')] = 1;
    lighting.update(chase);
    expect(record.beams).toHaveLength(0);
    lighting.update({ ...chase, camera: [1000.3, 101.75, 2000.35] });
    expect(record.beams).toHaveLength(1);
    expect(record.beams[0]?.reach).toBe(1.6);
    lighting.dispose();
  });

  it('keeps every steady beam in its slot while strobes and beacon flash, the flood unglossed', () => {
    const { world, visual, record, lighting } = scene();
    world.spawnRaw(
      {
        transform: { pos: [1000, 0, 2030], rot: [0, 0, 0, 1] },
        vehicle: { spec: { length: 4.6, width: 1.8, height: 1.45 } },
        vehicleState: { speed: 10 },
      },
      'car',
    );
    const seat = { ...chase, camera: [1000.3, 101.75, 2000.35] } as const;
    for (const id of ['land-left', 'land-right', 'flood']) visual.levels[index(visual, id)] = 1;
    lighting.update(seat);
    // Landing, flood, then the car's pair.
    expect(record.beams.map((beam) => beam.reach)).toEqual([420, 1.6, undefined, undefined]);
    const steady = structuredClone(record.beams);
    for (const id of ['strobe-left', 'strobe-right', 'beacon'])
      visual.levels[index(visual, id)] = 1;
    lighting.update(seat);
    // The field gives highlights to its leading beams by slot: a flash ahead of the flood moved
    // it past that cap, so its glint came and went with the strobes.
    expect(record.beams.slice(0, 4)).toEqual(steady);
    expect(record.beams.slice(4).map((beam) => beam.reach)).toEqual([9, 11, 11]);
    expect(record.beams[1]?.highlights).toBe(false);
    expect(record.beams[0]?.highlights).toBeUndefined();
    lighting.dispose();
  });

  it('throws nothing by day, where the glows alone show', () => {
    const { visual, record, lighting } = scene();
    visual.levels.fill(1);
    lighting.update({ ...chase, factor: 0 });
    expect(record.beams).toHaveLength(0);
    lighting.dispose();
  });

  it('keeps the flown aircraft’s beams ahead of cars, and leaves cars what it cannot use', () => {
    const { world, visual, record, lighting } = scene();
    for (let i = 0; i < 6; i++)
      world.spawnRaw(
        {
          transform: { pos: [1000 + i * 4, 0, 2030], rot: [0, 0, 0, 1] },
          vehicle: { spec: { length: 4.6, width: 1.8, height: 1.45 } },
          vehicleState: { speed: 10 },
        },
        `car-${i}`,
      );
    lighting.update(chase);
    // Five roles the flown aircraft may light (landing, taxi, strobes on two sides, beacon;
    // not the flood from a chase camera) leave seven beams: three cars' pairs, never a half.
    expect(record.beams).toHaveLength(6);
    visual.levels[index(visual, 'land-left')] = 1;
    lighting.update(chase);
    expect(record.beams).toHaveLength(7);
    expect(record.beams[0]?.reach).toBe(420);
    lighting.dispose();
  });

  it('lights the ground under traffic low on approach, but not overhead', () => {
    const world = new World();
    world.spawnRaw(
      {
        transform: { pos: [1200, 120, 2000], rot: [0, 0, 0, 1] },
        ambientAgent: {
          kind: 'aircraft',
          type: 'test.twin',
          speed: 70,
          length: 9,
          width: 13,
          spawnedTick: 0,
          air: { y0: 400, y1: 0 },
        },
      },
      'traffic',
    );
    const { field, record } = recordingField();
    const lighting = new EarthNightLighting({
      root: new THREE.Group(),
      world,
      sampleHeight: () => 0,
      lampField: field,
      surface: { visitStreetLights: () => {} },
      aircraftSpec: (type) => (type === 'test.twin' ? SPEC : undefined),
    });
    lighting.update({ camera: [1000, 2, 2000], direction: [1, 0, 0], factor: 1 });
    // Landing lights and, gear down on approach, the taxi light.
    expect(record.beams).toHaveLength(2);
    world.patch(
      'traffic',
      { name: 'transform' } as never,
      {
        pos: [1200, 1300, 2000],
        rot: [0, 0, 0, 1],
      } as never,
    );
    lighting.update({ camera: [1000, 2, 2000], direction: [1, 0, 0], factor: 1 });
    expect(record.beams).toHaveLength(0);
    lighting.dispose();
  });
});
