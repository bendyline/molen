/** Four open-corner stands and the west grandstand at Audi Field. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.87, metallic: 0 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.83, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.59, metallic: 0.16 },
  roof: { slot: 'roof', graph: 'metal_stainless_beadblasted', roughness: 0.57, metallic: 0.16 },
  grass: {
    slot: 'foundation',
    localRef: 'palette:#62824c',
    name: 'pitch grass',
    roughness: 0.92,
    metallic: 0,
  },
  line: {
    slot: 'trim',
    localRef: 'palette:#eeeac9',
    name: 'turf markings',
    roughness: 0.92,
    metallic: 0,
  },
  seats: {
    slot: 'wall',
    localRef: 'palette:#662e30',
    name: 'black and burgundy seating',
    roughness: 0.78,
    metallic: 0,
  },
  glass: {
    slot: 'window',
    localRef: 'palette:#546b76',
    name: 'club and concourse glazing',
    roughness: 0.31,
    metallic: 0.15,
  },
};
const concrete = [0.49, 0.48, 0.44];
const white = [0.71, 0.72, 0.69];
const metal = [0.34, 0.39, 0.4];
const shade = [0.27, 0.32, 0.34];
const glazing = [
  [0.22, 0.34, 0.38],
  [0.24, 0.34, 0.41],
  [0.27, 0.39, 0.43],
];
const seating = [
  [0.21, 0.2, 0.18],
  [0.34, 0.14, 0.12],
  [0.29, 0.12, 0.11],
  [0.25, 0.23, 0.23],
];

function face(out, slot, q, color) {
  quad(out, slot, q, normalFor(...q.slice(0, 3)), color);
}
function deck(out, slot, q, color) {
  face(out, slot, normalFor(...q.slice(0, 3))[1] < 0 ? q.reverse() : q, color);
}
function field(out, detail) {
  box(out, 'concrete', [-76, 0, -86], [73, 1.0, 85], concrete);
  for (let i = 0; i < 10; i++) {
    const z = -58.2 + i * 11.64;
    box(
      out,
      'grass',
      [-38.4, 1, z],
      [38.4, 1.26, z + 11.64],
      i % 2 ? [0.27, 0.4, 0.22] : [0.31, 0.44, 0.24],
    );
  }
  const line = (x, z, u, v) => box(out, 'line', [x, 1.259, z], [u, 1.29, v], [0.74, 0.74, 0.66]);
  for (const x of [-34.3, 34.15]) line(x, -52.57, x + 0.15, 52.57);
  for (const z of [-52.57, -0.075, 52.42]) line(-34.3, z, 34.3, z + 0.15);
  if (detail === 'skyline') return;
  for (const sign of [-1, 1]) {
    const y = sign * 36.03;
    for (const x of [-20.16, 20.02]) line(x, sign > 0 ? y : -52.57, x + 0.14, sign > 0 ? 52.57 : y);
    line(-20.16, y - 0.07, 20.16, y + 0.07);
    const z = sign * 52.55;
    for (const x of [-3.66, 3.66])
      box(out, 'line', [x - 0.08, 1.25, z - 0.08], [x + 0.08, 3.69, z + 0.08], white);
    box(out, 'line', [-3.74, 3.56, z - 0.08], [3.74, 3.69, z + 0.08], white);
  }
  const inside = radialRing(1.289, 9.06, 9.06, 28),
    outside = radialRing(1.289, 9.21, 9.21, 28);
  for (let i = 0; i < 28; i++) {
    const k = (i + 1) % 28;
    deck(out, 'line', [inside[i], outside[i], outside[k], inside[k]], white);
  }
}
const stands = [
  { axis: 'x', sign: -1, inner: 40, outer: 56, a: -64, b: 64, low: 1.3, high: 13.8 },
  { axis: 'x', sign: -1, inner: 58, outer: 74, a: -65, b: 65, low: 17.0, high: 25.2 },
  { axis: 'x', sign: 1, inner: 39, outer: 65, a: -61, b: 63, low: 1.45, high: 15.7 },
  { axis: 'z', sign: -1, inner: 59, outer: 80, a: -38, b: 42, low: 1.37, high: 10.9 },
  { axis: 'z', sign: 1, inner: 59, outer: 83, a: -38, b: 43, low: 1.37, high: 15.4 },
];

function standsMesh(out, detail) {
  for (const { axis, sign, inner, outer, a, b, low, high } of stands) {
    const p = (v, y, d) => (axis === 'x' ? [sign * d, y, v] : [v, y, sign * d]);
    const rows = detail === 'master' ? 16 : detail === 'district' ? 8 : 2;
    const bays = detail === 'master' ? 16 : detail === 'district' ? 7 : 3;
    for (let i = 0; i < rows; i++) {
      const r = inner + ((outer - inner) * i) / rows,
        s = inner + ((outer - inner) * (i + 1)) / rows;
      const h = low + ((high - low) * i) / rows,
        t = low + ((high - low) * (i + 1)) / rows;
      for (let j = 0; j < bays; j++) {
        const u = a + ((b - a) * j) / bays,
          v = a + ((b - a) * (j + 1)) / bays;
        const color =
          j % 5 === 0 && detail !== 'skyline' ? concrete : seating[(i + j) % seating.length];
        deck(out, 'seats', [p(u, h, r), p(v, h, r), p(v, t, s), p(u, t, s)], color);
      }
    }
    const corners = [p(a, high, outer), p(b, high, outer)];
    box(
      out,
      'wall',
      [
        Math.min(corners[0][0], corners[1][0]) - 0.5,
        1.01,
        Math.min(corners[0][2], corners[1][2]) - 0.5,
      ],
      [
        Math.max(corners[0][0], corners[1][0]) + 0.5,
        high,
        Math.max(corners[0][2], corners[1][2]) + 0.5,
      ],
      concrete,
    );
  }
}
function sideline(out, sign, detail) {
  const west = sign < 0;
  const outer = west ? 75 : 70,
    inner = west ? 51 : 51.5;
  const high = west ? 32.5 : 25.3,
    drop = west ? 2.1 : 1.65;
  const a = west ? -67 : -62,
    b = west ? 67 : 63;
  const n = detail === 'master' ? 22 : detail === 'district' ? 11 : 5;
  const roofPoint = (d, z, offset = 0) => [
    sign * d,
    high - ((outer - d) / (outer - inner)) * drop + offset,
    z,
  ];
  for (let i = 0; i < n; i++) {
    const x = a + ((b - a) * i) / n,
      y = a + ((b - a) * (i + 1)) / n;
    const q = [roofPoint(outer, x), roofPoint(inner, x), roofPoint(inner, y), roofPoint(outer, y)];
    deck(out, 'roof', q, i % 3 === 0 ? [0.67, 0.69, 0.67] : white);
    const underside = q.map(([x, y, z]) => [x, y - 0.33, z]).reverse();
    face(out, 'roof', underside, [0.54, 0.55, 0.53]);
    const aft = [
      roofPoint(outer, x, -0.33),
      roofPoint(outer, y, -0.33),
      roofPoint(outer, y),
      roofPoint(outer, x),
    ];
    face(out, 'trim', west ? aft : aft.reverse(), metal);
    const edge = [
      roofPoint(inner, x, -0.88),
      roofPoint(inner, y, -0.88),
      roofPoint(inner, y),
      roofPoint(inner, x),
    ];
    face(out, 'trim', west ? edge.reverse() : edge, metal);
  }
  const stride = west ? 11 : 12;
  for (let i = 0; i < stride; i++) {
    const z = a + 3 + ((b - a - 6) * i) / (stride - 1);
    if (detail === 'skyline' && i % 3 !== 0) continue;
    beam(
      out,
      'trim',
      roofPoint(outer - 1, z, -0.1),
      roofPoint(inner + 0.25, z, -0.32),
      0.23,
      0.38,
      metal,
    );
    box(
      out,
      'trim',
      [sign * (outer - 1) - 0.33, 1.02, z - 0.3],
      [sign * (outer - 1) + 0.33, high, z + 0.3],
      metal,
    );
  }
}
function service(out, detail) {
  box(out, 'glass', [-74.8, 13.84, -62], [-56.15, 16.97, 61], glazing[0]);
  box(out, 'wall', [-75, 17, -64], [-56.0, 17.65, 63], concrete);
  box(out, 'wall', [66, 0.98, -61], [71.9, 8.6, 62.4], concrete);
  const panes = detail === 'skyline' ? 8 : 26;
  for (let i = 0; i < panes; i++) {
    const a = -60.4 + (i * 121.6) / panes,
      b = a + (121.6 / panes) * 0.88;
    box(out, 'glass', [71.88, 2.85, a], [72.04, 6.985, b], glazing[i % glazing.length]);
    box(out, 'glass', [-57.05, 14.14, a], [-56.11, 16.72, b], glazing[(i + 1) % glazing.length]);
  }
  box(out, 'wall', [-37.7, 1.07, -83], [-7.9, 12.34, -70.1], concrete);
  box(out, 'trim', [-38, 12.3, -83.3], [-7.7, 12.57, -70.0], metal);
  for (const [x, z] of [
    [29, -75],
    [-21, 78],
  ]) {
    box(out, 'trim', [x - 10, 17.4, z - 0.6], [x + 10, 24.7, z + 0.6], shade);
    box(out, 'trim', [x - 6, 9.4, z - 0.32], [x - 5.28, 24.1, z + 0.32], metal);
    box(out, 'trim', [x + 5.2, 9.4, z - 0.32], [x + 5.93, 24.1, z + 0.32], metal);
  }
}
function build(out, detail) {
  field(out, detail);
  standsMesh(out, detail);
  service(out, detail);
  sideline(out, -1, detail);
  sideline(out, 1, detail);
}
export const buildModel = outward((out) => build(out, 'master'));
export const buildDistrict = outward((out) => build(out, 'district'));
export const buildSkyline = outward((out) => build(out, 'skyline'), { maxTriangles: 1000 });
