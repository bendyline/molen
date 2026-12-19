import { readFileSync } from 'node:fs';
import {
  face,
  mix,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  brick: surface('wall', 'brick_longformat', 0.95),
  trim: surface('trim', 'brick_stack', 0.91),
  glazed: surface('trim', 'brick_glazed', 0.82, 0.015),
  paving: surface('foundation', 'stone_limestone_weathered', 0.97),
};
const C = palette({
  clay: 'c8aa81',
  sand: 'ccb38e',
  pale: 'd4b991',
  buff: 'bb9b73',
  dark: '927555',
  warm: 'a88a65',
  line: 'a98964',
  shadow: '8e755b',
  pier: 'cab08b',
  gray: 'c1ad96',
  paving: 'ac9c88',
  sea: '427a7d',
  seaPale: '63918a',
  seaDark: '3f7377',
  terracotta: 'b19573',
});
const { shaftRadius, upperRadius, lanternRadius, topHeight, apronRings } = JSON.parse(
  readFileSync(new URL('../vobkent-plan.json', import.meta.url), 'utf8'),
);
const tau = 2 * Math.PI;
const shade = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
const noise = (i, j) => ((907 * i + 541 * j + i * j * 63 + 391) % 1597) / 1597;
const point = (a, r, y) => [r * Math.cos(a), y, r * Math.sin(a)];
const normal = (a) => [Math.cos(a), 0.05, Math.sin(a)];
const simpleRad = (y) => {
  const t = Math.max(0, Math.min(1, (y - 0.16) / 34.05));
  return mix(shaftRadius, upperRadius, t) + 0.18 * Math.sin(Math.PI * t);
};
const baseBands = [2.65, 6.79, 10.82, 14.71, 18.45, 21.92, 25.02, 27.85, 30.1, 31.91];

function arc(out, slot, a, b, y0, y1, r0, r1, color) {
  const angle = (a + b) / 2;
  const pd = [point(a, r0, y0), point(b, r0, y0), point(b, r1, y1), point(a, r1, y1)];
  const uv = [
    [a * r0, y0],
    [b * r0, y0],
    [b * r1, y1],
    [a * r1, y1],
  ];
  out.addQuad(slot, 'metric:uv', pd, normal(angle), uv, color);
}
function panel(out, slot, a, b, loA, loB, hiA, hiB, r0, r1, color) {
  face(
    out,
    slot,
    [point(a, r0, loA), point(b, r0, loB), point(b, r1, hiB), point(a, r1, hiA)],
    normal((a + b) / 2),
    color,
  );
}
function ring(out, slot, count, y0, y1, r0, r1, color, phase = 0) {
  for (let i = 0; i < count; i++) {
    const a = phase + (tau * i) / count,
      b = phase + (tau * (i + 1)) / count;
    arc(out, slot, a, b, y0, y1, r0, r1, color);
  }
}
function cap(out, slot, count, y, r, color, ascending = true) {
  for (let i = 0; i < count; i++) {
    const a = (tau * i) / count,
      b = (tau * (i + 1)) / count;
    face(
      out,
      slot,
      [[0, y, 0], point(a, r, y), point(b, r, y)],
      ascending ? up : [0, -1, 0],
      color,
    );
  }
}
function footing(out, q) {
  const count = apronRings.length,
    stride = q < 1 ? 2 : 1;
  for (let i = 0; i < count; i += stride) {
    const from = apronRings[i],
      to = apronRings[(i + stride) % count];
    for (let n = 1; n < from.length; n++) {
      const [a, b, c, d] = [from[n - 1], to[n - 1], to[n], from[n]];
      const k = shade(C.paving, C.gray, 0.2 + noise(i, n) * 0.34);
      face(out, 'paving', [a, b, c], up, k);
      face(out, 'paving', [a, c, d], up, k);
    }
  }
  ring(out, 'trim', 12, -0.77, 0.26, 3.25, 3.25, C.buff, Math.PI / 12);
  ring(out, 'trim', 12, 0.26, 0.39, 3.25, shaftRadius, C.pale, Math.PI / 12);
}

function shaft(out, q) {
  const count = [12, 30, 54, 88][q];
  const bands = q === 0 ? baseBands.filter((_, i) => i % 3 === 1) : baseBands;
  let lo = 0.18;
  for (const [i, mid] of [...bands, 34.18].entries()) {
    const top = i === bands.length;
    const w = top ? 0 : i < 2 ? 0.2 : q > 0 ? 0.35 : 0.22;
    const low = mid - w / 2,
      high = mid + w / 2;
    ring(
      out,
      'brick',
      count,
      lo,
      low,
      simpleRad(lo),
      simpleRad(low),
      shade(C.clay, C.pale, 0.27 + 0.08 * (i % 4)),
    );
    if (!top) {
      ring(
        out,
        'trim',
        count,
        low,
        high,
        simpleRad(low) + 0.009,
        simpleRad(high) + 0.009,
        shade(C.line, C.terracotta, noise(i, 5) * 0.4),
      );
      lo = high;
    }
  }
  if (q < 1) return;
  ring(
    out,
    'glazed',
    count,
    32.38,
    32.57,
    simpleRad(32.38) + 0.024,
    simpleRad(32.57) + 0.024,
    C.seaDark,
  );
  ring(
    out,
    'glazed',
    count,
    33.47,
    33.73,
    simpleRad(33.47) + 0.02,
    simpleRad(33.73) + 0.02,
    C.seaPale,
  );
  if (q < 2) return;
  for (const [i, mid] of baseBands.entries()) {
    const count = Math.max(39, Math.round(((q === 2 ? 34 : 55) * simpleRad(mid)) / 2.6));
    const hh = i < 2 ? 0.066 : 0.093;
    for (let j = 0; j < count; j++) {
      const a = (tau * (j + (i % 2) * 0.5)) / count,
        b = a + (tau * 0.46) / count;
      const yy = mid + 0.0075 * noise(i, j),
        h = hh + 0.039 * noise(i, j + 2);
      panel(
        out,
        'trim',
        a,
        b,
        yy - h,
        yy - h,
        h + yy,
        h + yy,
        simpleRad(mid) + 0.022,
        simpleRad(mid) + 0.02,
        shade(C.pale, C.dark, 0.39 + 0.36 * noise(i, j)),
      );
      if ((i + j) % 3 === 0) {
        const x = a - (tau * 0.24) / count,
          d = yy + (i % 2 === 0 ? 0.1 : -0.11);
        panel(
          out,
          'trim',
          x,
          a,
          d,
          d,
          d + 0.068,
          d + 0.073,
          simpleRad(mid) + 0.023,
          simpleRad(mid) + 0.02,
          C.buff,
        );
      }
    }
  }
  const countStar = q === 2 ? 17 : 21;
  for (let j = 0; j < countStar; j++) {
    const a = (tau * j) / countStar,
      y = 32.98,
      r = simpleRad(y) + 0.022;
    const tip = (i) => {
      const t = (i * Math.PI) / 8,
        d = i % 2 === 0 ? 1 : 0.53;
      return point(a + Math.cos(t) * 0.076 * d, r, y + Math.sin(t) * 0.178 * d);
    };
    for (let k = 0; k < 16; k++)
      face(
        out,
        'glazed',
        [point(a, r, y), tip(k), tip(k + 1)],
        normal(a),
        shade(C.sea, C.seaDark, noise(j, k) * 0.43),
      );
  }
}

function taperedMolding(out, q, profile) {
  const count = [14, 24, 40, 62][q];
  const rows =
    q === 0
      ? profile.filter((_, index) => index % 2 === 0 || index === profile.length - 1)
      : profile;
  for (let i = 1; i < rows.length; i++) {
    const [y0, r0] = rows[i - 1],
      [y1, r1] = rows[i];
    ring(out, 'trim', count, y0, y1, r0, r1, shade(C.buff, C.pale, 0.19 + 0.32 * noise(i, 2)));
  }
}

function corbels(out, q, profile, rows) {
  if (q < 1) return;
  const boundary = (height) => {
    const index = rows.findIndex(([y]) => y >= height);
    const [y0, r0] = rows[index - 1],
      [y1, r1] = rows[index];
    return mix(r0, r1, (height - y0) / (y1 - y0));
  };
  for (const [j, [height, rise]] of profile.entries()) {
    const count = (q === 1 ? 27 : q === 2 ? 39 : 54) + j * 3;
    const span = tau / count;
    for (let i = 0; i < count; i++) {
      const a = span * (i + (j % 2) * 0.5);
      const s = span * 0.37;
      const wedge = shade(C.clay, C.dark, 0.18 + 0.4 * noise(i, j));
      const top = height + rise * 0.77;
      const tip = point(a, boundary(height) + 0.005, height);
      const edge = boundary(top) + 0.08 + 0.042 * noise(i, j + 6);
      const b = point(a - s, edge, top),
        c = point(a + s, edge, top);
      const peak = point(a, boundary(height + rise) + 0.13, height + rise);
      face(out, 'trim', [tip, b, peak], normal(a - s / 2), wedge);
      face(out, 'trim', [tip, peak, c], normal(a + s / 2), shade(wedge, C.pale, 0.25));
      face(out, 'trim', [b, c, peak], normal(a), shade(wedge, C.dark, 0.15));
    }
  }
}

function lantern(out, q) {
  const lower = [
    [34.18, 1.405],
    [34.36, 1.48],
    [34.72, 1.54],
    [34.99, 1.68],
    [35.28, 1.86],
    [35.55, 1.97],
    [35.68, 1.99],
    [35.84, 1.86],
    [35.99, lanternRadius],
  ];
  taperedMolding(out, q, lower);
  corbels(
    out,
    q,
    [
      [34.55, 0.65],
      [34.88, 0.62],
      [35.18, 0.52],
    ],
    lower,
  );
  const bay = tau / 10,
    half = 0.183;
  const a0 = 35.96,
    sill = 36.3,
    spring = 37.57,
    peak = 37.98,
    high = 38.25;
  const n = [2, 4, 7, 11][q];
  const head = (p) => spring + (peak - spring) * Math.pow(1 - Math.abs(p / half), 0.56);
  for (let i = 0; i < 10; i++) {
    const a = bay * i;
    const ca = a - half,
      cb = a + half;
    arc(out, 'brick', cb, a + bay - half, a0, high, lanternRadius, lanternRadius, C.pier);
    arc(out, 'trim', ca, cb, a0, sill, lanternRadius, lanternRadius, C.warm);
    if (q > 0) {
      for (const d of [-1, 1]) {
        const angle = a + half * d;
        const pa = point(angle, lanternRadius, sill),
          pb = point(angle, lanternRadius - 0.32, sill);
        const qa = point(angle, lanternRadius, spring),
          qb = point(angle, lanternRadius - 0.32, spring);
        face(
          out,
          'trim',
          [pa, pb, qb, qa],
          [-Math.sin(angle) * d, 0, Math.cos(angle) * d],
          C.shadow,
        );
      }
    }
    for (let j = 0; j < n; j++) {
      const e = -half + (2 * half * j) / n,
        f = -half + (2 * half * (j + 1)) / n;
      const p = a + e,
        r = a + f,
        h = head(e),
        k = head(f);
      panel(out, 'brick', p, r, h, k, high, high, lanternRadius, lanternRadius, C.pier);
      if (q === 0) continue;
      face(
        out,
        'trim',
        [
          point(p, lanternRadius, h),
          point(r, lanternRadius, k),
          point(r, lanternRadius - 0.32, k),
          point(p, lanternRadius - 0.32, h),
        ],
        [0, -1, 0],
        C.shadow,
      );
      panel(
        out,
        'trim',
        p,
        r,
        h,
        k,
        h + 0.052,
        k + 0.052,
        lanternRadius + 0.024,
        lanternRadius + 0.027,
        C.buff,
      );
    }
    if (q > 1) {
      for (let j = 0; j < 7; j++) {
        const a1 = ca + ((cb - ca) * j) / 7,
          b = a1 + ((cb - ca) * 0.23) / 7;
        panel(
          out,
          'trim',
          a1,
          b,
          sill,
          sill,
          sill + 0.45,
          sill + 0.45,
          lanternRadius - 0.093,
          lanternRadius - 0.095,
          C.warm,
        );
      }
    }
  }
  cap(out, 'trim', q > 0 ? 36 : 15, sill, lanternRadius - 0.047, C.terracotta);
  const upper = [
    [38.25, 1.83],
    [38.42, 1.928],
    [38.59, 2.02],
    [38.83, 2.14],
    [39.06, 2.22],
    [39.36, 2.357],
    [39.59, 2.47],
    [39.73, 2.49],
    [39.85, 2.49],
    [39.94, 2.45],
    [topHeight, 2.39],
  ];
  taperedMolding(out, q, upper);
  corbels(
    out,
    q,
    [
      [38.38, 0.76],
      [38.67, 0.69],
      [39.02, 0.6],
      [39.28, 0.53],
    ],
    upper,
  );
  cap(out, 'trim', q === 0 ? 16 : 54, topHeight, 2.39, C.terracotta);
  if (q > 0) cap(out, 'trim', 30, 38.42, 1.84, C.shadow, false);
}

function build(out, q) {
  footing(out, q);
  shaft(out, q);
  lantern(out, q);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
