import {
  beam,
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { coveredOpening, outerBowl } from './plan.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_panel', roughness: 0.86 },
  deck: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91 },
  roof: { slot: 'roof', graph: 'metal_corrugated', roughness: 0.83, metallic: 0.12 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.73, metallic: 0.2 },
  color: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.77 },
};
const concrete = rgb('c1b7a9');
const fascia = rgb('d7ccc0');
const stone = rgb('a69f8d');
const dark = rgb('605e56');
const steel = rgb('527475');
const mast = rgb('a5a5a1');
const light = rgb('f0ebcf');
const red = rgb('a75944');
const redLight = rgb('ae614b');
const gold = rgb('cfa443');
const blue = rgb('6079a0');
const green = rgb('547745');
const fair = rgb('63844f');
const surroundingTurf = rgb('708758');
const white = rgb('e2e3c6');
const tau = Math.PI * 2;

function ray(outline, angle) {
  const x = Math.cos(angle),
    z = Math.sin(angle);
  let radius = Infinity;
  for (const [i, [a, b]] of outline.entries()) {
    const [p, q] = outline[(i + 1) % outline.length];
    const u = p - a,
      v = q - b;
    const det = x * v - z * u;
    if (Math.abs(det) < 1e-10) continue;
    const t = (a * v - b * u) / det;
    const s = (a * z - b * x) / det;
    if (s >= -0.000001 && s <= 1.000001 && t > 0) radius = Math.min(radius, t);
  }
  return radius;
}
function section(angle, height, blend) {
  const outer = ray(outerBowl, angle);
  const inner = ray(coveredOpening, angle);
  const radius = outer * blend + inner * (1 - blend);
  return [radius * Math.cos(angle), height, radius * Math.sin(angle)];
}
function surface(out, material, begin, end, first, second, tint) {
  const [a, z] = first;
  const [b, w] = second;
  const points = [
    section(begin, a, z),
    section(end, a, z),
    section(end, b, w),
    section(begin, b, w),
  ];
  const u = points[1].map((n, i) => n - points[0][i]);
  const v = points[3].map((n, i) => n - points[0][i]);
  const normal = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  quad(out, material, points, normal, tint);
}
function canopyPanel(out, a, b, group, tier) {
  const tone = group % 2 ? red : redLight;
  surface(out, 'roof', a, b, [27.8, 0.31], [23.1, 0.98], tone);
  if (tier) surface(out, 'roof', b, a, [27.46, 0.31], [22.79, 0.98], tone);
  surface(out, 'steel', a, b, [22.76, 0.98], [23.1, 0.98], steel);
}
function facade(out) {
  function panel(p, q, bottom, top, inset, tint) {
    const dx = q[0] - p[0],
      dz = q[1] - p[1];
    quad(
      out,
      'concrete',
      [
        [p[0] * inset, bottom, p[1] * inset],
        [q[0] * inset, bottom, q[1] * inset],
        [q[0] * inset, top, q[1] * inset],
        [p[0] * inset, top, p[1] * inset],
      ],
      [-dz, 0, dx],
      tint,
    );
  }
  for (const [i, p] of outerBowl.entries()) {
    const q = outerBowl[(i + 1) % outerBowl.length];
    if (p[1] > 123 && q[1] > 123 && p[0] < 10 && q[0] > -10) {
      const middle = (x) => [x, p[1] + ((q[1] - p[1]) * (x - p[0])) / (q[0] - p[0])];
      const a = middle(Math.max(-10, p[0])),
        b = middle(Math.min(10, q[0]));
      if (p[0] < a[0]) panel(p, a, -2, 7.65, 0.998, stone);
      if (q[0] > b[0]) panel(b, q, -2, 7.65, 0.998, stone);
      panel(a, b, -2, 7.65, 0.951, dark);
      panel(p, q, 7.65, 18.8, 0.991, concrete);
    } else {
      panel(p, q, -2, 4.85, 0.998, stone);
      panel(p, q, 4.85, 18.8, 0.991, concrete);
    }
    panel(p, q, 18.8, 23.08, 0.982, fascia);
  }
}
function southernEntry(out, tier) {
  box(out, 'concrete', [-10.1, 7.03, 121.7], [10.1, 7.65, 129.15], fascia);
  for (const x of [-7.35, 7.35]) {
    if (tier) {
      const ring = (y, r) => radialRing(y, r, r, tier === 2 ? 12 : 8, [x, 126.4]);
      loft(
        out,
        'deck',
        [ring(-0.68, 0.9), ring(0.26, 0.86), ring(6.94, 0.72), ring(7.07, 0.86)],
        fascia,
      );
    } else box(out, 'deck', [x - 0.85, -0.68, 125.55], [x + 0.85, 7.07, 127.25], fascia);
  }
  if (tier)
    for (const x of [-6, -3, 0, 3, 6]) {
      beam(out, 'steel', [x, 6.89, 122.1], [x, 6.87, 129], 0.43, 0.46, steel);
    }
}
function infield(out) {
  for (let i = 0; i < outerBowl.length; i++) {
    const [x, z] = outerBowl[i];
    const [u, v] = outerBowl[(i + 1) % outerBowl.length];
    const points = [
      [0, 0.07, 0],
      [x * 0.895, 0.07, z * 0.895],
      [u * 0.895, 0.07, v * 0.895],
    ];
    out.addTriangle(
      'color',
      'palette:#ffffff',
      points,
      [0, 1, 0],
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      surroundingTurf,
    );
  }
}
function terracing(out, a, b, tier, group) {
  const rows = [1, 2, 7][tier];
  const terraces = [
    [2.3, 8, -0.02, 0.31],
    [9.0, 13.9, 0.32, 0.58],
    [14.9, 21.8, 0.6, 0.94],
  ];
  if (tier) {
    surface(out, 'deck', a, b, [8, 0.31], [8, 0.32], stone);
    surface(out, 'concrete', a, b, [8, 0.32], [9, 0.32], concrete);
    surface(out, 'deck', a, b, [13.9, 0.58], [13.9, 0.6], stone);
    surface(out, 'concrete', a, b, [13.9, 0.6], [14.9, 0.6], concrete);
  }
  for (const [low, high, inner, outer] of terraces) {
    for (let row = 0; row < rows; row++) {
      const p = row / rows,
        q = (row + 1) / rows;
      const y = low + (high - low) * p,
        y2 = low + (high - low) * q;
      const z = inner + (outer - inner) * p,
        z2 = inner + (outer - inner) * q;
      const seat = group % 4 === 1 || group % 4 === 2 ? blue : gold;
      surface(out, 'deck', a, b, [y, z], [y, z2], tier && row % 3 === 0 ? stone : seat);
      surface(out, 'concrete', a, b, [y, z2], [y2, z2], concrete);
    }
  }
}
function concourse(out, a, b, tier, index) {
  for (const [depth, height] of [
    [1.003, 4.85],
    [1.0, 10.15],
    [0.995, 17.9],
  ]) {
    if (tier || height > 10)
      surface(out, 'deck', b, a, [height, depth], [height + 0.38, depth], fascia);
  }
  if (!tier) return;
  const mid = (a + b) / 2;
  const p = section(mid, 0.09, 1.001);
  const q = section(mid, 17.95, 0.995);
  beam(out, 'concrete', p, q, 0.78, 0.78, concrete);
  for (const y of [3.1, 7.5, 13.7]) {
    const split = (b - a) * (tier === 2 ? 0.32 : 0.29);
    surface(
      out,
      'steel',
      mid + split,
      mid - split,
      [y - 1.08, 1.001],
      [y + 1.08, 1.001],
      index % 4 === 1 ? steel : dark,
    );
  }
  if (tier === 2)
    beam(out, 'steel', section(mid, 22.79, 0.978), section(mid, 27.42, 0.312), 0.52, 0.52, steel);
}
function lights(out, tier) {
  for (const degree of [47, 134, 227, 313]) {
    const a = (degree * Math.PI) / 180;
    const arcs = [
      section(a, 1.6, 0.83),
      section(a, 15.5, 0.97),
      section(a, 25.7, 0.86),
      section(a, 34.4, 0.61),
      section(a, 38.35, 0.29),
    ];
    const tangent = [-Math.sin(a), Math.cos(a)];
    const offset = ([x, y, z], d) => [x + tangent[0] * d, y, z + tangent[1] * d];
    for (let i = 0; i < arcs.length - 1; i++) {
      beam(out, 'steel', arcs[i], arcs[i + 1], 1.45, 1.25, mast);
      if (tier)
        for (const d of [-0.63, 0.63]) {
          beam(out, 'steel', offset(arcs[i], d), offset(arcs[i + 1], d * 0.8), 0.28, 0.28, mast);
        }
    }
    const head = [arcs.at(-1)[0], 39.8, arcs.at(-1)[2]];
    beam(out, 'steel', offset(head, -3.9), offset(head, 3.9), 0.74, 0.7, dark);
    if (tier)
      for (const d of [-3.3, -2.2, -1.1, 0, 1.1, 2.2, 3.3]) {
        const tip = offset(head, d);
        beam(
          out,
          'steel',
          [tip[0], 38.85, tip[2]],
          [tip[0] - 0.13 * Math.cos(a), 40.12, tip[2] - 0.13 * Math.sin(a)],
          0.62,
          0.45,
          light,
        );
      }
  }
}
function playingField(out, tier) {
  const side = 37.2;
  const n = [2, 8, 12][tier];
  for (let i = 0; i < n; i++) {
    const z = -57 + (114 * i) / n;
    box(out, 'color', [-side, 0.05, z], [side, 0.16, z + 114 / n], i % 2 ? fair : green);
  }
  for (const x of [-34.0, 34.0])
    box(out, 'color', [x - 0.09, 0.159, -52.5], [x + 0.09, 0.171, 52.5], white);
  for (const z of [-52.5, 0, 52.5])
    box(out, 'color', [-34, 0.159, z - 0.09], [34, 0.171, z + 0.09], white);
  if (tier) {
    for (const z of [-1, 1]) {
      const baseline = 52.5 * z;
      const front = 36.0 * z;
      for (const x of [-20.16, 20.16])
        box(
          out,
          'color',
          [x - 0.09, 0.159, Math.min(front, baseline)],
          [x + 0.09, 0.171, Math.max(front, baseline)],
          white,
        );
      box(out, 'color', [-20.16, 0.159, front - 0.09], [20.16, 0.171, front + 0.09], white);
    }
    for (let i = 0; i < 32; i++) {
      const a = (tau * i) / 32,
        b = (tau * (i + 1)) / 32;
      const p = (angle, r) => [Math.cos(angle) * r, 0.173, Math.sin(angle) * r];
      quad(out, 'color', [p(a, 9.04), p(b, 9.04), p(b, 9.2), p(a, 9.2)], [0, 1, 0], white);
    }
  }
}
function build(out, tier) {
  facade(out);
  southernEntry(out, tier);
  infield(out);
  const count = [16, 32, 64][tier];
  for (let i = 0; i < count; i++) {
    const a = (tau * i) / count,
      b = (tau * (i + 1)) / count;
    const panel = Math.floor(i / (count / 8));
    const margin = (b - a) * 0.055;
    canopyPanel(
      out,
      a + (i % (count / 8) === 0 ? margin : 0),
      b - ((i + 1) % (count / 8) === 0 ? margin : 0),
      panel,
      tier,
    );
    terracing(out, a, b, tier, panel);
    concourse(out, a, b, tier, i);
  }
  lights(out, tier);
  playingField(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = buildStreet;
