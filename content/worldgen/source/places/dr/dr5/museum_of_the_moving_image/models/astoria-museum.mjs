/** The Astoria studio loft and Leeser's folded addition, oriented from 35th Avenue. */
import {
  normalFor,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import triangulate from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  plaster: { graph: 'concrete_plain', slot: 'wall', roughness: 0.89, metallic: 0 },
  aluminum: { graph: 'metal_painted', slot: 'trim', roughness: 0.47, metallic: 0.24 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.82, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.24, metallic: 0.2 },
};

const ivory = [0.8, 0.777, 0.721];
const shade = [0.61, 0.589, 0.551];
const fin = [0.78, 0.85, 0.88];
const gutter = [0.39, 0.48, 0.52];
const glaze = [0.19, 0.32, 0.37];
const gray = [0.54, 0.57, 0.59];
const ref = 'palette:#ffffff';
const tone = (color, amount) => color.map((value) => value * amount);

function panel(out, slot, points, rgb) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), rgb);
}

function triangle(out, points, color, shrink) {
  const middle = points[0].map((_, axis) => points.reduce((sum, p) => sum + p[axis], 0) / 3);
  const inset = points.map((p) => p.map((value, axis) => value + shrink * (middle[axis] - value)));
  out.addTriangle(
    'aluminum',
    ref,
    inset,
    normalFor(...inset),
    [
      [0, 0],
      [0.5, 1],
      [1, 0],
    ],
    color,
  );
}

function panelToward(out, slot, p, n, color) {
  const normal = normalFor(...p);
  panel(
    out,
    slot,
    normal.reduce((sum, x, i) => sum + x * n[i], 0) > 0 ? p : [...p].reverse(),
    color,
  );
}

function walls(out, slot, ring, bottom, top, color) {
  for (const [i, [x, z]] of ring.entries()) {
    const [u, v] = ring[(i + 1) % ring.length];
    if (Math.hypot(u - x, v - z) < 0.002) continue;
    panelToward(
      out,
      slot,
      [
        [x, bottom, z],
        [u, bottom, v],
        [u, top, v],
        [x, top, z],
      ],
      [v - z, 0, x - u],
      color,
    );
  }
}

function cap(out, ring, y, color) {
  const idx = triangulate(ring.flat());
  for (let i = 0; i < idx.length; i += 3) {
    const points = idx.slice(i, i + 3).map((j) => [ring[j][0], y, ring[j][1]]);
    let n = normalFor(...points);
    if (n[1] < 0) {
      points.reverse();
      n = normalFor(...points);
    }
    out.addTriangle(
      'roof',
      ref,
      points,
      n,
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  }
}

function streetWindow(out, x, y, width, detail) {
  box(out, 'glass', [x, y, 24.99], [x + width, y + 2.78, 25.04], glaze);
  box(out, 'plaster', [x - 0.13, y - 0.14, 25], [x + width + 0.13, y + 0.09, 25.24], ivory);
  if (!detail) return;
  for (let mullion = 1; mullion <= 3; mullion++) {
    const pos = x + (mullion * width) / 4;
    box(out, 'aluminum', [pos - 0.027, y, 25.04], [pos + 0.027, y + 2.79, 25.085], shade);
  }
  box(out, 'aluminum', [x, y + 1.83, 25.04], [x + width, y + 1.89, 25.085], shade);
}

function studio(out, tier) {
  const detail = tier === 'master';
  box(out, 'plaster', [-24, 15.11, 24.89], [23, 15.45, 25.15], shade);
  box(out, 'glass', [-20, 0.025, 25.01], [9.6, 4.77, 25.175], glaze);
  box(out, 'aluminum', [-20.2, 4.7, 25.25], [9.8, 4.89, 25.48], gutter);
  for (let bay = 0; bay < 9; bay++) {
    const x = -21.7 + bay * 4.85;
    if (tier !== 'skyline') streetWindow(out, x, 5.95, 3.65, detail);
    streetWindow(out, x, 10.02, 3.65, detail);
  }
  if (tier === 'skyline') return;
  for (let bay = 1; bay < 10; bay++) {
    const x = -20 + bay * 2.96;
    box(out, 'aluminum', [x - 0.057, 0.64, 25.28], [x + 0.057, 4.77, 25.37], gutter);
  }
  for (const side of [-1, 1]) {
    const x = side === -1 ? -24 : 23;
    for (let bay = 0; bay < 5; bay++) {
      const z = 1.5 + bay * 4.4;
      for (const y of [5.95, 10.02]) {
        box(out, 'glass', [x - 0.032, y, z], [x + 0.032, y + 2.72, z + 3.05], glaze);
      }
    }
  }
}

const left = site.front.left + 0.095;
const right = site.front.right - 0.095;
const rearDepth = (x) => {
  const intersections = site.addition.flatMap(([a, b], i) => {
    const [c, d] = site.addition[(i + 1) % site.addition.length];
    return ((a <= x && c >= x) || (c <= x && a >= x)) && Math.abs(c - a) > 0.001
      ? [b + ((x - a) / (c - a)) * (d - b)]
      : [];
  });
  return Math.min(...intersections);
};
function roofPoint(t) {
  const x = left + (right - left) * t;
  const fold = Math.max(0, 1 - Math.abs(t - 0.67) / 0.34);
  const plane = Math.max(0, 1 - Math.abs(t - 0.47) / 0.26);
  return [x, 15.43 + 3.72 * fold + 0.86 * t, rearDepth(x) + 0.07 + 1.38 * plane];
}

function rearPoint(t, elevation, offset = 0) {
  const [x, y, z] = roofPoint(t);
  const floorZ = rearDepth(x) + 0.05;
  const lean = (1 - elevation) * Math.max(0.09, 0.54 + 1.04 * t);
  return [
    x,
    0.27 + 4.04 + (y - 4.31) * elevation,
    z * elevation + floorZ * (1 - elevation) + lean + offset,
  ];
}

function cladding(out, cols, rows) {
  const across = (col, row) => (col + (col > 0 && col < cols && row % 2 ? 0.5 : 0)) / cols;
  for (let col = 0; col < cols; col++) {
    for (let row = 0; row < rows; row++) {
      const p = row / rows;
      const q = (row + 1) / rows;
      const points = [
        rearPoint(across(col + 1, row), p),
        rearPoint(across(col, row), p),
        rearPoint(across(col, row + 1), q),
        rearPoint(across(col + 1, row + 1), q),
      ];
      const shape =
        row % 2
          ? [
              [1, 2, 3],
              [0, 1, 3],
            ]
          : [
              [0, 1, 2],
              [0, 2, 3],
            ];
      for (const [index, face] of shape.entries()) {
        const corners = face.map((i) => points[i]);
        const amount = 0.91 + ((col * 19 + row * 7 + index * 29) % 13) * 0.013;
        triangle(
          out,
          corners.map(([x, y, z]) => [x, y, z + 0.065]),
          gutter,
          0,
        );
        triangle(out, corners, tone(fin, amount), row % 3 === 2 ? 0.077 : 0.035);
      }
    }
  }
}

function annex(out, tier) {
  const cols = tier === 'master' ? 32 : tier === 'district' ? 19 : 9;
  const rows = tier === 'master' ? 9 : tier === 'district' ? 6 : 3;
  cladding(out, cols, rows);
  for (let col = 0; col < cols; col++) {
    const a = col / cols;
    const b = (col + 1) / cols;
    const frontA = roofPoint(a);
    const frontB = roofPoint(b);
    const back = (p) => [p[0], 15.56, site.front.back];
    panel(out, 'roof', [frontA, frontB, back(frontB), back(frontA)].reverse(), gray);
    const bottomA = rearPoint(a, 0, 0.08);
    const bottomB = rearPoint(b, 0, 0.08);
    const bottom = (p) => [p[0], 0.28, rearDepth(p[0]) + 0.07];
    panel(
      out,
      'glass',
      [bottom(bottomB), bottom(bottomA), bottomA, bottomB],
      tone(glaze, 0.87 + (col % 6) * 0.037),
    );
    if (tier === 'skyline') continue;
    const left = [bottomA[0] - 0.032, bottomA[1], bottomA[2] - 0.09];
    const right = [bottomA[0] + 0.032, bottomA[1], bottomA[2] - 0.09];
    panel(
      out,
      'aluminum',
      [
        right,
        left,
        [left[0], 0.28, rearDepth(left[0]) + 0.055],
        [right[0], 0.28, rearDepth(right[0]) + 0.055],
      ],
      gutter,
    );
  }
  const back = site.front.back;
  for (const t of [0, 1]) {
    const [x, y, z] = roofPoint(t);
    const edge = [x, 0.28, rearDepth(x) + 0.04];
    const points = [edge, [x, 0.28, back], [x, 15.56, back], [x, y, z]];
    panelToward(out, 'aluminum', points, [t === 0 ? -1 : 1, 0, 0], tone(fin, 0.89));
  }
}

const model = (out, tier) => {
  walls(out, 'plaster', site.outline, site.foundationY, 0.29, shade);
  walls(out, 'plaster', site.studio, 0.28, 15.6, ivory);
  cap(out, site.studio, 15.6, gray);
  const sx = (site.front.right - site.front.left) / 47,
    sz = (site.front.z - site.front.back) / 27;
  const point = ([x, y, z]) => [site.front.left + (x + 24) * sx, y, site.front.z + (z - 25) * sz];
  const direction = ([x, y, z]) => normalize([x / sx, y, z / sz]);
  const fitted = {
    addQuad(slot, mat, p, n, uv, c) {
      out.addQuad(slot, mat, p.map(point), direction(n), uv, c);
    },
    addTriangle(slot, mat, p, n, uv, c) {
      out.addTriangle(slot, mat, p.map(point), direction(n), uv, c);
    },
    addConvexPolygon(slot, mat, p, n, uv, c) {
      out.addConvexPolygon(slot, mat, p.map(point), direction(n), uv, c);
    },
  };
  studio(fitted, tier);
  annex(out, tier);
};

export const buildMaster = (out) => model(out, 'master');
export const buildDistrict = (out) => model(out, 'district');
export const buildSkyline = (out) => model(out, 'skyline');
