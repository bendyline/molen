import type { AircraftInputData, AircraftSpec, AircraftStateData } from '@bendyline/molen-schema';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import {
  AircraftLightCrew,
  aircraftLightSituation,
  createAircraftCabinLights,
  createAircraftLights,
  createAircraftVisual,
} from '../src/aircraft';
import { navigationControlCatalog } from '../src/controllers/catalog';
import { navigationInputProfiles } from '../src/navigation/input-source';

const SPEC = {
  label: 'Test twin',
  model: 'airplane',
  mass: 1700,
  span: 13.5,
  length: 8.6,
  height: 2.5,
  centerOfMass: [0, 1.2, 0],
  pilotEye: [0.3, 1.75, 0.35],
  hardLandingSpeed: 4,
  hardLandingRoll: 0.2,
  hardLandingPitch: 0.28,
  maxSupportStep: 0.5,
  collisionProbes: [[0, 1.2, 0]],
  engine: { position: [0, 1.2, 1.6], thrustAxis: [0, 0, 1], power: 1e5, idleRpm: 0.2 },
  airplane: {},
  actuators: {
    navLights: { seconds: 0 },
    beaconLights: { seconds: 0 },
    strobeLights: { seconds: 0 },
    landingLights: { seconds: 0 },
    taxiLights: { seconds: 0 },
  },
  collisionParts: [
    {
      id: 'body',
      role: 'body',
      probes: [[0, 1.2, 0]],
      radius: 0.3,
      center: [0, 1.2, 0],
      massFraction: 0.8,
      nodes: [],
    },
    {
      id: 'left-wing',
      role: 'leftWing',
      probes: [[5, 1.3, 0]],
      radius: 0.3,
      center: [3.5, 1.3, 0],
      massFraction: 0.1,
      breakSpeed: 9,
      nodes: [],
    },
  ],
  visual: {
    rotors: [],
    gearNodes: [],
    flaps: [],
    ailerons: [],
    lights: [
      { id: 'nav-left', kind: 'navLeft', position: [6.7, 1.5, -0.1], part: 'left-wing' },
      { id: 'nav-right', kind: 'navRight', position: [-6.7, 1.5, -0.1] },
      { id: 'tail', kind: 'navTail', position: [0, 2.2, -4.3] },
      { id: 'beacon', kind: 'beacon', position: [0, 2.5, -4], pattern: false },
      { id: 'strobe-left', kind: 'strobe', position: [6.7, 1.5, -0.2] },
      { id: 'landing', kind: 'landing', position: [0, 0.6, 2.2], withGear: true },
      { id: 'taxi', kind: 'taxi', position: [0.5, 1.2, 1] },
    ],
  },
} as unknown as AircraftSpec;

const INPUT = {
  power: 0.6,
  pitch: 0,
  roll: 0,
  yaw: 0,
  brake: false,
  engine: true,
  gear: true,
  flaps: false,
} as AircraftInputData;

const state = (patch: Partial<AircraftStateData> = {}): AircraftStateData =>
  ({
    velocity: [0, 0, 50],
    yaw: 0,
    pitch: 0,
    roll: 0,
    pitchRate: 0,
    rollRate: 0,
    rpm: 0.8,
    rotorAngle: 0,
    airspeed: 50,
    altitudeAGL: 400,
    verticalSpeed: 0,
    angleOfAttack: 0,
    stalled: false,
    grounded: false,
    crashed: false,
    waitingForTerrain: false,
    gearPosition: 1,
    ...patch,
  }) as AircraftStateData;

/** Each glow's summed vertex brightness, by lamp id. */
function glows(
  lights: NonNullable<ReturnType<typeof createAircraftLights>>,
): Record<string, number> {
  const colors = lights.object.geometry.getAttribute('color').array as Float32Array;
  const per = colors.length / 4 / lights.lights.length;
  const out: Record<string, number> = {};
  for (const [l, light] of lights.lights.entries()) {
    let sum = 0;
    for (let v = 0; v < per; v++)
      for (let c = 0; c < 3; c++) sum += colors[(l * per + v) * 4 + c] as number;
    out[light.id] = sum;
  }
  return out;
}

/** The glow's centre vertex, model coordinates. */
function centre(lights: NonNullable<ReturnType<typeof createAircraftLights>>, id: string) {
  const l = lights.lights.findIndex((light) => light.id === id);
  const positions = lights.object.geometry.getAttribute('position').array as Float32Array;
  const per = positions.length / 3 / lights.lights.length;
  return new THREE.Vector3().fromArray(positions, l * per * 3);
}

const on = (names: string[]) => Object.fromEntries(names.map((name) => [name, 1]));

describe('aircraft light glows', () => {
  it('creates nothing for a type without lamps', () => {
    const plain = { ...SPEC, visual: { ...SPEC.visual, lights: undefined } } as AircraftSpec;
    expect(createAircraftLights(new THREE.Group(), plain)).toBeUndefined();
  });

  it('is dark until a switch group is on', () => {
    const lights = createAircraftLights(new THREE.Group(), SPEC);
    if (!lights) throw new Error('lamps');
    lights.update({
      state: state(),
      input: INPUT,
      camera: new THREE.Vector3(0, 3, 30),
      night: 1,
      time: 1,
    });
    expect(lights.object.visible).toBe(false);
  });

  it('shows red ahead and left, green ahead and right, and the tail from behind', () => {
    const lights = createAircraftLights(new THREE.Group(), SPEC);
    if (!lights) throw new Error('lamps');
    const at = (camera: THREE.Vector3) => {
      lights.update({
        state: state({ actuators: on(['navLights']) }),
        input: INPUT,
        camera,
        night: 1,
        time: 1,
      });
      return glows(lights);
    };
    const ahead = at(new THREE.Vector3(0, 2, 60));
    expect(lights.object.visible).toBe(true);
    expect(ahead['nav-left']).toBeGreaterThan(0);
    expect(ahead['nav-right']).toBeGreaterThan(0);
    expect(ahead.tail).toBe(0);
    const left = at(new THREE.Vector3(60, 2, -5));
    expect(left['nav-left']).toBeGreaterThan(0);
    expect(left['nav-right']).toBe(0);
    const behind = at(new THREE.Vector3(0, 2, -60));
    expect(behind.tail).toBeGreaterThan(0);
    expect(behind['nav-left']).toBe(0);
    expect(behind['nav-right']).toBe(0);
  });

  it('is larger and brighter at night, and never smaller than a couple of pixels far off', () => {
    const lights = createAircraftLights(new THREE.Group(), SPEC);
    if (!lights) throw new Error('lamps');
    const frame = (night: number, distance: number) => {
      lights.update({
        state: state({ actuators: on(['navLights']) }),
        input: INPUT,
        // Straight ahead of the left wingtip.
        camera: new THREE.Vector3(6.7, 1.5, distance),
        night,
        time: 1,
      });
      const l = lights.lights.findIndex((light) => light.id === 'nav-left');
      const positions = lights.object.geometry.getAttribute('position').array as Float32Array;
      const per = positions.length / 3 / lights.lights.length;
      // The farthest point from the centre: the glow's radius.
      const middle = new THREE.Vector3().fromArray(positions, l * per * 3);
      let radius = 0;
      for (let v = 1; v < per; v++)
        radius = Math.max(
          radius,
          new THREE.Vector3().fromArray(positions, (l * per + v) * 3).distanceTo(middle),
        );
      return { radius, brightness: glows(lights)['nav-left'] ?? 0 };
    };
    const day = frame(0, 40);
    const night = frame(1, 40);
    expect(night.radius).toBeGreaterThan(day.radius);
    expect(night.brightness).toBeGreaterThan(day.brightness);
    const far = frame(1, 8000);
    // Held at its smallest on screen: its bright core a pixel across at 8 km, its halo a few
    // more, and dimmer than up close.
    const pixel = (2 * Math.tan(Math.PI / 6)) / 900;
    expect(far.radius * 0.15).toBeGreaterThanOrEqual(pixel * 8000 * 0.99);
    expect(far.brightness).toBeLessThan(night.brightness);
    expect(far.brightness).toBeGreaterThan(night.brightness * 0.01);
  });

  it('draws each glow a little toward the camera, clear of the skin', () => {
    const lights = createAircraftLights(new THREE.Group(), SPEC);
    if (!lights) throw new Error('lamps');
    lights.update({
      state: state({ actuators: on(['navLights']) }),
      input: INPUT,
      camera: new THREE.Vector3(6.7, 1.5, 30),
      night: 1,
      time: 1,
    });
    const middle = centre(lights, 'nav-left');
    expect(middle.z).toBeGreaterThan(-0.1);
    expect(middle.x).toBeCloseTo(6.7, 3);
  });

  it('flashes strobes and steadies a beacon made steady', () => {
    const lights = createAircraftLights(new THREE.Group(), SPEC);
    if (!lights) throw new Error('lamps');
    const camera = new THREE.Vector3(40, 3, 10);
    const lit: number[] = [];
    // Two seconds at 60 frames: the strobe flashes on a few frames, the beacon on all.
    for (let frame = 0; frame < 120; frame++) {
      lights.update({
        state: state({ actuators: on(['strobeLights', 'beaconLights']) }),
        input: INPUT,
        camera,
        night: 1,
        time: frame / 60,
      });
      const g = glows(lights);
      lit.push(g['strobe-left'] ?? 0);
      expect(g.beacon).toBeGreaterThan(0);
    }
    const flashing = lit.filter((value) => value > 0).length;
    expect(flashing).toBeGreaterThan(2);
    expect(flashing).toBeLessThan(30);
  });

  it('keeps gear lamps dark with the gear up, and loses a wing lamp with its wing', () => {
    const lights = createAircraftLights(new THREE.Group(), SPEC);
    if (!lights) throw new Error('lamps');
    const camera = new THREE.Vector3(2, 0.5, 60);
    lights.update({
      state: state({ actuators: on(['landingLights', 'navLights']), gearPosition: 0 }),
      input: { ...INPUT, gear: false },
      camera,
      night: 1,
      time: 1,
    });
    expect(glows(lights).landing).toBe(0);
    lights.update({
      state: state({ actuators: on(['landingLights', 'navLights']) }),
      input: INPUT,
      camera,
      night: 1,
      time: 1,
    });
    expect(glows(lights).landing).toBeGreaterThan(0);
    expect(glows(lights)['nav-left']).toBeGreaterThan(0);
    lights.update({
      state: state({
        actuators: on(['landingLights', 'navLights']),
        damage: { 'left-wing': { integrity: 0, detached: true } },
      }),
      input: INPUT,
      camera,
      night: 1,
      time: 1,
    });
    expect(glows(lights)['nav-left']).toBe(0);
    expect(glows(lights)['nav-right']).toBeGreaterThan(0);
  });

  it('lights the cabin windows at night while the cabin lights are on', () => {
    const model = new THREE.Group();
    const window = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshStandardMaterial({ name: 'cabin-window' }),
    );
    model.add(window);
    const spec = {
      ...SPEC,
      actuators: { ...SPEC.actuators, cabinLights: { seconds: 0 } },
      visual: { ...SPEC.visual, cabinLights: { materials: ['cabin-window'] } },
    } as unknown as AircraftSpec;
    const cabin = createAircraftCabinLights(model, spec);
    if (!cabin) throw new Error('cabin');
    const [overlay] = cabin.objects;
    expect(overlay?.geometry).toBe(window.geometry);
    expect(overlay?.parent).toBe(window);
    cabin.update(true, 0);
    expect(overlay?.visible).toBe(false);
    cabin.update(true, 1);
    expect(overlay?.visible).toBe(true);
    cabin.update(false, 1);
    expect(overlay?.visible).toBe(false);
    // The aircraft visual lights them from the cabin switch and the night signal.
    const fresh = new THREE.Group();
    fresh.add(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), window.material));
    const visual = createAircraftVisual(fresh, spec);
    visual.update(state({ actuators: on(['cabinLights']) }), INPUT, 400, { night: 0.8 }, 1);
    expect(fresh.getObjectByName('aircraft-cabin-lights')?.visible).toBe(true);
  });

  it('is posed by the aircraft visual from the night signal', () => {
    const model = new THREE.Group();
    const visual = createAircraftVisual(model, SPEC);
    expect(visual.lights?.object.parent).toBe(model);
    visual.updateView([0, 2, 60]);
    visual.update(state({ actuators: on(['navLights']) }), INPUT, 400, { night: 1 }, 1);
    expect(visual.lights?.object.visible).toBe(true);
  });
});

describe('aircraft light keys', () => {
  it('binds L to the landing lights when flying and to the headlights when driving', () => {
    const profiles = navigationInputProfiles();
    expect(profiles.pilot.bindings?.KeyL).toBe('nav-actuator-landingLights');
    expect(profiles.drive.bindings?.KeyL).toBe('nav-actuator-headlights');
  });

  it('lists every light switch on the controls screen, landing lights first among equals', () => {
    const pilot = navigationControlCatalog().modes.find((mode) => mode.id === 'pilot');
    const lights = pilot?.groups.find((group) => group.id === 'lights');
    expect(lights?.actions.map((action) => action.action)).toEqual([
      'nav-actuator-navLights',
      'nav-actuator-beaconLights',
      'nav-actuator-strobeLights',
      'nav-actuator-landingLights',
      'nav-actuator-taxiLights',
      'nav-actuator-logoLights',
      'nav-actuator-cabinLights',
    ]);
    const landing = lights?.actions.find(
      (action) => action.action === 'nav-actuator-landingLights',
    );
    expect(landing?.advanced).toBeUndefined();
  });
});

describe('aircraft light crew', () => {
  const situation = (patch: Partial<Parameters<typeof aircraftLightSituation>[3]> = {}) =>
    aircraftLightSituation(
      SPEC,
      state({ grounded: true, velocity: [0, 0, 0], altitudeAGL: 0 }),
      INPUT,
      {
        occupied: true,
        night: 0,
        ...patch,
      },
    );

  it('switches the groups the type has by flight phase', () => {
    const crew = new AircraftLightCrew();
    const parked = crew.apply(SPEC, undefined, situation());
    expect(parked).toMatchObject({ navLights: true, beaconLights: true, strobeLights: false });
    expect(parked).not.toHaveProperty('logoLights');
    const climbing = crew.apply(
      SPEC,
      parked,
      aircraftLightSituation(SPEC, state(), INPUT, { occupied: true, night: 0 }),
    );
    expect(climbing).toMatchObject({ strobeLights: true, landingLights: true });
  });

  it('leaves a group the pilot switched alone until the engine stops', () => {
    const crew = new AircraftLightCrew();
    let switches = crew.apply(SPEC, undefined, situation());
    expect(switches?.beaconLights).toBe(true);
    // The pilot turns the beacon off; the host has already flipped the switch.
    switches = crew.apply(SPEC, { ...switches, beaconLights: false }, situation(), [
      'beaconLights',
    ]);
    expect(switches?.beaconLights).toBe(false);
    switches = crew.apply(SPEC, switches, situation());
    expect(switches?.beaconLights).toBe(false);
    expect(crew.overridden.has('beacon')).toBe(true);
    // Engine off, then on again: the crew has the beacon back.
    const stopped = aircraftLightSituation(
      SPEC,
      state({ grounded: true }),
      { ...INPUT, engine: false },
      { occupied: true, night: 0 },
    );
    switches = crew.apply(SPEC, switches, stopped);
    expect(crew.overridden.size).toBe(0);
    switches = crew.apply(SPEC, switches, situation());
    expect(switches?.beaconLights).toBe(true);
  });

  it('notices a switch changed without a key, as a cockpit click or a host does', () => {
    const crew = new AircraftLightCrew();
    let switches = crew.apply(SPEC, undefined, situation());
    expect(switches?.navLights).toBe(true);
    switches = crew.apply(SPEC, { ...switches, navLights: 0 }, situation());
    expect(switches?.navLights).toBe(0);
    expect(crew.overridden.has('nav')).toBe(true);
    expect(crew.overridden.has('beacon')).toBe(false);
  });

  it('carries the taxi lights with the landing-light switch', () => {
    const crew = new AircraftLightCrew();
    let switches = crew.apply(SPEC, undefined, situation());
    expect(switches?.landingLights).toBe(false);
    switches = crew.apply(SPEC, { ...switches, landingLights: true }, situation(), [
      'landingLights',
    ]);
    expect(switches).toMatchObject({ landingLights: true, taxiLights: true });
  });

  it('leaves every switch to the pilot when not automatic', () => {
    const crew = new AircraftLightCrew({ automatic: false });
    expect(crew.apply(SPEC, undefined, situation())).toBeUndefined();
  });

  it('darkens a parked aircraft its pilot leaves', () => {
    const crew = new AircraftLightCrew();
    const night = situation({ night: 1 });
    const off = aircraftLightSituation(
      SPEC,
      state({ grounded: true, velocity: [0, 0, 0] }),
      { ...INPUT, engine: false },
      { occupied: true, night: 1 },
    );
    const aboard = crew.apply(SPEC, undefined, off);
    expect(aboard?.navLights).toBe(true);
    expect(crew.leave(SPEC, aboard, off)?.navLights).toBe(false);
    expect(crew.leave(SPEC, aboard, night)?.beaconLights).toBe(true);
  });
});
