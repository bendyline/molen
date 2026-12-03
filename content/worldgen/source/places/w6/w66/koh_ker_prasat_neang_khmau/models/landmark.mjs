import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.97 },
  roof: { slot: 'roof', graph: 'stone_sandstone_raw', roughness: 0.98 },
  stone: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.92 },
  plinth: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.98 },
  moss: {
    slot: 'trim',
    localRef: 'palette:#ffffff',
    name: 'dark-laterite-patina',
    roughness: 0.99,
  },
};

const { east, south } = site.axes;
const { base, core } = site.controls;
const grey = rgb('4b4942'),
  coal = rgb('333737'),
  oxide = rgb('5f5448');
const pale = rgb('8d8171'),
  tan = rgb('706352'),
  shadow = rgb('3e3830'),
  moss = rgb('626c3f');
const random = (i, j) =>
  (((Math.imul(i + 193, 1597334677) ^ Math.imul(j + 5, 3812015801)) >>> 0) % 8191) / 8190;
const tint = (c, t) => c.map((v) => Math.min(0.99, v * t));
const mix = (a, b, t) => a + (b - a) * t;
const xz = (x, z) => [east[0] * x + south[0] * z, east[1] * x + south[1] * z];
const at = (x, y, z) => {
  const p = xz(x, z);
  return [p[0], y, p[1]];
};
const rect = (a, b, c, d) =>
  [
    [a, c],
    [a, d],
    [b, d],
    [b, c],
  ].map((p) => xz(...p));
const edge = (points, i) => wallFace(points[i], points[(i + 1) % 4]);
const tower = rect(...core);
const sill = 1.04,
  shoulder = 7.06;
const platform = (inset) =>
  rect(base[0] + inset, base[1] - inset, base[2] + inset, base[3] - inset);
function stepFascia(out, f, a, b, y, h, d, c, slot = 'stone') {
  fbox(out, slot, f, a, b, y, y + h, -0.013, d, c);
}
function rectFace(out, slot, f, a, b, lo, hi, d, c) {
  quad4(out, slot, f.P(a, lo, d), f.P(b, lo, d), f.P(b, hi, d), f.P(a, hi, d), c);
}

function pedestal(o, level) {
  const out = withFootprintCaps(o);
  const bed = rect(-2.83, 2.83, -2.79, 2.79);
  const sections =
    level === 0
      ? [
          [0.0, -1.1, 0.35],
          [0.32, 0.35, 0.7],
          [0.5, 0.7, sill],
        ]
      : [
          [0.0, -1.1, 0.22],
          [0.13, 0.22, 0.34],
          [0.22, 0.34, 0.51],
          [0.33, 0.51, 0.68],
          [0.34, 0.68, 0.78],
          [0.44, 0.78, 0.918],
          [0.48, 0.918, sill],
        ];
  for (const [i, [inset, lo, hi]] of sections.entries()) {
    const c = tint(i % 2 ? pale : tan, 0.83 + random(i, 9) * 0.16);
    const ring = platform(inset);
    if (lo < 0.03) {
      extrude(out, 'plinth', ring, lo, 0.03, c);
      extrude(out, 'plinth', ring, 0.03, hi, c, { holes: [bed] });
    } else extrude(out, 'plinth', ring, lo, hi, c, { holes: [bed] });
  }
  const landings = platform(0.5);
  for (let j = 0; j < 4; j++) {
    const f = edge(landings, j);
    const m = f.length * 0.5,
      n = level === 0 ? 2 : 4;
    const bottom = site.controls.approachGrades[j],
      reach = j === 0 ? 1.73 : 1.05;
    for (let i = 0; i < n; i++) {
      const d0 = (i * reach) / n,
        d1 = ((i + 1) * reach) / n + 0.012;
      const y = mix(sill, bottom + 0.053, i / n);
      fbox(
        out,
        'plinth',
        f,
        m - 1.05,
        m + 1.05,
        bottom - 0.17,
        y,
        d0,
        d1,
        tint(pale, 0.76 + random(i, j) * 0.19),
      );
    }
    if (level === 0) continue;
    for (const k of [-1, 1]) {
      const x = m + k * 1.3;
      fbox(
        out,
        'plinth',
        f,
        x - 0.25,
        x + 0.25,
        bottom - 0.17,
        bottom + 0.41,
        0.012,
        reach + 0.03,
        tint(grey, 0.89),
      );
      fbox(
        out,
        'stone',
        f,
        x - 0.21,
        x + 0.21,
        bottom + 0.37,
        bottom + 0.62,
        0.015,
        reach * 0.68,
        tint(tan, 0.86),
      );
      fbox(
        out,
        'stone',
        f,
        x - 0.18,
        x + 0.18,
        bottom + 0.59,
        bottom + 0.8,
        0.01,
        reach * 0.44,
        tint(pale, 0.84),
      );
    }
    if (level < 2) continue;
    // Broken courses and joints on the visible outside of the original terrace.
    for (let k = 0; k < 10; k++) {
      const a = (k * f.length) / 10 + 0.08,
        b = ((k + 1) * f.length) / 10 - 0.075;
      if (a < m + 1.61 && b > m - 1.61) continue;
      const y = 0.54 + random(k, j) * 0.06;
      fbox(
        out,
        'plinth',
        f,
        a,
        b,
        y - 0.106,
        y + 0.033,
        -0.031,
        0.18 + random(k, j + 13) * 0.11,
        tint(k % 3 === 0 ? grey : tan, 0.85 + random(k, j + 7) * 0.19),
      );
    }
  }
  const f = edge(bed, 0),
    m = f.length * 0.5;
  for (let i = 0; i < 3; i++)
    fbox(
      out,
      'plinth',
      f,
      m - 0.65,
      m + 0.65,
      0.043,
      mix(sill, 0.16, (i + 1) / 3),
      -0.31 * (i + 1),
      -0.31 * i,
      tint(tan, 0.88 + i * 0.03),
    );
  const altar = rect(0.44, 1.51, -0.59, 0.57);
  extrude(out, 'plinth', altar, 0.035, 0.14, tan);
  extrude(out, 'stone', rect(0.54, 1.41, -0.48, 0.46), 0.14, 0.54, grey);
}

function dressedWall(out, f, j, level, a, b, y0, y1) {
  fbox(out, 'wall', f, a, b, y0, y1, -1.13, 0, tint(coal, 0.9 + random(j, 9) * 0.17));
  if (level < 2) return;
  const count = Math.max(1, Math.round((b - a) / (level === 3 ? 0.93 : 1.48)));
  const rows = Math.max(1, Math.round((y1 - y0) / (level === 3 ? 0.52 : 0.75)));
  for (let r = 0; r < rows; r++) {
    const y = mix(y0, y1, r / rows) + 0.016,
      z = mix(y0, y1, (r + 1) / rows) - 0.014;
    for (let k = 0; k < count; k++) {
      const left = a + ((b - a) * k) / count + 0.016,
        right = a + ((b - a) * (k + 1)) / count - 0.015;
      const rand = random(k + 11 * r, 19 + j * 13),
        d = 0.016 + rand * 0.034;
      const col = tint(
        r < 2 ? oxide : rand > 0.64 ? oxide : grey,
        0.87 + random(k + r * 31, j + 50) * 0.2,
      );
      if (level === 2) {
        rectFace(out, 'wall', f, left, right, y, z, d, col);
        continue;
      }
      const chamfer = 0.036;
      const P = (u, v, h) => f.P(u, v, h);
      const corners = [
          [left, y],
          [right, y],
          [right, z],
          [left, z],
        ],
        face = [
          [left + chamfer, y + chamfer],
          [right - chamfer, y + chamfer],
          [right - chamfer, z - chamfer],
          [left + chamfer, z - chamfer],
        ];
      quad4(out, 'wall', ...face.map(([x, y]) => P(x, y, d)), col);
      for (let i = 0; i < 4; i++) {
        const k = (i + 1) % 4;
        quad4(
          out,
          'wall',
          P(...corners[i], 0),
          P(...corners[k], 0),
          P(...face[k], d),
          P(...face[i], d),
          tint(col, 0.83),
        );
      }
      if (rand > 0.83) {
        const u = (left + right) * 0.5,
          v = y + (z - y) * 0.19;
        tri(
          out,
          'moss',
          P(u - 0.09, v, d + 0.002),
          P(u + 0.136, v + 0.011, d + 0.002),
          P(u + 0.073, v + 0.13, d + 0.002),
          tint(moss, 0.78),
        );
      }
    }
  }
}

const portal = { half: 1.05, top: 4.41 };
function doorway(out, f, j, level) {
  const u = f.length * 0.5,
    { half, top } = portal;
  const real = j === 0,
    col = real ? pale : tan;
  if (!real) {
    fbox(out, 'wall', f, u - half, u + half, sill + 0.08, top - 0.02, -0.005, 0.078, shadow);
    for (const k of [-1, 1]) {
      const x = u + k * 0.25;
      fbox(
        out,
        'stone',
        f,
        x - 0.13,
        x + 0.13,
        sill + 0.2,
        top - 0.12,
        0.067,
        0.106,
        tint(tan, 0.92),
      );
    }
  }
  for (const k of [-1, 1]) {
    const x = u + k * (half + 0.118);
    fbox(out, 'stone', f, x - 0.128, x + 0.128, sill, top + 0.049, -0.09, 0.193, tint(col, 0.95));
    if (level === 0) continue;
    const C = f.P(u + k * (half + 0.35), 0, 0.183);
    const rows = [
      [sill + 0.05, 0.154],
      [sill + 0.19, 0.175],
      [sill + 0.29, 0.151],
      [sill + 0.41, 0.126],
      [sill + 0.57, 0.119],
      [top - 0.44, 0.116],
      [top - 0.31, 0.125],
      [top - 0.23, 0.158],
      [top - 0.12, 0.169],
      [top, 0.151],
    ];
    const profile = (
      level === 1 ? rows.filter((_, i) => [0, 1, 3, 5, 8, 9].includes(i)) : rows
    ).map(([h, r]) => [h, r, r]);
    if (level > 1)
      for (let i = 0; i < (level === 3 ? 13 : 6); i++) {
        const h = mix(sill + 0.64, top - 0.47, i / (level === 3 ? 13 : 6));
        profile.push([h, 0.12, 0.12], [h + 0.024, 0.137, 0.137], [h + 0.053, 0.119, 0.119]);
      }
    profile.sort(([a], [b]) => a - b);
    lathe(out, 'stone', [C[0], C[2]], profile, 8, tint(col, 0.84 + random(j, k + 5) * 0.18));
    fbox(
      out,
      'stone',
      f,
      x - 0.193,
      x + 0.193,
      sill + 0.052,
      sill + 0.177,
      0.074,
      0.236,
      tint(col, 0.8),
    );
  }
  fbox(
    out,
    'stone',
    f,
    u - half - 0.39,
    u + half + 0.39,
    top - 0.031,
    top + 0.544,
    -0.129,
    0.287,
    tint(col, 0.98),
  );
  fbox(
    out,
    'stone',
    f,
    u - half - 0.45,
    u + half + 0.45,
    top + 0.535,
    top + 0.727,
    -0.087,
    0.325,
    tint(col, 0.85),
  );
  if (level === 0) return;
  for (const k of [-1, 1]) {
    const x = u + k * (half + 0.72);
    fbox(
      out,
      'wall',
      f,
      x - 0.195,
      x + 0.195,
      sill + 0.51,
      shoulder - 0.689,
      -0.09,
      0.221,
      tint(grey, 1.02),
    );
    stepFascia(out, f, x - 0.31, x + 0.31, top + 0.22, 0.31, 0.31, tint(coal, 1.28), 'wall');
    stepFascia(out, f, x - 0.34, x + 0.34, top + 0.53, 0.17, 0.41, grey, 'wall');
  }
  const m = u,
    y = top + 0.782;
  const topPoints = [
    [m - 1.91, y],
    [m - 1.44, y + 0.24],
    [m - 0.64, y + 0.73],
    [m, y + 0.86],
    [m + 0.64, y + 0.73],
    [m + 1.44, y + 0.24],
    [m + 1.91, y],
  ];
  for (let i = 1; i < topPoints.length; i++) {
    const [a, lo] = topPoints[i - 1],
      [b, hi] = topPoints[i];
    quad4(
      out,
      'stone',
      f.P(a, lo, 0.231),
      f.P(b, hi, 0.231),
      f.P(b, hi + 0.11, 0.345),
      f.P(a, lo + 0.11, 0.345),
      tint(tan, 0.96),
    );
  }
  if (level < 2) return;
  const count = level === 3 ? 17 : 8;
  for (let i = 0; i < count; i++) {
    const z = (i - (count - 1) * 0.5) / (count - 1),
      x = u + z * 2.54,
      h = top + 0.19 + Math.cos(z * Math.PI * 2) * 0.1;
    const W = level === 3 ? 0.063 : 0.079;
    const point = (u, y, n = 0.303) => f.P(x + u, h + y, n);
    quad4(
      out,
      'stone',
      point(-W, 0),
      point(0, -0.091),
      point(W, 0),
      point(0, 0.095),
      tint(col, 0.69 + random(i, j) * 0.19),
    );
    if (real && level === 3)
      tri(
        out,
        'stone',
        point(-W * 0.68, 0.054, 0.317),
        point(W * 0.89, 0.055, 0.315),
        point(0.023, 0.136, 0.316),
        tint(col, 1.09),
      );
  }
}

function sanctuary(out, level) {
  for (let j = 0; j < 4; j++) {
    const f = edge(tower, j),
      u = f.length * 0.5,
      l = u - portal.half,
      r = u + portal.half;
    if (j === 0) {
      dressedWall(out, f, j, level, 0, l, sill, shoulder);
      dressedWall(out, f, j + 7, level, r, f.length, sill, shoulder);
      dressedWall(out, f, j + 11, level, l, r, portal.top, shoulder);
    } else dressedWall(out, f, j, level, 0, f.length, sill, shoulder);
    if (level > 0 || j === 0) doorway(out, f, j, level);
    const runs =
      j === 0
        ? [
            [0, l - 0.03],
            [r + 0.03, f.length],
          ]
        : [[0, f.length]];
    for (const [a, b] of runs) {
      const bands =
        level < 2
          ? [
              [0.07, 0.19, 0.25],
              [0.29, 0.11, 0.21],
            ]
          : [
              [0.07, 0.13, 0.25],
              [0.205, 0.093, 0.17],
              [0.301, 0.082, 0.22],
              [0.405, 0.069, 0.15],
            ];
      for (const [y, h, d] of bands)
        stepFascia(out, f, a, b, sill + y, h, d, tint(oxide, 0.85 + y * 0.17), 'wall');
    }
    const shoulderDetail =
      level < 2
        ? [[0.206, 0.107, 0.235]]
        : [
            [0.286, 0.072, 0.146],
            [0.215, 0.071, 0.265],
            [0.144, 0.059, 0.209],
            [0.086, 0.091, 0.321],
          ];
    for (const [y, h, d] of shoulderDetail)
      stepFascia(
        out,
        f,
        -0.047,
        f.length + 0.047,
        shoulder - y,
        h,
        d,
        tint(oxide, 0.8 + y * 0.65),
        'roof',
      );
  }
}

const tierProfiles = [
  [7.02, 0.992, 0.866, 8.42],
  [8.42, 0.779, 0.694, 9.72],
  [9.72, 0.605, 0.514, 10.92],
  [10.92, 0.448, 0.347, 12.02],
];
const footprint = (f) => rect(core[0] * f, core[1] * f, core[2] * f, core[3] * f);
function roofMasonry(out, level) {
  const n = level === 3 ? 7 : level === 2 ? 4 : 1;
  const rows = tierProfiles.flatMap(([lo, a, b, hi]) => {
    const f = (t, s) => [mix(lo, hi, t), s];
    return level < 2
      ? [f(0, a), f(0.76, b + 0.018), f(1, b)]
      : [
          f(0, a),
          f(0.21, mix(a, b, 0.42)),
          f(0.37, mix(a, b, 0.57)),
          f(0.59, b + 0.021),
          f(0.74, b + 0.011),
          f(0.82, b + 0.035),
          f(0.89, b + 0.038),
          f(1, b),
        ];
  });
  const rings = rows.map(([y, s], i) => {
    const corners = footprint(s);
    return corners.flatMap((a, j) => {
      const b = corners[(j + 1) % 4];
      return Array.from({ length: n }, (_, k) => {
        const ratio = k / n,
          q = j * n + k;
        const grit = level < 2 ? 0 : (random(q, i + 7) - 0.5) * 0.019;
        // Y is shared by adjoining courses, so the exposed shoulder has no gaps.
        const lift = i === rows.length - 1 ? (random(q, 61) - 0.5) * 0.25 : 0;
        return [mix(a[0], b[0], ratio) * (1 + grit), y + lift, mix(a[1], b[1], ratio) * (1 + grit)];
      });
    });
  });
  const size = rings[0].length;
  for (let i = 1; i < rings.length; i++)
    for (let j = 0; j < size; j++) {
      const k = (j + 1) % size;
      const [a, b, c, d] = [rings[i - 1][j], rings[i - 1][k], rings[i][k], rings[i][j]];
      const shade = random(j + 47, i + 9),
        color = tint(shade > 0.77 ? oxide : grey, 0.83 + shade * 0.19);
      if (level < 2 && i < rings.length - 1) quad4(out, 'roof', a, b, c, d, color);
      else {
        tri(out, 'roof', a, b, c, color);
        tri(out, 'roof', a, c, d, color);
      }
    }
  const rim = rings.at(-1),
    center = at(0.13, 11.89, 0.11);
  for (let j = 0; j < size; j++) {
    tri(out, 'roof', rim[j], rim[(j + 1) % size], center, tint(grey, 0.74 + random(j, 64) * 0.21));
  }
}
function crown(out, level) {
  roofMasonry(out, level);
  for (const [i, [, , s, y]] of tierProfiles.entries()) {
    if (level === 0 || i === 3) continue;
    const corner = core[1] * s * 0.942;
    for (let j = 0; j < 4; j++) {
      const x = j < 2 ? -corner : corner,
        z = j % 2 === 0 ? -corner : corner;
      const size = 0.31 - i * 0.055;
      antefix(out, level, y - 0.081, x, z, i * 4 + j, size);
      if (level >= 2) {
        const f = edge(footprint(s), j),
          m = f.length * 0.5;
        stepFascia(out, f, m - 0.36, m + 0.36, y - 0.27, 0.26, 0.16, coal, 'roof');
        stepFascia(out, f, m - 0.28, m + 0.28, y - 0.002, 0.19, 0.11, grey, 'roof');
        if ((i + j) % 3 === 0) {
          const P = (u, h) => f.P(m + u, y + h, 0.187);
          tri(out, 'moss', P(-0.21, -0.23), P(0.18, -0.16), P(-0.1, -0.11), tint(moss, 0.89));
        }
      }
    }
  }
}
function antefix(out, level, y, x, z, salt, size) {
  const base = rect(x - size, x + size, z - size, z + size);
  const top = rect(x - size * 0.62, x + size * 0.62, z - size * 0.62, z + size * 0.62);
  const height = size * (1.1 + random(salt, 4) * 0.48);
  for (let j = 0; j < 4; j++) {
    const k = (j + 1) % 4;
    const point = (p, h) => [p[0], h, p[1]];
    quad4(
      out,
      'roof',
      point(base[j], y),
      point(base[k], y),
      point(top[k], y + height),
      point(top[j], y + height),
      tint(grey, 0.91 + random(salt, j) * 0.15),
    );
    if (level >= 2)
      tri(
        out,
        'roof',
        point(top[j], y + height),
        point(top[k], y + height),
        at(x, y + height + size * 0.59, z),
        oxide,
      );
  }
  if (level === 1)
    fan(
      out,
      'roof',
      top.map((p) => [p[0], y + height, p[1]]),
      grey,
    );
}
function build(out, level) {
  pedestal(out, level);
  sanctuary(out, level);
  crown(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
