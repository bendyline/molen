import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  quad4,
  rgb,
  roundArch,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  ashlar: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.98 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.95 },
  shaft: { slot: 'trim', graph: 'stone_marble', roughness: 0.91 },
  tread: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.98 },
  court: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.98 },
};
const sandstone = rgb('be9f7d'),
  sand = rgb('c8b293'),
  mould = rgb('c3a382');
const marble = rgb('c8b299'),
  worn = rgb('ad9375'),
  floorTint = rgb('b6a78c');
const { center, outer, grade, foundation, stageGrade } = site;
const xz = ([x, , z]) => [x, z];
const limit = [Math.max(-0.13, outer[0][0]), Math.min(Math.PI + 0.075, outer.at(-1)[0])];

function radiusAt(theta) {
  const idx = outer.findIndex(([x]) => x >= theta);
  if (idx <= 0) return outer[idx === 0 ? 0 : outer.length - 1][1];
  const [a, r] = outer[idx - 1],
    [b, s] = outer[idx];
  return r + ((s - r) * (theta - a)) / (b - a);
}

function point(angle, r, y) {
  return [center[0] + Math.cos(angle) * r, y, center[1] + Math.sin(angle) * r];
}

function bowl(out, mesh, level) {
  const n = [4, 10, 17, 24][level],
    sectors = [11, 20, 34, 48][level];
  const first = 12.02;
  const empty = [];
  const theta = (p) => limit[0] + ((limit[1] - limit[0]) * p) / sectors;
  for (let i = 0; i <= sectors; i++) empty.push(xz(point(theta(i), first + 0.028, 0)));
  extrude(mesh, 'court', empty, foundation, grade + 0.13, floorTint);
  for (let i = 0; i < sectors; i++) {
    const a = theta(i),
      b = theta(i + 1);
    const A = radiusAt(a) - 0.71,
      B = radiusAt(b) - 0.71;
    const R = (j, outer) => first + ((outer - first) * j) / n;
    const stair =
      level >= 2 && [0.245, 0.495, 0.745].some((x) => Math.abs((i + 0.49) / sectors - x) < 0.012);
    let start = grade + 0.13;
    for (let j = 0; j < n; j++) {
      const edge = start + (stair ? 0.31 : 0.18),
        h = grade + 0.13 + (6.1 * (j + 1)) / n;
      const aa = R(j, A),
        bb = R(j, B),
        aa2 = R(j + 1, A),
        bb2 = R(j + 1, B);
      const P = (s, r, y) => point(s, r, y);
      quad4(out, 'tread', P(a, aa, start), P(b, bb, start), P(b, bb, h), P(a, aa, h), worn);
      quad4(
        out,
        'tread',
        P(a, aa, h),
        P(b, bb, h),
        P(b, bb2, h),
        P(a, aa2, h),
        stair ? floorTint : j % 6 === 3 ? sand : sandstone,
      );
      if (level >= 2 && stair && h - edge > 0.097) {
        quad4(
          out,
          'tread',
          P(a, aa + 0.17, edge),
          P(b, bb + 0.17, edge),
          P(b, bb + 0.17, h),
          P(a, aa + 0.17, h),
          floorTint,
        );
      }
      start = h;
    }
  }
}

function openBay(out, F, b, top, depth, level, ruined = false) {
  const w = F.length,
    r = w * (ruined ? 0.299 : 0.331),
    mid = w / 2;
  const spring = top - r - 0.63;
  const s = (l, e) => fbox(out, 'ashlar', F, l, e, b, top, -depth, 0, sandstone);
  if (level === 0) {
    s(0, w);
    return;
  }
  s(0, mid - r);
  s(mid + r, w);
  const head = roundArch(r, [3, 4, 6, 9][level]);
  const P = (u, y, d) => F.P(mid + u, y, d);
  for (const [i, [u, h]] of head.slice(0, -1).entries()) {
    const [v, k] = head[i + 1],
      a = spring + h,
      e = spring + k;
    quad4(out, 'ashlar', P(u, a, 0), P(v, e, 0), P(v, top, 0), P(u, top, 0), sandstone);
    quad4(
      out,
      'ashlar',
      P(v, e, -depth),
      P(u, a, -depth),
      P(u, top, -depth),
      P(v, top, -depth),
      worn,
    );
    quad4(out, 'trim', P(v, e, 0), P(u, a, 0), P(u, a, -depth), P(v, e, -depth), mould);
    if (level >= 2)
      quad4(
        out,
        'trim',
        P(u, a, 0.035),
        P(v, e, 0.035),
        P(v, e + 0.17, 0.035),
        P(u, a + 0.17, 0.035),
        mould,
      );
  }
  if (level >= 2)
    for (const q of [mid - r, mid + r])
      fbox(out, 'trim', F, q - 0.12, q + 0.12, b + 0.06, spring, -0.04, 0.14, mould);
}

function rearArcades(out, level) {
  const n = [9, 13, 17, 20][level];
  const ang = (i) => limit[0] + ((limit[1] - limit[0]) * i) / n;
  const layer = (i) => xz(point(ang(i), radiusAt(ang(i)), 0));
  for (let i = 0; i < n; i++) {
    const F = wallFace(layer(i + 1), layer(i)),
      w = F.length;
    const y = grade + 5.67 + (i % 5 === 0 ? 0.17 : 0);
    openBay(out, F, foundation, y, 0.65, level);
    if (level > 0) {
      const inner = (j) => xz(point(ang(j), radiusAt(ang(j)) - 1.57, 0));
      const I = wallFace(inner(i + 1), inner(i));
      if (i === 1 || i === n - 2) openBay(out, I, foundation, y, 0.52, level);
      else fbox(out, 'ashlar', I, 0, I.length, foundation, y, -0.48, 0.01, worn);
    }
    fbox(out, 'trim', F, 0.013, w - 0.013, y - 0.29, y + 0.012, -0.71, 0.11, mould);
    if (i >= Math.floor(n * 0.62) && i <= Math.floor(n * 0.72)) {
      openBay(out, F, y + 0.012, y + 4.81, 0.74, level, true);
      fbox(out, 'trim', F, 0.02, w - 0.02, y + 4.72, y + 4.96, -0.77, 0.08, worn);
    }
  }
}

const F = wallFace(...site.stage);
const W = F.length;
const Y = (h) => stageGrade + h;

function structure(out, mesh, level) {
  for (const row of site.stageBlocks)
    for (const [outer, ...holes] of row.parts)
      extrude(
        mesh,
        'ashlar',
        outer,
        row.bottom ? Y(row.bottom) : foundation,
        Y(row.top),
        sandstone,
        { holes, topSlot: 'trim', topColor: sand },
      );
  fbox(out, 'court', F, 0.07, W - 0.08, foundation, Y(0.53), -0.07, 6.43, floorTint);
  fbox(out, 'trim', F, 0.035, W - 0.035, Y(0.41), Y(0.64), -0.09, 6.59, mould);
  for (const [a, b] of [
    [0.05, 0.167],
    [0.206, 0.417],
    [0.52, 0.7],
    [0.761, 0.925],
  ]) {
    const left = a * W,
      right = b * W,
      l = left + 0.47;
    fbox(out, 'trim', F, left, right, Y(0.51), Y(0.94), 1.98, 5.78, mould);
    if (level >= 2) {
      const n = Math.max(2, Math.round((right - left) / 1.18));
      for (let i = 0; i < n; i++) {
        const u = l + ((right - l) * (i + 0.11)) / n;
        fbox(out, 'ashlar', F, u, u + 0.46, Y(0.59), Y(0.89), 5.75, 5.84, sandstone);
      }
    }
  }
}

function column(out, u, depth, b, t, r, level) {
  const center = xz(F.P(u, 0, depth));
  if (level === 0) {
    quad4(
      out,
      'shaft',
      F.P(u - r, Y(b), depth),
      F.P(u + r, Y(b), depth),
      F.P(u + r, Y(t), depth),
      F.P(u - r, Y(t), depth),
      marble,
    );
    return;
  }
  const edge = level === 1 ? 5 : level === 2 ? 8 : 11;
  const bands =
    level === 1
      ? [
          [b, 1.25],
          [b + 0.16, 1.22],
          [t - 0.16, 0.87],
          [t, 1.22],
        ]
      : [
          [b, 1.28],
          [b + 0.12, 1.28],
          [b + 0.25, 1.06],
          [b + 0.38, 0.95],
          [t - 0.37, 0.82],
          [t - 0.21, 1.15],
          [t - 0.09, 1.32],
          [t, 1.26],
        ];
  lathe(
    out,
    'shaft',
    center,
    bands.map(([y, k]) => [Y(y), r * k, r * k]),
    edge,
    marble,
  );
}

function colonnades(out, level) {
  const rows = [
    {
      b: 1.02,
      t: 7.15,
      scale: 1,
      ranges: [
        [0.06, 0.43],
        [0.535, 0.917],
      ],
    },
    {
      b: 7.48,
      t: 13.79,
      scale: 0.93,
      ranges: [
        [0.081, 0.425],
        [0.54, 0.904],
      ],
    },
    {
      b: 14.16,
      t: 20.12,
      scale: 0.84,
      ranges: [
        [0.11, 0.405],
        [0.655, 0.849],
      ],
    },
  ];
  for (const [k, { b, t, scale, ranges }] of rows.entries())
    for (const [l, r] of ranges) {
      const left = l * W,
        right = r * W,
        n = level === 0 ? 4 : level === 1 ? 5 : Math.max(4, Math.round((right - left) / 1.7));
      const depth = k === 0 ? 1.69 : k === 1 ? 1.49 : 1.24;
      const curves = level === 0 ? 1 : Math.max(3, n - 1);
      for (let i = 0; i < curves; i++) {
        const ll = left + ((right - left) * i) / curves,
          rr = left + ((right - left) * (i + 1)) / curves;
        const d = depth + 0.34 * Math.sin((Math.PI * (i + 0.5)) / curves);
        fbox(out, 'trim', F, ll, rr, Y(t - 0.075), Y(t + 0.39), -0.53, d + 0.6, mould);
        if (level >= 2)
          fbox(
            out,
            'trim',
            F,
            ll + 0.026,
            rr - 0.031,
            Y(t + 0.37),
            Y(t + 0.55),
            -0.37,
            d + 0.46,
            sand,
          );
      }
      for (let i = 0; i < n; i++) {
        const f = (i + 0.12) / (n - 0.74);
        const u = left + (right - left) * f,
          d = depth + 0.34 * Math.sin(f * Math.PI);
        column(out, u, d, b, t, 0.3 * scale, level);
        if (level >= 2)
          fbox(
            out,
            'trim',
            F,
            u - 0.37 * scale,
            u + 0.37 * scale,
            Y(b - 0.11),
            Y(b + 0.045),
            d - 0.38,
            d + 0.4,
            worn,
          );
      }
    }
  if (level >= 1)
    for (const [u, top] of [
      [0.27, 24.03],
      [0.36, 24.59],
      [0.738, 24.7],
      [0.796, 25.13],
    ]) {
      column(out, u * W, 0.89, 20.42, top, 0.243, level);
      fbox(
        out,
        'trim',
        F,
        u * W - 0.51,
        u * W + 0.51,
        Y(top - 0.028),
        Y(top + 0.18),
        -0.14,
        1.43,
        mould,
      );
    }
}

function draw(out, level) {
  const mesh = withFootprintCaps(out);
  bowl(out, mesh, level);
  rearArcades(out, level);
  structure(out, mesh, level);
  colonnades(out, level);
}

export const buildSkyline = outward((out) => draw(out, 0), { grade: -3, maxTriangles: 1000 });
export const buildDistrict = outward((out) => draw(out, 1), { grade: -3, maxTriangles: 4000 });
export const buildStreet = outward((out) => draw(out, 2), { grade: -3 });
export const buildCloseup = outward((out) => draw(out, 3), { grade: -3 });
export const buildMaster = buildCloseup;
