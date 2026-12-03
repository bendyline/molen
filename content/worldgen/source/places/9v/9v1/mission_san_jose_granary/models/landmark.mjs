import { readFileSync } from 'node:fs';
import {
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  main: surface('wall', 'stone_limestone_weathered', 0.96),
  blocks: surface('wall', 'stone_limestone_raw', 0.94),
  plaster: surface('roof', 'plaster_lime', 0.94),
  wood: surface('door', 'wood_plain', 0.91),
  iron: surface('trim', 'metal_painted', 0.71, 0.25),
  dark: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'granary-window-depth',
    roughness: 0.85,
  },
};

const {
  axis: [U, V],
  outline,
} = JSON.parse(readFileSync(new URL('../shelter-plan.json', import.meta.url), 'utf8'));
const world = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
const pt = (x, y, z) => world([x, y, z]);
const colors = palette({
  stone: '86796a',
  mortar: 'bcac90',
  warm: 'ad9271',
  grey: '77746a',
  white: 'd8cdb5',
  roof: 'e0dacb',
  repair: 'b3a58f',
  oak: '503829',
  panel: '65503a',
  iron: '474138',
  dark: '262622',
});
const tint = (a, b, amount) => a.map((v, i) => mix(v, b[i], amount));
const bottom = -0.36;
const wallTop = 6.26;
const width = Math.abs(outline[0][0]);
const south = Math.max(outline[0][1], outline[1][1]);
const north = Math.min(outline[5][1], outline[7][1]);
const roofs = [0, 12, 22, 32];

function noise(i, j, k) {
  let n = Math.imul(i + 13, 7877) ^ Math.imul(j + 179, 11701) ^ Math.imul(k + 397, 42443);
  n = Math.imul(n ^ (n >>> 16), 0x7feb352d);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

const quad = (o, slot, points, normal, color) =>
  face(o, slot, points.map(world), world(normal), color);
const vertical = (o, slot, project, a, b, lo, hi, d, normal, color) =>
  face(
    o,
    slot,
    [project(a, lo, d), project(b, lo, d), project(b, hi, d), project(a, hi, d)],
    world(normal),
    color,
  );

function rubble(o, project, a, b, lo, hi, depth, normal, lod, seed) {
  vertical(o, 'main', project, a, b, lo, hi, depth, normal, lod < 2 ? colors.stone : colors.mortar);
  if (lod < 2) return;
  const small = lod === 3;
  const rows = Math.ceil((hi - lo) / (small ? 0.25 : 0.46));
  const count = Math.ceil((b - a) / (small ? 0.34 : 0.73));
  for (let j = 0; j < rows; j++) {
    const course = (r) => (r > 0 && r < rows ? r + (noise(r, 119, seed) - 0.5) * 0.65 : r);
    const y0 = mix(lo, hi, course(j) / rows);
    const y1 = mix(lo, hi, course(j + 1) / rows);
    for (let i = 0; i < count; i++) {
      const kick = (k) => (k > 0 && k < count ? (noise(k, j, seed + 8) - 0.5) * 0.72 : 0);
      const l = mix(a, b, (i + kick(i)) / count);
      const r = mix(a, b, (i + 1 + kick(i + 1)) / count);
      const joint = Math.min(0.021, (r - l) * 0.1, (y1 - y0) * 0.12);
      const chamfer = Math.min(0.075, (r - l) * 0.22, (y1 - y0) * 0.24);
      const d = depth + 0.012 + 0.023 * noise(i, j, seed + 22);
      const color = tint(
        colors.stone,
        noise(i, j, seed) > 0.46 ? colors.warm : colors.grey,
        0.2 + noise(i, j, seed + 2) * 0.62,
      );
      if (!small) {
        vertical(
          o,
          'blocks',
          project,
          l + joint,
          r - joint,
          y0 + joint,
          y1 - joint,
          d,
          normal,
          color,
        );
        continue;
      }
      const tilt = chamfer * (noise(i, j, seed + 17) - 0.5);
      const points = [
        [l + chamfer, y0 + joint + Math.max(0, tilt)],
        [r - chamfer * 0.62, y0 + joint + Math.max(0, -tilt)],
        [r - joint, y0 + chamfer],
        [r - joint, y1 - chamfer * 0.82],
        [r - chamfer, y1 - joint - Math.max(0, tilt)],
        [l + chamfer * 0.62, y1 - joint - Math.max(0, -tilt)],
        [l + joint, y1 - chamfer],
        [l + joint, y0 + chamfer * 0.94],
      ];
      face(
        o,
        'blocks',
        points.map(([t, y]) => project(t, y, d)),
        world(normal),
        color,
      );
    }
  }
}

function westOpenings() {
  return [
    ...[12.55, 3.8, -4.35, -12.15].map((z) => [z - 0.36, z + 0.36, 4.34, 5.01, 'dark']),
    [8.76, 9.84, 0.13, 1.92, 'wood'],
    [3.0, 4.48, 0.14, 2.13, 'wood'],
    [-12.35, -11.54, 0.56, 1.68, 'grille'],
  ];
}

function wallBays(o, sign, openings, lod) {
  const normal = [sign, 0, 0];
  const p = (z, y, d = 0) => pt((width + d) * sign, y, z);
  const yBreaks = [
    ...new Set([bottom, wallTop, ...openings.flatMap((open) => open.slice(2, 4))]),
  ].sort((a, b) => a - b);
  for (const [i, y] of yBreaks.slice(0, -1).entries()) {
    const top = yBreaks[i + 1];
    const holes = openings
      .filter((row) => row[2] <= y && row[3] >= top)
      .sort((a, b) => a[0] - b[0]);
    let start = south;
    for (const [k, [left, right]] of [...holes, [north, north]].entries()) {
      if (left - start > 0.004)
        rubble(o, p, start, left, y, top, 0, normal, lod, 7 * i + k + 91 * sign);
      start = right;
    }
  }
  for (const [a, b, y, top, kind] of openings) {
    const depth = kind === 'wood' ? -0.33 : -0.38;
    const corners = [
      [a, y],
      [b, y],
      [b, top],
      [a, top],
    ];
    const normals = [
      [0, 1, 0],
      [0, 0, -1],
      [0, -1, 0],
      [0, 0, 1],
    ];
    for (const [i, corner] of corners.entries()) {
      const other = corners[(i + 1) % 4];
      face(
        o,
        'main',
        [p(...corner), p(...other), p(...other, depth - 0.018), p(...corner, depth - 0.018)],
        world(normals[i]),
        colors.grey,
      );
    }
    const slatCount = kind === 'wood' && lod >= 2 ? Math.ceil((b - a) / 0.17) : 1;
    for (let i = 0; i < slatCount; i++) {
      const l = mix(a, b, i / slatCount);
      const r = mix(a, b, (i + 1) / slatCount);
      vertical(
        o,
        kind === 'wood' ? 'wood' : 'dark',
        p,
        l,
        r,
        y,
        top,
        depth,
        normal,
        kind === 'wood' ? tint(colors.oak, colors.panel, noise(i, 0, 7) * 0.65) : colors.dark,
      );
    }
    if (kind === 'grille' && lod >= 1) {
      for (const f of [0.2, 0.5, 0.8]) {
        const z = mix(a, b, f);
        vertical(o, 'iron', p, z - 0.014, z + 0.014, y, top, -0.12, normal, colors.iron);
      }
      for (const f of [0.29, 0.57, 0.82]) {
        const h = mix(y, top, f);
        vertical(o, 'iron', p, a, b, h - 0.014, h + 0.014, -0.122, normal, colors.iron);
      }
    }
    const lintel = kind === 'wood' ? 'wood' : 'blocks';
    vertical(
      o,
      lintel,
      p,
      a - 0.1,
      b + 0.1,
      top,
      top + 0.12,
      0.039,
      normal,
      kind === 'wood' ? colors.oak : colors.repair,
    );
    if (lod === 3 && kind === 'wood') {
      for (const f of [0.22, 0.43]) {
        const h = mix(y, top, f);
        vertical(
          o,
          'wood',
          p,
          a + 0.052,
          b - 0.052,
          h,
          h + 0.09,
          depth + 0.025,
          normal,
          colors.panel,
        );
      }
    }
  }
}

function prism(o, slot, profile, z0, z1, color) {
  const triangles = earcut(profile.flat());
  for (const [z, sign] of [
    [z0, -1],
    [z1, 1],
  ]) {
    for (let i = 0; i < triangles.length; i += 3) {
      quad(
        o,
        slot,
        triangles.slice(i, i + 3).map((k) => [...profile[k], z]),
        [0, 0, sign],
        color,
      );
    }
  }
  for (const [i, [x, y]] of profile.entries()) {
    const [u, v] = profile[(i + 1) % profile.length];
    quad(
      o,
      slot,
      [
        [x, y, z0],
        [u, v, z0],
        [u, v, z1],
        [x, y, z1],
      ],
      [v - y, x - u, 0],
      color,
    );
  }
}

function solidButtress(o, z, wide, projection, rise, lod, seed) {
  const base = width - 0.035;
  const x = base + projection;
  const details = [
    [base, bottom],
    [x, bottom],
    [x, 0.88],
    [base + 0.86 * projection, 1.09],
    [base + 0.33 * projection, rise - 0.52],
    [base + 0.28 * projection, rise],
    [base, rise],
  ];
  prism(o, 'main', details, z - wide / 2, z + wide / 2, tint(colors.stone, colors.grey, 0.18));
  if (lod < 2) return;
  const toe = (u, y, d = 0) => pt(x + d, y, z + u);
  rubble(o, toe, -wide * 0.49, wide * 0.49, 0.0, 0.84, 0.008, [1, 0, 0], lod, seed);
  const top = (h) =>
    h <= 0.86 ? x : mix(x - 0.03, base + 0.22 * projection, (h - 0.86) / (rise - 0.78));
  const courses = 1 + Math.ceil(rise / (lod === 3 ? 0.32 : 0.55));
  for (let i = 0; i < courses; i++) {
    const y = mix(0.05, rise - 0.19, i / courses);
    const h = mix(0.05, rise - 0.19, (i + 0.91) / courses);
    const r = Math.min(top(y), top(h)) - 0.19;
    if (r < base + 0.08) continue;
    for (const side of [-1, 1]) {
      const p = (x, y, d = 0) => pt(x, y, z + (wide * 0.5 + d) * side);
      rubble(o, p, width + 0.025, r, y, h, 0.012, [0, 0, side], lod, seed + 2 * i);
    }
  }
}

function flyer(o, z, wide, depth, level, lod, seed) {
  const root = -width + 0.035;
  const base = root - depth;
  prism(
    o,
    'main',
    [
      [base - 0.23, bottom],
      [base + 0.91, bottom],
      [base + 0.91, 1.13],
      [base - 0.23, 1.13],
    ],
    z - wide * 0.68,
    z + wide * 0.68,
    colors.warm,
  );
  const segments = [5, 8, 12, 16][lod];
  if (lod >= 2) {
    const outer = (u, y, d = 0) => pt(base - 0.23 - d, y, z + u);
    rubble(o, outer, -wide * 0.65, wide * 0.65, 0, 1.105, 0.008, [-1, 0, 0], lod, seed);
    for (const side of [-1, 1]) {
      const wing = (x, y, d = 0) => pt(x, y, z + (wide * 0.68 + d) * side);
      rubble(o, wing, base - 0.2, base + 0.88, 0, 1.1, 0.01, [0, 0, side], lod, seed + side);
    }
  }
  const trace = (t, outer) => {
    const x = mix(root, base + 0.1, t);
    const y = level - (level - 0.84) * Math.pow(t, 1.57) + Math.sin(Math.PI * t) * 0.18;
    return [x, y - (outer ? 0 : 0.65 + 0.14 * t)];
  };
  for (let i = 0; i < segments; i++) {
    const t = i / segments;
    const u = (i + 1) / segments;
    const a = trace(t, true);
    const b = trace(u, true);
    const c = trace(u, false);
    const d = trace(t, false);
    const tintStone = tint(
      colors.stone,
      noise(i, seed, 64) < 0.45 ? colors.grey : colors.warm,
      lod === 0 ? 0.2 : 0.18 + 0.46 * noise(i, seed, 67),
    );
    for (const side of [-1, 1]) {
      const v = z + wide * 0.5 * side;
      quad(
        o,
        'main',
        [a, b, c, d].map(([x, y]) => [x, y, v]),
        [0, 0, side],
        lod >= 2 ? colors.mortar : tintStone,
      );
      if (lod >= 2) {
        const left = t + (u - t) * 0.08;
        const right = u - (u - t) * 0.08;
        const wedge = [
          trace(left, true),
          trace(right, true),
          trace(right, false),
          trace(left, false),
        ].map(([x, y], k) => [
          x,
          y + (k < 2 ? -0.036 : 0.019),
          v + side * (0.028 + noise(i, 17, seed) * 0.025),
        ]);
        quad(o, 'blocks', wedge, [0, 0, side], tintStone);
      }
    }
    quad(
      o,
      'main',
      [
        [...a, z - wide / 2],
        [...b, z - wide / 2],
        [...b, z + wide / 2],
        [...a, z + wide / 2],
      ],
      [0, 1, 0],
      tintStone,
    );
    quad(
      o,
      'main',
      [
        [...c, z - wide / 2],
        [...d, z - wide / 2],
        [...d, z + wide / 2],
        [...c, z + wide / 2],
      ],
      [0, -1, 0],
      tint(colors.grey, tintStone, 0.31),
    );
  }
  prism(
    o,
    'main',
    [
      [root - 0.29, level - 0.83],
      [root + 0.075, level - 0.83],
      [root + 0.075, level + 0.18],
      [root - 0.29, level + 0.18],
    ],
    z - wide * 0.59,
    z + wide * 0.59,
    colors.repair,
  );
}

function roof(o, lod) {
  const segments = roofs[lod] || 6;
  const edge = width - 0.32;
  const y = (x) => 6.14 + 0.87 * Math.sqrt(Math.max(0, 1 - Math.pow(x / edge, 2)));
  for (let i = 0; i < segments; i++) {
    const l = mix(-edge, edge, i / segments);
    const r = mix(-edge, edge, (i + 1) / segments);
    const a = y(l);
    const b = y(r);
    const color = tint(colors.roof, colors.repair, 0.1 + 0.08 * (i / segments));
    quad(
      o,
      'plaster',
      [
        [l, a, south],
        [r, b, south],
        [r, b, north],
        [l, a, north],
      ],
      [0, 1, 0],
      color,
    );
    if (Math.max(a, b) < wallTop + 0.001) continue;
    for (const [z, sign] of [
      [south, -1],
      [north, 1],
    ]) {
      if (a < wallTop || b < wallTop) {
        const join = mix(l, r, (wallTop - a) / (b - a));
        const [x, h] = a > b ? [l, a] : [r, b];
        quad(
          o,
          'main',
          [
            [x, wallTop, z],
            [join, wallTop, z],
            [x, h, z],
          ],
          [0, 0, sign],
          colors.repair,
        );
      } else {
        const profile = [
          [l, wallTop, z],
          [r, wallTop, z],
          [r, b, z],
          [l, a, z],
        ];
        quad(o, 'main', profile, [0, 0, sign], colors.repair);
      }
    }
  }
  for (const side of [-1, 1]) {
    const x = side * width;
    const inner = side * (edge - 0.17);
    quad(
      o,
      'main',
      [
        [x, wallTop, south],
        [inner, wallTop, south],
        [inner, wallTop, north],
        [x, wallTop, north],
      ],
      [0, 1, 0],
      colors.mortar,
    );
  }
  if (lod > 0) {
    prism(
      o,
      'main',
      [
        [2.94, 6.34],
        [3.55, 6.34],
        [3.55, 7.29],
        [2.94, 7.29],
      ],
      5.69,
      6.4,
      colors.stone,
    );
    prism(
      o,
      'blocks',
      [
        [2.88, 7.26],
        [3.61, 7.26],
        [3.61, 7.4],
        [2.88, 7.4],
      ],
      5.64,
      6.45,
      colors.grey,
    );
  }
}

function make(o, lod) {
  wallBays(o, 1, westOpenings(), lod);
  wallBays(
    o,
    -1,
    [
      ...[11.8, 3.5, -4.7, -12.4].map((z) => [z - 0.29, z + 0.29, 4.41, 5.0, 'dark']),
      [9.22, 10.34, 0.15, 2.05, 'wood'],
      [-10.45, -9.24, 0.11, 2.12, 'wood'],
    ],
    lod,
  );
  for (const [z, sign] of [
    [south, -1],
    [north, 1],
  ]) {
    const p = (x, y, d = 0) => pt(x, y, z + sign * d);
    rubble(o, p, -width, width, bottom, wallTop, 0, [0, 0, sign], lod, 113 + sign);
  }
  const battered = [
    [15.96, 1.39, 2.36, 5.83],
    [10.46, 0.88, 1.48, 5.38],
    [0.19, 1.42, 2.03, 5.42],
    [-7.12, 1.14, 1.82, 5.58],
    [-15.04, 1.41, 2.14, 5.27],
  ];
  for (const [i, [z, w, d, h]] of battered.entries())
    solidButtress(o, z, w, d, h, lod, 311 + i * 9);
  for (const [i, z] of [10.4, 3.3, -3.8, -10.9].entries())
    flyer(o, z, 1.19, i === 0 ? 2.7 : 2.96, 4.58 + 0.12 * (i % 2), lod, i * 13);
  roof(o, lod);
}

export const buildSkyline = (out) => make(out, 0);
export const buildDistrict = (out) => make(out, 1);
export const buildStreet = (out) => make(out, 2);
export const buildCloseup = (out) => make(out, 3);
export const buildMaster = buildCloseup;
