import { createRequire } from 'node:module';
import {
  facade,
  fan,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import controls from '../site-controls.json' with { type: 'json' };

const require = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const earcut = require('earcut').default ?? require('earcut');

export const surfaces = {
  cutStone: { slot: 'wall', graph: 'stone_basalt', roughness: 0.98 },
  rubble: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.99 },
  seats: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.97 },
  paving: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.98 },
  trim: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.9 },
  recess: { slot: 'door', graph: 'stone_basalt_raw', roughness: 1 },
};

const {
  axis,
  front,
  plans,
  cavea,
  theaterHole,
  bastions,
  courtyard,
  footwallHeights,
  entry,
  bridgeFloor,
} = controls;
const basal = rgb('716b61'),
  cooler = rgb('716e66'),
  slab = rgb('918577'),
  mortar = rgb('8a8070');
const earth = rgb('a89a80'),
  pale = rgb('cfc3a8'),
  shade = rgb('494640');
const mix = (a, b, t) => a + (b - a) * t;
const tint = (color, amount) => color.map((c) => c * amount);
const tone = (i, j) =>
  0.54 * Math.sin(i * 7.281 + j * 3.215) + 0.46 * Math.cos(i * 4.829 - j * 5.748);
const W = (u, y, v) => [axis[0] * u + front[0] * v, y, axis[1] * u + front[1] * v];
const XZ = ([u, v]) => {
  const [x, , z] = W(u, 0, v);
  return [x, z];
};
const plane = (u, v) => facade(XZ([u, v]), axis);
const radial = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
const pick = (p, y) => W(p[0], y, p[1]);
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const crossY = (a, b, c) => (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);

function horizontal(out, slot, points, color) {
  const p = crossY(...points.slice(0, 3)) > 0 ? points : points.toReversed();
  if (p.length === 3) tri(out, slot, ...p, color);
  else quad4(out, slot, ...p, color);
}

function planSurface(out, slot, outer, holes, color) {
  const vertices = [...outer, ...holes.flat()];
  const indices = earcut(
    vertices.flatMap(([x, , z]) => [x, z]),
    holes.map((_, i) => outer.length + holes.slice(0, i).flat().length),
    2,
  );
  for (let i = 0; i < indices.length; i += 3) {
    horizontal(
      out,
      slot,
      indices.slice(i, i + 3).map((j) => vertices[j]),
      tint(color, 0.974 + 0.038 * tone(i, 0.541)),
    );
  }
}

function radiusBand(out, slot, r0, r1, y, count, color) {
  for (let j = 0; j < count; j++) {
    const a = (Math.PI * j) / count,
      b = (Math.PI * (j + 1)) / count;
    horizontal(
      out,
      slot,
      [
        pick(radial(r0, a), y),
        pick(radial(r1, a), y),
        pick(radial(r1, b), y),
        pick(radial(r0, b), y),
      ],
      color,
    );
  }
}

const seatingRows = (level) => {
  const tiers = [
    [1, 1, 2],
    [4, 3, 4],
    [8, 6, 8],
    [13, 10, 14],
  ][level];
  const widths = [8.8, 7.4, 9.8],
    walks = [1.7, 0.6, 0];
  const heights = [5.9, 5.01, 5.95];
  let r = cavea.inner,
    y = cavea.floor + 1.14;
  const result = [];
  for (const [k, count] of tiers.entries()) {
    const tread = widths[k] / count,
      rise = heights[k] / count;
    for (let i = 0; i < count; i++) {
      result.push({ from: r, to: r + tread, bottom: y, top: y + rise, tier: k });
      r += tread;
      y += rise;
    }
    if (walks[k] > 0) {
      result.push({ from: r, to: r + walks[k], bottom: y, top: y, tier: k, landing: true });
      r += walks[k];
    }
  }
  return result;
};

function profileSegments(level) {
  if (level < 2) {
    const count = level === 0 ? 10 : 18;
    return Array.from({ length: count }, (_, i) => ({
      a: (Math.PI * i) / count,
      b: (Math.PI * (i + 1)) / count,
      stairs: false,
    }));
  }
  const stairs = [0.22, 0.65, 1.1, 1.57, 2.04, 2.49, 2.92];
  const ends = [0, ...stairs.flatMap((a) => [a - 0.018, a + 0.018]), Math.PI];
  return ends.slice(0, -1).flatMap((a, i) => {
    const b = ends[i + 1],
      stair = i % 2 === 1;
    const div = stair ? 1 : Math.ceil((b - a) / (level === 2 ? 0.106 : 0.047));
    return Array.from({ length: div }, (_, j) => ({
      a: mix(a, b, j / div),
      b: mix(a, b, (j + 1) / div),
      stairs: stair,
    }));
  });
}

function theatreBowl(out, level) {
  const rows = seatingRows(level),
    sectors = profileSegments(level);
  const floor = cavea.floor,
    first = rows[0],
    last = rows.at(-1);
  planSurface(
    out,
    'paving',
    Array.from({ length: sectors.length + 1 }, (_, i) =>
      pick(radial(cavea.inner, i === sectors.length ? Math.PI : sectors[i].a), floor),
    ),
    [],
    earth,
  );
  radiusBand(
    out,
    'paving',
    cavea.inner - 0.48,
    cavea.inner,
    floor + 0.014,
    level === 0 ? 12 : 30,
    tint(pale, 0.91),
  );
  for (const [j, { a, b, stairs }] of sectors.entries()) {
    const riser = (r, y0, y1, c, slot = 'seats') => {
      const p = radial(r, a),
        q = radial(r, b);
      quad4(out, slot, pick(p, y0), pick(q, y0), pick(q, y1), pick(p, y1), c);
    };
    const tread = (r, s, y, c, slot = 'seats') =>
      horizontal(
        out,
        slot,
        [
          pick(radial(r, a), y),
          pick(radial(s, a), y),
          pick(radial(s, b), y),
          pick(radial(r, b), y),
        ],
        c,
      );
    riser(cavea.inner, floor - 0.07, first.bottom, tint(pale, 0.83 + 0.06 * tone(j, 0)), 'trim');
    for (const [i, row] of rows.entries()) {
      const color = tint(slab, 0.88 + 0.035 * row.tier + 0.095 * tone(i + 0.2, j));
      if (row.landing) tread(row.from, row.to, row.top, tint(slab, 0.95), 'paving');
      else if (stairs) {
        const m = (row.from + row.to) / 2,
          h = (row.bottom + row.top) / 2;
        riser(row.from, row.bottom, h, tint(cooler, 0.83));
        tread(row.from, m, h, tint(slab, 1.14));
        riser(m, h, row.top, tint(cooler, 0.85));
        tread(m, row.to, row.top, tint(slab, 1.13));
        const [al, ar, bl, br] = [
          radial(row.from, a),
          radial(m, a),
          radial(row.from, b),
          radial(m, b),
        ];
        quad4(
          out,
          'seats',
          pick(al, h),
          pick(ar, h),
          pick(ar, row.top),
          pick(al, row.top),
          tint(cooler, 0.83),
        );
        quad4(
          out,
          'seats',
          pick(br, h),
          pick(bl, h),
          pick(bl, row.top),
          pick(br, row.top),
          tint(cooler, 0.86),
        );
      } else {
        riser(row.from, row.bottom, row.top, tint(color, 0.83));
        tread(row.from, row.to, row.top, color);
      }
    }
    tread(last.to, cavea.apron, cavea.upper, tint(cooler, 1.07), 'paving');
  }
  const wall = cavea.apron - 0.5,
    blocks = level === 0 ? 11 : level === 1 ? 20 : 34;
  for (let i = 0; i < blocks; i++) {
    const a = (Math.PI * i) / blocks,
      b = (Math.PI * (i + 1)) / blocks;
    const f = wallFace(XZ(radial(wall, a)), XZ(radial(wall, b)));
    const tall = 1.24 + 0.11 * tone(i, 3);
    if (level < 2)
      quad4(
        out,
        'cutStone',
        f.P(0, cavea.upper - 0.04),
        f.P(f.length, cavea.upper - 0.04),
        f.P(f.length, cavea.upper + tall),
        f.P(0, cavea.upper + tall),
        basal,
      );
    else
      fbox(
        out,
        'cutStone',
        f,
        0.04,
        f.length - 0.04,
        cavea.upper - 0.04,
        cavea.upper + tall,
        0,
        0.55,
        tint(basal, 1.08 + 0.11 * tone(i, 1)),
      );
  }
  const endWall = facade(
    XZ([0, 0]),
    axis.map((n) => -n),
  );
  for (const side of [-1, 1]) {
    for (const { from, to, top } of [...rows, { from: last.to, to: cavea.apron, top: last.top }]) {
      const a = Math.min(-side * from, -side * to),
        b = Math.max(-side * from, -side * to);
      quad4(
        out,
        'cutStone',
        endWall.P(a, floor - 0.06),
        endWall.P(b, floor - 0.06),
        endWall.P(b, top),
        endWall.P(a, top),
        tint(basal, 0.91),
      );
    }
  }
}

function column(out, u, v, base, height, radius, level) {
  const count = [4, 5, 8, 12][level];
  const levels =
    level < 2
      ? [
          [0, 1],
          [1, 0.8],
        ]
      : level === 2
        ? [
            [0, 1.4],
            [0.09, 1],
            [0.84, 0.81],
            [1, 1.4],
          ]
        : [
            [0, 1.55],
            [0.06, 1.55],
            [0.095, 1],
            [0.82, 0.79],
            [0.88, 1.14],
            [0.93, 1.47],
            [1, 1.47],
          ];
  for (let j = 0; j + 1 < levels.length; j++) {
    const [f, r] = levels[j],
      [g, s] = levels[j + 1];
    for (let i = 0; i < count; i++) {
      const a = (i * Math.PI * 2) / count,
        b = ((i + 1) * Math.PI * 2) / count;
      const point = (t, k, h) =>
        W(u + radius * k * Math.sin(t), base + height * h, v + radius * k * Math.cos(t));
      quad4(
        out,
        'trim',
        point(a, r, f),
        point(b, r, f),
        point(b, s, g),
        point(a, s, g),
        tint(pale, 0.96 + 0.09 * tone(i, j)),
      );
    }
  }
  const top = levels.at(-1)[1];
  const points = Array.from({ length: count }, (_, i) =>
    W(
      u + radius * top * Math.sin((i * Math.PI * 2) / count),
      base + height,
      v + radius * top * Math.cos((i * Math.PI * 2) / count),
    ),
  );
  fan(out, 'trim', crossY(...points.slice(0, 3)) > 0 ? points : points.toReversed(), pale);
}

function archedWall(
  out,
  F,
  u0,
  u1,
  y0,
  y1,
  center,
  width,
  spring,
  rise,
  depth,
  level,
  slot = 'cutStone',
) {
  const r = width * 0.5,
    segments = [4, 6, 9, 15][level],
    arc = [];
  for (let j = 0; j <= segments; j++) {
    const a = (Math.PI * (segments - j)) / segments;
    arc.push([center + r * Math.cos(a), spring + rise * Math.sin(a)]);
  }
  for (const [a, b] of [
    [u0, center - r],
    [center + r, u1],
  ]) {
    fbox(out, slot, F, a, b, y0, y1, -depth, 0, basal);
  }
  for (let j = 0; j < segments; j++) {
    const [a, h] = arc[j],
      [b, k] = arc[j + 1];
    const color = tint(basal, 0.96 + 0.083 * tone(j, 0.71));
    quad4(out, slot, F.P(a, h), F.P(b, k), F.P(b, y1), F.P(a, y1), color);
    quad4(
      out,
      'recess',
      F.P(b, k),
      F.P(a, h),
      F.P(a, h, -depth),
      F.P(b, k, -depth),
      tint(shade, 0.97),
    );
    quad4(
      out,
      slot,
      F.P(b, k, -depth),
      F.P(a, h, -depth),
      F.P(a, y1, -depth),
      F.P(b, y1, -depth),
      color,
    );
    if (level > 1) {
      quad4(
        out,
        'seats',
        F.P(a, h, 0.035),
        F.P(b, k, 0.035),
        F.P(b + (b - center) * 0.048, k + 0.32, 0.035),
        F.P(a + (a - center) * 0.048, h + 0.32, 0.035),
        tint(mortar, 1.01 + 0.11 * tone(j, 9)),
      );
    }
  }
}

function masonry(
  out,
  F,
  lo,
  hi,
  bottom,
  top,
  level,
  seed,
  { slot = 'cutStone', maxDepth = 0.055, color = basal } = {},
) {
  if (level < 2) return;
  const blocks = Math.ceil((hi - lo) / (level === 2 ? 4.4 : 2.35)),
    rows = Math.ceil((top - bottom) / (level === 2 ? 1.55 : 0.81));
  const course = (top - bottom) / rows;
  for (let k = 0; k < rows; k++) {
    const edges = [lo];
    for (let j = 1; j < blocks; j++)
      edges.push(mix(lo, hi, (j + 0.23 * tone(j, seed + k)) / blocks));
    edges.push(hi);
    for (let j = 0; j < blocks; j++) {
      const a = edges[j] + 0.032,
        b = edges[j + 1] - 0.032,
        y = bottom + k * course;
      if (b - a < 0.07) continue;
      const drift = 0.065 * tone(seed + j, k),
        d = maxDepth * (0.7 + 0.26 * tone(j, k));
      quad4(
        out,
        slot,
        F.P(a + 0.022, y + 0.039, d),
        F.P(b, y + 0.033, d),
        F.P(b - 0.039, y + course - 0.045 + drift, d),
        F.P(a, y + course - 0.048 + drift, d),
        tint(color, 1 + 0.18 * tone(j + seed, k)),
      );
    }
  }
}

function stage(out, level) {
  const stage = plane(0, -5.8),
    back = plane(0, -9.4);
  const platform = cavea.floor + 1.88;
  fbox(
    out,
    'paving',
    stage,
    -24.2,
    24.2,
    cavea.floor - 0.07,
    platform,
    -8.3,
    4.8,
    tint(earth, 1.07),
  );
  fbox(out, 'trim', stage, -24.55, 24.65, platform - 0.24, platform, -5.5, 5.06, tint(pale, 0.96));
  const gap = [
    [-24, -18.9, -21.46, 2.8],
    [-18.9, -4.9, -11.9, 3.85],
    [-4.9, 4.9, 0, 4.75],
    [4.9, 18.9, 11.9, 3.85],
    [18.9, 24, 21.46, 2.8],
  ];
  for (const [i, [a, b, c, width]] of gap.entries()) {
    const supportTop = platform + (i === 0 || i === 4 ? 7.8 : 9.15);
    if (level !== 0 || i === 2)
      archedWall(
        out,
        back,
        a,
        b,
        platform,
        supportTop,
        c,
        width,
        platform + (i === 2 ? 3.7 : 2.55),
        width * 0.48,
        5.9,
        level,
      );
    else
      quad4(
        out,
        'cutStone',
        back.P(a, platform),
        back.P(b, platform),
        back.P(b, supportTop),
        back.P(a, supportTop),
        basal,
      );
    const center = i === 2 ? 0 : (a + b) * 0.5;
    const upper = 15.25 + (i === 1 ? 2.15 : i === 3 ? 1.85 : 0);
    const face = plane(0, -8.55 + (i === 1 || i === 3 ? 0.68 : 0));
    fbox(
      out,
      'rubble',
      face,
      a - 0.042,
      b + 0.042,
      supportTop - 0.34,
      upper,
      -6.02,
      0,
      tint(cooler, 0.94 + 0.04 * tone(i, 2)),
      { bottom: true },
    );
    masonry(out, face, a + 0.14, b - 0.14, supportTop + 0.07, upper - 0.3, level, i * 2, {
      color: tint(cooler, 0.96),
    });
    if (level > 0) {
      for (const [j, u] of [-0.31, 0, 0.31].map((s) => center + s * (b - a)).entries()) {
        const low = supportTop + 1.4 + 0.4 * tone(i, j),
          tall = 1.25 + 0.77 * (j === 1 ? 1 : 0);
        fbox(out, 'recess', face, u - 0.32, u + 0.32, low, low + tall, 0, 0.083, tint(shade, 0.86));
      }
    }
    if (level > 0)
      fbox(
        out,
        'seats',
        face,
        a - 0.09,
        b + 0.09,
        upper - 0.45,
        upper,
        -5.93,
        0.19,
        tint(basal, 1.18),
      );
    if (level > 1)
      for (let j = 0; j < Math.floor((b - a) / 1.55); j++) {
        if ((j + 2 * i) % 5 === 2) continue;
        const u = a + 0.6 + j * 1.52;
        fbox(
          out,
          'cutStone',
          face,
          u,
          u + 0.58,
          upper,
          upper + 0.33 + 0.22 * tone(i, j),
          -0.7,
          0,
          tint(basal, 1.07),
        );
      }
  }
  if (level > 0) {
    const rear = plane(0, -16.65);
    fbox(
      out,
      'recess',
      rear,
      -24.0,
      24.0,
      platform - 0.3,
      platform + 6.2,
      -0.75,
      0,
      tint(shade, 1.01),
    );
    fbox(
      out,
      'seats',
      rear,
      -24.05,
      24.05,
      platform - 0.36,
      platform - 0.02,
      -0.05,
      2.66,
      tint(slab, 0.75),
    );
  }
  if (level > 1) {
    fbox(
      out,
      'seats',
      back,
      -24.1,
      24.1,
      platform + 7.09,
      platform + 7.53,
      -0.61,
      0.82,
      tint(mortar, 1.11),
    );
    for (const [a, b, c, width] of gap) {
      masonry(
        out,
        back,
        a + 0.045,
        c - width * 0.5 - 0.08,
        platform + 0.14,
        platform + 7.02,
        level,
        19 + a,
        { color: tint(basal, 0.98) },
      );
      masonry(
        out,
        back,
        c + width * 0.5 + 0.08,
        b - 0.045,
        platform + 0.14,
        platform + 7.02,
        level,
        25 + b,
        { color: tint(basal, 0.94) },
      );
    }
  }
  for (const [a, b] of [
    [-22.5, -6.2],
    [6.2, 21.8],
  ]) {
    const count = [3, 5, 7, 7][level];
    fbox(
      out,
      'trim',
      stage,
      a - 0.6,
      b + 0.63,
      platform,
      platform + 0.86,
      -0.83,
      1.32,
      tint(pale, 0.93),
    );
    for (let i = 0; i < count; i++)
      column(out, mix(a, b, i / (count - 1)), -4.96, platform + 0.86, 5.33, 0.36, level);
    fbox(
      out,
      'trim',
      stage,
      a - 0.78,
      b + 0.74,
      platform + 6.18,
      platform + 6.91,
      -0.98,
      1.5,
      pale,
    );
    if (level > 0)
      fbox(
        out,
        'trim',
        stage,
        a - 0.9,
        b + 0.86,
        platform + 6.82,
        platform + 7.18,
        -1.02,
        1.64,
        tint(pale, 1.03),
      );
  }
  if (level > 0) {
    for (let i = 0; i < 7; i++) {
      const u = -24.4 + i * 8.02;
      fbox(
        out,
        'trim',
        stage,
        u,
        u + 1.18,
        cavea.floor - 0.045,
        platform - 0.25,
        4.89,
        5.32,
        tint(pale, 0.96),
      );
    }
    for (const side of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const h = mix(cavea.floor, platform, (i + 1) / 5),
          s = 5.41 - i * 0.35;
        fbox(
          out,
          'paving',
          stage,
          side * 4.92 - 1.36,
          side * 4.92 + 1.36,
          cavea.floor - 0.01,
          h,
          s - 0.39,
          s + 0.03,
          tint(pale, 0.91),
        );
      }
    }
  }
}

function bastion(out, tower, level, index) {
  const hull = tower.outline,
    top = tower.top;
  const center = hull.reduce(
    (a, p) => [a[0] + p[0] / hull.length, a[1] + p[1] / hull.length],
    [0, 0],
  );
  const base = hull.map((p) => p.map((n, i) => mix(n, center[i], -0.031)));
  for (let i = 0; i < hull.length; i++) {
    const j = (i + 1) % hull.length;
    const F = wallFace(XZ(hull[j]), XZ(hull[i]));
    const color = tint(basal, 1.045 + 0.11 * tone(index, i));
    let ground = 10.05;
    for (const [k, p] of plans.entries())
      if (dist(hull[i], p) < 2.1 || dist(hull[j], p) < 2.1)
        ground = Math.min(ground, footwallHeights[k] - 0.18);
    if (ground < 10.05) {
      quad4(
        out,
        'rubble',
        pick(base[j], ground),
        pick(base[i], ground),
        pick(hull[i], 10.07),
        pick(hull[j], 10.07),
        tint(color, 0.93),
      );
    }
    if (level === 0)
      quad4(
        out,
        'cutStone',
        F.P(0, 10.04),
        F.P(F.length, 10.04),
        F.P(F.length, top),
        F.P(0, top),
        color,
      );
    else fbox(out, 'cutStone', F, 0, F.length, 10.04, top, -0.58, 0, color);
    if (level > 1)
      fbox(
        out,
        'seats',
        F,
        -0.1,
        F.length + 0.1,
        top - 0.34,
        top + 0.04,
        -0.78,
        0.15,
        tint(color, 1.19),
      );
    masonry(out, F, 0.09, F.length - 0.09, 10.17, top - 0.38, level, 29 + index * 8 + i, { color });
    if (level < 2) continue;
    const crenels = Math.max(1, Math.floor(F.length / (level === 2 ? 3.9 : 2.35)));
    for (let k = 0; k < crenels; k++) {
      const u = (F.length * (k + 0.28)) / crenels;
      if ((k + index + i) % 6 === 2) continue;
      fbox(
        out,
        'cutStone',
        F,
        u,
        Math.min(u + 0.73, F.length - 0.025),
        top - 0.025,
        top + 0.56 + 0.2 * tone(k, i),
        -0.53,
        0.02,
        tint(color, 0.98 + 0.15 * tone(k, i)),
      );
      if (level >= 2 && k % 2 === 0) {
        const high = top - 2.65 + 0.2 * tone(i, k);
        fbox(
          out,
          'recess',
          F,
          u + 0.12,
          u + 0.27,
          high - 0.71,
          high + 0.41,
          0.051,
          0.064,
          tint(shade, 0.77),
        );
      }
    }
  }
  planSurface(
    out,
    'paving',
    hull.map((p) => pick(p, top - 0.22)),
    [],
    tint(earth, 0.97),
  );
}

function stageWings(out, level) {
  const base = cavea.floor - 0.018;
  const court = [
    [-45, 0.065],
    [-45, -6],
    [-28, -18.55],
    [28, -18.55],
    [45, -6],
    [45, 0.065],
  ];
  // The buried rubble bed overlaps the wing floor and wall joints within the terrain opening.
  horizontal(
    out,
    'paving',
    [
      [-48, -21],
      [48, -21],
      [48, 1.5],
      [-48, 1.5],
    ].map((p) => pick(p, base - 0.16)),
    tint(earth, 0.83),
  );
  planSurface(
    out,
    'paving',
    court.map((p) => pick(p, base)),
    [],
    tint(earth, 0.92),
  );
  for (let i = 0; i + 1 < court.length; i++) {
    const F = wallFace(XZ(court[i]), XZ(court[i + 1]));
    quad4(
      out,
      'rubble',
      F.P(0, base - 0.04),
      F.P(F.length, base - 0.04),
      F.P(F.length, cavea.upper + 0.01),
      F.P(0, cavea.upper + 0.01),
      tint(mortar, 0.84 + 0.06 * tone(i, 5)),
    );
  }
  if (level === 0) return;
  for (const side of [-1, 1]) {
    const f = plane(side * 31, -8.6);
    fbox(out, 'cutStone', f, -3.35, 3.35, base - 0.04, base + 4.15, -3.5, 2.05, tint(basal, 0.96));
    fbox(out, 'seats', f, -3.62, 3.62, base + 4.12, base + 4.55, -3.65, 2.19, tint(mortar, 1.06));
    const stairs = plane(side * 26.8, -4.25);
    for (let j = 0; j < 4; j++) {
      const y = base + (j + 1) * 0.255;
      fbox(
        out,
        'seats',
        stairs,
        -1.25,
        1.25,
        base - 0.03,
        y,
        -0.43 * j - 0.45,
        -0.43 * j,
        tint(slab, 1.0 + 0.05 * tone(j, side)),
      );
    }
  }
}

function courtRemnants(out, level) {
  if (level === 0) return;
  for (const [i, { path, height }] of courtyard.entries()) {
    for (let j = 0; j + 1 < path.length; j++) {
      const F = wallFace(XZ(path[j]), XZ(path[j + 1])),
        y = 10.54;
      const top = y + height + 0.18 * tone(i, j),
        c = tint(basal, 1.07 + 0.06 * tone(i, j));
      fbox(out, 'rubble', F, -0.12, F.length + 0.13, y, top, -1.1, 0.73, c);
      if (level === 3) {
        fbox(
          out,
          'seats',
          F,
          -0.12,
          F.length + 0.13,
          top - 0.21,
          top + 0.045,
          -1.2,
          0.87,
          tint(c, 1.2),
        );
        masonry(out, F, 0.032, F.length - 0.029, y + 0.75, top - 0.24, level, 601 + i * 4 + j, {
          maxDepth: 0.048,
          color: c,
        });
        const count = Math.ceil(F.length / 3.6);
        for (let k = 0; k < count; k++) {
          if ((i + j + k) % 4 === 2) continue;
          const u = (F.length * (k + 0.33)) / count,
            width = Math.min(1.24, F.length / (2 * count));
          fbox(
            out,
            'cutStone',
            F,
            u,
            u + width,
            top + 0.035,
            top + 0.24 + 0.29 * tone(j + i, k),
            -0.91,
            0.54,
            tint(c, 1.12),
          );
        }
      }
    }
  }
}

function fort(out, level) {
  const outerHeight = 10.8;
  planSurface(
    out,
    'paving',
    plans.map((p) => pick(p, outerHeight)),
    [theaterHole.map((p) => pick(p, cavea.upper))],
    tint(earth, 0.97),
  );
  for (const [i, a] of plans.entries()) {
    const next = (i + 1) % plans.length,
      b = plans[next];
    const F = wallFace(XZ(a), XZ(b)),
      base = footwallHeights[i] - 0.45;
    const c = tint(basal, 0.94 + 0.119 * tone(i, 2));
    if (i === entry.i) {
      const center = F.length * entry.t;
      archedWall(
        out,
        F,
        0,
        F.length,
        Math.min(base, bridgeFloor - 0.15),
        outerHeight,
        center,
        3.42,
        bridgeFloor + 2.08,
        1.67,
        7.8,
        level,
      );
      fbox(
        out,
        'paving',
        F,
        center - 1.7,
        center + 1.7,
        bridgeFloor - 0.2,
        bridgeFloor,
        -7.8,
        0.18,
        tint(earth, 1.12),
      );
      fbox(
        out,
        'recess',
        F,
        center - 1.7,
        center + 1.7,
        bridgeFloor,
        bridgeFloor + 3.03,
        -7.85,
        -7.82,
        tint(shade, 0.63),
      );
    } else {
      quad4(
        out,
        'rubble',
        F.P(0, base),
        F.P(F.length, base),
        F.P(F.length, outerHeight + 0.36),
        F.P(0, outerHeight + 0.36),
        tint(mortar, 0.81),
      );
      masonry(out, F, 0.025, F.length - 0.025, base + 0.13, outerHeight - 0.18, level, i * 3, {
        color: c,
      });
    }
    if (level < 2) {
      horizontal(
        out,
        'cutStone',
        [
          F.P(0, outerHeight + 0.38, -0.4),
          F.P(F.length, outerHeight + 0.38, -0.4),
          F.P(F.length, outerHeight + 0.38),
          F.P(0, outerHeight + 0.38),
        ],
        tint(c, 1.15),
      );
      continue;
    }
    fbox(
      out,
      'cutStone',
      F,
      0,
      F.length,
      outerHeight - 0.35,
      outerHeight + 0.38,
      -0.36,
      0.15,
      tint(c, 1.22),
    );
    if (F.length > 5) {
      const count = Math.floor(F.length / (level === 2 ? 4.0 : 2.58));
      for (let k = 0; k < count; k++) {
        const u = (F.length * (k + 0.32)) / count;
        const y = outerHeight + 0.39 + 0.23 * tone(k, i);
        if ((k + i) % 6 === 5) continue;
        fbox(
          out,
          'cutStone',
          F,
          u,
          Math.min(u + 0.73, F.length - 0.05),
          outerHeight + 0.34,
          y + 0.38,
          -0.41,
          0.07,
          tint(c, 1.14),
        );
        if (level > 1 && k % 3 === 0 && i !== entry.i) {
          const foot = outerHeight - 3.03 + 0.25 * tone(i, k);
          fbox(
            out,
            'recess',
            F,
            u + 0.12,
            u + 0.29,
            foot,
            foot + 1.03,
            0.052,
            0.065,
            tint(shade, 0.75),
          );
        }
      }
    }
  }
  for (const [i, tower] of bastions.entries()) bastion(out, tower, level, i);
  courtRemnants(out, level);
  const stubs = [
    [-37, 25, 1.32],
    [-25.4, 36.6, 3.86],
    [-5.37, 43.1, 3.25],
    [0, 43.3, 3.18],
    [15.8, 40.35, 2.7],
    [31.4, 30.45, 3.3],
  ];
  for (const [i, [u, v, height]] of stubs.entries())
    if (level > 0 || i === 2 || i === 3) column(out, u, v, cavea.upper + 1.14, height, 0.31, level);
  const remnant = plane(-2.66, 43.24);
  fbox(
    out,
    'trim',
    remnant,
    -2.88,
    2.91,
    cavea.upper + 4.27,
    cavea.upper + 4.75,
    -0.25,
    0.27,
    tint(pale, 0.77),
  );
}

function build(out, level) {
  fort(out, level);
  theatreBowl(out, level);
  stageWings(out, level);
  stage(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
