import '../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { Box3 } from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { assemble } from './geometry.mjs';
import { frame, harness, wing } from './wing.mjs';

const id = 'molen.entities.aircraft.hang_glider';
const title = 'Hang glider';
const base = new URL('../', import.meta.url);

// Two harnesses: the pilot in the middle, a passenger at their right shoulder.
const passenger = -0.56;
const hips = { driver: [0, 1.02, -0.1], passenger: [passenger, 1.08, -0.16] };
const eyeStanding = [0, 1.64, 0.04];
const eyeLying = [0, 1.27, 0.6];

wing();
frame();
harness(Object.values(hips));
const root = assemble('hang-glider');
root.updateMatrixWorld(true);
const bounds = new Box3().setFromObject(root, true);
const size = (axis) => Number((bounds.max[axis] - bounds.min[axis]).toFixed(3));

const spec = {
  label: title,
  genericLabel: 'Hang glider',
  model: 'airplane',
  // A 35 kg wing and one person. Its flight is tuned in packages/kernel/test/hang-glider.test.ts.
  mass: 115,
  span: size('x'),
  length: size('z'),
  height: Number(bounds.max.y.toFixed(3)),
  centerOfMass: [0, 1.15, 0],
  pilotEye: eyeStanding,
  airplane: {
    wingPosition: [0, 2.3, 0],
    wingArea: 18,
    controlAuthoritySpeed: 11,
    maxControlAuthority: 1.3,
    pitchAuthority: 0.17,
    trimIncidence: 0.16,
    pitchResponse: 3,
    pitchFrequency: 5,
    stallPitchRate: 0.12,
    rollAuthority: 0.75,
    rollResponse: 1.6,
    rudderAuthority: 0.25,
    dihedralEffect: 0.4,
    groundSteerSpeed: 4,
    groundLevelRate: 3,
    maxGroundPitch: 0.5,
    camberAngle: 0.08,
    flapLift: 0,
    postStallFlapEffect: 0,
    stallAngle: 0.36,
    stallSpeed: 7.8,
    liftSlope: 4.6,
    postStallLift: 0.3,
    postStallDecay: 2,
    profileDrag: 0.045,
    inducedDrag: 0.068,
    gearDrag: 0,
    flapDrag: 0,
    stallDrag: 0.25,
    fixedGear: true,
    propellerEfficiency: 0,
    maxThrust: 1,
    minPropellerSpeed: 1,
    lateralDamping: 1.2,
    brakeDeceleration: 3,
    rollingDeceleration: 0.8,
    groundTrackRate: 6,
    gearRebound: 0,
    maxLoadFactor: 4,
    minLoadFactor: -1,
    maxEquivalentAirspeed: 24,
    footLaunch: { runSpeed: 7, acceleration: 3.5 },
  },
  // A pilot's two feet, a stride apart, stand for the undercarriage.
  gear: {
    wheelbase: 1,
    track: 0.9,
    auxiliaryShare: 0.25,
    frequency: 3,
    damping: 0.9,
    travel: 0.18,
  },
  harness: {
    // On its wheels with nobody to hold it up.
    settle: 0.52,
    eye: eyeLying,
    seats: {
      driver: {
        hips: hips.driver,
        grips: [
          [0.24, 0.6, 0.63],
          [-0.2, 0.6, 0.63],
        ],
        carry: [
          [0.4, 1.42, 0.36],
          [-0.4, 1.42, 0.36],
        ],
      },
      // Lying down, one hand on the base bar and one by the pilot's shoulder strap.
      passenger: {
        hips: hips.passenger,
        grips: [
          [-0.34, 1.1, 0.42],
          [-0.62, 0.61, 0.6],
        ],
        carry: [
          [-0.22, 1.3, 0.12],
          [-0.5, 1.2, 0.41],
        ],
      },
    },
  },
  hardLandingSpeed: 3.5,
  hardLandingRoll: 0.45,
  hardLandingPitch: 0.6,
  maxSupportStep: 0.5,
  collisionProbes: [
    [0, 2.35, 0.9],
    [0, 2.3, -1.6],
    [4.6, 2.3, -1],
    [-4.6, 2.3, -1],
    [0, 1, 0.2],
  ],
  visual: { rotors: [], gearNodes: [], flaps: [], ailerons: [] },
};
const components = {
  transform: { pos: [0, 0, 0], rot: [0, 0, 0, 1] },
  renderable: { kind: 'gltf', ref: id, shadows: { cast: true, receive: true } },
  aircraft: { kind: id, spec },
  aircraftInput: {
    power: 0,
    pitch: 0,
    roll: 0,
    yaw: 0,
    brake: true,
    engine: false,
    gear: true,
    flaps: false,
  },
  aircraftState: {
    velocity: [0, 0, 0],
    yaw: 0,
    pitch: 0,
    roll: 0,
    pitchRate: 0,
    rollRate: 0,
    yawRate: 0,
    rpm: 0,
    rotorAngle: 0,
    airspeed: 0,
    altitudeAGL: 0,
    verticalSpeed: 0,
    angleOfAttack: 0,
    stalled: false,
    grounded: true,
    crashed: false,
    waitingForTerrain: false,
    gearPosition: 1,
    flapPosition: 0,
  },
  mountable: {
    seats: [
      { id: 'driver', role: 'driver', position: eyeStanding },
      { id: 'passenger', role: 'passenger', position: [passenger, 1.62, -0.1] },
    ],
    entries: [
      [0, 0, -0.9],
      [passenger, 0, -0.9],
    ],
    exits: [
      [1.05, 0, -0.9],
      [-1.05, 0, -0.9],
      [0, 0, -1.9],
    ],
    reach: 3,
  },
  ambientRole: {
    role: 'aircraft',
    length: spec.length,
    width: spec.span,
    height: spec.height,
    cruise: 10,
    max: 24,
    weight: 0,
  },
};
globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((value) => {
      this.result = value;
      this.onloadend?.();
    });
  }
};
const bytes = Buffer.from(await new GLTFExporter().parseAsync(root, { binary: true, trs: true }));
const sha256 = `sha256:${createHash('sha256').update(bytes).digest('hex')}`;
writeFileSync(new URL('models/source.glb', base), bytes);
const json = (path, value) =>
  writeFileSync(new URL(path, base), `${JSON.stringify(value, null, 2)}\n`);
json('entity.types.json', {
  format: 'molen/types@1',
  namespace: 'molen.entities',
  owner: '@bendyline/molen-entities',
  types: {
    [id]: {
      doc: 'Foot-launched, weight-shift wing for a pilot and a passenger. No engine: it needs a slope, a tow or height, and climbs in rising air.',
      components,
    },
  },
});
json('source.json', {
  format: 'molen/source-bundle@1',
  id,
  kind: 'aircraft',
  title,
  order: 55,
  files: {
    definitions: ['entity.types.json'],
    models: [
      {
        path: 'models/source.glb',
        assetId: id,
        output: 'assets/molen/entities/aircraft/hang_glider/asset.json',
        pipeline: 'import',
        sha256,
      },
    ],
    generators: ['generate', 'geometry', 'wing'].map((name) => ({
      id: name,
      path: `models/${name}.mjs`,
    })),
    scripts: [],
    textures: [],
    sounds: [],
    documents: ['README.md', 'preview.png', 'reference-review.json'],
  },
});
console.log(title, bytes.length, sha256, bounds);
