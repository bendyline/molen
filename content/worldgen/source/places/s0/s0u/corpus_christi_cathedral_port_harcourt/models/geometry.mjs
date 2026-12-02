/** Warm ochre worship hall, paired tower caps and the cloaked entrance porch. */
import {
  beam,
  chamferedRectangle,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.89 },
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.87 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.78 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.72 },
  glass: {
    slot: 'window',
    localRef: 'palette:#4f5d55',
    name: 'Recessed cathedral windows',
    roughness: 0.44,
  },
};
const yellow = rgb('c69b61'),
  beige = rgb('d2b780'),
  highlight = rgb('d2ad72');
const stone = rgb('8c8b78'),
  trim = rgb('baa483'),
  glass = rgb('515b51');
const roof = rgb('69766b'),
  dark = rgb('626c64'),
  step = rgb('aaa592');

function B(out, slot, x0, x1, z0, z1, y0, y1, c) {
  box(out, slot, [x0, y0, z0], [x1, y1, z1], c);
}

function arched(out, plane, x, y, w, h, detail) {
  const n = [5, 7, 9, 11][detail],
    radius = w / 2;
  const arc = (span, rise) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const a = (i * Math.PI) / n;
      return [x + span * Math.cos(a), y + h - radius + rise * Math.sin(a)];
    });
  const panel = (slot, d, span, rise, color) => {
    const p = [[x - span, y], [x + span, y], ...arc(span, rise)].map(([u, v]) => plane(u, v, d));
    out.addConvexPolygon(
      slot,
      'palette:#ffffff',
      p,
      normalFor(...p),
      (v) => [v[0] + v[2], v[1]],
      color,
    );
  };
  panel('glass', 0.048, radius, radius, glass);
  if (detail === 0) return;
  panel('wall', 0.029, radius + 0.135, radius + 0.145, beige);
  beam(
    out,
    'wall',
    plane(x - radius - 0.16, y - 0.08, 0.044),
    plane(x + radius + 0.16, y - 0.08, 0.044),
    0.17,
    0.2,
    highlight,
  );
  if (detail > 1) {
    beam(out, 'trim', plane(x, y, 0.059), plane(x, y + h - 0.09, 0.059), 0.077, 0.087, dark);
    beam(
      out,
      'trim',
      plane(x - radius, y + h - radius, 0.065),
      plane(x + radius, y + h - radius, 0.065),
      0.055,
      0.075,
      dark,
    );
  }
}

function formRoof(out, x, z, w, d, lower, top, col) {
  loft(
    out,
    'roof',
    [
      chamferedRectangle(x, lower, z, w, d, 0.32),
      chamferedRectangle(x, top, z, 0.59, d * 0.72, 0.19),
    ],
    col,
  );
}

function hall(out, detail) {
  B(out, 'base', -16.85, 16.85, -26.12, 24.55, -0.52, 0.71, step);
  B(out, 'wall', -16.4, 16.4, -25.8, 24.24, 0.61, 8.2, yellow);
  B(out, 'wall', -11.7, 11.7, -27.52, 23.16, 7.37, 13.37, yellow);
  B(out, 'wall', -12, 12, -27.63, 23.33, 12.83, 13.52, highlight);
  formRoof(out, 0, -2.12, 24.3, 51.15, 13.52, 19.1, roof);
  for (const s of [-1, 1]) {
    const p = [
      [s * 16.54, 8.18, -25.95],
      [s * 16.54, 8.18, 24.42],
      [s * 11.44, 10.64, 24.42],
      [s * 11.44, 10.64, -25.95],
    ];
    const q = s < 0 ? p : [...p].reverse();
    quad(out, 'roof', q, normalFor(...q), roof);
    for (const [end, facing] of [
      [-25.83, -1],
      [24.27, 1],
    ]) {
      const edge = [
        [s * 16.53, 8.17, end],
        [s * 11.47, 8.17, end],
        [s * 11.47, 10.63, end],
      ];
      const profile = facing * s < 0 ? edge : [...edge].reverse();
      out.addConvexPolygon(
        'wall',
        'palette:#ffffff',
        profile,
        normalFor(...profile),
        (v) => [v[0], v[1]],
        yellow,
      );
    }
  }
  for (const s of [-1, 1]) {
    const low = (u, y, d) => [s * (16.4 + d), y, -s * u];
    const upper = (u, y, d) => [s * (11.7 + d), y, -s * u];
    const bays = detail === 0 ? [-17, -7, 3, 13] : [-22, -16.3, -10.6, -4.9, 0.8, 6.5, 12.2, 17.9];
    for (const u of bays) {
      arched(out, low, u, 2.9, 1.66, 3.66, detail);
      if (detail > 0) arched(out, upper, u, 10.76, 1.28, 1.73, detail);
    }
  }
  B(out, 'wall', -9.45, 9.45, -33.45, -26.58, 0.53, 9.88, yellow);
  formRoof(out, 0, -30.16, 19.31, 7.49, 9.68, 13.45, dark);
  const rear = (u, y, d) => [-u, y, -33.45 - d];
  for (const x of [-5.8, 0, 5.8]) arched(out, rear, x, 3.59, 1.62, 4.53, detail);
}

function entry(out, detail) {
  B(out, 'wall', -10.2, 10.2, 22.5, 25.62, 0.57, 15.13, yellow);
  const x = [-10.52, 10.52],
    z = 25.68;
  const gable = [
    [x[0], 14.97, z],
    [x[1], 14.97, z],
    [0, 19.1, z],
  ];
  out.addConvexPolygon(
    'wall',
    'palette:#ffffff',
    gable,
    normalFor(...gable),
    (p) => [p[0], p[1]],
    highlight,
  );
  for (const side of [-1, 1]) {
    const panels = [
      [side * 10.6, 14.97, z + 0.08],
      [0, 19.1, z + 0.08],
      [0, 19.08, 14.4],
      [side * 10.6, 14.9, 14.4],
    ];
    const points = side < 0 ? panels : [...panels].reverse();
    quad(out, 'roof', points, normalFor(...points), roof);
  }
  for (const s of [-1, 1]) beam(out, 'trim', [s * 10.55, 15.03, z], [0, 19.19, z], 0.24, 0.2, dark);
  B(out, 'stone', -7.61, 7.61, 25.53, 25.96, 0.72, 10.41, stone);
  B(out, 'base', -7.46, 7.46, 25.69, 29.32, 0.52, 1.32, step);
  B(out, 'wall', -7.54, 7.54, 25.59, 29.32, 9.9, 10.58, beige);
  B(out, 'roof', -7.7, 7.7, 25.55, 29.48, 10.55, 10.79, roof);
  for (const x of [-6.2, -2.02, 2.02, 6.2]) {
    B(out, 'stone', x - 0.34, x + 0.34, 28.69, 29.32, 1.26, 10.06, stone);
    if (detail) B(out, 'wall', x - 0.49, x + 0.49, 28.68, 29.41, 9.63, 10.06, beige);
  }
  const p = (u, y, d) => [u, y, 25.961 + d];
  for (const x of [-4.5, 0, 4.5])
    arched(out, p, x, 1.37, x === 0 ? 2.66 : 1.78, x === 0 ? 5.89 : 4.23, detail);
  const upper = (u, y, d) => [u, y, 25.627 + d];
  arched(out, upper, 0, 11.04, 2.27, 3.75, detail);
  for (let i = 0; i < 5; i++) {
    const z = 29.3 + i * 0.43;
    B(out, 'base', -7.7 - i * 0.09, 7.7 + i * 0.09, z, z + 0.445, 0.04, 1.22 - i * 0.216, step);
  }
}

function tower(out, x, detail) {
  const z = 20.17,
    n = [8, 10, 14, 20][detail];
  const ring = (y, r) => radialRing(y, r, r, n, [x, z], Math.PI / 8);
  loft(
    out,
    'wall',
    [ring(0.62, 3.12), ring(3.4, 3.08), ring(15.96, 2.87), ring(21.38, 2.62)],
    yellow,
  );
  for (const [y, r] of [
    [3.38, 3.09],
    [15.79, 2.96],
    [20.97, 2.75],
  ])
    loft(out, 'wall', [ring(y, r), ring(y + 0.32, r)], highlight);
  loft(
    out,
    'roof',
    [ring(21.38, 2.72), ring(22.04, 2.74), ring(23.37, 2.18), ring(24.24, 1.23), ring(24.68, 0.21)],
    roof,
  );
  const front = (u, y, d) => [x + u, y, z + 2.88 + d];
  for (const y of detail > 0 ? [6.84, 12.37, 17.12] : [17.12])
    arched(out, front, 0, y, 1.23, 2.85, detail);
  beam(out, 'trim', [x, 24.61, z], [x, 25.55, z], 0.075, 0.076, dark);
  beam(out, 'trim', [x - 0.27, 25.23, z], [x + 0.27, 25.23, z], 0.076, 0.07, dark);
}
function build(out, detail) {
  hall(out, detail);
  entry(out, detail);
  for (const x of [-13.4, 13.4]) tower(out, x, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
