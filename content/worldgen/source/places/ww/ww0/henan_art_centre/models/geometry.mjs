/** Five musical-instrument-inspired shells in the Henan Art Centre campus. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
export const surfaces = {
  plaza: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.6, metallic: 0.19 },
  shell: {
    slot: 'roof',
    localRef: 'palette:#b19255',
    name: 'warm metal ellipsoid cladding',
    roughness: 0.57,
    metallic: 0.21,
  },
  copper: {
    slot: 'wall',
    localRef: 'palette:#71857a',
    name: 'jade patinated art wall',
    roughness: 0.64,
    metallic: 0.16,
  },
  glass: {
    slot: 'window',
    localRef: 'palette:#5a7476',
    name: 'blue-green foyer glass',
    roughness: 0.28,
    metallic: 0.16,
  },
};
const gold = [
  [0.61, 0.39, 0.115],
  [0.64, 0.42, 0.14],
  [0.68, 0.46, 0.18],
  [0.59, 0.36, 0.12],
];
const glass = [
  [0.24, 0.36, 0.37],
  [0.27, 0.41, 0.42],
  [0.31, 0.44, 0.44],
];
const jade = [
  [0.11, 0.34, 0.25],
  [0.14, 0.39, 0.3],
  [0.16, 0.42, 0.33],
];
const paving = [0.57, 0.56, 0.51];
// OSM relations 10094483–88 place three halls and two galleries on
// opposite sides of the diagonal public walk. Sizes are approximate.
const pods = [
  { x: -76, z: 34, w: 47, d: 39, h: 53, angle: -0.46, lean: -4 },
  { x: -75, z: -38, w: 28, d: 24, h: 40, angle: 0.34, lean: 2 },
  { x: -51, z: -84, w: 18, d: 19, h: 29, angle: -0.23, lean: -2 },
  { x: 95, z: -41, w: 29, d: 24, h: 36, angle: -0.31, lean: 3 },
  { x: 101, z: 21, w: 29, d: 24, h: 32, angle: 0.37, lean: 2 },
];
function face(out, slot, q, color) {
  quad(out, slot, q, normalFor(...q.slice(0, 3)), color);
}
function shellPoint({ x, z, w, d, h, angle, lean }, t, scale, a) {
  const u = w * scale * Math.cos(a),
    v = d * scale * Math.sin(a);
  return [
    x + Math.cos(angle) * u - Math.sin(angle) * v + lean * t,
    0.65 + h * t,
    z + Math.sin(angle) * u + Math.cos(angle) * v - 4.9 * t * t,
  ];
}
function shell(out, profile, detail) {
  const sides = { master: 54, district: 26, skyline: 12 }[detail];
  const bands =
    detail === 'skyline'
      ? [
          [0, 0.73],
          [0.36, 0.97],
          [0.74, 0.78],
          [1, 0.04],
        ]
      : [
          [0, 0.73],
          [0.12, 0.88],
          [0.3, 0.98],
          [0.48, 1],
          [0.64, 0.91],
          [0.78, 0.73],
          [0.9, 0.49],
          [0.98, 0.18],
          [1, 0.04],
        ];
  const rings = bands.map(([t, s]) =>
    Array.from({ length: sides }, (_, i) => shellPoint(profile, t, s, (-2 * Math.PI * i) / sides)),
  );
  for (let j = 1; j < rings.length; j++) {
    const [a, b] = [rings[j - 1], rings[j]];
    for (let i = 0; i < sides; i++) {
      const k = (i + 1) % sides;
      const angle = (-2 * Math.PI * (i + 0.5)) / sides;
      const window =
        Math.sin(angle) > 0.67 &&
        ((j === 2 && detail === 'skyline') || (j >= 2 && j <= 3 && detail !== 'skyline'));
      face(
        out,
        window ? 'glass' : 'shell',
        [a[i], a[k], b[k], b[i]],
        window ? glass[i % glass.length] : gold[(i + (j % 2)) % gold.length],
      );
    }
  }
  const cap = rings.at(-1);
  out.addConvexPolygon(
    'shell',
    'palette:#ffffff',
    cap,
    normalFor(...cap.slice(0, 3)),
    (v) => [v[0], v[2]],
    gold[1],
  );
}
function atrium(out, detail) {
  const segments = detail === 'skyline' ? 10 : detail === 'district' ? 18 : 32;
  for (const pod of pods) {
    const circle = (y) =>
      Array.from({ length: segments }, (_, i) => {
        const p = shellPoint(pod, 0, 1.025, (-2 * Math.PI * i) / segments);
        return [p[0], y, p[2]];
      });
    loft(out, 'plaza', [circle(0), circle(0.68)], paving);
  }
  // Two curving glazed galleries and their green fins frame the public walk.
  for (const side of [-1, 1]) {
    const p = (i, y, offset) => {
      const t = i / segments;
      const z = -90 + 158 * t;
      const x = 14 + side * (28 + offset + 27 * Math.pow(2 * t - 1, 2));
      return [x, y, z];
    };
    for (let i = 0; i < segments; i++) {
      const a = i,
        b = i + 1;
      const front = side === 1 ? -8 : -10;
      const height = (u) => 12 + 18 * Math.pow(u / segments, 2);
      const frontSurface = [
        p(a, 0.1, front),
        p(a, height(a), front),
        p(b, height(b), front),
        p(b, 0.1, front),
      ];
      face(out, 'copper', side === 1 ? frontSurface.reverse() : frontSurface, jade[i % 3]);
      const back = [
        p(a, 0.1, front + 0.6),
        p(a, height(a), front + 0.6),
        p(b, height(b), front + 0.6),
        p(b, 0.1, front + 0.6),
      ];
      face(out, 'glass', side === 1 ? back : back.reverse(), glass[1]);
      const rim = [
        p(a, height(a), front),
        p(b, height(b), front),
        p(b, height(b), front + 0.6),
        p(a, height(a), front + 0.6),
      ];
      face(out, 'copper', side === 1 ? rim : rim.reverse(), jade[1]);
      if (detail === 'master') {
        for (const f of [0.17, 0.33, 0.49, 0.65, 0.81]) {
          const edge = [
            p(a, height(a) * f, front - 0.07),
            p(a, height(a) * f + 0.21, front - 0.07),
            p(b, height(b) * f + 0.21, front - 0.07),
            p(b, height(b) * f, front - 0.07),
          ];
          face(out, 'trim', side === 1 ? edge.reverse() : edge, jade[0]);
        }
      }
      const deck = [
        p(a, 0.69, front - 2),
        p(b, 0.69, front - 2),
        p(b, 0.69, front + 41),
        p(a, 0.69, front + 41),
      ];
      face(out, 'plaza', side === 1 ? deck : deck.reverse(), paving);
      for (const dist of [front - 2, front + 41]) {
        const edge = [p(a, 0, dist), p(a, 0.69, dist), p(b, 0.69, dist), p(b, 0, dist)];
        face(out, 'trim', dist > front === (side === 1) ? edge : edge.reverse(), jade[0]);
      }
    }
  }
}
function build(out, detail) {
  atrium(out, detail);
  for (const pod of pods) shell(out, pod, detail);
}
export const buildModel = outward((out) => build(out, 'master'));
export const buildDistrict = outward((out) => build(out, 'district'));
export const buildSkyline = outward((out) => build(out, 'skyline'));
