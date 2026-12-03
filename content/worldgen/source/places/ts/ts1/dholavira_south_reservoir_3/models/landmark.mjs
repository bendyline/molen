import { createRequire } from 'node:module';
import { quad4, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

const require = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const earcut = require('earcut').default ?? require('earcut');

export const surfaces = {
  rock: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.97 },
  face: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.97 },
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.98 },
  cap: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.96 },
  sand: { slot: 'foundation', graph: 'gravel', roughness: 0.99 },
};

const paint = {
  cliff: [0.692, 0.583, 0.455],
  face: [0.672, 0.542, 0.398],
  seam: [0.515, 0.413, 0.307],
  crown: [0.727, 0.648, 0.524],
  steps: [0.661, 0.546, 0.414],
  gravel: [0.65, 0.558, 0.424],
};
const rand = (i) => ((53 * i + 21 * (i % 11) + 19) % 151) / 150;
const tint = (c, t) => c.map((v) => v * t);
const scalar = (a, b, t) => a + (b - a) * t;
const between = (a, b, t) => a.map((x, i) => scalar(x, b[i], t));
const next = (ring, i) => ring[(i + 1) % ring.length];
const { axis, grade } = site;
const groundY = ([u, v]) => {
  const [a, b, c, d] = grade;
  const s = (u + 20) / 40,
    t = (v + 7.0) / 14.0;
  return scalar(scalar(a, b, s), scalar(d, c, s), t);
};
const P = ([u, v], y) => [u * axis.u[0] + v * axis.v[0], y, u * axis.u[1] + v * axis.v[1]];

const shape = (x0, x1, z0, z1) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];
const profiles = [
  { outline: site.outerRim, localY: 0.12, mat: 'sand', color: paint.gravel, gradeScale: 1 },
  {
    outline: shape(-18.82, 18.94, -5.97, 5.92),
    localY: -0.28,
    mat: 'rubble',
    color: paint.crown,
    gradeScale: 0.8,
  },
  {
    outline: shape(-18.27, 18.43, -5.83, 5.62),
    localY: -1.2,
    mat: 'rubble',
    color: paint.face,
    gradeScale: 0.66,
  },
  {
    outline: shape(-17.84, 17.94, -5.04, 5.28),
    localY: -1.47,
    mat: 'cap',
    color: paint.crown,
    gradeScale: 0.56,
  },
  {
    outline: shape(-17.54, 17.62, -4.98, 5.12),
    localY: -2.77,
    mat: 'face',
    color: paint.face,
    gradeScale: 0.41,
  },
  {
    outline: shape(-16.85, 16.95, -4.79, 4.8),
    localY: -3.04,
    mat: 'cap',
    color: paint.crown,
    gradeScale: 0.36,
  },
  {
    outline: shape(-16.7, 16.7, -4.73, 4.72),
    localY: -6.21,
    mat: 'rock',
    color: paint.cliff,
    gradeScale: 0,
  },
];
const trough = [
  {
    outline: [
      [0.32, -2.74],
      [16.37, -2.08],
      [16.12, 3.91],
      [0.07, 3.24],
    ],
    localY: -6.21,
    mat: 'cap',
    color: paint.crown,
  },
  {
    outline: [
      [0.56, -2.56],
      [16.18, -1.92],
      [15.94, 3.66],
      [0.35, 3.01],
    ],
    localY: -6.58,
    mat: 'rock',
    color: paint.cliff,
  },
  {
    outline: [
      [0.59, -2.52],
      [16.08, -1.88],
      [15.85, 3.76],
      [0.36, 3.12],
    ],
    localY: -7.9,
    mat: 'rock',
    color: paint.face,
  },
];

function at(profile, i, t) {
  const xz = between(profile.outline[i], next(profile.outline, i), t);
  if (profile === profiles[0]) {
    const grade = site.rimGrades[i];
    const cell = t * (grade.length - 1);
    const left = Math.min(grade.length - 2, Math.floor(cell));
    return P(xz, profile.localY + scalar(grade[left], grade[left + 1], cell - left));
  }
  const teeth =
    profile.localY < -0.17 && profile.localY > -2.79
      ? Math.sin(Math.PI * t) * (0.13 * Math.sin(13 * t + i * 0.68) + 0.06 * Math.sin(31 * t))
      : 0;
  return P(xz, profile.localY + groundY(xz) * (profile.gradeScale ?? 0) + teeth);
}

function inlet(out, top, base, edge, left, right) {
  const near = (t, h) => between(at(base, edge, t), at(top, edge, t), h);
  const deep = (t, h) => {
    const q = near(t, h);
    q[0] += axis.v[0] * 0.52;
    q[2] += axis.v[1] * 0.52;
    return q;
  };
  const high = 0.47;
  quad4(
    out,
    'rock',
    near(left, high),
    near(right, high),
    near(right, 1),
    near(left, 1),
    paint.cliff,
  );
  quad4(
    out,
    'rock',
    deep(left, 0),
    deep(right, 0),
    deep(right, high),
    deep(left, high),
    tint(paint.seam, 0.62),
  );
  quad4(
    out,
    'face',
    near(left, 0),
    deep(left, 0),
    deep(left, high),
    near(left, high),
    tint(paint.face, 0.84),
  );
  quad4(
    out,
    'face',
    deep(right, 0),
    near(right, 0),
    near(right, high),
    deep(right, high),
    tint(paint.face, 0.77),
  );
  quad4(
    out,
    'rock',
    deep(left, high),
    deep(right, high),
    near(right, high),
    near(left, high),
    tint(paint.seam, 0.73),
  );
  quad4(
    out,
    'rock',
    near(left, 0),
    near(right, 0),
    deep(right, 0),
    deep(left, 0),
    tint(paint.seam, 0.81),
  );
}

function wallRing(out, rows, detail) {
  for (let k = 0; k < rows.length - 1; k++) {
    const [top, base] = rows.slice(k, k + 2);
    for (let edge = 0; edge < top.outline.length; edge++) {
      const a = top.outline[edge],
        b = next(top.outline, edge);
      const [first, last] = [rows[0].outline[edge], next(rows[0].outline, edge)];
      const width = Math.hypot(last[0] - first[0], last[1] - first[1]);
      const breaks = [8, 4.0, 1.61, 0.89][detail];
      const m = Math.max(rows === profiles ? 8 : 1, Math.ceil(width / breaks));
      const hasRecess = rows === profiles && k === 5 && edge === 2 && detail >= 1;
      const ends = Array.from({ length: m + 1 }, (_, i) => i / m);
      if (hasRecess) ends.push(0.106, 0.137);
      if (rows === profiles) {
        for (let j = 1; j < 8; j++) {
          if (!ends.includes(j / 8)) ends.push(j / 8);
        }
      }
      ends.sort((a, b) => a - b);
      for (let i = 0; i < ends.length - 1; i++) {
        const [u, v] = ends.slice(i, i + 2);
        if (hasRecess && u >= 0.106 && v <= 0.137) continue;
        const salt = k * 47 + edge * 29 + i * 11;
        const corners = [at(base, edge, u), at(base, edge, v), at(top, edge, v), at(top, edge, u)];
        const tone = tint(base.color, 0.952 + 0.07 * rand(salt));
        quad4(out, base.mat, ...corners, tone);
        if (detail < 2 || k === 0 || k === 2 || k === 4) continue;
        const t = detail === 2 ? 1 : k === 5 ? 3 : 2;
        for (let j = 0; j < t; j++) {
          const r = rand(salt + 18 + j * 13);
          const xa = scalar(u, v, k === 5 ? 0.025 : 0.08 + r * 0.16);
          const xb = scalar(u, v, k === 5 ? 0.98 : 0.93 - r * 0.08);
          const offset = (x, y) => {
            const point = between(at(base, edge, x), at(top, edge, x), y);
            const uv = between(a, b, x);
            const toward = P(
              uv.map((v) => v * 0.991),
              0,
            );
            const raw = P(uv, 0);
            point[0] += (toward[0] - raw[0]) * 0.09;
            point[2] += (toward[2] - raw[2]) * 0.09;
            return point;
          };
          const fa = (j + 0.16 + r * 0.16) / t,
            fb = fa + (r - 0.5) * 0.11;
          const rise = k === 5 ? 0.049 : [0.31, 0.22, 0.14][t - 1];
          quad4(
            out,
            k === 5 ? 'rock' : 'rubble',
            offset(xa, fa),
            offset(xb, fb),
            offset(xb, Math.min(0.95, fb + rise)),
            offset(xa, Math.min(0.95, fa + rise * 0.63)),
            tint(rand(salt + j) > 0.26 ? base.color : paint.seam, 0.92 + r * 0.2),
          );
        }
      }
      if (hasRecess) inlet(out, top, base, edge, 0.106, 0.137);
    }
  }
}

function foundation(out, detail) {
  const rim = profiles[0];
  for (let edge = 0; edge < rim.outline.length; edge++) {
    const n = detail === 3 ? 16 : 8;
    for (let i = 0; i < n; i++) {
      const a = at(rim, edge, i / n),
        b = at(rim, edge, (i + 1) / n);
      const deep = ([x, , z]) => [x, -8.02, z];
      quad4(
        out,
        'sand',
        deep(b),
        deep(a),
        a,
        b,
        tint(paint.gravel, 0.85 + 0.14 * rand(edge * 17 + i)),
      );
    }
  }
}

function bed(out, outer, inner, detail) {
  const vertices = [...outer.outline, ...(inner?.outline ?? [])];
  const indices = earcut(vertices.flat(), inner ? [outer.outline.length] : []);
  for (let k = 0; k < indices.length; k += 3) {
    const [a, c, b] = indices.slice(k, k + 3).map((i) => vertices[i]);
    const points = [a, b, c].map((p) => P(p, outer.localY));
    tri(out, 'rock', ...points, tint(paint.cliff, 0.923 + 0.093 * rand(k + 35)));
  }
  if (inner || detail < 2) return;
  for (let i = 0; i < 8; i++) {
    const t = i / 8;
    const a = between(outer.outline[0], outer.outline[1], t + 0.022);
    const b = between(outer.outline[3], outer.outline[2], t + 0.065);
    const u = between(a, b, 0.29 + 0.3 * rand(i + 13));
    tri(
      out,
      'sand',
      P(a, outer.localY + 0.011),
      P(u, outer.localY + 0.011),
      P([u[0] + 0.35, u[1]], outer.localY + 0.011),
      tint(paint.gravel, 0.95 + rand(i + 27) * 0.1),
    );
  }
}

function flight(out, { u0, u1, z0, z1, y0, y1, salt }, detail) {
  const n = [7, 13, 23, 25][detail];
  const foot = Math.min(y0, y1) - 0.1;
  const upward = z0 > z1;
  const ordered = (v) => (upward ? v.toReversed() : v);
  for (let i = 0; i < n; i++) {
    const t = i / n,
      s = (i + 1) / n;
    const a = scalar(z0, z1, t),
      b = scalar(z0, z1, s);
    const h = scalar(y0, y1, i / (n - 1)),
      k = scalar(y0, y1, (i + 1) / (n - 1));
    const top = [P([u0, a], h), P([u0, b], h), P([u1, b], h), P([u1, a], h)];
    const color = tint(paint.steps, 0.92 + 0.14 * rand(i + salt));
    quad4(out, 'cap', ...ordered(top), color);
    if (i < n - 1) {
      const face = [P([u0, b], h), P([u1, b], h), P([u1, b], k), P([u0, b], k)];
      quad4(out, 'face', ...ordered(face), tint(color, 0.88));
    }
    const side = [P([u0, a], foot), P([u0, b], foot), P([u0, b], h), P([u0, a], h)];
    quad4(out, 'rubble', ...ordered(side), tint(color, 0.79));
    if (detail >= 2) {
      const inner = [P([u1, b], foot), P([u1, a], foot), P([u1, a], h), P([u1, b], h)];
      quad4(out, 'rubble', ...ordered(inner), tint(color, 0.85));
    }
  }
}

function build(out, detail) {
  foundation(out, detail);
  wallRing(out, profiles, detail);
  wallRing(out, trough, detail);
  bed(out, profiles.at(-1), trough[0], detail);
  bed(out, trough.at(-1), null, detail);
  flight(
    out,
    { u0: 14.35, u1: 16.02, z0: -4.59, z1: 2.37, y0: -1.66, y1: -7.89, salt: 41 },
    detail,
  );
  flight(
    out,
    { u0: -16.51, u1: -15.27, z0: 4.72, z1: -1.29, y0: -2.12, y1: -6.16, salt: 12 },
    detail,
  );
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
