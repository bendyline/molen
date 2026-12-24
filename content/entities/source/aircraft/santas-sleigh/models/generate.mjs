import '../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { Box3 } from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { assemble, group } from './geometry.mjs';
import { cabZ, eye, sleigh } from './sleigh.mjs';
import { team } from './team.mjs';

const root = group(null, 'santas-sleigh');
const id = 'molen.entities.aircraft.santas_sleigh';
const title = "Santa's Sleigh";
const base = new URL('../', import.meta.url);
const probes = [];
const animation = team(root, [], probes);
const interior = sleigh(root, animation);
assemble();
for (const z of [-1, 0, 1]) {
  for (const x of [-0.45, 0.45]) probes.push([x, 0.704, cabZ + z], [x, 1.296, cabZ + z]);
}
probes.push([0, 1.885, cabZ + 0.19], [0, 1.676, cabZ - 0.84]);
const bounds = new Box3().setFromObject(root, true);
const size = (axis) => Number((bounds.max[axis] - bounds.min[axis]).toFixed(3));
const spec = {
  label: title,
  genericLabel: 'Open flying sleigh',
  model: 'airplane',
  mass: 1450,
  span: size('x'),
  length: size('z'),
  height: size('y'),
  centerOfMass: [0, 1.18, -0.85],
  pilotEye: eye,
  // The common engine switch and shaft phase drive the team, one stride per revolution.
  engine: {
    position: [0, 1, 0],
    thrustAxis: [0, 0, 1],
    power: 1,
    idleRpm: 0.53,
    spoolRate: 3,
    rotorAngularSpeed: 9,
  },
  guidedFlight: { maxSpeed: 447.04, acceleration: 64, brakeDeceleration: 230, hoverClimb: 4 },
  hardLandingSpeed: 8,
  hardLandingRoll: 0.65,
  hardLandingPitch: 0.52,
  maxSupportStep: 0.55,
  collisionProbes: probes.map((p) => p.map((v) => Number(v.toFixed(3)))),
  visual: { rotors: [], gearNodes: [], flaps: [], ailerons: [], animation, interior },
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
    seats: [{ id: 'driver', role: 'driver', position: eye }],
    entries: [[0.93, 0, cabZ + 0.21]],
    exits: [
      [1.3, 0, cabZ + 0.21],
      [-1.3, 0, cabZ + 0.21],
    ],
    reach: 3,
  },
  ambientRole: {
    role: 'aircraft',
    length: spec.length,
    width: spec.span,
    height: spec.height,
    cruise: 50,
    max: spec.guidedFlight.maxSpeed,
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
      doc: 'Open runner sleigh with a waving driver and a team of nine. Powered hover and airborne braking.',
      components,
    },
  },
});
json('source.json', {
  format: 'molen/source-bundle@1',
  id,
  kind: 'aircraft',
  title,
  order: 54,
  files: {
    definitions: ['entity.types.json'],
    models: [
      {
        path: 'models/source.glb',
        assetId: id,
        output: 'assets/molen/entities/aircraft/santas_sleigh/asset.json',
        pipeline: 'import',
        sha256,
      },
    ],
    generators: ['generate', 'geometry', 'sleigh', 'santa', 'team'].map((name) => ({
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
