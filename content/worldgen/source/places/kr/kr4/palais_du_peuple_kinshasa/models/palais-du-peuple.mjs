/** Public exterior of the Palais du Peuple, with its two open roof courts. */
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  quad4,
  tri,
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
const creamWall = rgb('d3cbb8');
const tanPanel = rgb('bfa587');
const fluted = rgb('bcbab2');
const darkPane = rgb('43525a');
const lattice = rgb('a9a8a2');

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
const eave = 26.3;
const roofTop = 28.4;
// The mapped outline is taken as the roof edge. The walls stand back under the eave in front and
// at both ends, as in the photographs.
const westWall = -85.0;
const eastWall = 102.4;
const body = outline
  .filter(([x, z]) => z <= 35.4 || x < -75.2 || x > 86.8)
  .map(([x, z]) => [Math.max(westWall, Math.min(eastWall, x)), Math.min(z, front)])
  .filter(([x, z], i, all) => {
    const [u, v] = all[(i + 1) % all.length];
    return Math.hypot(x - u, z - v) > 0.05;
  });
const gable = { left: -22.5, right: 37.9, back: -57.8, front: 33.1, base: 28.2, ridge: 31 };

function shell(sink) {
  const out = withFootprintCaps(sink);
  extrude(out, 'base', outline, -4.2, podiumTop, graphiteStone, {
    holes: courts,
    topColor: granite,
  });
  extrude(out, 'wall', body, podiumTop, eave + 0.3, creamWall, { holes: courts, top: false });
  extrude(out, 'wall', outline, eave, roofTop, paleMarble, {
    holes: courts,
    bottom: true,
    topSlot: 'roof',
    topColor: weatheredCopper,
  });
  // Low gable over the central hall; only its flat triangle shows above the eave.
  const { left, right, back, front: near, base, ridge } = gable;
  const mid = (left + right) / 2;
  quad4(out, 'roof', [left, base, near], [mid, ridge, near], [mid, ridge, back], [left, base, back], centerCopper);
  quad4(out, 'roof', [mid, ridge, near], [right, base, near], [right, base, back], [mid, ridge, back], centerCopper);
  tri(out, 'roof', [left, base, near], [right, base, near], [mid, ridge, near], weatheredCopper);
  tri(out, 'roof', [right, base, back], [left, base, back], [mid, ridge, back], weatheredCopper);
}

function face(out, material, left, right, low, high, z, color) {
  quad4(out, material, [left, low, z], [right, low, z], [right, high, z], [left, high, z], color);
}

// Heights of the three window rows, measured in the frontal photograph.
const ROWS = [
  [3.5, 7.8],
  [11, 15.9],
  [19.2, 24.2],
];
/** Draw on a wall: `at(u, y, d)` runs from its left end as seen from outside, `d` in front of it. */
function plane(a, b) {
  const wide = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ux, uz] = [(b[0] - a[0]) / wide, (b[1] - a[1]) / wide];
  const at = (u, y, d) => [a[0] + ux * u - uz * d, y, a[1] + uz * u + ux * d];
  const patch = (out, slot, u0, u1, y0, y1, d, color) =>
    quad4(out, slot, at(u0, y0, d), at(u1, y0, d), at(u1, y1, d), at(u0, y1, d), color);
  return { wide, patch };
}
/** Three rows of three-light windows with tan panels between them, one stack in each bay. */
function windowStack(out, wall, from, to, level) {
  const mid = (from + to) / 2;
  const half = Math.min(1.9, (to - from) * 0.37);
  if (level) wall.patch(out, 'wall', mid - half, mid + half, 7.8, 19.2, 0.05, tanPanel);
  for (const [low, high] of ROWS) {
    wall.patch(out, 'glass', mid - half, mid + half, low, high, 0.12, pane);
    if (level < 2) continue;
    for (const u of [-half / 3, half / 3])
      wall.patch(out, 'wall', mid + u - 0.07, mid + u + 0.07, low, high, 0.19, silverFrame);
    wall.patch(out, 'wall', mid - half, mid + half, (low + high) / 2 - 0.12, (low + high) / 2 + 0.12, 0.26, silverFrame);
  }
}

function colonnadeAndGlazing(out, detail) {
  const { left, right, z } = colonnade;
  const spacing = (right - left) / 31;
  const level = detail.level;
  const wall = plane([left, front], [right, front]);
  for (let i = 0; i < 31; i++) {
    const [a, b] = [i * spacing, (i + 1) * spacing];
    if (i < 8 || i > 22) windowStack(out, wall, a, b, level);
    if (level >= 2)
      wall.patch(out, 'glass', (a + b) / 2 - 1, (a + b) / 2 + 1, 25, 26, 0.12, darkPane);
    if (i !== 8 && i !== 22) continue;
    // Pierced screen beside the glazed hall.
    wall.patch(out, 'wall', a + 0.4, b - 0.4, podiumTop, 24.6, 0.05, level ? lattice : graphiteStone);
    if (level < 2) continue;
    for (let row = 0; row < 14; row++)
      for (let k = 0; k < 4; k++) {
        const u = a + 0.75 + k * 0.98 + (row % 2) * 0.2;
        const y = podiumTop + 0.6 + row * 1.5;
        wall.patch(out, 'glass', u, u + 0.55, y, y + 0.95, 0.12, darkPane);
      }
  }
  // Glazed hall of thirteen bays: doors, a muted red band and five rows of panes above it.
  const [g0, g1] = [9 * spacing, 22 * spacing];
  wall.patch(out, 'glass', g0, g1, podiumTop + 0.1, 24.3, 0.07, pane);
  wall.patch(out, 'wall', g0, g1, 8.3, 9.7, 0.19, roseSill);
  for (const y of level ? [12.6, 15.5, 18.4, 21.3, 24.2] : [15.5, 24.2])
    wall.patch(out, 'wall', g0, g1, y - 0.11, y + 0.11, 0.21, silverFrame);
  const lights = [1, 1, 3, 3][level];
  for (let i = 0; i <= 13 * lights; i++) {
    const u = g0 + ((g1 - g0) * i) / (13 * lights);
    const w = i % lights ? 0.07 : 0.2;
    wall.patch(out, 'wall', Math.max(g0, u - w), Math.min(g1, u + w), podiumTop + 0.1, 24.3, 0.28, silverFrame);
  }
  if (level >= 2)
    for (let i = 0; i < 13; i += 2) {
      const u = g0 + (i + 0.5) * spacing;
      wall.patch(out, 'bronze', u - 0.8, u + 0.8, podiumTop + 0.1, 6.2, 0.35, bronzeDoor);
    }
  for (let i = 0; i < 32; i++) {
    const x = left + spacing * i;
    box(out, 'marble', [x - 0.48, podiumTop, z - 0.5], [x + 0.48, 25.1, z + 0.5], paleMarble);
    if (level === 0) continue;
    box(out, 'wall', [x - 0.52, 25.1, z - 0.55], [x + 0.52, eave + 0.02, z + 0.55], bluePierCap);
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

/** Fluted ends beside the colonnade, with groups of narrow slits in two rows over plain windows. */
function pavilion(out, x0, x1, level) {
  const wall = plane([x0, front], [x1, front]);
  wall.patch(out, 'wall', 0.7, wall.wide, 8.2, eave, 0.05, fluted);
  const groups = Math.round(wall.wide / 5);
  for (let i = 0; i < groups; i++) {
    const mid = 0.7 + ((i + 0.5) * (wall.wide - 0.7)) / groups;
    wall.patch(out, 'glass', mid - 1.7, mid + 1.7, 5, 7.6, 0.12, pane);
    for (const [low, high] of [
      [10.6, 16.2],
      [19.2, 24.4],
    ]) {
      if (level < 2) wall.patch(out, 'glass', mid - 1.4, mid + 1.4, low, high, 0.12, pane);
      else
        for (let k = -2; k <= 2; k++)
          wall.patch(out, 'glass', mid + k * 0.72 - 0.2, mid + k * 0.72 + 0.2, low, high, 0.12, darkPane);
    }
  }
}

/** Ends of the building: a blank corner, then tall piers with dark glass between them. */
function gableEnd(out, x, from, to, level) {
  const wall = plane([x, from], [x, to]);
  const blank = 16.5;
  const run = wall.wide - 2 * blank;
  const bays = level ? Math.round(run / 3.2) : 6;
  for (let i = 0; i < bays; i++) {
    const u = blank + (run * (i + 0.5)) / bays;
    const w = ((run / bays) * (level ? 0.58 : 0.7)) / 2;
    wall.patch(out, 'glass', u - w, u + w, 4.2, 24.4, 0.06, darkPane);
    if (level < 2) continue;
    for (const y of [9.2, 17.4]) wall.patch(out, 'wall', u - w, u + w, y, y + 1.1, 0.13, fluted);
  }
}

function otherFaces(out, level) {
  pavilion(out, westWall, -75.2, level);
  pavilion(out, 86.75, eastWall, level);
  gableEnd(out, westWall, -52.1, front, level);
  gableEnd(out, eastWall, front, -49.7, level);
  if (level === 0) return;
  // No open photograph shows the rear. It repeats the window stacks of the front.
  const rear = body.filter(([, z]) => z < -49);
  for (let i = 0; i < rear.length - 1; i++) {
    const [p, q] = [rear[i], rear[i + 1]];
    if (Math.abs(p[1] - q[1]) > 1.5 || Math.abs(p[0] - q[0]) < 6) continue;
    const [a, b] = p[0] > q[0] ? [p, q] : [q, p];
    const wall = plane(a, b);
    const bays = Math.round(wall.wide / 5.1);
    for (let k = 0; k < bays; k++)
      windowStack(out, wall, (wall.wide * k) / bays, (wall.wide * (k + 1)) / bays, level);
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

export const buildSkyline = layered((out) => build(out, { level: 0, steps: 3 }));
export const buildDistrict = layered((out) => build(out, { level: 1, steps: 7 }));
export const buildStreet = layered((out) => build(out, { level: 2, steps: 13 }));
export const buildCloseup = layered((out) => build(out, { level: 3, steps: 16 }));
