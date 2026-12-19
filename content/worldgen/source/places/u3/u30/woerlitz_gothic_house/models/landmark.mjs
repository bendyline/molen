import {
  beam,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  areaSign,
  at,
  block,
  cap,
  edge,
  face,
  mix,
  palette,
  panel,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import fit from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_flemish', roughness: 0.93 },
  render: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  dress: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.88 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.83 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.91 },
  pane: { slot: 'door', graph: 'metal_painted', roughness: 0.77 },
};
const c = palette({
  red: 'a65745',
  redWarm: 'b66b54',
  redDark: '965641',
  redLow: 'a1634c',
  ivory: 'ede7d7',
  ivoryShade: 'd3cbb7',
  cream: 'ded0ad',
  honey: 'bca284',
  sand: 'bca083',
  gold: 'af8b5c',
  lightStone: 'd5b998',
  darkStone: 'a48a78',
  slate: '5d6570',
  slateWarm: '666972',
  silver: 'bfc5c6',
  terracotta: 'b15f3b',
  tileShade: 'a45535',
  glass: '394955',
  glassBlue: '435667',
  black: '313d3c',
  oak: '564638',
  iron: '656d68',
  patina: '858d7e',
});
const {
  plan,
  base,
  grade,
  axes: { along, cross },
} = fit;
const sign = areaSign(plan);
const transform = ([x, y, z]) => [x * along[0] + z * cross[0], y, x * along[1] + z * cross[1]];
const orient = (out) =>
  Object.fromEntries(
    ['addTriangle', 'addQuad', 'addConvexPolygon'].map((key) => [
      key,
      (slot, ref, pts, n, uv, tint) =>
        out[key](slot, ref, pts.map(transform), transform(n), uv, tint),
    ]),
  );
const up = [0, 1, 0];
const westFace = edge(plan[0], plan[1], sign);
const gardenFace = edge(plan[18], plan[19], sign);
const section = (a, b) => edge(plan[a], plan[b], sign);

function flat(out, slot, w, outline, d, tint) {
  const faces = earcut(outline.flat());
  for (let i = 0; i < faces.length; i += 3)
    face(
      out,
      slot,
      faces.slice(i, i + 3).map((j) => w.p(...outline[j], d)),
      w.normal,
      tint,
    );
}
function pointed(x, width, foot, spring, top, n) {
  const center = Array.from({ length: n + 1 }, (_, i) => {
    const t = -1 + (2 * i) / n,
      q = Math.abs(t);
    return [
      x + width * 0.5 * t,
      spring + (top - spring) * Math.sqrt(Math.max(0, (2.25 - (q + 0.5) * (q + 0.5)) * 0.5)),
    ];
  });
  return [[x - width * 0.5, foot], ...center, [x + width * 0.5, foot]];
}
function circle(out, w, x, y, r, lod, large = false, trim = c.cream) {
  const n = [8, 10, 14, 18][lod];
  const points = (R) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i * 2 * Math.PI) / n;
      return [x + R * Math.cos(a), y + R * Math.sin(a)];
    });
  const rim = points(r),
    field = points(r - 0.13);
  flat(out, 'dress', w, rim, 0.079, trim);
  flat(out, 'pane', w, field, 0.101, c.glass);
  const lines = large ? [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4] : [0, Math.PI / 2];
  for (const angle of lines) {
    const u = (r - 0.15) * Math.cos(angle),
      v = (r - 0.15) * Math.sin(angle);
    beam(out, 'dress', w.p(x - u, y - v, 0.133), w.p(x + u, y + v, 0.133), 0.072, 0.071, trim);
  }
}
function opening(
  out,
  w,
  u,
  width,
  foot,
  top,
  lod,
  { spring = top - width * 0.49, dress = c.ivory, pane = c.glass, bars = 2, rose = false } = {},
) {
  const n = [4, 8, 10, 14][lod];
  const ring = pointed(u, width + 0.25, foot - 0.105, spring + 0.035, top + 0.19, n);
  const inside = pointed(u, width, foot, spring, top, n);
  flat(out, 'dress', w, ring, 0.043, dress);
  flat(out, 'pane', w, inside, 0.066, pane);
  const count = lod === 0 ? Math.min(1, bars) : bars;
  for (let i = 1; i <= count; i++) {
    const x = u + width * (i / (count + 1) - 0.5);
    panel(out, 'dress', w, x - 0.041, x + 0.041, foot, spring + 0.075, 0.087, dress);
  }
  if (lod > 0) {
    panel(
      out,
      'dress',
      w,
      u - width * 0.53,
      u + width * 0.53,
      foot - 0.077,
      foot + 0.009,
      0.115,
      dress,
    );
    const base = foot + (spring - foot) * 0.42;
    panel(
      out,
      'dress',
      w,
      u - width * 0.481,
      u + width * 0.481,
      base - 0.026,
      base + 0.026,
      0.094,
      dress,
    );
  }
  if (rose && lod > 1) {
    const rp = Math.min(width * 0.2, (top - spring) * 0.48);
    const cy = spring + rp * 0.86,
      inner = rp * 0.58;
    const lobes = Array.from({ length: 19 }, (_, i) => {
      const theta = (i * 2 * Math.PI) / 18;
      const radius = rp * (0.62 + 0.25 * Math.cos(3 * theta));
      return [u + radius * Math.sin(theta), cy + radius * Math.cos(theta)];
    });
    line(out, 'dress', w, lobes, 0.082, 0.118, dress);
    for (const v of [-1, 1]) {
      const cx = u + v * inner * 1.2;
      const wing = pointed(cx, inner * 1.68, spring + 0.12, spring + 0.46, cy + inner * 0.55, 6);
      line(out, 'dress', w, wing, 0.067, 0.124, dress);
    }
  }
  if (lod > 2) {
    for (const v of [-0.26, 0.26]) {
      const x = u + width * v;
      beam(
        out,
        'dress',
        w.p(x, spring - 0.1, 0.104),
        w.p(u + (x - u) * 0.18, spring + (top - spring) * 0.73, 0.111),
        0.065,
        0.065,
        dress,
      );
    }
  }
}
function line(out, slot, w, line, thickness, depth, tint) {
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1],
      b = line[i];
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      length = Math.hypot(dx, dy);
    const ox = ((-dy / length) * thickness) / 2,
      oy = ((dx / length) * thickness) / 2;
    face(
      out,
      slot,
      [
        w.p(a[0] - ox, a[1] - oy, depth),
        w.p(b[0] - ox, b[1] - oy, depth),
        w.p(b[0] + ox, b[1] + oy, depth),
        w.p(a[0] + ox, a[1] + oy, depth),
      ],
      w.normal,
      tint,
    );
  }
}
function pier(out, w, u, wide, low, high, depth, slot, tint, back = -0.22) {
  const l = u - wide / 2,
    r = u + wide / 2;
  const f = [w.p(l, low, depth), w.p(r, low, depth), w.p(r, high, depth), w.p(l, high, depth)];
  const b = [w.p(l, low, back), w.p(r, low, back), w.p(r, high, back), w.p(l, high, back)];
  face(out, slot, f, w.normal, tint);
  face(
    out,
    slot,
    b,
    w.normal.map((c) => -c),
    tint,
  );
  for (const [i, x] of [l, r].entries()) {
    const n = i === 0 ? -1 : 1,
      p = w.p(x, low),
      q = w.p(x + 0.1, low);
    face(
      out,
      slot,
      [b[i], f[i], f[3 - i], b[3 - i]],
      [(q[0] - p[0]) * n, 0, (q[2] - p[2]) * n],
      tint,
    );
  }
  face(out, slot, [b[3], b[2], f[2], f[3]], up, tint);
}
function backing(out, w, profile, depth, tint) {
  const faces = earcut(profile.flat()),
    inward = w.normal.map((c) => -c);
  for (let i = 0; i < faces.length; i += 3)
    face(
      out,
      'brick',
      faces.slice(i, i + 3).map((j) => w.p(...profile[j], depth)),
      inward,
      tint,
    );
  for (let i = 0; i < profile.length; i++) {
    const a = profile[i],
      b = profile[(i + 1) % profile.length];
    const u = b[0] - a[0],
      v = b[1] - a[1],
      length = Math.hypot(u, v);
    const ux = -w.normal[2],
      uz = w.normal[0];
    face(
      out,
      'brick',
      [w.p(...a, 0.033), w.p(...b, 0.033), w.p(...b, depth), w.p(...a, depth)],
      [(ux * v) / length, -u / length, (uz * v) / length],
      tint,
    );
  }
}
function pin(out, p, low, high, width, lod, open = false) {
  const [x, , z] = p;
  const neck = high - (high - low) * 0.58,
    r = width * 0.52;
  const bottom = radialRing(low, r, r, 4, [x, z], Math.PI / 4);
  const shoulder = radialRing(neck, r, r, 4, [x, z], Math.PI / 4);
  if (open && lod > 0) {
    for (const [i, a] of bottom.entries())
      beam(out, 'dress', a, shoulder[i], width * 0.117, width * 0.117, c.ivoryShade);
  } else {
    for (const [i, a] of bottom.entries()) {
      const j = (i + 1) % 4;
      face(
        out,
        'dress',
        [a, bottom[j], shoulder[j], shoulder[i]],
        [a[0] + bottom[j][0] - 2 * x, 0, a[2] + bottom[j][2] - 2 * z],
        c.ivoryShade,
      );
    }
  }
  const tip = [x, high, z];
  for (const [i, a] of shoulder.entries())
    face(out, 'dress', [a, shoulder[(i + 1) % 4], tip], up, i % 2 ? c.ivoryShade : c.ivory);
  if (lod > 1) beam(out, 'pane', tip, [x, high + 0.29, z], 0.038, 0.041, c.iron);
}
function stripOrnaments(out, w, l, r, y, lod) {
  panel(out, 'dress', w, l, r, y - 0.24, y + 0.24, 0.048, c.ivory);
  const n = Math.max(2, Math.floor((r - l) / 0.54));
  if (lod === 0) return;
  for (let i = 0; i < n; i++) {
    const x = mix(l, r, (i + 0.5) / n),
      half = Math.min(0.18, ((r - l) / n) * 0.35);
    flat(
      out,
      'brick',
      w,
      [
        [x - half, y],
        [x, y - 0.16],
        [x + half, y],
        [x, y + 0.16],
      ],
      0.066,
      c.redDark,
    );
    if (lod > 1) panel(out, 'dress', w, x - 0.022, x + 0.022, y - 0.107, y + 0.107, 0.071, c.ivory);
  }
}
function garden(out, lod) {
  const w = gardenFace,
    W = w.length,
    unit = W / 17.18;
  const profile = [
    [0, 11.3],
    [4.87, 11.3],
    [5.21, 11.35],
    [8.59, 15.21],
    [11.85, 11.35],
    [12.26, 11.3],
    [17.18, 11.3],
  ].map(([u, y]) => [u * unit, y]);
  flat(out, 'brick', w, [[0, base], [W, base], ...profile.toReversed()], 0, c.red);
  for (const x of [0.28, 4.72, 12.12, 16.89].map((v) => v * unit)) {
    const h = x > 4 && x < 14 ? 15.4 : 14.81;
    pier(out, w, x, 0.69, base, h, 0.2, 'brick', c.redDark, -0.32);
    pier(out, w, x, 0.83, h - 0.18, h, 0.262, 'dress', c.ivory);
    pin(out, w.p(x, h, 0.11), h - 0.04, h + 2.26, 0.78, lod);
  }
  const topOutline = (cx) =>
    [
      [cx - 1.8, 0.1],
      [cx + 1.8, 0.1],
      [cx + 1.8, 0.85],
      [cx + 1.31, 1.27],
      [cx + 1.05, 1.66],
      [cx + 0.58, 1.82],
      [cx + 0.46, 2.35],
      [cx, 2.6],
      [cx - 0.46, 2.35],
      [cx - 0.58, 1.82],
      [cx - 1.05, 1.66],
      [cx - 1.31, 1.27],
      [cx - 1.8, 0.85],
    ].map(([x, y]) => [x * unit, y + 10.66]);
  for (const cx of [2.61, 14.55]) {
    const x = cx * unit,
      curve = topOutline(cx);
    flat(out, 'brick', w, curve, 0.034, c.redWarm);
    if (lod > 0) backing(out, w, curve, -0.3, c.redWarm);
    line(out, 'dress', w, curve.slice(2), 0.154, 0.061, c.ivory);
    const wingTrim = [(cx - 1.88) * unit, (cx + 1.88) * unit];
    stripOrnaments(out, w, ...wingTrim, 10.43, lod);
    stripOrnaments(out, w, ...wingTrim, 4.92, lod);
    opening(out, w, x, 2.64 * unit, 0.17, 4.43, lod, { spring: 2.53, rose: false, bars: 2 });
    opening(out, w, x, 2.81 * unit, 5.28, 10.05, lod, { spring: 8.82, rose: false, bars: 2 });
    if (lod > 0) opening(out, w, x, 1.11 * unit, 11.07, 12.23, lod, { spring: 11.81, bars: 1 });
    if (lod > 1) circle(out, w, x, 12.79, 0.24, lod, false, c.ivory);
  }
  opening(out, w, W * 0.5, 4.53 * unit, 5.39, 12.18, lod, { spring: 9.51, rose: true, bars: 4 });
  opening(out, w, W * 0.5, 2.12 * unit, 0.16, 4.23, lod, {
    spring: 3.31,
    rose: false,
    bars: 2,
    pane: c.glassBlue,
  });
  if (lod > 0) {
    opening(out, w, 6.71 * unit, 1.25 * unit, 0.26, 4.21, lod, {
      spring: 3.45,
      bars: 0,
      pane: c.redLow,
    });
    opening(out, w, 10.47 * unit, 1.25 * unit, 0.26, 4.21, lod, {
      spring: 3.45,
      bars: 0,
      pane: c.redLow,
    });
  }
  line(out, 'dress', w, profile.slice(1, -1), 0.212, 0.113, c.ivory);
  if (lod > 1) {
    for (let i = 0; i < 10; i++) {
      const u = W * 0.5 + (i - 4.5) * 0.53,
        y = 15.17 - Math.abs(i - 4.5) * 0.61;
      flat(
        out,
        'dress',
        w,
        [
          [u - 0.14, y - 0.8],
          [u + 0.14, y - 0.8],
          [u + 0.09, y - 0.14],
          [u - 0.09, y - 0.14],
        ],
        0.081,
        c.ivoryShade,
      );
    }
  }
  // A full slate gable closes the rear of the thin south screen.
  const p = (u, y, t) => w.p(u * unit, y, -t);
  const roof = [
    [4.75, 11.24],
    [8.59, 15.17],
    [12.28, 11.24],
  ];
  for (let i = 1; i < roof.length; i++) {
    const [a, b] = [roof[i - 1], roof[i]];
    face(
      out,
      'slate',
      [p(...a, 0.037), p(...b, 0.037), p(...b, 10.85), p(...a, 10.85)],
      up,
      i % 2 ? c.slate : c.slateWarm,
    );
  }
  flat(
    out,
    'brick',
    w,
    [
      [4.75 * unit, 10.55],
      [12.28 * unit, 10.55],
      [12.28 * unit, 11.24],
      [8.59 * unit, 15.17],
      [4.75 * unit, 11.24],
    ],
    -10.85,
    c.redDark,
  );
  for (const [u, v] of [
    [2.87, 5.91],
    [14.64, 5.92],
  ]) {
    const [x, , z] = p(u, 11.54, v);
    block(out, 'dress', x - 0.44, 10.7, z - 0.44, 0.88, 0.86, 0.88, c.ivoryShade);
    pin(out, p(u, 11.54, v), 11.51, 16.73, 1.03, lod, true);
  }
}
function canal(out, lod) {
  const w = westFace,
    W = w.length,
    unit = W / 15.53;
  const roofline = [
    [0, 6.1],
    [0.69, 6.31],
    [4.79, 9.81],
    [4.79, 11.44],
    [7.76, 13.33],
    [10.73, 11.44],
    [10.73, 9.81],
    [14.78, 6.31],
    [15.53, 6.1],
  ].map(([x, y]) => [x * unit, y]);
  flat(out, 'render', w, [[0, base], [W, base], ...roofline.toReversed()], 0, c.honey);
  const p = (u, y, t) => w.p(u, y, -t);
  for (let i = 1; i < roofline.length; i++) {
    const [a, b] = [roofline[i - 1], roofline[i]];
    face(
      out,
      'slate',
      [p(...a, 0.03), p(...b, 0.03), p(...b, 7.8), p(...a, 7.8)],
      up,
      i % 2 ? c.slate : c.slateWarm,
    );
  }
  flat(out, 'render', w, [[0, 5.92], [W, 5.92], ...roofline.toReversed()], -7.8, c.gold);
  opening(out, w, W * 0.5, 1.68, 0.13, 5.61, lod, {
    spring: 3.85,
    bars: 2,
    dress: c.cream,
    pane: c.oak,
  });
  for (const x of [2.55, 13.09]) {
    opening(out, w, x * unit, 1.15, 1.46, 5.66, lod, { spring: 4.72, bars: 1, dress: c.cream });
  }
  circle(out, w, W * 0.5, 8.34, 1.19, lod, true, c.lightStone);
  if (lod > 0) {
    circle(out, w, W * 0.5, 10.77, 0.41, lod, false, c.lightStone);
    line(
      out,
      'dress',
      w,
      [
        [6.22 * unit, 9.37],
        [6.59 * unit, 9.81],
        [7.75 * unit, 10.01],
        [8.92 * unit, 9.81],
        [9.27 * unit, 9.37],
      ],
      0.183,
      0.12,
      c.cream,
    );
  }
  for (const [x, h, d] of [
    [0.65, 6.34, 0.23],
    [4.75, 11.55, 0.24],
    [10.78, 11.55, 0.24],
    [14.86, 6.34, 0.23],
  ]) {
    pier(out, w, x * unit, 0.5, base, h, d, 'dress', c.lightStone);
    pin(
      out,
      w.p(x * unit, h, d * 0.58),
      h - 0.065,
      h + (h > 10 ? 3.3 : 2.38),
      h > 10 ? 0.78 : 0.67,
      lod,
      h > 10,
    );
  }
  line(out, 'dress', w, roofline, 0.269, 0.096, c.cream);
  if (lod > 0) {
    for (const i of [1, 3, 4, 5, 7]) {
      const [a, b] = [roofline[i - 1], roofline[i]];
      if (Math.abs(a[0] - b[0]) < 0.21) continue;
      const count = Math.max(1, Math.floor((b[0] - a[0]) / 0.41));
      for (let k = 0; k < count; k++) {
        const t = (k + 0.5) / count,
          x = mix(a[0], b[0], t),
          y = mix(a[1], b[1], t) - 0.36;
        panel(out, 'dress', w, x - 0.065, x + 0.065, y - 0.37, y, 0.105, c.cream);
      }
    }
    for (const x of [5.03, 10.49]) {
      const [px, , pz] = w.p(x * unit, 11.5, -5.9);
      block(out, 'dress', px - 0.32, 11.14, pz - 0.32, 0.64, 0.48, 0.64, c.ivoryShade);
      pin(out, w.p(x * unit, 11.5, -5.9), 11.5, 14.85, 0.67, lod, true);
    }
  }
}
const gardenEnd = new Set([14, 15, 16, 17, 19, 20, 21, 22]);
const wing = new Set([3, 4, 5, 6, 7, 8]);
const tower = new Set([26, 27, 28, 29, 30]);
const eaves = (i) =>
  gardenEnd.has(i)
    ? 10.72
    : wing.has(i)
      ? 5.55
      : tower.has(i)
        ? 10.25
        : i === 13 || i === 23
          ? 8.15
          : i === 1 || i === 2
            ? 3.56
            : i === 31
              ? 6.14
              : 7.59;
const coreRoof = (indices) =>
  indices.map((i) => [
    ...plan[i],
    i === 0 || i === 1
      ? 6.08
      : i === 2
        ? 6.11
        : i === 26 || i === 31
          ? 8.15
          : i >= 27
            ? 10.23
            : i === 13 || i === 24
              ? 8.15
              : 7.59,
  ]);
function customCap(out, points, tint) {
  const triangles = earcut(points.flatMap((p) => p.slice(0, 2)));
  for (let i = 0; i < triangles.length; i += 3) {
    face(
      out,
      'slate',
      triangles.slice(i, i + 3).map((k) => {
        const [x, z, y] = points[k];
        return [x, y, z];
      }),
      up,
      tint,
    );
  }
}
function sides(out, lod) {
  for (const [i, a] of plan.entries()) {
    if (i === 0 || i === 18) continue;
    const b = plan[(i + 1) % plan.length],
      w = edge(a, b, sign),
      y = eaves(i),
      u = w.length;
    const brick = gardenEnd.has(i) || i === 13 || i === 23;
    const vertices = [i, (i + 1) % plan.length];
    const core = eaves(i) === 7.59 || i === 31;
    const tops = core ? coreRoof(vertices).map((p) => p[2]) : [y, y];
    face(
      out,
      brick ? 'brick' : 'render',
      [w.p(0, base), w.p(u, base), w.p(u, tops[1]), w.p(0, tops[0])],
      w.normal,
      brick ? c.redDark : i % 3 === 0 ? c.honey : c.sand,
    );
    face(
      out,
      'dress',
      [
        w.p(0, base, 0.012),
        w.p(u, base, 0.012),
        w.p(u, grade[(i + 1) % plan.length] + 0.31, 0.012),
        w.p(0, grade[i] + 0.31, 0.012),
      ],
      w.normal,
      brick ? c.redLow : c.darkStone,
    );
    if (u > 2.7) {
      const small = Math.min(...tops);
      if (i !== 1 && i !== 2)
        panel(
          out,
          'dress',
          w,
          0.012,
          u - 0.012,
          small - 0.211,
          small - 0.055,
          0.085,
          brick ? c.ivoryShade : c.lightStone,
        );
      const n = Math.max(1, Math.floor(u / (wing.has(i) ? 2.23 : 2.87)));
      for (let j = 0; j < n; j++) {
        if (lod === 0 && j !== Math.floor((n - 1) * 0.5)) continue;
        const x = (u * (j + 0.5)) / n;
        if (i === 1 || i === 2) {
          if (lod > 0) panel(out, 'pane', w, x - 0.071, x + 0.071, 1.67, 2.13, 0.053, c.black);
          continue;
        }
        opening(
          out,
          w,
          x,
          Math.min(1.52, (u / n) * 0.58),
          brick ? 0.65 : 1.48,
          wing.has(i) ? 4.57 : brick ? 5.19 : 5.58,
          lod,
          {
            spring: wing.has(i) ? 3.7 : brick ? 4.22 : 4.91,
            bars: 1,
            dress: brick ? c.ivoryShade : c.lightStone,
          },
        );
      }
    }
    if ((i === 15 || i === 21) && lod > 0) stripOrnaments(out, w, 0.15, u - 0.16, 8.72, lod);
  }
  // Roof the rear pavilion and spine over their exact survey-owned components.
  const garden = plan.slice(14, 24);
  cap(out, 'slate', garden, 10.72, c.slateWarm);
  const rear = [13, 14, 23, 24].map((i) => plan[i]);
  const ridgeA = [(rear[0][0] + rear[3][0]) * 0.5, (rear[0][1] + rear[3][1]) * 0.5];
  const ridgeB = [(rear[1][0] + rear[2][0]) * 0.5, (rear[1][1] + rear[2][1]) * 0.5];
  face(
    out,
    'slate',
    [at(rear[0], 8.15), at(rear[1], 8.15), at(ridgeB, 11.32), at(ridgeA, 11.32)],
    up,
    c.slate,
  );
  face(
    out,
    'slate',
    [at(rear[3], 8.15), at(rear[2], 8.15), at(ridgeB, 11.32), at(ridgeA, 11.32)],
    up,
    c.slateWarm,
  );
  for (const [a, b, p] of [
    [rear[0], rear[3], ridgeA],
    [rear[1], rear[2], ridgeB],
  ])
    face(
      out,
      'brick',
      [at(a, 8.15), at(b, 8.15), at(p, 11.32)],
      [0, 0, p === ridgeA ? -1 : 1],
      c.redDark,
    );
  face(
    out,
    'brick',
    [at(rear[1], 8.15), at(rear[2], 8.15), at(rear[2], 10.72), at(rear[1], 10.72)],
    [0, 0, -1],
    c.redDark,
  );
  const wingRing = [3, 4, 5, 6, 7, 8, 9].map((i) => plan[i]),
    h = 5.55;
  const a = plan[5],
    b = plan[6],
    v = plan[8],
    u = plan[9];
  const p = (t) => [
    mix(mix(a[0], b[0], t), mix(u[0], v[0], t), 0.5),
    7.79,
    mix(mix(a[1], b[1], t), mix(u[1], v[1], t), 0.5),
  ];
  const t0 = p(0.17),
    t1 = p(0.81),
    ridge = [t0, t0, t0, t1, t1, t1, t0];
  for (const [i, x] of wingRing.entries()) {
    const j = (i + 1) % wingRing.length,
      b = wingRing[j];
    face(
      out,
      'tile',
      ridge[i] === ridge[j]
        ? [at(x, h), at(b, h), ridge[i]]
        : [at(x, h), at(b, h), ridge[j], ridge[i]],
      up,
      i % 2 ? c.terracotta : c.tileShade,
    );
  }
  const core = coreRoof([0, 1, 2, 11, 12, 13, 24, 25, 26, 27, 28, 29, 30, 31]);
  customCap(out, core, c.slateWarm);
  const w = section(2, 11);
  face(
    out,
    'render',
    [w.p(0, 3.5), w.p(w.length, 3.5), w.p(w.length, 7.59), w.p(0, 6.11)],
    w.normal,
    c.sand,
  );
  customCap(
    out,
    [
      [...plan[2], 3.54],
      [...plan[3], 3.54],
      [...plan[9], 5.55],
      [...plan[10], 7.59],
      [...plan[11], 7.59],
    ],
    c.slateWarm,
  );
  const oct = [26, 27, 28, 29, 30, 31].map((i) => plan[i]);
  const point = [-10.22, 15.67, -12.48];
  const crown = 10.23;
  for (const [i, p] of oct.entries()) {
    const j = (i + 1) % oct.length;
    face(out, 'slate', [at(p, crown), at(oct[j], crown), point], up, i % 2 ? c.slate : c.slateWarm);
  }
  if (lod > 0) {
    beam(out, 'pane', point, [point[0], point[1] + 0.53, point[2]], 0.042, 0.044, c.iron);
    block(out, 'brick', -2.92, 10.36, -8.45, 0.68, 2.18, 0.63, c.redWarm);
    block(out, 'dress', -2.97, 12.54, -8.51, 0.78, 0.12, 0.72, c.cream);
  }
}
function build(out, lod) {
  const o = orient(out);
  sides(o, lod);
  garden(o, lod);
  canal(o, lod);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
