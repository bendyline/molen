/** The mapped roof and public arrival levels of the Sinan Erdem arena. */
import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import {
  box,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { roofOutline, roofRibs } from './alignment.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.83 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.73, metallic: 0.25 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.63, metallic: 0.25 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Blue-gray arena glazing',
    roughness: 0.45,
    metallic: 0.13,
  },
};
const foundation = rgb('a9aaa0');
const pale = rgb('cdcdc4');
const rib = rgb('b5b9b2');
const roof = rgb('b4b6ad');
const eave = rgb('babbb1');
const upperFascia = rgb('454d50');
const glazing = ['42616e', '4b6a73', '4d6872', '536c75'].map(rgb);
const entryGlass = rgb('333f43');
const step = rgb('aaa9a1');

// Glazed walls: halfway between the OSM roof part 325726727 edge and the outer mapped building edge
// (15 m body parts 325730125/325730126 where mapped, else arena way 325726729); the arena way
// beyond the mapped roof at the north nose. Sampled in this frame at the same stations.
const wallOutline = [
  [-89, -10.7, 13.5],
  [-82, -31.9, 33],
  [-72, -37.8, 33.8],
  [-51, -46.5, 44.5],
  [-32, -49.9, 48.9],
  [-15, -51.5, 49.7],
  [3, -51.2, 48.1],
  [19, -50.2, 44.3],
  [34, -44, 38.6],
  [47, -37.9, 31.6],
  [58, -30.1, 23.8],
  [69, -24.2, 14.5],
  [80, -18.8, 7.2],
  [89, -14.4, 1.2],
];
const ribsTop = [19.7, 22.1, 20.13, 20.51, 20.29, 22.18];
const sample = (start, end, count) =>
  Array.from({ length: count + 1 }, (_, i) => start + ((end - start) * i) / count);
function at(outline, x, side) {
  const index = outline.findIndex(([station]) => station >= x);
  if (index <= 0) return outline[index === 0 ? 0 : outline.length - 1][side];
  const a = outline[index - 1],
    b = outline[index];
  return a[side] + ((b[side] - a[side]) * (x - a[0])) / (b[0] - a[0]);
}
function ring(outline, y, count, squash = 1, offset = 0, rise = 0) {
  const first = outline[0][0],
    last = outline.at(-1)[0];
  const stations = sample(0, Math.PI, count).map(
    (a) => first + ((last - first) * (1 - Math.cos(a))) / 2,
  );
  const point = (x, side) => [
    -13 + (x + 13) * squash,
    y + rise * (1 - ((x + 4) / 98) * ((x + 4) / 98)),
    -1.5 + (at(outline, x, side) + 1.5) * squash + offset,
  ];
  return [
    ...stations.map((x) => point(x, 2)),
    ...[...stations].reverse().map((x) => point(x, 1)),
  ];
}
function band(out, n, low, high, slot, tint, scale = 1) {
  loft(
    out,
    slot,
    [ring(wallOutline, low, n, scale), ring(wallOutline, high, n, scale)],
    tint,
    { cap: false },
  );
}
function surface(out, slot, points, tint, reverse = false) {
  const p = reverse ? [...points].reverse() : points;
  quad(out, slot, p, normalFor(p[0], p[1], p[2]), tint);
}
function envelope(out, detail) {
  const count = [9, 18, 29, 40][detail];
  band(out, count, -3.95, 2.65, 'concrete', foundation, 0.976);
  band(out, count, 2.6, 5.73, 'glass', entryGlass, 0.979);
  band(out, count, 5.68, 6.62, 'concrete', pale, 1.002);
  band(out, count, 6.6, 10.02, 'glass', glazing[1]);
  band(out, count, 10.02, 11.52, 'concrete', pale, 1.008);
  band(out, count, 11.48, 13.28, 'trim', upperFascia, 1.008);
  band(out, count, 13.25, 13.9, 'glass', glazing[2]);
  band(out, count, 13.85, 14.86, 'concrete', pale, 1.007);
  const edge = ring(roofOutline, 16.25, count, 0.987, 0, 1.6);
  const shoulder = ring(wallOutline, 14.78, count, 1.008);
  // The narrow outer fascia connects to the central shell under the six projecting ribs.
  loft(out, 'roof', [shoulder, edge], eave, { cap: false });
  const rings = [
    edge,
    ring(roofOutline, 20.17, count, 0.84, 0, 1.8),
    ring(roofOutline, 23.53, count, 0.62, 0, 1.54),
    ring(roofOutline, 26.64, count, 0.31, 0, 0.43),
    ring(roofOutline, 27.6, count, 0.11, 0),
  ];
  loft(out, 'roof', rings, roof, { cap: false });
  const top = rings.at(-1);
  for (let i = 0; i < top.length; i++) {
    const points = [[-13, 27.6, -1.5], top[i], top[(i + 1) % top.length]];
    out.addTriangle(
      'roof',
      'palette:#ffffff',
      points,
      [0, 1, 0],
      points.map(([x, , z]) => [x, z]),
      roof,
    );
  }
}

function support(out, detail, { inner, outer }, index) {
  const [a, u] = inner,
    [b, v] = outer;
  const side = Math.sign(v);
  const top = ribsTop[index];
  const corners = (w, y0, y1, e = 0) => [
    [a - w, y0, u - e],
    [b - w, y1, v],
    [b + w, y1, v],
    [a + w, y0, u - e],
  ];
  const lower = corners(3.65, 14.7, top - 4.9, side * 2.0);
  const upper = corners(3.76, 21.75, top, side * 2.0);
  const reverse = side > 0;
  surface(out, 'roof', upper, eave, reverse);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    surface(out, 'trim', [lower[i], upper[i], upper[j], lower[j]], rib, reverse);
  }
  const z = v - side * 2.86;
  for (const shift of [-1.38, 1.38])
    box(
      out,
      'concrete',
      [b + shift - 1.18, -3.6, z - 1.64],
      [b + shift + 1.18, top - 3.7, z + 1.64],
      pale,
    );
  if (detail)
    for (const y of [top - 6.0, top - 5.47, top - 4.94])
      box(out, 'trim', [b - 2.75, y, z - 1.78], [b + 2.75, y + 0.16, z + 1.78], rib);
}

function frontage(out, detail, side) {
  const index = side > 0 ? 2 : 1;
  const yTop = 2.0;
  const steps = [2, 5, 12, 20][detail];
  // Both entrances have stairs between the roof pier pairs. Each toe follows the settled forecourt.
  const flights =
    side > 0
      ? [
          [-39, -25, -1.63, -2.05],
          [-3, 9, -2.37, -2.42],
          [11.6, 20.3, -2.41, -2.4],
        ]
      : [
          [-43, -29, 1.1, 0.58],
          [-8, 3, -0.12, -0.54],
          [5.6, 14.8, -0.7, -0.97],
        ];
  for (const [start, end, low, high] of flights) {
    const stations = sample(start, end, [2, 3, 4, 5][detail]);
    const toe = (x) => low + ((high - low) * (x - start)) / (end - start);
    const stairY = (x, level) => toe(x) + ((yTop - toe(x)) * level) / steps;
    for (const [i, a] of stations.slice(0, -1).entries()) {
      const b = stations[i + 1];
      const za = at(wallOutline, a, index),
        zb = at(wallOutline, b, index);
      for (let j = 0; j < steps; j++) {
        const outer = 9.6 - (8.2 * j) / steps,
          inner = outer - 8.2 / steps;
        const ya = stairY(a, j + 1),
          yb = stairY(b, j + 1);
        surface(
          out,
          'concrete',
          [
            [a, ya, za + side * inner],
            [b, yb, zb + side * inner],
            [b, yb, zb + side * outer],
            [a, ya, za + side * outer],
          ],
          step,
          side > 0,
        );
        surface(
          out,
          'concrete',
          [
            [a, ya, za + side * outer],
            [b, yb, zb + side * outer],
            [b, stairY(b, j), zb + side * outer],
            [a, stairY(a, j), za + side * outer],
          ],
          step,
          side > 0,
        );
        if (i === 0)
          surface(
            out,
            'concrete',
            [
              [a, ya, za + side * outer],
              [a, ya, za + side * inner],
              [a, -3.1, za + side * inner],
              [a, -3.1, za + side * outer],
            ],
            step,
            side < 0,
          );
        if (i === stations.length - 2)
          surface(
            out,
            'concrete',
            [
              [b, yb, zb + side * outer],
              [b, yb, zb + side * inner],
              [b, -3.1, zb + side * inner],
              [b, -3.1, zb + side * outer],
            ],
            step,
            side > 0,
          );
      }
      const zPanel = side * 0.25;
      surface(
        out,
        'concrete',
        [
          [a, yTop, za],
          [b, yTop, zb],
          [b, yTop, zb + side * 1.4],
          [a, yTop, za + side * 1.4],
        ],
        step,
        side > 0,
      );
      surface(
        out,
        'glass',
        [
          [a, 2.0, za + zPanel],
          [b, 2.0, zb + zPanel],
          [b, 5.62, zb + zPanel],
          [a, 5.62, za + zPanel],
        ],
        entryGlass,
        side < 0,
      );
      if (detail >= 2)
        beam(
          out,
          'trim',
          [a, 2.03, za + zPanel + side * 0.08],
          [a, 5.77, za + zPanel + side * 0.08],
          0.15,
          0.15,
          pale,
        );
    }
  }
  if (detail < 2) return;
  const bays = sample(-66, 45, detail === 2 ? 18 : 32);
  for (const [i, a] of bays.slice(0, -1).entries()) {
    const b = bays[i + 1];
    const z1 = at(wallOutline, a, index) + side * 0.14,
      z2 = at(wallOutline, b, index) + side * 0.14;
    surface(
      out,
      'glass',
      [
        [a, 6.66, z1],
        [b, 6.66, z2],
        [b, 10.0, z2],
        [a, 10.0, z1],
      ],
      glazing[i % glazing.length],
      side < 0,
    );
    beam(out, 'trim', [a, 6.59, z1], [a, 10.03, z1], 0.11, 0.12, pale);
  }
}

function buildArena(out, detail) {
  envelope(out, detail);
  for (const [index, item] of roofRibs.entries()) support(out, detail, item, index);
  frontage(out, detail, 1);
  frontage(out, detail, -1);
}
export const buildSkyline = outward((out) => buildArena(out, 0), { grade: -2, maxTriangles: 1000 });
export const buildDistrict = outward((out) => buildArena(out, 1), { grade: -2 });
export const buildStreet = outward((out) => buildArena(out, 2), { grade: -2 });
export const buildCloseup = outward((out) => buildArena(out, 3), { grade: -2 });
