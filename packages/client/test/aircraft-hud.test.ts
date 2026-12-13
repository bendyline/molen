import type { AircraftHudSpec, AircraftSpec, AircraftStateData } from '@bendyline/molen-schema';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import {
  aircraftCameraPose,
  clipPolygon,
  createAircraftHud,
  createAircraftVisual,
} from '../src/aircraft';

const EYE: [number, number, number] = [0, 1, 0];
// A combiner 0.5 m ahead of the eye, 0.24 m wide, from 0.06 m above eye level to 0.16 m below.
const COMBINER: [number, number, number][] = [
  [0.12, 0.84, 0.5],
  [-0.12, 0.84, 0.5],
  [-0.12, 1.06, 0.5],
  [0.12, 1.06, 0.5],
];

function setup(hud: AircraftHudSpec) {
  const model = new THREE.Group();
  const spec = { pilotEye: EYE, visual: { hud } } as unknown as AircraftSpec;
  const display = createAircraftHud(model, spec);
  if (!display) throw new Error('no HUD');
  return { model, display };
}

const level = {
  velocity: [0, 0, 120],
  airspeed: 120,
  equivalentAirspeed: 110,
  mach: 0.36,
  loadFactor: 1,
  angleOfAttack: 0.05,
  verticalSpeed: 0,
  altitudeAGL: 300,
  grounded: false,
  yaw: Math.PI,
} as unknown as AircraftStateData;

function vertices(mesh: THREE.Mesh): THREE.Vector3[] {
  const position = mesh.geometry.getAttribute('position');
  const count = mesh.geometry.drawRange.count;
  return Array.from({ length: count }, (_, i) =>
    new THREE.Vector3().fromBufferAttribute(position, i),
  );
}

/** Azimuth (right positive) and elevation of a model point from the eye, radians. */
function angles(point: THREE.Vector3, eye: THREE.Vector3): [number, number] {
  const d = point.clone().sub(eye);
  return [Math.atan2(-d.x, d.z), Math.atan2(d.y, d.z)];
}

describe('aircraft head-up display', () => {
  it('clips a polygon to a convex window', () => {
    const square: [number, number][] = [
      [0, 0],
      [2, 0],
      [2, 2],
      [0, 2],
    ];
    const window: [number, number][] = [
      [1, 1],
      [3, 1],
      [3, 3],
      [1, 3],
    ];
    const clipped = clipPolygon(square, window);
    const xs = clipped.map((p) => p[0]),
      ys = clipped.map((p) => p[1]);
    expect(Math.min(...xs)).toBeCloseTo(1);
    expect(Math.max(...xs)).toBeCloseTo(2);
    expect(Math.min(...ys)).toBeCloseTo(1);
    expect(Math.max(...ys)).toBeCloseTo(2);
  });

  it('draws only on the glass, as seen from wherever the eye is', () => {
    const { display } = setup({ profile: 'us-gen4', combiner: COMBINER, field: [30, 24] });
    for (const offset of [
      [0, 0, 0],
      [0.06, 0.03, 0],
      [-0.08, -0.05, 0.05],
    ]) {
      const eye = new THREE.Vector3(...EYE).add(new THREE.Vector3(...offset));
      display.update({ state: level, eye, altitude: 1000, heading: 0.5, night: 0 });
      expect(display.mesh.visible).toBe(true);
      const points = vertices(display.mesh);
      expect(points.length).toBeGreaterThan(300);
      for (const point of points) {
        // On the combiner's plane (just in front of it), within its outline.
        expect(point.z).toBeLessThanOrEqual(0.5);
        expect(point.z).toBeGreaterThan(0.497);
        expect(Math.abs(point.x)).toBeLessThanOrEqual(0.1201);
        expect(point.y).toBeGreaterThanOrEqual(0.8399);
        expect(point.y).toBeLessThanOrEqual(1.0601);
      }
    }
  });

  it('holds its symbols at optical infinity while the head moves', () => {
    const { display } = setup({ profile: 'us-gen4', combiner: COMBINER, field: [30, 24] });
    // The waterline at the boresight is the symbology within 2.3° of the nose (the flight path
    // marker sits below it at this angle of attack's absence: level, along the nose).
    const near = (eye: THREE.Vector3) => {
      display.update({ state: level, eye, altitude: 1000, heading: 0, night: 0 });
      return vertices(display.mesh)
        .map((p) => angles(p, eye))
        .filter(([az, el]) => Math.abs(az) < 0.04 && Math.abs(el) < 0.04);
    };
    const a = near(new THREE.Vector3(...EYE)),
      b = near(new THREE.Vector3(0.03, 1.02, 0.02));
    expect(a.length).toBeGreaterThan(0);
    expect(b.length).toBe(a.length);
    for (let i = 0; i < a.length; i++) {
      expect(b[i]?.[0]).toBeCloseTo(a[i]?.[0] as number, 6);
      expect(b[i]?.[1]).toBeCloseTo(a[i]?.[1] as number, 6);
    }
  });

  it('moves the eye around a head pivot when looking through the glass', () => {
    const spec = {
      pilotEye: EYE,
      visual: { hud: { profile: 'us-gen4', combiner: COMBINER, field: [20, 19] } },
    } as unknown as AircraftSpec;
    const look = (lookYaw: number) =>
      aircraftCameraPose({ pos: [0, 0, 0], rot: [0, 0, 0, 1] }, spec, { view: 'cockpit', lookYaw });
    expect(look(0).position).toEqual(EYE);
    const left = look(-Math.PI / 6).position;
    expect(left[0]).toBeGreaterThan(0);
    expect(left[2]).toBeLessThan(0);
    expect(look(Math.PI / 6).position[0]).toBeCloseTo(-left[0]);
  });

  it('keeps the horizon on the world when the aircraft pitches', () => {
    const { model, display } = setup({ profile: 'us-gen4', combiner: COMBINER, field: [30, 24] });
    const eye = new THREE.Vector3(...EYE);
    const elevations = (pitch: number) => {
      model.quaternion.setFromAxisAngle(new THREE.Vector3(1, 0, 0), -pitch);
      display.update({ state: level, eye, altitude: 1000, heading: 0, night: 0 });
      return vertices(display.mesh).map((p) => angles(p, eye)[1]);
    };
    // Nose 5° up: the horizon line (two long strokes) drops 5° below the boresight.
    const up = elevations(5 * (Math.PI / 180));
    const band = up.filter((el) => Math.abs(el + 5 * (Math.PI / 180)) < 0.002);
    expect(band.length).toBeGreaterThan(20);
  });

  it('hides away from the pilot eye and without a combiner in view', () => {
    const { display } = setup({ profile: 'euro', combiner: COMBINER, field: [30, 24] });
    display.update({
      state: level,
      eye: new THREE.Vector3(0, 1, -2),
      altitude: 1000,
      heading: 0,
      night: 0,
    });
    expect(display.mesh.visible).toBe(false);
    display.update({ state: level, eye: undefined, altitude: 1000, heading: 0, night: 0 });
    expect(display.mesh.visible).toBe(false);
  });

  it('draws a helmet display in a window in front of the eye', () => {
    const { display } = setup({ profile: 'us-gen5', display: 'helmet', field: [40, 30] });
    const eye = new THREE.Vector3(...EYE);
    display.update({ state: level, eye, altitude: 3000, heading: 1, night: 1 });
    expect(display.mesh.visible).toBe(true);
    const points = vertices(display.mesh);
    expect(points.length).toBeGreaterThan(300);
    for (const point of points) {
      expect(point.z).toBeCloseTo(EYE[2] + 0.3, 6);
      const [az, el] = angles(point, eye);
      expect(Math.abs(az)).toBeLessThanOrEqual(20.01 * (Math.PI / 180));
      expect(Math.abs(el)).toBeLessThanOrEqual(15.01 * (Math.PI / 180));
    }
  });

  it('turns the visor and shows a level horizon on the first frame looking over either wing', () => {
    const { display, model } = setup({ profile: 'us-gen5', display: 'helmet', field: [40, 30] });
    const eye = new THREE.Vector3(...EYE);
    model.rotation.y = 0.72;
    for (const side of [1, -1]) {
      const rotation = model.quaternion
        .clone()
        .multiply(
          new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), (side * Math.PI) / 2),
        );
      display.update({
        state: level,
        eye,
        rotation: rotation.toArray(),
        altitude: 3000,
        heading: 1,
        night: 0,
      });
      const points = vertices(display.mesh);
      expect(points.length).toBeGreaterThan(300);
      // The whole display is in front of this view, including the very first update before a draw.
      expect(points.every((p) => Math.abs(p.x + side * 0.3) < 1e-6)).toBe(true);
      const horizon = points.filter((p) => Math.abs(p.y - eye.y) < 0.0004);
      expect(horizon.some((p) => p.z < -0.08)).toBe(true);
      expect(horizon.some((p) => p.z > 0.08)).toBe(true);
    }
  });

  it('is posed by the aircraft visual from the camera updateView gave', () => {
    const model = new THREE.Group();
    const spec = {
      label: 'Test fighter',
      model: 'airplane',
      mass: 17500,
      span: 13,
      length: 19,
      height: 5.6,
      centerOfMass: [0, 1, 0],
      pilotEye: EYE,
      collisionProbes: [[0, 1, 0]],
      visual: {
        rotors: [],
        gearNodes: [],
        flaps: [],
        ailerons: [],
        hud: { profile: 'us-gen5', combiner: COMBINER, field: [30, 25] },
      },
    } as unknown as AircraftSpec;
    const visual = createAircraftVisual(model, spec);
    const input = {
      power: 0.6,
      pitch: 0,
      roll: 0,
      yaw: 0,
      gear: false,
      flaps: false,
      engine: true,
    };
    expect(visual.hud).toBeDefined();
    visual.updateView([0, 1, 0]);
    visual.update({ ...level, rpm: 0.8 }, input as never, 1000, {}, 0);
    expect(visual.hud?.mesh.visible).toBe(true);
    expect(visual.hud?.mesh.geometry.drawRange.count).toBeGreaterThan(300);
    // A chase camera behind the aircraft sees no symbology.
    visual.updateView([0, 4, -20]);
    visual.update({ ...level, rpm: 0.8 }, input as never, 1000, {}, 0.1);
    expect(visual.hud?.mesh.visible).toBe(false);
    visual.dispose();
  });

  it('is absent without a hud block', () => {
    const spec = { pilotEye: EYE, visual: {} } as unknown as AircraftSpec;
    expect(createAircraftHud(new THREE.Group(), spec)).toBeUndefined();
  });
});
