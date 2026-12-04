import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  ashlar: { graph: 'stone_limestone', slot: 'wall', roughness: 0.84, metallic: 0 },
  dressed: { graph: 'stone_limestone', slot: 'trim', roughness: 0.74, metallic: 0 },
  foundation: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.9, metallic: 0 },
  slate: { graph: 'tile_ceramic', slot: 'roof', roughness: 0.89, metallic: 0 },
  frame: { graph: 'wood_vertical', slot: 'trim', roughness: 0.83, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'inset station glazing',
    slot: 'window',
    roughness: 0.42,
    metallic: 0.08,
  },
};

const stone = [0.81, 0.73, 0.57],
  white = [0.88, 0.8, 0.65],
  brown = [0.52, 0.44, 0.33],
  roof = [0.29, 0.36, 0.33];
const window = [0.25, 0.24, 0.22],
  metal = [0.68, 0.67, 0.61];
const palette = 'palette:#ffffff';

function plane(out, slot, points, color, back) {
  const p = back ? [...points].reverse() : points;
  const n = normalFor(...p.slice(0, 3));
  if (p.length === 3)
    out.addTriangle(
      slot,
      palette,
      p,
      n,
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      color,
    );
  else quad(out, slot, p, n, color);
}
function rectangle(x, z, width, depth, y) {
  return [
    [x - width / 2, y, z + depth / 2],
    [x + width / 2, y, z + depth / 2],
    [x + width / 2, y, z - depth / 2],
    [x - width / 2, y, z - depth / 2],
  ];
}
function roofShape(out, x, z, width, depth, y, rise) {
  const edge = rectangle(x, z, width, depth, y);
  const ridge = rectangle(
    x,
    z,
    Math.max(width * 0.21, width - depth * 0.73),
    depth * 0.045,
    y + rise,
  );
  loft(out, 'slate', [edge, ridge], roof);
}
function windowArch(out, x, y, z, width, height, detail) {
  const side = z < 0 ? -1 : 1;
  const r = width * 0.5,
    spring = y + height - r;
  const a = x - r,
    b = x + r;
  plane(
    out,
    'glass',
    [
      [a, y, z],
      [b, y, z],
      [b, spring, z],
      [a, spring, z],
    ],
    window,
    side < 0,
  );
  const count = detail === 2 ? 8 : 4;
  const at = (theta, d, depth) => [
    x + Math.cos(theta) * d,
    spring + Math.sin(theta) * d,
    z + side * depth,
  ];
  for (let i = 0; i < count; i++) {
    const p = (Math.PI * i) / count,
      q = (Math.PI * (i + 1)) / count;
    plane(out, 'glass', [[x, spring, z], at(p, r, 0), at(q, r, 0)], window, side < 0);
    plane(
      out,
      'dressed',
      [at(p, r, 0.035), at(p, r + 0.13, 0.048), at(q, r + 0.13, 0.048), at(q, r, 0.035)],
      white,
      side < 0,
    );
  }
  if (detail === 2) {
    box(
      out,
      'dressed',
      [x - r - 0.15, y - 0.15, z - 0.13],
      [x + r + 0.15, y + 0.09, z + 0.13],
      white,
    );
    box(out, 'frame', [x - 0.035, y, z - 0.04], [x + 0.035, spring + r * 0.8, z + 0.04], brown);
  }
}
function clock(out, x, y, z, detail) {
  const p = (angle, radius, d) => [
    x + radius * Math.cos(angle),
    y + radius * Math.sin(angle),
    z + d,
  ];
  const segments = detail === 2 ? 20 : 10;
  for (let i = 0; i < segments; i++) {
    const a = (i * 2 * Math.PI) / segments,
      b = ((i + 1) * 2 * Math.PI) / segments;
    plane(out, 'frame', [[x, y, z], p(a, 1.08, 0), p(b, 1.08, 0)], brown, false);
    plane(out, 'dressed', [[x, y, z + 0.02], p(a, 0.92, 0.02), p(b, 0.92, 0.02)], metal, false);
  }
  if (detail === 2) {
    tube(out, 'frame', [x, y, z + 0.078], [x - 0.45, y + 0.38, z + 0.078], 0.056, window, 6);
    tube(out, 'frame', [x, y, z + 0.078], [x + 0.12, y + 0.6, z + 0.078], 0.048, window, 6);
  }
}
function station(out, detail) {
  box(out, 'foundation', [-43.8, 0, -12.4], [44.7, 0.65, 11.65], brown);
  box(out, 'ashlar', [-43.4, 0.62, -11.25], [44.3, 10.78, 10.67], stone);
  roofShape(out, 0.45, -0.3, 89.5, 23.4, 10.9, 4.7);
  const pavilions = [
    [-32.4, 15.7, 11.9],
    [-4, 19.7, 13.9],
    [34.9, 15.3, 11.95],
  ];
  for (const [x, w, h] of pavilions) {
    box(out, 'ashlar', [x - w / 2, 0.65, -10.85], [x + w / 2, h, 12.1], stone);
    box(
      out,
      'dressed',
      [x - w / 2 - 0.17, h - 0.34, -11.12],
      [x + w / 2 + 0.17, h + 0.24, 12.37],
      white,
    );
    roofShape(out, x, 0.75, w + 0.7, 23.8, h + 0.26, 4.85);
    if (detail) {
      for (const u of [-1, 0, 1]) {
        const wx = x + u * w * 0.25;
        windowArch(out, wx, 6.65, 12.154, 1.82, 3.08, detail);
        windowArch(out, wx, 2.08, 12.156, 1.94, 3.62, detail);
      }
    }
  }
  box(out, 'dressed', [-14.3, 11.9, 11.55], [6.3, 16.34, 13.04], white);
  const peak = [
    [-14.3, 16.34, 13.04],
    [6.3, 16.34, 13.04],
    [-4, 19.78, 13.04],
  ];
  plane(out, 'ashlar', peak, stone, false);
  plane(
    out,
    'slate',
    [
      [-14.33, 16.31, 13.12],
      [-4, 19.87, 13.12],
      [-4, 19.87, 10.46],
      [-14.33, 16.31, 10.46],
    ],
    roof,
    false,
  );
  plane(
    out,
    'slate',
    [
      [-4, 19.87, 13.12],
      [6.33, 16.31, 13.12],
      [6.33, 16.31, 10.46],
      [-4, 19.87, 10.46],
    ],
    roof,
    false,
  );
  box(out, 'dressed', [-13.8, 4.8, 11.95], [5.6, 5.42, 15.55], white);
  box(out, 'foundation', [-13.8, 0, 12.01], [5.6, 0.65, 15.77], brown);
  for (const x of [-12.5, -6.91, -1.1, 4.52])
    box(out, 'dressed', [x - 0.43, 0.62, 14.4], [x + 0.43, 4.8, 15.26], white);
  if (!detail) return;
  clock(out, -4, 16.35, 13.1, detail);
  for (const x of [-21.8, -17.9, 9.5, 14.0, 18.5, 23.0]) {
    windowArch(out, x, 1.69, 10.73, 2.1, 5.43, detail);
    windowArch(out, x, 1.69, -11.32, 2.1, 5.43, detail);
  }
  if (detail === 2) {
    for (const x of [-37, -31, -25, -18, -10, -4, 3, 10, 17, 24, 31, 38])
      windowArch(out, x, 6.7, -11.33, 1.81, 2.63, detail);
    box(out, 'dressed', [-41.2, 7.95, -11.36], [42.5, 8.17, -11.2], white);
  }
}
export function buildMaster(out) {
  station(out, 2);
}
export function buildDistrict(out) {
  station(out, 1);
}
export function buildSkyline(out) {
  station(out, 0);
}
