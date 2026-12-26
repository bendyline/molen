/** Jewel Changi's offset semi-inverted toroid, steel diagrid and Rain Vortex. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    metallic: 0.24,
    roughness: 0.34,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.9],
    doubleSided: true,
  },
  frame: { slot: 'trim', graph: 'metal_painted', metallic: 0.31, roughness: 0.58 },
  // These steel strips are sheets seen through the glass from inside the
  // atrium as well as from above. The solid piers and arch members stay closed.
  ribbon: {
    slot: 'roof',
    graph: 'metal_painted',
    metallic: 0.31,
    roughness: 0.58,
    doubleSided: true,
  },
  base: { slot: 'foundation', graph: 'concrete_plain', metallic: 0, roughness: 0.85 },
  ground: { slot: 'foundation', localRef: 'palette:#ffffff', metallic: 0, roughness: 0.86 },
  water: {
    slot: 'trim',
    localRef: 'palette:#ffffff',
    metallic: 0.12,
    roughness: 0.42,
    doubleSided: true,
  },
};

const glass = ['566a80', '6a8094', '8192a2', '4f6579', '929fa6'].map(rgb);
const frame = rgb('434e58');
const steel = rgb('bac4c0');
const trim = rgb('7c8986');
const foliage = [rgb('637756'), rgb('748762'), rgb('6c8156')];
const pool = rgb('60878b');
const whiteWater = ['b8c7ce', 'cad5d9', 'b2c4cc', 'd2dcde', 'c2ced4'].map(rgb);
const concrete = rgb('a2a69d');
// Mapped fountain center in the rotated frame of the main oval.
const eye = [0, -12];

const stations = [
  [7.95, 1.0],
  [12.5, 0.992],
  [19.25, 0.925],
  [27.1, 0.828],
  [32.4, 0.71],
  [35.42, 0.581],
  [36.91, 0.458],
  [36.82, 0.339],
  [35.94, 0.245],
  [34.71, 0.171],
  [33.42, 0.114],
  [32.01, 0.06],
  [31.6, 0.0],
];

function sample(a, [y, fraction]) {
  const circle = 5.75 * (1 - fraction);
  const radiusX = fraction * 100 + circle;
  const radiusZ = fraction * 75 + circle;
  return [
    radiusX * Math.cos(a) + eye[0] * (1 - fraction),
    y - 0.58 * Math.sin(a) * fraction * (1 - fraction),
    radiusZ * Math.sin(a) + eye[1] * (1 - fraction),
  ];
}

function metalSegment(out, a, b, width, lift) {
  const x = b[0] - a[0];
  const z = b[2] - a[2];
  const size = Math.hypot(x, z) || 1;
  const v = [(-z / size) * width, 0, (x / size) * width];
  const corner = (p, side) => [p[0] + side * v[0], p[1] + lift, p[2] + side * v[2]];
  const points = [corner(a, -1), corner(b, -1), corner(b, 1), corner(a, 1)].reverse();
  quad(out, 'ribbon', points, normalFor(...points.slice(0, 3)), frame);
}

function pane(out, p, tint) {
  out.addTriangle(
    'glass',
    'palette:#ffffff',
    p,
    normalFor(...p),
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    tint,
  );
}

function shell(out, detail) {
  const selection =
    detail.sides === 18
      ? [0, 2, 4, 6, 8, 10, 12]
      : detail.sides <= 40
        ? [0, 1, 2, 3, 4, 5, 6, 8, 10, 12]
        : stations.map((_, i) => i);
  const n = detail.sides;
  const node = (k, i) => sample((-2 * Math.PI * i) / n, stations[selection[k]]);
  for (let k = 1; k < selection.length; k++)
    for (let i = 0; i < n; i++) {
      const a = node(k - 1, i);
      const b = node(k - 1, i + 1);
      const c = node(k, i + 1);
      const d = node(k, i);
      const angle = (2 * Math.PI * (i + 0.5)) / n;
      const portal = Math.abs(Math.sin(angle) - 0.54) < 0.19 && stations[selection[k]][0] < 23;
      const tint1 = portal ? glass[3] : glass[(i * 13 + k * 3) % glass.length];
      const tint2 = portal ? glass[0] : glass[(i * 11 + k * 2 + 2) % glass.length];
      if (k % 2 === 1) {
        pane(out, [a, b, d], tint1);
        pane(out, [b, c, d], tint2);
      } else {
        pane(out, [a, b, c], tint1);
        pane(out, [a, c, d], tint2);
      }
      if (detail.seams === 0 && i % 3 !== 0) continue;
      metalSegment(out, a, b, n >= 80 ? 0.1 : 0.15, 0.12);
      if (detail.seams) metalSegment(out, a, d, n >= 80 ? 0.093 : 0.14, 0.13);
      if (detail.seams > 1) metalSegment(out, k % 2 ? b : a, k % 2 ? d : c, 0.087, 0.15);
      if (detail.seams > 1 && i % 3 === 0 && stations[selection[k]][1] >= 0.24)
        beam(out, 'frame', a, d, 0.43, 0.31, frame);
    }
  const eyeRing = (y, r) => radialRing(y, r, r, detail.eye, eye);
  loft(
    out,
    'ribbon',
    [eyeRing(31.56, 5.98), eyeRing(31.75, 5.88), eyeRing(31.75, 5.51), eyeRing(31.49, 5.47)],
    frame,
    { cap: false },
  );
}

function plinth(out, detail) {
  const n = detail.sides;
  const r = (y, x, z) => radialRing(y, x, z, n);
  loft(out, 'base', [r(0, 101.15, 75.89), r(0.56, 101.9, 76.55), r(1, 100.0, 75.3)], concrete);
  loft(out, 'glass', [r(0.92, 99.3, 74.7), r(8.04, 99.88, 75.0)], glass[0], { cap: false });
  loft(out, 'ribbon', [r(7.78, 100, 75.19), r(8.21, 100.01, 75.18)], trim, { cap: false });
  if (detail.seams)
    for (let i = 0; i < n; i++) {
      const a = (-2 * Math.PI * i) / n;
      const x = Math.cos(a);
      const z = Math.sin(a);
      beam(out, 'frame', [99.45 * x, 1.0, 74.78 * z], [100 * x, 7.81, 75.1 * z], 0.12, 0.13, trim);
    }
  box(out, 'base', [-16.4, 0, 73.1], [16.4, 0.77, 80.0], concrete);
  box(out, 'frame', [-16.6, 6.92, 73.2], [16.6, 7.44, 79.3], steel);
  box(out, 'glass', [-15.5, 0.74, 73.83], [15.55, 7.03, 77.81], glass[2]);
  if (detail.seams)
    for (const x of [-12.6, -7.8, -2.6, 2.6, 7.8, 12.6])
      box(out, 'frame', [x - 0.075, 0.74, 77.77], [x + 0.075, 7.0, 77.95], trim);
  // Curved frames above the two approach links. Their centers follow the
  // two southern projections on the mapped site, with estimated arch rise.
  if (detail.seams) {
    loft(out, 'ribbon', [r(7.2, 101.8, 76.35), r(7.63, 101.8, 76.35), r(7.7, 99, 74.5)], steel, { cap: false });
    const piers = detail.seams > 1 ? 36 : 18;
    for (let i = 0; i < piers; i++) {
      const a = (2 * Math.PI * i) / piers;
      const x = Math.cos(a);
      const z = Math.sin(a);
      beam(out, 'base', [100.5 * x, 0.6, 75.5 * z], [100.5 * x, 7.46, 75.5 * z], 0.57, 0.59, concrete);
    }
    for (const side of [-1, 1]) {
      const arch = (t) => {
        const y = 8.08 + 17.9 * Math.sin(t);
        const j = stations.findIndex(([v]) => v >= y);
        const [y0, a] = stations[j - 1];
        const [y1, b] = stations[j];
        const fraction = a + ((b - a) * (y - y0)) / (y1 - y0);
        const angle = -0.57 + 0.235 * Math.cos(t);
        const p = sample(angle, [y, fraction]);
        return [side * (p[0] + 0.21), p[1], p[2] - 0.16];
      };
      for (let i = 0; i < 16; i++)
        beam(out, 'frame', arch((i * Math.PI) / 16), arch(((i + 1) * Math.PI) / 16), 0.65, 0.65, steel);
    }
  }
}

function atrium(out, detail) {
  const n = detail.eye;
  const r = (y, x, z) => radialRing(y, x, z, n, eye);
  for (const [i, [y, rx, rz]] of [
    [4.8, 16.0, 13.0],
    [7.4, 23, 18.1],
    [10.6, 31, 22.2],
    [13.61, 40, 28.3],
  ].entries()) {
    loft(
      out,
      'ground',
      [
        r(0.95, rx + 0.11, rz + 0.12),
        r(y, rx, rz - 0.13),
        r(y, rx - 4.2, rz - 3.63),
        r(0.95, rx - 4.2, rz - 3.63),
      ],
      foliage[i % foliage.length],
      { cap: false },
    );
  }
  loft(out, 'ground', [r(1.04, 7.5, 7.35), r(1.18, 7.53, 7.38)], pool);
  // A dense fall reads as a pale veil. Tint its strands separately and keep
  // them opaque so the translucent roof cannot draw over them from inside.
  const waterR = detail.seams > 1 ? 48 : detail.seams ? 22 : 12;
  const water = (y, x) => radialRing(y, x, x, waterR, eye);
  const curtain = [water(1.15, 3.83), water(18.7, 3.21), water(30.56, 4.76), water(31.55, 5.42)];
  for (let j = 1; j < curtain.length; j++)
    for (let i = 0; i < waterR; i++) {
      const k = (i + 1) % waterR;
      const p = [curtain[j - 1][i], curtain[j - 1][k], curtain[j][k], curtain[j][i]];
      quad(out, 'water', p, normalFor(...p.slice(0, 3)), whiteWater[i % whiteWater.length]);
    }
}

function build(out, detail) {
  plinth(out, detail);
  atrium(out, detail);
  shell(out, detail);
}

export const buildSkyline = (out) => build(out, { sides: 18, eye: 12, seams: 0 });
export const buildDistrict = (out) => build(out, { sides: 30, eye: 18, seams: 1 });
export const buildStreet = (out) => build(out, { sides: 64, eye: 34, seams: 2 });
export const buildCloseup = (out) => build(out, { sides: 108, eye: 60, seams: 2 });
