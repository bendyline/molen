import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'wall', roughness: 0.88, metallic: 0 },
  stone: { graph: 'stone_limestone', slot: 'trim', roughness: 0.78, metallic: 0 },
  plinth: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.89, metallic: 0 },
  roof: { graph: 'concrete_plain', slot: 'roof', roughness: 0.89, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.66, metallic: 0.11 },
  glass: {
    localRef: 'palette:#becbd0',
    name: 'concert foyers and facade glazing',
    slot: 'window',
    roughness: 0.26,
    metallic: 0.13,
    baseColorFactor: [0.57, 0.69, 0.74, 1],
  },
};
const offwhite = [0.76, 0.75, 0.69],
  pale = [0.84, 0.83, 0.76],
  roof = [0.65, 0.64, 0.6],
  door = [0.34, 0.42, 0.43],
  deck = [0.58, 0.56, 0.53],
  grey = [0.46, 0.53, 0.53];
function quadFace(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}
// The stage end narrows to 52 m. Across the foyer the mapped centre
// recedes seven metres behind the corners. Keep the same arc in all views.
const foyer = (x) => 32.5 + 7.1 * (x / 42.6) ** 2;
const apron = (x) => 45.5 + 11.5 * (x / 53) ** 2;
function prism(out, slot, plan, lo, hi, color) {
  loft(
    out,
    slot,
    [lo, hi].map((y) => plan.map(([x, z]) => [x, y, z])),
    color,
  );
}
function theatre(out, detail) {
  const n = [6, 17, 30][detail];
  for (let i = 0; i < n; i++) {
    const u = i / n,
      v = (i + 1) / n;
    const x = -42.6 + 85.2 * u,
      b = -42.6 + 85.2 * v;
    const plan = [
      [x, foyer(x)],
      [b, foyer(b)],
      [-26 + 52 * v, -50.3],
      [-26 + 52 * u, -50.3],
    ];
    prism(out, 'plinth', plan, -1.8, 1.64, deck);
    prism(out, 'concrete', plan, 1.64, 24.3, offwhite);
    prism(out, 'stone', plan, 24.3, 25.1, pale);
    const pane = [
      [x, 6.45, foyer(x) + 0.13],
      [b, 6.45, foyer(b) + 0.13],
      [b, 23.51, foyer(b) + 0.13],
      [x, 23.51, foyer(x) + 0.13],
    ];
    quadFace(out, 'glass', pane, door);
    for (const edge of i === 0 ? [x, b] : [b]) {
      box(
        out,
        'stone',
        [edge - 0.39, 6.36, foyer(edge) - 0.14],
        [edge + 0.39, 23.95, foyer(edge) + 0.92],
        pale,
      );
    }
    const a = -53 + 106 * u,
      c = -53 + 106 * v;
    const overhang = [
      [a, apron(a)],
      [c, apron(c)],
      [-42 + 84 * v, foyer(-42 + 84 * v) - 0.2],
      [-42 + 84 * u, foyer(-42 + 84 * u) - 0.2],
    ];
    prism(out, 'stone', overhang, 5.43, 6.55, pale);
    const t = -50 + 100 * u;
    if (detail < 2 || i % 2 === 0)
      box(
        out,
        'concrete',
        [t - 0.46, 1.45, apron(t) - 2.7],
        [t + 0.46, 5.5, apron(t) - 1.8],
        offwhite,
      );
    const x0 = -50 + 100 * u,
      x1 = -50 + 100 * v;
    const depth = (x) => apron(x) + 1.8;
    prism(
      out,
      'plinth',
      [
        [x0, depth(x0)],
        [x1, depth(x1)],
        [x1, 29],
        [x0, 29],
      ],
      -1.8,
      1.65,
      deck,
    );
    const steps = [2, 5, 9][detail];
    for (let k = 0; k < steps; k++) {
      const row = (x, j) => [x, depth(x) + (5 * j) / steps];
      prism(
        out,
        'plinth',
        [row(x0, k + 1), row(x1, k + 1), row(x1, k), row(x0, k)],
        -1.8,
        1.65 * (1 - k / steps),
        deck,
      );
    }
    if (detail)
      quadFace(
        out,
        'glass',
        [
          [x, 1.62, foyer(x) + 0.2],
          [b, 1.62, foyer(b) + 0.2],
          [b, 5.5, foyer(b) + 0.2],
          [x, 5.5, foyer(x) + 0.2],
        ],
        grey,
      );
  }
  for (const sign of [-1, 1]) {
    const side = (z) => sign * (26 + ((z + 50.3) * 16.6) / (foyer(42.6) + 50.3));
    const bays = [5, 12, 24][detail];
    for (let i = 0; i < bays; i++) {
      const start = -33 + (i * 72) / bays,
        end = -33 + ((i + 1) * 72) / bays;
      const p = (z, y) => [side(z) + sign * 0.1, y, z];
      const points = [p(start, 6.5), p(end, 6.5), p(end, 23.55), p(start, 23.55)];
      quadFace(out, 'glass', sign === 1 ? points.reverse() : points, door);
      const x = side(start);
      box(out, 'stone', [x - 0.75, 6.27, start - 0.35], [x + 0.75, 24.02, start + 0.35], pale);
    }
    if (detail)
      for (const y of [9, 13, 17]) {
        const pts = [
          [-49, y],
          [-33.4, y],
          [-33.4, y + 1.4],
          [-49, y + 1.4],
        ].map(([z, h]) => [side(z) + sign * 0.14, h, z]);
        quadFace(out, 'glass', sign === 1 ? pts.reverse() : pts, grey);
      }
  }
  prism(
    out,
    'roof',
    [
      [-35, 23],
      [35, 23],
      [22, -46],
      [-22, -46],
    ],
    25.1,
    28,
    roof,
  );
  // A side stair and rounded eastern return mark the ends of the concourse.
  const count = detail === 2 ? 22 : 6;
  for (let k = 0; k < count; k++) {
    const t = k / count;
    box(
      out,
      'stone',
      [-65 + 6 * t, -1.8, 39 + 17 * t],
      [-54 + 4 * t, 6.5 - 5.1 * t, 39 + (17 * (k + 1)) / count],
      pale,
    );
  }
  prism(
    out,
    'stone',
    [
      [-65, 39],
      [-42, 43],
      [-41, 27],
    ],
    -1.8,
    6.47,
    offwhite,
  );
  const cap = Array.from({ length: detail ? 16 : 8 }, (_, i) => {
    const theta = (-2 * Math.PI * i) / (detail ? 16 : 8);
    return [51 + 10 * Math.cos(theta), 47 + 10 * Math.sin(theta)];
  });
  prism(out, 'plinth', cap, -1.8, 5.41, deck);
  prism(out, 'stone', cap, 5.41, 6.53, pale);
}
export function buildMaster(out) {
  theatre(out, 2);
}
export function buildDistrict(out) {
  theatre(out, 1);
}
export function buildSkyline(out) {
  theatre(out, 0);
}
