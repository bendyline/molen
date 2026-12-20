/** Co-Arc's stepped Sandton tower with vertical concrete frame and recessed lobby. */
import {
  normalFor,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from './site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

/** What lies on what where two surfaces share a plane, from lower to higher. */
const LAYERS = ['frame', 'glass'];

export const surfaces = {
  frame: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.84 },
  plinth: { graph: 'stone_travertine', slot: 'foundation', metallic: 0, roughness: 0.84 },
  reveal: { graph: 'metal_painted', slot: 'trim', metallic: 0.28, roughness: 0.6 },
  roof: { graph: 'membrane', slot: 'roof', metallic: 0, roughness: 0.89 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'tower glazing',
    slot: 'window',
    metallic: 0.16,
    roughness: 0.25,
  },
};
const warm = [0.7, 0.62, 0.51],
  gray = [0.5, 0.49, 0.45],
  pale = [0.82, 0.74, 0.61],
  concrete = [0.59, 0.55, 0.48];
const window = [0.15, 0.26, 0.3],
  steel = [0.28, 0.32, 0.31],
  shadow = [0.09, 0.15, 0.17];
const tint = (c, f) => c.map((x) => x * f);
const shafts = [
  [22.5, 158.2, -17.5, 17.8, -13.8, 14.8, 32],
  [158.2, 183.3, -16.6, 16.7, -13.8, 13.4, 6],
  [183.3, 203.6, -15.3, 14.3, -12.85, 12.7, 5],
  [203.6, 218.4, -13.5, 11.8, -11.6, 10.42, 4],
  [218.4, 226.8, -9.5, 8.65, -9.75, 8.42, 2],
];
function panel(out, key, points, direction, color) {
  const n = normalFor(...points.slice(0, 3));
  const p =
    n.reduce((sum, x, i) => sum + x * direction[i], 0) >= 0 ? points : [...points].reverse();
  quad(out, key, p, normalFor(...p.slice(0, 3)), color);
}
function stories(out, section, mode) {
  const [y0, y1, x0, x1, z0, z1, h] = section;
  const elevations =
    mode === 2 ? h : mode === 1 ? Math.ceil(h * 0.76) : Math.max(2, Math.ceil(h / 7));
  const elevationsStep = (y1 - y0) / elevations;
  const sides = [
    [[0, 0, 1], (u, y, d) => [x0 + (x1 - x0) * u, y, z1 - d]],
    [[0, 0, -1], (u, y, d) => [x1 + (x0 - x1) * u, y, z0 + d]],
    [[1, 0, 0], (u, y, d) => [x1 - d, y, z1 + (z0 - z1) * u]],
    [[-1, 0, 0], (u, y, d) => [x0 + d, y, z0 + (z1 - z0) * u]],
  ];
  for (const [i, [direction, point]] of sides.entries()) {
    const n = mode === 2 ? (i < 2 ? 12 : 8) : mode === 1 ? (i < 2 ? 5 : 3) : 2;
    for (let v = 0; v < elevations; v++) {
      const floor = y0 + v * elevationsStep,
        ceiling = floor + elevationsStep;
      const spandrel = mode === 0 ? elevationsStep * 0.22 : 0.53;
      for (let j = 0; j < n; j++) {
        const l = j / n,
          r = (j + 1) / n,
          balcony = mode !== 0 && i === 0 && j >= 2 && j < n - 2 && v % 4 !== 0;
        const shift = balcony ? 0.52 : 0.12;
        panel(
          out,
          'glass',
          [
            point(l, floor + spandrel, shift),
            point(r, floor + spandrel, shift),
            point(r, ceiling, shift),
            point(l, ceiling, shift),
          ],
          direction,
          tint(balcony ? shadow : window, 0.84 + 0.066 * ((v * 9 + j * 7 + i) % 7)),
        );
        panel(
          out,
          'frame',
          [
            point(l, floor, 0),
            point(r, floor, 0),
            point(r, floor + spandrel, 0),
            point(l, floor + spandrel, 0),
          ],
          direction,
          tint(v % 7 === 0 ? gray : warm, 0.91 + 0.042 * (i % 3)),
        );
        if (balcony && mode === 2) {
          panel(
            out,
            'reveal',
            [
              point(l, floor + 0.69, 0.03),
              point(r, floor + 0.69, 0.03),
              point(r, floor + 0.82, 0.03),
              point(l, floor + 0.82, 0.03),
            ],
            direction,
            steel,
          );
        }
      }
    }
    for (let j = 0; j <= n; j++) {
      const at = j / n,
        thickness = j === 0 || j === n ? 0.019 : 0.0047;
      panel(
        out,
        j === 0 || j === n || j % 4 === 0 ? 'frame' : 'reveal',
        [
          point(at - thickness, y0, -0.095),
          point(at + thickness, y0, -0.095),
          point(at + thickness, y1, -0.095),
          point(at - thickness, y1, -0.095),
        ],
        direction,
        j % 4 === 0 ? pale : steel,
      );
    }
  }
  box(out, 'roof', [x0, y1 - 0.14, z0], [x1, y1, z1], gray);
}
function podium(out, mode) {
  for (const { a, b, lobby } of mode === 0 ? site.coarseWalls : site.walls) {
    const [x, y, z] = a,
      [u, v, w] = b;
    const direction = normalize([w - z, 0, x - u]);
    const low = lobby ? 17.86 : y;
    const high = lobby ? 17.86 : v;
    panel(
      out,
      'plinth',
      [
        [x, low, z],
        [u, high, w],
        [u, 22.59, w],
        [x, 22.59, z],
      ],
      direction,
      tint(warm, 1.04),
    );
    if (!lobby) {
      const faces = mode === 0 ? [14.84] : [10.21, 13.63, 17.02];
      for (const yf of faces) {
        const edge = (t, h) => [
          x + (u - x) * t + direction[0] * 0.05,
          h,
          z + (w - z) * t + direction[2] * 0.05,
        ];
        panel(
          out,
          'glass',
          [edge(0.12, yf), edge(0.88, yf), edge(0.88, yf + 1.62), edge(0.12, yf + 1.62)],
          direction,
          window,
        );
      }
    }
  }
  const slab = site.footprint.map(([x, z]) => [x, 22.59, z]);
  out.addConvexPolygon('roof', 'palette:#ffffff', slab, [0, 1, 0], ([x, , z]) => [x, z], gray);
  const steps = mode === 0 ? 3 : 5;
  for (const [i, a] of site.steps.slice(0, -1).entries()) {
    const b = site.steps[i + 1],
      wall = 41.170767;
    const t = (row, j) => row.first + ((row.landing - row.first) * j) / (steps - 1);
    for (let j = 0; j < steps; j++) {
      const front = a.front + ((wall - a.front) * j) / steps;
      const rear = a.front + ((wall - a.front) * (j + 1)) / steps;
      const left = [a.x, t(a, j), front],
        right = [b.x, t(b, j), front];
      panel(
        out,
        'plinth',
        [left, right, [b.x, t(b, j), rear], [a.x, t(a, j), rear]],
        [0, 1, 0],
        concrete,
      );
      panel(
        out,
        'plinth',
        [
          [a.x, j === 0 ? a.base : t(a, j - 1), front],
          [b.x, j === 0 ? b.base : t(b, j - 1), front],
          right,
          left,
        ],
        [0, 0, 1],
        pale,
      );
    }
    panel(
      out,
      'plinth',
      [
        [a.x, a.landing, wall],
        [b.x, b.landing, wall],
        [b.x, b.landing, 36.4],
        [a.x, a.landing, 36.4],
      ],
      [0, 1, 0],
      concrete,
    );
    panel(
      out,
      'glass',
      [
        [a.x, a.landing, 36.4],
        [b.x, b.landing, 36.4],
        [b.x, 17.9, 36.4],
        [a.x, 17.9, 36.4],
      ],
      [0, 0, 1],
      tint(shadow, 1.38),
    );
    const n = mode === 0 ? 3 : 8;
    for (let j = 0; j <= n; j++) {
      const x = a.x + ((b.x - a.x) * j) / n;
      const y = a.landing + ((b.landing - a.landing) * j) / n;
      box(out, 'reveal', [x - 0.07, y, 36.45], [x + 0.07, 17.9, 36.61], steel);
    }
  }
  for (const side of [-1, 1]) {
    const x = side < 0 ? -8 : 16;
    box(out, 'frame', [x - 0.29, -0.2, 36.38], [x + 0.29, 17.9, 41.17], pale);
  }
  box(out, 'frame', [-8, 17.63, 36.35], [16, 17.91, 41.170767], warm);
  box(out, 'reveal', [-2.8, 1.01, 36.53], [3.7, 5.08, 36.71], steel);
  box(out, 'glass', [-2.57, 1.05, 36.66], [3.44, 4.9, 36.77], tint(shadow, 0.82));
  box(out, 'reveal', [0.34, 1.05, 36.78], [0.5, 4.9, 36.89], pale);
}
function fittedTower(out) {
  const [leftFront, leftBack, rightBack, rightFront] = site.shaft;
  const at = ([x, y, z]) => {
    const u = (x + 17.5) / 35.3,
      v = (z + 13.8) / 28.6;
    const coord = (k) =>
      (1 - v) * ((1 - u) * leftBack[k] + u * rightBack[k]) +
      v * ((1 - u) * leftFront[k] + u * rightFront[k]);
    return [coord(0), y, coord(1)];
  };
  return Object.fromEntries(
    ['addQuad', 'addTriangle', 'addConvexPolygon'].map((method) => [
      method,
      (slot, ref, points, [nx, ny, nz], uv, color) =>
        out[method](slot, ref, points.map(at), normalize([nx / 1.553, ny, nz * 1.004]), uv, color),
    ]),
  );
}
function build(out, mode) {
  podium(out, mode);
  const tower = fittedTower(out);
  for (const section of shafts) stories(tower, section, mode);
  box(tower, 'frame', [-7.15, 226.76, -7.31], [6.95, 227.9, 6.39], pale);
  const x = -17.7;
  box(tower, 'frame', [x - 0.57, 22.5, -11.8], [x + 0.57, 159.9, -8.2], pale);
  box(tower, 'frame', [16.7, 22.5, 10.8], [18.24, 159.9, 13.3], pale);
  box(tower, 'frame', [-16.94, 158.2, -9.4], [-15.84, 183.9, -5.9], pale);
}
export const buildSkyline = layered(outward((out) => build(out, 0), { maxTriangles: 1000 }), { over: LAYERS });
export const buildDistrict = layered(outward((out) => build(out, 1), { maxTriangles: 4000 }), { over: LAYERS });
export const buildMaster = layered(outward((out) => build(out, 2), { maxTriangles: 16000 }), { over: LAYERS });
