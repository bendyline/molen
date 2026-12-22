import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  coursing: { slot: 'wall', graph: 'brick_longformat', roughness: 0.97 },
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.96 },
  rough: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.99 },
  dress: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.97 },
  recess: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.9 },
};

const { shape, axis, front } = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const X = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const F = (a, b) => wallFace(X(a), X(b));
const ash = rgb('c1b49f'),
  chalk = rgb('adaa9b'),
  clay = rgb('765041'),
  brick = rgb('855d4d'),
  red = rgb('906048'),
  black = rgb('3b312b');
const tint = (base, i) => base.map((c) => Math.max(0, Math.min(1, c + ((i % 11) - 5) * 0.012)));
const rect = (x0, x1, z0, z1) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];
const prism = (out, slot, p, y0, y1, c, options) =>
  extrude(out, slot, outwardRing(p.map(X)), y0, y1, c, options);
function panel(out, slot, f, x, y, w, h, d, c) {
  if (w < 0.0001 || h < 0.0001) return;
  quad4(out, slot, f.P(x, y, d), f.P(x + w, y, d), f.P(x + w, y + h, d), f.P(x, y + h, d), c);
}

function cloisonne(out, f, x0, x1, bottom, h, tier, doors = []) {
  if (tier === 0) return;
  const w = tier === 1 ? 0.67 : 0.48,
    c = tier === 1 ? 0.36 : 0.255;
  for (let r = 0, y = bottom + 0.09; y + c < h + 0.027; y += c, r++) {
    for (let k = 0, x = x0 + 0.024 - (r % 2) * w * 0.47; x < x1 - 0.05; x += w, k++) {
      const lo = Math.max(x0 + 0.026, x),
        hi = Math.min(x1 - 0.026, x + w - 0.077 + 0.05 * Math.sin(k * r));
      if (
        hi - lo < 0.075 ||
        doors.some(
          (d) => lo < d.x + d.w / 2 + 0.16 && hi > d.x - d.w / 2 - 0.16 && y < d.sill + 2.67,
        )
      )
        continue;
      const tone = tint(r % 4 === 1 ? chalk : ash, k * 3 + r * 5);
      if (tier > 1) {
        const h = c - 0.062 + 0.024 * Math.sin(k * 7 + r * 11),
          j = (r * 29 + k * 13) % 7,
          d = 0.023 + (k % 4) * 0.004;
        const m = (hi - lo) * (0.06 + j * 0.013),
          y0 = y + Math.sin(k * 3 + r * 7) * 0.028;
        const points = [
          [lo, y0 + 0.042],
          [lo + m, y0],
          [hi - m * 1.08, y0 + 0.009],
          [hi, y0 + 0.058],
          [hi - m * 0.3, y0 + h - 0.037],
          [hi - m * 1.34, y0 + h],
          [lo + m * 0.71, y0 + h - 0.017],
          [lo, y0 + h - 0.062],
        ];
        fan(
          out,
          'stone',
          points.map((p) => f.P(...p, d)),
          tone,
        );
      } else panel(out, 'stone', f, lo, y, hi - lo, c - 0.072, 0.023, tone);
    }
  }
}

function radialBelt(out, f, m, base, r0, r1, n, depth, tone, flatten = 1) {
  const a = roundArch(r0, n),
    b = roundArch(r1, n);
  for (const [i, p] of a.slice(0, -1).entries()) {
    const q = a[i + 1],
      r = b[i + 1],
      s = b[i];
    quad4(
      out,
      'coursing',
      f.P(m + p[0], base + p[1] * flatten, depth),
      f.P(m + q[0], base + q[1] * flatten, depth),
      f.P(m + r[0], base + r[1] * flatten, depth),
      f.P(m + s[0], base + s[1] * flatten, depth),
      tint(tone, i * 3 + 2),
    );
  }
}

function brickNiche(out, f, m, base, r, tier, opening = 'paired', depth = 0.065, scale = 0.77) {
  const n = [5, 9, 14, 18][tier],
    low = r > 0.94 ? 0.371 : 0.74;
  const arc = roundArch(r, n).map(([x, y]) => [m + x, y * scale + base]);
  const field = [[m - r, base - low], [m + r, base - low], ...arc.toReversed()];
  fan(
    out,
    'coursing',
    field.map((p) => f.P(...p, depth)),
    tint(clay, 2),
  );
  radialBelt(out, f, m, base, r, r + 0.12, n, depth + 0.02, brick, scale);
  if (tier > 0) {
    radialBelt(out, f, m, base, r + 0.13, r + 0.227, n, depth + 0.045, red, scale + 0.015);
    for (const x of [-r, r])
      panel(out, 'coursing', f, m + x - 0.048, base - low, 0.105, low, depth + 0.042, tint(red, 2));
    if (r > 0.94) {
      radialBelt(
        out,
        f,
        m,
        base,
        r * 0.67,
        r * 0.738,
        n,
        depth + 0.036,
        tint(red, 4),
        scale * 0.92,
      );
      radialBelt(
        out,
        f,
        m,
        base,
        r * 0.78,
        r * 0.833,
        n,
        depth + 0.041,
        tint(brick, 7),
        scale * 0.94,
      );
      for (const x of [-r * 0.715, r * 0.715])
        panel(
          out,
          'coursing',
          f,
          m + x - 0.054,
          base - low,
          0.106,
          low,
          depth + 0.042,
          tint(red, 3),
        );
    }
  }
  if (opening === 'none') return;
  const widths =
    opening === 'single'
      ? [[0, 0.257]]
      : [
          [-0.169, 0.243],
          [0.169, 0.243],
        ];
  for (const [shift, w] of widths) {
    const x = m + shift,
      y = base - (r > 0.94 ? 0.297 : 0.566);
    const t = roundArch(w * 0.5, n).map(([u, v]) => [x + u, y + 0.384 + v]);
    const p = [[x - w * 0.5, y], [x + w * 0.5, y], ...t.toReversed()];
    fan(
      out,
      'dress',
      p.map((q) => f.P(...q, depth + 0.049)),
      ash,
    );
    for (let i = 0; i < (tier === 0 ? 1 : 3); i++) {
      const axis = tier === 0 ? 0.22 : 0.076 + i * 0.143;
      panel(
        out,
        'recess',
        f,
        x - w * 0.222,
        y + axis,
        w * 0.444,
        tier === 0 ? 0.2 : 0.074,
        depth + 0.057,
        black,
      );
    }
  }
}

function door(out, f, d, floor, h, tier) {
  const half = d.w / 2,
    low = d.x - half,
    hi = d.x + half,
    head = d.sill + 1.64,
    depth = 0.31;
  panel(out, 'coursing', f, low, floor, d.w, d.sill - floor, 0, brick);
  panel(out, 'coursing', f, low, head, d.w, h - head, 0, brick);
  panel(out, 'recess', f, low, d.sill, d.w, head - d.sill, -depth, black);
  fbox(out, 'rough', f, low - 0.085, low + 0.037, d.sill, head, -depth, 0.012, chalk);
  fbox(out, 'rough', f, hi - 0.035, hi + 0.086, d.sill, head, -depth, 0.012, chalk);
  fbox(out, 'dress', f, low - 0.11, hi + 0.11, head - 0.003, head + 0.149, -depth, 0.075, ash);
  fbox(out, 'dress', f, low - 0.156, hi + 0.157, d.sill - 0.13, d.sill, -depth, 0.124, ash);
  if (tier > 0) {
    const r = 0.38,
      n = [5, 7, 13, 16][tier],
      y = head + 0.245,
      c = roundArch(r, n).map(([u, v]) => [d.x + u, y + v]);
    fan(
      out,
      'coursing',
      [[d.x - r, y - 0.115], [d.x + r, y - 0.115], ...c.toReversed()].map((p) => f.P(...p, 0.039)),
      clay,
    );
    radialBelt(out, f, d.x, y, r, r + 0.098, n, 0.062, red);
    if (tier > 1) radialBelt(out, f, d.x, y, r + 0.103, r + 0.168, n, 0.083, brick);
  }
}

function body(out, tier) {
  const { body: m, doors } = shape;
  const w = [m.u0, m.u1, m.v0, m.v1],
    f = F([w[0], w[3]], [w[1], w[3]]);
  const floor = -1.46;
  const bands = [
    { f, begin: 0, end: f.length, walls: doors },
    { f: F([w[1], w[3]], [w[1], w[2]]), begin: 0, end: w[3] - w[2], walls: [] },
    { f: F([w[1], w[2]], [w[0], w[2]]), begin: 0, end: w[1] - w[0], walls: [] },
    { f: F([w[0], w[2]], [w[0], w[3]]), begin: 0, end: w[3] - w[2], walls: [] },
  ];
  for (const [i, q] of bands.entries()) {
    const ff = q.f,
      localFloor = i === 0 ? Math.min(...doors.map((d) => d.sill)) - 0.13 : floor;
    panel(out, 'rough', ff, 0, m.base, ff.length, localFloor - m.base, 0, tint(chalk, 3));
    let next = 0;
    for (const d of q.walls) {
      panel(
        out,
        'coursing',
        ff,
        next,
        localFloor,
        d.x - d.w * 0.5 - next,
        m.eave - localFloor,
        0,
        brick,
      );
      door(out, ff, d, localFloor, m.eave, tier);
      next = d.x + d.w * 0.5;
    }
    panel(out, 'coursing', ff, next, localFloor, ff.length - next, m.eave - localFloor, 0, brick);
    cloisonne(out, ff, 0, ff.length, localFloor, m.eave, tier, q.walls);
    if (i === 1 || i === 2)
      for (const a of i === 1 ? [0.31, 0.64] : [0.24, 0.72]) {
        if (tier > 0)
          brickNiche(
            out,
            ff,
            ff.length * a,
            m.eave - 0.94,
            0.372,
            tier,
            i === 1 ? 'single' : 'none',
            0.035,
          );
      }
    if (tier > 0) {
      fbox(
        out,
        'coursing',
        ff,
        0.02,
        ff.length - 0.02,
        m.eave - 0.12,
        m.eave + 0.031,
        -0.02,
        0.1,
        red,
      );
      if (tier > 1)
        fbox(
          out,
          'dress',
          ff,
          0.044,
          ff.length - 0.044,
          m.eave - 0.203,
          m.eave - 0.145,
          -0.023,
          0.075,
          ash,
        );
    }
  }
  prism(out, 'coursing', rect(...w), m.eave - 0.048, m.eave + 0.019, brick, {
    topSlot: 'rough',
    topColor: chalk,
  });
  for (const d of doors)
    for (const [i, t] of d.steps.entries()) {
      const z = i === 0 ? m.v1 : m.v1 + d.steps[i - 1].reach;
      prism(
        out,
        'dress',
        rect(m.u0 + d.x - t.half, m.u0 + d.x + t.half, z, m.v1 + t.reach),
        t.base,
        t.top,
        ash,
        { topSlot: 'rough', topColor: chalk },
      );
    }
}

function vault(out, v, tier) {
  const n = [8, 12, 18, 26][tier],
    m = (v.low + v.high) / 2,
    half = (v.high - v.low) / 2;
  const point = (a, y, b) => (v.cross ? P(b, y, a) : P(a, y, b));
  const path = (h, over) => roundArch(half + over, n).map(([x, y]) => [m + x, h + y * v.rise]);
  const curve = path(v.y, 0.02);
  const edge = v.cross ? F([v.end, v.high], [v.end, v.low]) : F([v.low, v.end], [v.high, v.end]);
  const length = curve.length;
  for (const [i, [x, y]] of curve.slice(0, -1).entries()) {
    const [u, h] = curve[i + 1];
    let q = [
      point(x, y, v.start - 0.122),
      point(u, h, v.start - 0.122),
      point(u, h, v.end + 0.127),
      point(x, y, v.end + 0.127),
    ];
    if (!v.cross) q = q.toReversed();
    quad4(out, 'roof', ...q, tint(red, i * 3));
    if (tier > 0) {
      const y0 = 0.059,
        thick = (u - x) * 0.173;
      for (let b = v.start - 0.1, j = 0; b < v.end; b += tier === 1 ? 1.01 : 0.43, j++) {
        const a = Math.min(b + 0.435, v.end + 0.12);
        const p = [
          point(x + thick, y + y0, b),
          point(x + thick * 0.32, y + y0 + 0.028, b),
          point(x + thick * 0.32, y + y0 + 0.028, a),
          point(x + thick, y + y0, a),
        ];
        quad4(out, 'roof', ...(v.cross ? p.toReversed() : p), tint(red, i + j * 2 + 3));
      }
    }
  }
  const frontArc = curve
    .map(([x, y]) => [v.cross ? v.high - x : x - v.low, y])
    .sort((a, b) => a[0] - b[0]);
  const wall = [
    [frontArc[0][0], v.y - 0.078],
    [frontArc[length - 1][0], v.y - 0.078],
    ...frontArc.toReversed(),
  ];
  fan(
    out,
    'coursing',
    wall.map((p) => edge.P(...p, 0.012)),
    brick,
  );
  const other = v.cross
    ? F([v.start, v.low], [v.start, v.high])
    : F([v.high, v.start], [v.low, v.start]);
  fan(
    out,
    'coursing',
    wall
      .map(([x, y]) => [edge.length - x, y])
      .reverse()
      .map((p) => other.P(...p, 0.016)),
    brick,
  );
  if (v.panel) {
    const r = half * 0.66;
    brickNiche(out, edge, edge.length / 2, v.y + 0.284, r, tier, v.panel, 0.081, 0.615);
    if (tier > 1)
      radialBelt(
        out,
        edge,
        edge.length / 2,
        v.y - 0.025,
        half * 0.865,
        half * 0.91,
        n,
        0.105,
        red,
        v.rise,
      );
  }
}

function dome(out, tier) {
  const { u, v, bottom, cap, r, top } = shape.drum;
  const points = (x, y, z) => [u + x, y, v + z];
  const oct = (radius, y) =>
    Array.from({ length: 8 }, (_, i) => {
      const a = ((i + 0.5) * Math.PI) / 4;
      return points(radius * Math.cos(a), y, radius * Math.sin(a));
    });
  const ring = oct(r, bottom).map(([x, , z]) => [x, z]),
    p = outwardRing(ring.map(X));
  prism(out, 'coursing', ring, bottom, cap, brick);
  for (const [i, a] of p.entries()) {
    const f = wallFace(a, p[(i + 1) % p.length]);
    brickNiche(
      out,
      f,
      f.length * 0.5,
      cap - 0.603,
      f.length * 0.299,
      tier,
      i % 2 === 0 ? 'single' : 'none',
      0.022,
    );
    if (tier > 0)
      for (const z of [0.106, 0.894])
        fbox(
          out,
          'coursing',
          f,
          f.length * z - 0.039,
          f.length * z + 0.045,
          bottom + 0.043,
          cap - 0.098,
          -0.03,
          0.076,
          tint(red, i + 2),
        );
  }
  const steps = [6, 9, 14, 18][tier],
    n = [3, 5, 7, 9][tier];
  const round = (i, j, extra) => {
    const p = (i * Math.PI * 2) / steps,
      a = (j * Math.PI) / (2 * n);
    const R = (r + 0.157) * Math.cos(a) + extra;
    return P(u + Math.cos(p) * R, cap + (top - cap) * Math.sin(a), v + Math.sin(p) * R);
  };
  for (let i = 0; i < steps; i++) {
    const a = round(i, 0, 0),
      b = round(i + 1, 0, 0);
    const seat = (q) => [q[0], q[1] - 0.074, q[2]];
    const inner = (i) => seat(round(i, 0, -0.373));
    quad4(out, 'roof', a, b, seat(b), seat(a), tint(red, i + 2));
    quad4(out, 'roof', seat(a), seat(b), inner(i + 1), inner(i), tint(clay, i + 2));
  }
  for (let i = 0; i < steps; i++)
    for (let j = 0; j < n; j++) {
      const a = round(i, j, 0),
        b = round(i + 1, j, 0),
        h = tint(red, i + 2 * j);
      if (j === n - 1) tri(out, 'roof', b, a, P(u, top, v), h);
      else quad4(out, 'roof', b, a, round(i, j + 1, 0), round(i + 1, j + 1, 0), h);
      if (tier > 1 && j < n - 1) {
        const c = round(i + 0.049, j, 0.02),
          d = round(i + 0.049, j + 1, 0.018);
        quad4(
          out,
          'roof',
          c,
          round(i - 0.043, j, 0.023),
          round(i - 0.043, j + 1, 0.026),
          d,
          tint(red, i + 6),
        );
      }
    }
}

function build(sink, tier) {
  const out = withFootprintCaps(sink);
  body(out, tier);
  for (const v of shape.vaults) vault(out, v, tier);
  dome(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -2 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -2 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -2 });
export const buildMaster = buildCloseup;
