/** Green volcano berm, cloud roof, open bowl and the playing field. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  ground: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.89 },
  lawn: {
    slot: 'wall',
    localRef: 'palette:#657f4b',
    name: 'Grass-covered exterior volcano berm',
    roughness: 0.94,
  },
  bowl: { slot: 'wall', graph: 'concrete_plain', roughness: 0.84 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.74 },
  seats: {
    slot: 'trim',
    localRef: 'palette:#995751',
    name: 'Terracotta red seating zones',
    roughness: 0.8,
  },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.61 },
  markings: {
    slot: 'trim',
    localRef: 'palette:#d5d3c1',
    name: 'Football field markings',
    roughness: 0.79,
  },
};
const grass = rgb('6f844e'),
  grassA = rgb('6b824e'),
  grassB = rgb('718652');
const concrete = rgb('b0aaa0'),
  roof = rgb('d8d7cf'),
  shell = rgb('c5c6bf');
const red = rgb('965653'),
  redA = rgb('9f6762'),
  grey = rgb('878f87'),
  pitch = rgb('6d8a52');
const cream = rgb('d3d0bb');

function lathePoint([rx, rz, y, exponent = 1], a) {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [
    rx * Math.sign(c) * Math.pow(Math.abs(c), exponent),
    y,
    rz * Math.sign(s) * Math.pow(Math.abs(s), exponent),
  ];
}

function patch(out, slot, ring1, ring2, n, tints, phase = 0, reverse = false) {
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n,
      b = (2 * Math.PI * (i + 1)) / n;
    const pts = [
      lathePoint(ring1, a),
      lathePoint(ring1, b),
      lathePoint(ring2, b),
      lathePoint(ring2, a),
    ];
    const wound = reverse ? pts.toReversed() : pts;
    quad(
      out,
      slot,
      wound,
      normalFor(wound[0], wound[1], wound[2]),
      tints[(i + phase) % tints.length],
    );
  }
}

const berm = [
  [134, 117, -2.0],
  [133.7, 116.6, 0.02],
  [129.8, 114.1, 3.8],
  [122.1, 109.3, 9.95],
  [113.7, 101.0, 16.03],
  [107.3, 95.1, 22.45],
];

function shellSystems(out, detail) {
  const n = [16, 44, 64, 84][detail];
  for (let i = 1; i < berm.length; i++)
    patch(out, 'lawn', berm[i - 1], berm[i], n, [grass, grassA, grass, grassB, grass], i, true);
  patch(out, 'bowl', berm.at(-1), [105.8, 93.0, 23.23], n, [concrete], 0, true);

  const cloud = [
    [126.0, 109.4, 35.9],
    [126.9, 110.36, 37.35],
    [118.9, 103.2, 39.84],
    [104.6, 88.4, 41],
    [91.0, 75.96, 40.59],
    [79.5, 63.7, 38.92],
    [79.5, 63.7, 37.64],
    [104.6, 88.4, 39.6],
    [126.0, 109.4, 35.9],
  ];
  const roofTints = [roof, roof, roof, shell, roof];
  for (let i = 1; i < cloud.length; i++)
    patch(out, 'roof', cloud[i - 1], cloud[i], n, roofTints, i, true);
  for (let i = 0; i < 16; i++) {
    const a = (Math.PI * 2 * (i + 0.5)) / 16;
    const from = lathePoint([104.4, 91.1, 20.2], a),
      to = lathePoint([108.6, 95.1, 39.5], a);
    beam(out, 'steel', from, to, 0.94, 0.98, grey);
  }
  if (detail >= 2) {
    for (let i = 0; i < 32; i++) {
      const a = (Math.PI * 2 * i) / 32;
      beam(
        out,
        'steel',
        lathePoint([86.2, 70.3, 39.88], a),
        lathePoint([119, 103, 39.97], a),
        0.085,
        0.07,
        shell,
      );
    }
  }
}

function seating(out, detail) {
  const n = [16, 44, 64, 84][detail];
  const steps = [4, 7, 12, 16][detail];
  for (let i = 0; i < steps; i++) {
    const f = i / steps,
      g = (i + 1) / steps;
    const inner = [66.4 + 27.3 * f, 46.75 + 26.15 * f, 1.93 + 20.55 * f, 0.48 + 0.4 * f];
    const ledge = [66.4 + 27.3 * g, 46.75 + 26.15 * g, 1.93 + 20.55 * f, 0.48 + 0.4 * g];
    const riser = [66.4 + 27.3 * g, 46.75 + 26.15 * g, 1.93 + 20.55 * g, 0.48 + 0.4 * g];
    patch(out, 'seats', inner, ledge, n, [red, redA, red, red, redA], i);
    patch(out, 'bowl', ledge, riser, n, [concrete]);
  }
  patch(out, 'bowl', [66.37, 46.68, 0.1, 0.48], [66.4, 46.75, 1.93, 0.48], n, [concrete]);
}

function field(out, detail) {
  box(out, 'lawn', [-56, -1.1, -37], [56, 0.035, 37], pitch);
  if (detail === 0) return;
  for (const x of [-52.5, 52.5])
    box(out, 'markings', [x - 0.08, 0.036, -34], [x + 0.08, 0.055, 34], cream);
  for (const z of [-34, 34])
    box(out, 'markings', [-52.5, 0.036, z - 0.08], [52.5, 0.055, z + 0.08], cream);
  box(out, 'markings', [-0.055, 0.035, -34], [0.055, 0.057, 34], cream);
  for (const side of [-1, 1]) {
    const x = side * 36;
    box(out, 'markings', [x - 0.06, 0.035, -20.1], [x + 0.06, 0.057, 20.1], cream);
    for (const z of [-20.1, 20.1])
      box(
        out,
        'markings',
        [Math.min(x, side * 52.5), 0.035, z - 0.055],
        [Math.max(x, side * 52.5), 0.057, z + 0.055],
        cream,
      );
  }
  if (detail >= 2) patch(out, 'markings', [9.06, 9.06, 0.058], [9.18, 9.18, 0.058], 24, [cream]);
}

function approach(out, detail) {
  const lanes = detail === 0 ? [Math.PI / 2] : [1.31, Math.PI / 2, 1.83];
  for (const a of lanes) {
    const width = a === Math.PI / 2 ? 8.2 : 3.8;
    const path = berm.slice(1).map(([x, z, y]) => lathePoint([x, z, y + 0.36], a));
    for (let i = 1; i < path.length; i++) {
      beam(out, 'ground', path[i - 1], path[i], width, 0.44, concrete);
      if (detail >= 2) {
        const [x, y, z] = path[i - 1],
          [u, v, w] = path[i];
        beam(
          out,
          'steel',
          [x + width * 0.45, y + 0.68, z],
          [u + width * 0.45, v + 0.68, w],
          0.08,
          0.09,
          grey,
        );
      }
    }
  }
}

function build(out, detail) {
  shellSystems(out, detail);
  seating(out, detail);
  field(out, detail);
  approach(out, detail);
}
export const buildSkyline = outward((out) => build(out, 0), { ground: ['lawn'], grade: -2, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['lawn'], grade: -2, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['lawn'], grade: -2 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['lawn'], grade: -2 });
