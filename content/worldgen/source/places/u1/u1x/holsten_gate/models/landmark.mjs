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

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_flemish', roughness: 0.95 },
  glazed: { slot: 'trim', graph: 'brick_glazed', roughness: 0.9 },
  relief: { slot: 'trim', graph: 'tile_ceramic', roughness: 0.91 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.95 },
  lime: { slot: 'trim', graph: 'plaster_lime', roughness: 0.93 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.79 },
  base: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.98 },
  inset: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.94 },
};

const { axis, front, shape: s } = site;
const TAU = Math.PI * 2;
const fired = rgb('9c6758'),
  shade = rgb('573e35'),
  terra = rgb('a56d48'),
  brown = rgb('806357');
const black = rgb('49403b'),
  stone = rgb('bcac90'),
  plaster = rgb('e7dec2'),
  brass = rgb('bca36b');
const roofTint = rgb('464b52'),
  patina = rgb('6e9283'),
  dark = rgb('393530');
const tint = (c, t) => c.map((x) => Math.min(1, Math.max(0, x + t)));
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const X = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const ring = (points) => outwardRing(points.map(X));
const F = (a, b) => wallFace(X(a), X(b));
const prism = (out, slot, points, b, t, color, opts) =>
  extrude(out, slot, ring(points), b, t, color, opts);
const rect = (a, b, c, d) => [
  [a, c],
  [b, c],
  [b, d],
  [a, d],
];
const panel = (out, slot, f, a, b, y, h, d, c) => {
  if (b - a > 1e-6 && h - y > 1e-6)
    quad4(out, slot, f.P(a, y, d), f.P(b, y, d), f.P(b, h, d), f.P(a, h, d), c);
};
const mix = (a, b, t) => a + (b - a) * t;
const up = (out, slot, p, c) => {
  const [a, b, d] = p;
  const ny = (b[2] - a[2]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[2] - a[2]);
  fan(out, slot, ny < 0 ? p.toReversed() : p, c);
};

function tower(out, tier, t) {
  const n = [10, 16, 32, 48][tier];
  const raw = Array.from({ length: n + 1 }, (_, i) => (i * TAU) / n);
  const motion = (y) => Math.min(1, Math.max(0, (y - t.base) / (t.eave - t.base)));
  const rad = (y) => t.radius - (0.47 + t.taper) * motion(y);
  const p = (a, y, exp = 0) =>
    P(
      t.u + t.leanU * motion(y) + (rad(y) + exp) * Math.cos(a),
      y,
      t.v + t.leanV * motion(y) + (rad(y) + exp) * Math.sin(a),
    );
  const band = (a, b, lo, hi, slot, c, off = 0) =>
    quad4(out, slot, p(b, lo, off), p(a, lo, off), p(a, hi, off), p(b, hi, off), c);
  const sill = t.base + 0.22;
  const rows = [
    {
      lo: sill,
      hi: 5.9,
      y0: 2.39,
      y1: 4.49,
      a: [0.15, 0.5, 0.84, 5.28, 5.63, 5.99],
      width: 0.151,
      white: false,
    },
    {
      lo: 5.9,
      hi: 10.88,
      y0: 7.46,
      y1: 9.37,
      a: [0.16, 0.43, 0.69, 0.95, 5.21, 5.46, 5.72, 5.98],
      width: 0.137,
      white: true,
    },
    {
      lo: 10.88,
      hi: 14.29,
      y0: 11.69,
      y1: 13.32,
      a: [0.13, 0.34, 0.54, 0.74, 0.95, 2.55, 3.37, 4.05, 5.21, 5.42, 5.62, 5.82, 6.03],
      width: 0.13,
      white: true,
    },
    {
      lo: 14.29,
      hi: t.eave,
      y0: 14.86,
      y1: 16.83,
      a: [0.15, 0.41, 0.66, 0.91, 2.36, 2.89, 3.48, 4.0, 5.22, 5.48, 5.73, 5.98],
      width: 0.142,
      white: true,
    },
  ];
  for (let i = 0; i < n; i++) band(raw[i], raw[i + 1], t.base - 0.29, sill, 'base', stone);
  for (const [j, r] of rows.entries()) {
    let window = r.a.map((m, i) => ({
      m,
      w: r.width * (i % 4 === 0 ? 0.84 : 1),
      white: r.white && i % 5 !== 1,
      h: r.y1,
      l: r.y0 + (i % 3 === 1 ? 0.14 : 0),
    }));
    if (tier === 0) window = [];
    if (tier === 1) window = window.filter((_, i) => i % 2 === 0);
    const ordinary = raw.filter((a) => window.every((w) => Math.abs(a - w.m) > w.w * 0.5 + 0.022));
    const cross = window.flatMap((w) => [w.m - w.w / 2, w.m + w.w / 2]);
    const angles = [...ordinary, ...cross].sort((a, b) => a - b);
    for (const [i, a] of angles.slice(0, -1).entries()) {
      const b = angles[i + 1],
        win = window.find((w) => Math.abs(w.m - (a + b) / 2) < 0.000001);
      const c = tint(fired, (((i * 11 + j * 3) % 11) - 5) * 0.004 - (j % 3 === 1 ? 0.044 : 0));
      if (!win) {
        band(a, b, r.lo, r.hi, 'brick', c);
        continue;
      }
      const k = tier === 1 ? 3 : 8,
        d = 0.28,
        arch = (x) =>
          win.h - 0.5 + 0.5 * Math.sqrt(Math.max(0, 1 - Math.pow((x - win.m) / (win.w / 2), 2)));
      band(a, b, r.lo, win.l, 'brick', c);
      for (let i = 0; i < k; i++) {
        const x = mix(a, b, i / k),
          z = mix(a, b, (i + 1) / k),
          h = arch(x),
          y = arch(z);
        quad4(out, 'brick', p(z, y), p(x, h), p(x, r.hi), p(z, r.hi), c);
        quad4(
          out,
          win.white ? 'lime' : 'inset',
          p(z, win.l, -d),
          p(x, win.l, -d),
          p(x, h, -d),
          p(z, y, -d),
          win.white ? plaster : dark,
        );
        quad4(
          out,
          'glazed',
          p(z, y, 0.012),
          p(x, h, 0.012),
          p(x, h + 0.105, 0.012),
          p(z, y + 0.105, 0.012),
          black,
        );
        quad4(out, 'brick', p(x, h), p(z, y), p(z, y, -d), p(x, h, -d), shade);
      }
      quad4(out, 'brick', p(a, win.l, -d), p(a, win.l), p(a, arch(a)), p(a, arch(a), -d), fired);
      quad4(out, 'brick', p(b, win.l), p(b, win.l, -d), p(b, arch(b), -d), p(b, arch(b)), shade);
      quad4(out, 'base', p(b, win.l), p(a, win.l), p(a, win.l, -d), p(b, win.l, -d), stone);
    }
  }
  const ledges =
    tier === 0
      ? [
          [5.84, 6.1],
          [10.76, 11.09],
          [t.eave - 0.295, t.eave],
        ]
      : [
          [5.8, 5.98],
          [6.02, 6.16],
          [10.71, 10.91],
          [10.95, 11.15],
          [14.12, 14.29],
          [t.eave - 0.37, t.eave - 0.17],
          [t.eave - 0.142, t.eave + 0.034],
        ];
  for (const [j, [a, b]] of ledges.entries())
    for (let i = 0; i < n; i++) {
      const x = raw[i],
        z = raw[i + 1],
        c = j % 2 ? terra : stone;
      const slot = j % 2 ? 'relief' : 'base';
      band(x, z, a, b, slot, c, j % 2 ? 0.072 : 0.105);
      if (tier > 1) {
        quad4(out, slot, p(z, b, 0.105), p(x, b, 0.105), p(x, b, 0), p(z, b, 0), c);
        if (j % 2 === 1) {
          const m = (x + z) / 2,
            p0 = m - 0.014,
            p1 = m + 0.014,
            y = (a + b) / 2;
          quad4(
            out,
            'glazed',
            p(m, y - 0.054, 0.085),
            p(p0, y, 0.085),
            p(m, y + 0.054, 0.085),
            p(p1, y, 0.085),
            black,
          );
        }
      }
    }
  const u = t.u + t.leanU,
    v = t.v + t.leanV;
  const roofLayers =
    tier === 0
      ? [
          [0, 0.99],
          [0.18, 0.718],
          [0.56, 0.362],
          [0.998, 0.015],
        ]
      : [
          [0, 1.025],
          [0.1, 0.858],
          [0.26, 0.646],
          [0.47, 0.443],
          [0.68, 0.248],
          [0.86, 0.105],
          [0.997, 0.013],
        ];
  const r = (a, y, d) =>
    P(
      u + t.spireU * y + (rad(t.eave) + 0.12) * d * Math.cos(a),
      t.eave + t.roof * y,
      v + t.spireV * y + (rad(t.eave) + 0.12) * d * Math.sin(a),
    );
  for (const [j, [y, d]] of roofLayers.slice(0, -1).entries()) {
    const [h, q] = roofLayers[j + 1];
    for (let i = 0; i < n; i++) {
      const a = raw[i],
        b = raw[i + 1],
        c = tint(roofTint, (((i * 5 + j * 7) % 13) - 6) * 0.004);
      quad4(out, 'slate', r(b, y, d), r(a, y, d), r(a, h, q), r(b, h, q), c);
    }
  }
  const end = r(0, 0.997, 0),
    sp = 1.2;
  const [a, y, b] = end;
  const lift = [a, y + sp, b];
  for (let j = 0; j < 6; j++) {
    const z = (TAU * j) / 6,
      h = (TAU * (j + 1)) / 6;
    tri(
      out,
      'copper',
      [a + 0.095 * Math.cos(z), y, b + 0.095 * Math.sin(z)],
      [a + 0.095 * Math.cos(h), y, b + 0.095 * Math.sin(h)],
      lift,
      brass,
    );
  }
  if (tier > 1)
    for (const [a, h] of [
      [0.41, 0.24],
      [2.2, 0.49],
      [3.8, 0.31],
      [5.73, 0.27],
    ]) {
      const dist = (rad(t.eave) + 0.12) * (1 - 1.178 * h),
        D = (rad(t.eave) + 0.12) * 0.045;
      const x = u + Math.cos(a) * dist + t.spireU * h,
        z = v + Math.sin(a) * dist + t.spireV * h;
      const base = t.eave + t.roof * h;
      prism(out, 'slate', rect(x - D, x + D, z - D, z + D), base - 0.28, base + 0.49, roofTint);
      const f = F([x - D - 0.015, z + D + 0.022], [x + D + 0.019, z + D + 0.022]);
      panel(out, 'inset', f, 0.06, f.length - 0.06, base - 0.139, base + 0.347, 0.005, dark);
    }
}

function archPoints(e, segments) {
  return roundArch(e.width / 2, segments).map(([x, y]) => [e.u, e.v + x, e.spring + y]);
}

function gate(out, tier) {
  const g = s.gate;
  const rows = [g.west, g.east],
    seg = [5, 8, 13, 17][tier];
  const roofs = rows.map((e) => archPoints(e, seg));
  const w = g.west,
    e = g.east;
  const body = (angle, color) => {
    const z = angle * g.sideSpan;
    const start = g.axis - z,
      end = g.axis + z;
    const h = (a, b, k) => P(a, k, b);
    quad4(
      out,
      'brick',
      h(e.u, start, e.ground - 0.66),
      h(w.u, start, w.ground - 0.78),
      h(w.u, start, g.eave),
      h(e.u, start, g.eave),
      color,
    );
    quad4(
      out,
      'brick',
      h(w.u, end, w.ground - 0.78),
      h(e.u, end, e.ground - 0.66),
      h(e.u, end, g.eave),
      h(w.u, end, g.eave),
      color,
    );
  };
  body(1, shade);
  for (const [side, sideData] of rows.entries()) {
    const a = g.axis - g.sideSpan,
      b = g.axis + g.sideSpan,
      f = side === 0 ? F([sideData.u, a], [sideData.u, b]) : F([sideData.u, b], [sideData.u, a]);
    const center = side === 0 ? sideData.v - a : b - sideData.v,
      y = sideData.spring,
      width = sideData.width,
      half = width / 2;
    const lo = sideData.ground - 0.74,
      eave = g.eave,
      opening = roundArch(half, seg).map(([x, z]) => [center + x, y + z]);
    const fillHeight = side === 0 ? 7.3 : 5.9;
    panel(out, 'brick', f, 0, center - half, lo, fillHeight, 0, fired);
    panel(out, 'brick', f, center + half, f.length, lo, fillHeight, 0, fired);
    for (const [i, p] of opening.slice(0, -1).entries()) {
      const q = opening[i + 1];
      quad4(
        out,
        'brick',
        f.P(...p),
        f.P(...q),
        f.P(q[0], fillHeight),
        f.P(p[0], fillHeight),
        fired,
      );
    }
    const levels = tier === 0 ? 1 : 3;
    for (let j = 0; j < levels; j++) {
      const radius = half + 0.06 + j * 0.119,
        nodes = roundArch(radius, seg),
        outer = roundArch(radius + 0.115, seg);
      for (const [i, [u, y0]] of nodes.slice(0, -1).entries()) {
        const [v, h] = nodes[i + 1],
          p = outer[i],
          q = outer[i + 1],
          d = 0.042 + j * 0.035;
        quad4(
          out,
          j === levels - 1 ? 'base' : 'glazed',
          f.P(center + u, y + y0, d),
          f.P(center + v, y + h, d),
          f.P(center + q[0], y + q[1], d),
          f.P(center + p[0], y + p[1], d),
          j === levels - 1 ? stone : shade,
        );
      }
      for (const k of [-1, 1]) {
        const a = center + k * (radius + 0.053);
        panel(out, 'base', f, a - 0.052, a + 0.052, lo, y, 0.06 + j * 0.028, stone);
      }
    }
    const depths = side === 0 ? [8.2, 11.3, 14.47] : [7.29, 11.37, 14.61];
    panel(out, 'brick', f, 0, f.length, fillHeight, eave, 0, tint(fired, 0.014));
    for (const [i, h] of depths.entries()) {
      fbox(out, 'relief', f, 0, f.length, h, h + 0.3, -0.194, 0.146, terra);
      if (tier > 0) fbox(out, 'base', f, 0, f.length, h + 0.3, h + 0.398, -0.058, 0.186, stone);
    }
    const openings =
      side === 0
        ? [
            [9.52, 10.93],
            [12.34, 13.46],
            [15.45, 16.85],
          ]
        : [
            [8.2, 10.47],
            [12.15, 13.72],
            [15.3, 16.64],
          ];
    if (tier > 0)
      for (const [k, [a, b]] of openings.entries()) {
        const n = [4, 6, 8][k] + (tier > 1 ? 2 : 0);
        for (let i = 0; i < n; i++) {
          const u = 4.74 + ((f.length - 9.48) * (i + 0.5)) / n,
            r = 0.37 + (k === 0 ? 0.066 : 0),
            c = (i + k) % 4 === 0 ? dark : plaster;
          const v = roundArch(r, tier > 1 ? 5 : 3).map(([x, y]) => [u + x, b - r + y]);
          fan(
            out,
            c === dark ? 'inset' : 'lime',
            [[u - r, a], [u + r, a], ...v.toReversed()].map(([x, y]) => f.P(x, y, 0.022)),
            c,
          );
          const outer = roundArch(r + 0.125, tier > 1 ? 5 : 3);
          for (const [j, p] of v.slice(0, -1).entries()) {
            const q = v[j + 1],
              a = outer[j],
              b = outer[j + 1];
            quad4(
              out,
              'glazed',
              f.P(...p, 0.034),
              f.P(...q, 0.034),
              f.P(u + b[0], v[0][1] + b[1], 0.034),
              f.P(u + a[0], v[0][1] + a[1], 0.034),
              shade,
            );
          }
          if (k === 0)
            for (const x of [u - r, u + r])
              panel(out, 'glazed', f, x - 0.064, x + 0.064, a, v[0][1], 0.034, shade);
        }
      }
    const raised =
      side === 0
        ? [0.8, 2.05, 3.12, 4.3, 5.41, 4.24, 3.19, 2.12, 0.8]
        : [0.85, 2.94, 4.86, 4.0, 6.07, 3.94, 4.81, 2.89, 0.82];
    const span = f.length / 2 - 4.72,
      h0 = g.eave;
    for (const [i, h] of raised.entries()) {
      const x = f.length / 2 - span + (2 * span * i) / raised.length,
        dx = (2 * span) / raised.length,
        k = h0 + h;
      fbox(
        out,
        'brick',
        f,
        x,
        x + dx,
        h0 - 0.09,
        k,
        -0.41,
        0.12,
        tint(fired, ((i % 3) - 1) * 0.018),
      );
      fbox(out, 'glazed', f, x - 0.029, x + dx + 0.03, k - 0.09, k + 0.081, -0.22, 0.16, shade);
      if (tier > 0 && i > 0 && i < raised.length - 1) {
        panel(out, 'lime', f, x + 0.22, x + dx - 0.22, h0 + 0.75, k - 0.39, 0.137, plaster);
        if (side === 1 && i % 2 === 0) {
          const q = f.P(x + dx / 2, k, -0.109),
            r = 0.307;
          const end = [q[0], q[1] + 1.74, q[2]];
          const ring = Array.from({ length: 8 }, (_, i) => [
            q[0] + r * Math.cos((i * TAU) / 8),
            q[1],
            q[2] + r * Math.sin((i * TAU) / 8),
          ]);
          for (const [i, a] of ring.entries())
            tri(out, 'copper', ring[(i + 1) % ring.length], a, end, patina);
        }
      }
    }
    if (tier > 0) inscription(out, f, center, side, fillHeight);
  }
  for (const [i, a] of roofs[0].slice(0, -1).entries()) {
    const b = roofs[0][i + 1],
      c = roofs[1][i + 1],
      d = roofs[1][i];
    const to = ([u, v, h]) => P(u, h, v);
    quad4(out, 'glazed', to(d), to(c), to(b), to(a), tint(brown, -0.092));
  }
  for (const k of [0, -1]) {
    const [a, b] = roofs.map((points) => points.at(k));
    const a0 = P(a[0], w.ground - 0.77, a[1]),
      a1 = P(a[0], a[2], a[1]),
      b0 = P(b[0], e.ground - 0.77, b[1]),
      b1 = P(b[0], b[2], b[1]);
    const verts = [a0, b0, b1, a1];
    quad4(out, 'brick', ...(k === 0 ? verts : verts.toReversed()), brown);
  }
  const z = g.axis,
    a = g.axis - g.sideSpan,
    b = g.axis + g.sideSpan;
  for (const v of [a, b])
    up(
      out,
      'slate',
      [P(w.u, g.eave, v), P(e.u, g.eave, v), P(e.u, g.ridge, z), P(w.u, g.ridge, z)],
      roofTint,
    );
}

const alphabet = {
  A: [
    [
      [0, 0],
      [0.5, 1],
      [1, 0],
    ],
    [
      [0.23, 0.42],
      [0.77, 0.42],
    ],
  ],
  C: [
    [
      [1, 0.9],
      [0.75, 1],
      [0.23, 0.96],
      [0, 0.72],
      [0, 0.27],
      [0.24, 0.02],
      [0.75, 0],
      [1, 0.1],
    ],
  ],
  D: [
    [
      [0, 0],
      [0, 1],
      [0.65, 0.96],
      [1, 0.68],
      [1, 0.33],
      [0.67, 0.04],
      [0, 0],
    ],
  ],
  E: [
    [
      [1, 1],
      [0, 1],
      [0, 0],
      [1, 0],
    ],
    [
      [0, 0.5],
      [0.78, 0.5],
    ],
  ],
  F: [
    [
      [1, 1],
      [0, 1],
      [0, 0],
    ],
    [
      [0, 0.53],
      [0.81, 0.53],
    ],
  ],
  I: [
    [
      [0.47, 0],
      [0.47, 1],
    ],
  ],
  M: [
    [
      [0, 0],
      [0, 1],
      [0.5, 0.46],
      [1, 1],
      [1, 0],
    ],
  ],
  N: [
    [
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 1],
    ],
  ],
  O: [
    [
      [0.23, 0],
      [0, 0.24],
      [0, 0.78],
      [0.23, 1],
      [0.77, 1],
      [1, 0.78],
      [1, 0.24],
      [0.77, 0],
      [0.23, 0],
    ],
  ],
  P: [
    [
      [0, 0],
      [0, 1],
      [0.75, 1],
      [1, 0.78],
      [0.75, 0.55],
      [0, 0.55],
    ],
  ],
  Q: [
    [
      [0.23, 0],
      [0, 0.24],
      [0, 0.78],
      [0.23, 1],
      [0.77, 1],
      [1, 0.78],
      [1, 0.24],
      [0.77, 0],
      [0.23, 0],
    ],
    [
      [0.63, 0.28],
      [1.04, -0.05],
    ],
  ],
  R: [
    [
      [0, 0],
      [0, 1],
      [0.75, 1],
      [1, 0.78],
      [0.75, 0.55],
      [0, 0.55],
    ],
    [
      [0.45, 0.55],
      [1, 0],
    ],
  ],
  S: [
    [
      [0.96, 0.9],
      [0.73, 1],
      [0.24, 1],
      [0, 0.73],
      [0.26, 0.55],
      [0.76, 0.48],
      [1, 0.24],
      [0.76, 0],
      [0.22, 0],
      [0, 0.11],
    ],
  ],
  T: [
    [
      [0, 1],
      [1, 1],
    ],
    [
      [0.5, 1],
      [0.5, 0],
    ],
  ],
  X: [
    [
      [0, 0],
      [1, 1],
    ],
    [
      [0, 1],
      [1, 0],
    ],
  ],
};
function inscription(out, f, center, side, height) {
  const word = side === 0 ? 'CONCORDIA DOMI FORIS PAX' : 'SPQT';
  const width = side === 0 ? 0.24 : 0.29,
    rise = 0.238,
    y = height - 0.4;
  const from = center - (width * 1.36 * word.length) / 2;
  fbox(
    out,
    'glazed',
    f,
    from - 0.17,
    from + word.length * width * 1.36 + 0.095,
    y - 0.061,
    y + rise + 0.071,
    -0.017,
    0.043,
    black,
  );
  for (const [i, char] of [...word].entries())
    for (const stroke of alphabet[char] ?? []) {
      for (const [j, [a, b]] of stroke.slice(0, -1).entries()) {
        const [c, d] = stroke[j + 1],
          u = from + i * width * 1.36;
        const x = u + a * width,
          v = u + c * width,
          z = y + b * rise,
          w = y + d * rise;
        const l = Math.hypot(v - x, w - z),
          r = 0.012;
        const du = (-(w - z) / l) * r,
          dv = ((v - x) / l) * r;
        quad4(
          out,
          'inset',
          f.P(x - du, z - dv, 0.051),
          f.P(v - du, w - dv, 0.051),
          f.P(v + du, w + dv, 0.051),
          f.P(x + du, z + dv, 0.051),
          brass,
        );
      }
    }
}

function build(sink, tier) {
  const out = withFootprintCaps(sink);
  gate(out, tier);
  for (const t of s.towers) tower(out, tier, t);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
