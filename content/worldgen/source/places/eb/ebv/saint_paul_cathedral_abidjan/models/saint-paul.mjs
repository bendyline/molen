/** A white inclined concrete cross and seven stays lift the fan-shaped sanctuary. */
import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { graph: 'concrete_plain', slot: 'wall', roughness: 0.85, metallic: 0 },
  base: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.88, metallic: 0 },
  roof: { graph: 'metal_painted', slot: 'roof', roughness: 0.61, metallic: 0.1 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.51, metallic: 0.22 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.26, metallic: 0.12 },
};
const white = [0.802, 0.785, 0.727],
  light = [0.865, 0.856, 0.803],
  shaded = [0.592, 0.587, 0.542];
const blue = [0.223, 0.34, 0.403],
  glass = [0.127, 0.237, 0.258],
  paving = [0.596, 0.534, 0.438];
const tint = (rgb, m) => rgb.map((x) => x * m);
const face = (out, slot, pts, c) => quad(out, slot, pts, normalFor(...pts.slice(0, 3)), c);
const tri = (out, slot, pts, c) =>
  out.addTriangle(
    slot,
    'palette:#ffffff',
    pts,
    normalFor(...pts),
    [
      [0, 0],
      [1, 0],
      [0.5, 1],
    ],
    c,
  );
const frontY = 9.12,
  floor = 0.52;

function front(x, y, offset = 0) {
  return [x, y, 31.6 - 13.8 * (x / 41) * (x / 41) + offset];
}

function body(out, tier) {
  const n = tier === 'master' ? 32 : tier === 'district' ? 20 : 11;
  const span = Array.from({ length: n + 1 }, (_, i) => front(-41 + (82 * i) / n, frontY));
  const rear = [0, 21.8, -42.3];
  for (let i = 0; i < n; i++) {
    const x = span[i][0],
      x1 = span[i + 1][0];
    const shape = 0.93 + (i % 3) * 0.024;
    const a = front(x, frontY),
      b = front(x1, frontY);
    const middle = (u) => [
      u * 0.51,
      22.8 - 4.94 * (u / 41) * (u / 41),
      -12.8 + 5.2 * (u / 41) * (u / 41),
    ];
    const c = middle(x1),
      d = middle(x);
    face(out, 'roof', [a, b, c, d], tint(blue, shape));
    tri(out, 'roof', [d, c, rear], tint(blue, shape * 0.93));
    face(out, 'stone', [front(x, frontY - 0.65), front(x1, frontY - 0.65), b, a], light);

    const low = x < -17 || x1 > 17;
    const slot = low ? 'stone' : 'glass';
    const shade = low ? tint(white, 0.94 + (i % 5) * 0.016) : tint(glass, 0.86 + (i % 5) * 0.057);
    face(
      out,
      slot,
      [
        front(x, floor, -0.17),
        front(x1, floor, -0.17),
        front(x1, frontY - 0.65, -0.17),
        front(x, frontY - 0.65, -0.17),
      ],
      shade,
    );
    if (tier === 'skyline' || low) continue;
    const u = (x + x1) * 0.5;
    face(
      out,
      'steel',
      [
        front(u - 0.08, 0.52, 0.04),
        front(u + 0.08, 0.52, 0.04),
        front(u + 0.08, 8.47, 0.04),
        front(u - 0.08, 8.47, 0.04),
      ],
      tint(white, 0.62),
    );
    if (i % 2 === 0)
      face(
        out,
        'steel',
        [front(x, 2.4, 0.04), front(x1, 2.4, 0.04), front(x1, 2.49, 0.04), front(x, 2.49, 0.04)],
        shaded,
      );
  }
  for (const sign of [-1, 1]) {
    const pts = [[sign * 41, frontY, 17.8], [sign * 20.91, 17.86, -7.6], rear];
    for (let i = 0; i < 2; i++) {
      const a = pts[i],
        b = pts[i + 1];
      const vertices = [[a[0], floor, a[2]], [b[0], floor, b[2]], b, a];
      face(out, 'stone', sign === 1 ? vertices : vertices.reverse(), tint(white, 0.91 + i * 0.04));
      if (tier === 'skyline') continue;
      const left = sign === 1 ? a : b,
        right = sign === 1 ? b : a;
      const cols = tier === 'master' ? 14 : 8;
      for (let k = 1; k < cols; k++) {
        const t = (k + 0.5) / cols;
        const point = (u, y) => {
          const dx = right[0] - left[0],
            dz = right[2] - left[2],
            len = Math.hypot(dx, dz);
          return [left[0] + dx * u - (dz * 0.08) / len, y, left[2] + dz * u + (dx * 0.08) / len];
        };
        const y = 3.7 + 2.7 * (k % 3) * 0.21;
        const c = tint(k % 4 === 0 ? [0.207, 0.347, 0.424] : glass, 0.91 + (k % 6) * 0.047);
        const u = t - 0.15 / cols,
          v = t + 0.18 / cols;
        face(out, 'glass', [point(u, y), point(v, y), point(v, y + 2.92), point(u, y + 2.92)], c);
      }
    }
  }
}

function ring(x, y, z, w, d) {
  return [
    [x - w, y, z + d],
    [x + w, y, z + d],
    [x + w, y, z - d],
    [x - w, y, z - d],
  ];
}

function pylon(out, tier) {
  const axisShift = site.pylonFeet[0][2] + 46.5;
  const shifted = ([x, y, z, w, d]) => [x + 0.3, y, z + axisShift, w, d];
  const stem = [
    [0, 10.1, -47.5, 3.05, 3.72],
    [0, 23.9, -48.6, 2.51, 2.88],
    [0, 38.5, -47.8, 1.92, 2.24],
    [0, 52.2, -44.1, 1.45, 1.72],
    [0, 63.5, -40.5, 1.17, 1.4],
    [0, 70, -39.45, 0.94, 1.16],
  ];
  loft(
    out,
    'stone',
    [site.pylonFeet[0], ...stem.map(shifted)].map((r) => ring(...r)),
    light,
  );
  const arms = [
    [0.48, 37, -48.2, 1.71, 1.53],
    [4.4, 42.1, -46.6, 1.64, 1.45],
    [9.4, 48.0, -43.1, 1.53, 1.26],
    [13.8, 52.8, -39.55, 1.18, 1.17],
    [16.5, 54.3, -37.15, 0.85, 1.12],
  ];
  for (const s of [-1, 1]) {
    loft(
      out,
      'stone',
      arms.map(([x, y, z, w, d]) => ring(...shifted([s * x, y, z, w, d]))),
      tint(white, s === 1 ? 1 : 0.95),
    );
    const sweep = [
      site.pylonFeet[s === -1 ? 1 : 2],
      [s * 10.1, 6.5, -73.1, 1.2, 1.55],
      [s * 8.2, 16.8, -68.8, 1.18, 1.44],
      [s * 4.2 + 0.3, 27.6, -61.9, 0.93, 1.11],
      [s * 1.7 + 0.3, 38.4, -47.6 + axisShift, 0.63, 0.85],
    ];
    loft(
      out,
      'stone',
      sweep.map((r) => ring(...r)),
      white,
    );
  }
  const n = tier === 'master' ? 6 : tier === 'district' ? 5 : 4;
  for (let i = 0; i < 7; i++) {
    const u = -39.4 + (78.8 * i) / 6,
      q = (u / 41) * (u / 41),
      t = 0.22 + 0.06 * Math.abs(i - 3);
    const edge = front(u, frontY);
    const mid = [u * 0.51, 22.8 - 4.94 * q, -12.8 + 5.2 * q];
    const finish = edge.map(
      (value, axis) => value + (mid[axis] - value) * t + (axis === 1 ? 0.12 : 0),
    );
    const start = [0.3 + (i - 3) * 0.34, 58.6 + Math.abs(3 - i) * 0.65, -41.73 + axisShift];
    const radius = tier === 'skyline' ? 0.115 : 0.074;
    tube(out, 'steel', start, finish, radius, tint(shaded, 0.58), n);
  }
}

function deck(out, tier) {
  const vertices =
    tier === 'skyline' ? site.coarseSamples.map((i) => site.foundation[i]) : site.foundation;
  for (let i = 0; i < vertices.length; i++) {
    const a = vertices[i],
      b = vertices[(i + 1) % vertices.length];
    face(out, 'base', [a, [a[0], floor, a[2]], [b[0], floor, b[2]], b], paving);
  }
  const indices = earcut(site.outline.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const p = indices.slice(i, i + 3).map((j) => [site.outline[j][0], floor, site.outline[j][1]]);
    out.addTriangle(
      'base',
      'palette:#ffffff',
      p,
      [0, 1, 0],
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      paving,
    );
  }
  for (let i = 0; i < site.steps.length - 1; i++) {
    const near = site.steps[i],
      far = site.steps[i + 1];
    for (let j = 0; j < near.length - 1; j++) {
      const a = near[j],
        b = near[j + 1];
      const c = [far[j][0], a[1], far[j][2]],
        d = [far[j + 1][0], b[1], far[j + 1][2]];
      face(out, 'base', [a, c, d, b], tint(paving, 1.08));
      const bottom = i === site.steps.length - 2 ? 0.37 : 0;
      const lowC = [c[0], far[j][1] - bottom, c[2]];
      const lowD = [d[0], far[j + 1][1] - bottom, d[2]];
      face(out, 'base', [lowC, lowD, d, c], paving);
    }
  }
}

function forecourt(out, tier) {
  deck(out, tier);
  if (tier === 'skyline') return;
  for (const x of [-28, -16, 16, 28]) {
    beam(
      out,
      'stone',
      front(x, floor + 0.1, 1.05),
      front(x * 0.97, frontY - 1.25, 1.0),
      0.53,
      0.6,
      light,
    );
  }
  for (const x of [-23.9, 23.9]) {
    const crossTint = tint(glass, 0.75);
    face(
      out,
      'glass',
      [
        front(x - 0.41, 3.1, -0.045),
        front(x + 0.41, 3.1, -0.045),
        front(x + 0.41, 7.82, -0.045),
        front(x - 0.41, 7.82, -0.045),
      ],
      crossTint,
    );
    for (let j = 0; j < 6; j++) {
      const a = x - 2.8 + (5.6 * j) / 6,
        b = x - 2.8 + (5.6 * (j + 1)) / 6;
      face(
        out,
        'glass',
        [
          front(a, 5.74, -0.035),
          front(b, 5.74, -0.035),
          front(b, 6.23, -0.035),
          front(a, 6.23, -0.035),
        ],
        crossTint,
      );
    }
  }
  const y = 5.68;
  for (let i = 0; i < 12; i++) {
    const a = -19 + (38 * i) / 12,
      b = a + 38 / 12;
    const low = front(a, y + 0.58 * (1 - (a / 19) * (a / 19)), 2.13),
      hi = front(b, y + 0.58 * (1 - (b / 19) * (b / 19)), 2.13);
    const farA = front(a, y + 0.36, -0.14),
      farB = front(b, y + 0.36, -0.14);
    face(out, 'roof', [low, hi, farB, farA], tint(blue, 0.92 + (i % 3) * 0.055));
    face(
      out,
      'stone',
      [[low[0], low[1] - 0.27, low[2]], [hi[0], hi[1] - 0.27, hi[2]], hi, low],
      light,
    );
  }
}

function cathedral(out, tier) {
  forecourt(out, tier);
  body(out, tier);
  pylon(out, tier);
}
export const buildMaster = (out) => cathedral(out, 'master');
export const buildDistrict = (out) => cathedral(out, 'district');
export const buildSkyline = (out) => cathedral(out, 'skyline');
