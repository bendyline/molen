/** Public exterior of the Palais du Peuple, with its two open roof courts. */
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  quad4,
  ribbon,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { courts, outline } from './alignment.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  marble: { slot: 'wall', graph: 'stone_marble', metallic: 0, roughness: 0.68 },
  wall: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.82 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.12, roughness: 0.4 },
  base: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.87 },
  roof: { slot: 'roof', graph: 'metal_painted', metallic: 0.3, roughness: 0.78 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', metallic: 0.25, roughness: 0.67 },
};

const paleMarble = rgb('e2e0d9');
const shadowedPlaster = rgb('b3aca1');
const silverFrame = rgb('dde0db');
const granite = rgb('9c9d98');
const graphiteStone = rgb('848881');
const pane = rgb('688996');
const sideGlass = rgb('6a8185');
const bluePierCap = rgb('3e5d71');
const roseSill = rgb('a88682');
const weatheredCopper = rgb('585d53');
const centerCopper = rgb('646b60');
const bronzeDoor = rgb('77685d');

const front = 32.0;
const podiumTop = 3.12;
const colonnade = { left: -73.35, right: 84.92, z: 37.72 };
// Generic ceremonial stair: its width spans the paved gap between OpenStreetMap grass plots
// 617424175 and 617424176 (their inner edges averaged), and its 16 treads of a generic 0.40 m
// descend from the mapped podium edge (z 40.97); the toe meets the mapped forecourt drive.
const stepLeft = -13.01;
const stepRight = 30.88;
const stairTop = 40.97;
const stairToe = stairTop + 16 * 0.4;
const body = outline
  .filter(([x, z]) => z <= 35.4 || x < -75.2 || x > 86.8)
  .map(([x, z]) => [x, Math.min(z, front)]);
const upperRoof = [
  [-22.5, -57.8],
  [37.9, -57.8],
  [37.9, 33.1],
  [-22.5, 33.1],
];

function shell(sink) {
  const out = withFootprintCaps(sink);
  extrude(out, 'base', outline, -4.2, podiumTop, graphiteStone, {
    holes: courts,
    topColor: granite,
  });
  extrude(out, 'wall', body, podiumTop, 25.6, shadowedPlaster, { holes: courts, top: false });
  extrude(out, 'wall', outline, 25.08, 26.68, paleMarble, {
    holes: courts,
    bottom: true,
    topSlot: 'roof',
    topColor: weatheredCopper,
  });
  extrude(out, 'roof', upperRoof, 26.65, 29.8, weatheredCopper, { topColor: centerCopper });
}

function face(out, material, left, right, low, high, z, color) {
  quad4(out, material, [left, low, z], [right, low, z], [right, high, z], [left, high, z], color);
}

function colonnadeAndGlazing(out, detail) {
  const { left, right, z } = colonnade;
  face(out, 'glass', left - 1.4, right + 1.2, 3.28, 24.65, front + 0.07, pane);
  face(out, 'wall', left - 1.46, right + 1.26, 5.9, 7.28, front + 0.19, roseSill);
  for (const y of detail.transoms)
    face(out, 'wall', left - 1.41, right + 1.21, y, y + 0.2, front + 0.21, silverFrame);
  for (let i = 0; i < detail.frames; i++) {
    const x = left + ((right - left) * i) / (detail.frames - 1);
    face(out, 'wall', x - 0.125, x + 0.125, 7.28, 24.65, front + 0.23, silverFrame);
  }
  for (let i = 0; i < 32; i++) {
    const x = left + ((right - left) * i) / 31;
    box(out, 'marble', [x - 0.81, podiumTop, z - 0.89], [x + 0.81, 24.41, z + 0.89], paleMarble);
    if (detail.level === 0) {
      face(out, 'wall', x - 0.825, x + 0.825, 24.4, 25.12, z + 0.89, bluePierCap);
    } else {
      box(out, 'wall', [x - 0.825, 24.41, z - 0.905], [x + 0.825, 25.12, z + 0.905], bluePierCap);
    }
    if (detail.level >= 2) {
      face(out, 'marble', x - 0.85, x + 0.85, podiumTop, podiumTop + 0.26, z + 0.92, silverFrame);
      if (i % 2 === 0) face(out, 'bronze', x + 1.45, x + 3.14, 3.26, 5.7, front + 0.27, bronzeDoor);
    }
  }
}

function approach(out, steps) {
  for (let i = 0; i < steps; i++) {
    const low = (podiumTop * i) / steps;
    const high = (podiumTop * (i + 1)) / steps;
    const nose = stairToe - ((stairToe - stairTop) * i) / steps;
    box(
      out,
      'base',
      [stepLeft, i === 0 ? -2.5 : low, 40.8],
      [stepRight, high, nose],
      i % 2 === 0 ? granite : graphiteStone,
    );
  }
  box(out, 'base', [stepLeft, 2.92, 40.78], [stepRight, podiumTop, stairTop], granite);
}

function otherFaces(out, level) {
  if (level === 0) return;
  for (const [low, high] of [
    [5.35, 8.8],
    [11.25, 14.67],
    [17.85, 21.72],
  ]) {
    ribbon(out, 'glass', body, low, high, sideGlass, { minLength: 5.7, inset: 0.65 });
  }
  if (level < 2) return;
  for (const court of courts) {
    const xs = court.map(([x]) => x);
    const zs = court.map(([, z]) => z);
    const [left, right, back, front] = [
      Math.min(...xs),
      Math.max(...xs),
      Math.min(...zs),
      Math.max(...zs),
    ];
    for (const [low, high] of [
      [8.3, 9.8],
      [14.9, 16.4],
      [21.5, 23.0],
    ]) {
      // Face the open rectangular court, behind the roof fascia.
      face(out, 'glass', left + 1.2, right - 1.2, low, high, back + 0.23, sideGlass);
      quad4(
        out,
        'glass',
        [right - 1.2, low, front - 0.23],
        [left + 1.2, low, front - 0.23],
        [left + 1.2, high, front - 0.23],
        [right - 1.2, high, front - 0.23],
        sideGlass,
      );
    }
  }
}

function build(out, detail) {
  shell(out);
  otherFaces(out, detail.level);
  colonnadeAndGlazing(out, detail);
  approach(out, detail.steps);
}

export const buildSkyline = layered((out) =>
  build(out, { level: 0, frames: 9, steps: 3, transoms: [12.8, 19.35, 24.22] }),
);
export const buildDistrict = layered((out) =>
  build(out, { level: 1, frames: 33, steps: 7, transoms: [8.5, 12.1, 16.2, 19.7, 24.22] }),
);
export const buildStreet = layered((out) =>
  build(out, {
    level: 2,
    frames: 65,
    steps: 13,
    transoms: [8.5, 10.9, 13.32, 15.9, 18.2, 20.58, 22.86, 24.22],
  }),
);
export const buildCloseup = layered((out) =>
  build(out, {
    level: 3,
    frames: 65,
    steps: 16,
    transoms: [8.5, 10.9, 13.32, 15.9, 18.2, 20.58, 22.86, 24.22],
  }),
);
