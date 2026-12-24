/** Measured American and European landmarks. Heights are metres in the authored site frame. */
import { beam, beamPath } from '../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  bays,
  clockFaces,
  frustum,
  surfaces,
  verticalPiers,
} from './pacific-landmark-geometry.mjs';

export { surfaces };

const cream = rgb('d6cbb4'),
  marble = rgb('ece6d6'),
  gray = rgb('a29f97'),
  light = rgb('bbb494'),
  gold = rgb('b39a58'),
  dark = rgb('38414a'),
  blue = rgb('637f90'),
  blueLight = rgb('89a5ab'),
  green = rgb('6d7772'),
  bronze = rgb('6d7160');
const blend = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const yPoint = ([x, z], y) => [x, y, z];
const xy = (f, u, v) => [f.c[0] + f.u[0] * u + f.v[0] * v, f.c[1] + f.u[1] * u + f.v[1] * v];
const rect = (f, a, b, c, d) =>
  [
    [a, c],
    [b, c],
    [b, d],
    [a, d],
  ].map(([u, v]) => xy(f, u, v));
const scale = (ring, c, s) => ring.map((p) => blend(c, p, s));
const plan = (f, s = 1) => rect(f, -f.half[0] * s, f.half[0] * s, -f.half[1] * s, f.half[1] * s);
const circle = (c, r, n) =>
  Array.from({ length: n }, (_, i) => [
    c[0] + r * Math.cos((i * Math.PI * 2) / n),
    c[1] + r * Math.sin((i * Math.PI * 2) / n),
  ]);

function tier(out, ring, y0, y1, level, ink, skip) {
  if (y1 - y0 < 1.2) extrude(out, 'stone', ring, y0, y1, ink);
  else
    bays(out, ring, y0, y1, level, {
      ink,
      wall: 'stone',
      height: skip ?? 4.15,
      width: 3.7,
      glazed: dark,
    });
}
function ribs(out, f, y0, y1, level, tone = cream) {
  verticalPiers(out, plan(f), y0, y1, tone, level, 0.31);
}
function deck(out, ring, c, y, color = cream, over = 1.018) {
  extrude(out, 'trim', scale(ring, c, over), y - 0.19, y + 0.22, color);
}

export function empireState(sink, s, level) {
  const out = withFootprintCaps(sink),
    { outline, steps, frame } = s;
  tier(out, outline, -2.5, 20, level, cream, 5.1);
  for (const [ring, start, end] of steps) tier(out, ring, start, end, level, cream);
  const c = frame.c,
    p = plan(frame);
  tier(out, p, 309.8, 322.8, level, marble, 3.44);
  deck(out, p, c, 321.4, marble, 1.091);
  const cage = plan(frame, 0.72);
  tier(out, cage, 322.7, 332.5, level, cream, 3.9);
  frustum(
    out,
    'stone',
    p,
    [
      [331, 0.72],
      [349, 0.47],
      [360, 0.36],
    ],
    marble,
    c,
  );
  for (const q of p) {
    const end = blend(c, q, 0.38);
    beam(out, 'stone', yPoint(blend(c, q, 0.635), 330.0), yPoint(end, 351), 0.96, 1.15, light);
  }
  const n = [8, 12, 16, 24][level];
  lathe(
    out,
    'stone',
    c,
    [
      [357, 4.25, 4.25],
      [370, 3.56, 3.56],
      [377, 3.2, 3.2],
    ],
    n,
    cream,
  );
  lathe(
    out,
    'glass',
    c,
    [
      [377, 3.22, 3.22],
      [381.25, 3.22, 3.22],
    ],
    n,
    blue,
  );
  lathe(
    out,
    'stone',
    c,
    [
      [381.25, 3.25, 3.25],
      [386, 1.8, 1.8],
    ],
    n,
    marble,
  );
  lathe(
    out,
    'trim',
    c,
    [
      [386, 1.66, 1.66],
      [401, 1.57, 1.57],
      [402, 0.95, 0.95],
      [429, 0.63, 0.63],
      [443.2, 0.18, 0.18],
    ],
    n,
    rgb('9d8e85'),
  );
  if (level >= 2)
    for (const y of [390, 400, 409, 419, 429]) {
      lathe(
        out,
        'trim',
        c,
        [
          [y, 1.67, 1.67],
          [y + 0.57, 1.53, 1.53],
        ],
        n,
        marble,
      );
    }
}

function silverBurst(out, ring, y0, y1, level) {
  const sides = outwardRing(ring),
    half = (y1 - y0) * 0.5;
  for (let j = 0; j < sides.length; j++) {
    const F = wallFace(sides[j], sides[(j + 1) % sides.length]);
    const r = F.length / 2,
      n = [4, 7, 11, 16][level];
    const arch = Array.from({ length: n + 1 }, (_, i) => {
      const a = (i * Math.PI) / n;
      return [r * (1 - Math.cos(a)), y0 + 2 * half * Math.sin(a)];
    });
    for (let i = 0; i < n; i++) {
      const [x, y] = arch[i],
        [z, w] = arch[i + 1];
      tri(
        out,
        'trim',
        F.P(r, y0 - 0.45, 0.34),
        F.P(z, w, 0.34),
        F.P(x, y, 0.34),
        i % 2 === 0 ? marble : gray,
      );
      if (level >= 1) {
        const a = F.P(r + (x - r) * 0.36, y0 + (y - y0) * 0.38, 0.4);
        const b = F.P(r + (z - r) * 0.87, y0 + (w - y0) * 0.89, 0.4);
        const e = F.P(r + (x - r) * 0.82, y0 + (y - y0) * 0.83, 0.4);
        tri(out, 'glass', a, b, e, dark);
      }
    }
    if (level >= 2)
      beamPath(
        out,
        'trim',
        arch.map(([x, y]) => F.P(x, y, 0.4)),
        0.29,
        0.33,
        marble,
      );
  }
}

export function chrysler(sink, s, level) {
  const out = withFootprintCaps(sink),
    { outline, steps, frame } = s,
    c = frame.c;
  tier(out, outline, -2, 48.5, level, cream, 4.12);
  for (const [ring, lo, hi] of steps) tier(out, ring, lo, hi, level, cream);
  const p = plan(frame);
  tier(out, p, 185, 205.9, level, cream, 4.85);
  deck(out, p, c, 199.45, gray, 1.075);
  if (level >= 1)
    for (const q of p) {
      const a = blend(c, q, 1),
        b = blend(c, q, 1.19);
      beam(out, 'trim', yPoint(a, 198.7), yPoint(b, 200.4), 1.0, 1.22, marble);
    }
  const ys = [205.82, 220, 233.3, 244.3, 254.1, 262.7, 269.5, 277.8];
  const sizes = [0.985, 0.88, 0.77, 0.665, 0.56, 0.46, 0.345, 0.21];
  for (let i = 1; i < ys.length; i++) {
    const lower = scale(p, c, sizes[i - 1]);
    extrude(out, 'trim', lower, ys[i - 1], ys[i], gray);
    if (i === 1 || level > 0) silverBurst(out, lower, ys[i - 1] + 0.24, ys[i] - 0.4, level);
  }
  lathe(
    out,
    'trim',
    c,
    [
      [277.75, 2.22, 2.22],
      [293, 1.13, 1.13],
      [319.0, 0.12, 0.12],
    ],
    [6, 10, 14, 18][level],
    marble,
  );
}

function glassSides(out, sections, level) {
  for (let j = 1; j < sections.length; j++) {
    const [a, y0] = sections[j - 1],
      [b, y1] = sections[j];
    const rows = level === 0 ? 1 : Math.max(1, Math.round((y1 - y0) / [1, 16, 6.2, 4.5][level]));
    for (let k = 0; k < a.length; k++) {
      const n = (k + 1) % a.length;
      const columns =
        level >= 2
          ? Math.max(
              1,
              Math.round(
                Math.max(
                  Math.hypot(a[n][0] - a[k][0], a[n][1] - a[k][1]),
                  Math.hypot(b[n][0] - b[k][0], b[n][1] - b[k][1]),
                ) / [1, 1, 11, 7.1][level],
              ),
            )
          : 1;
      const point = (u, v) =>
        yPoint(blend(blend(a[k], a[n], u), blend(b[k], b[n], u), v), y0 + (y1 - y0) * v);
      for (let row = 0; row < rows; row++) {
        const v0 = row / rows,
          v1 = (row + 1) / rows,
          spandrel = level ? v1 - (v1 - v0) * 0.103 : v1;
        for (let col = 0; col < columns; col++) {
          const u0 = col / columns,
            u1 = (col + 1) / columns;
          quad4(
            out,
            'glass',
            point(u0, v0),
            point(u1, v0),
            point(u1, spandrel),
            point(u0, spandrel),
            (k + row + col) % 7 === 3 ? blueLight : k % 2 ? blue : rgb('708b9a'),
          );
        }
        if (level)
          quad4(
            out,
            'trim',
            point(0, spandrel),
            point(1, spandrel),
            point(1, v1),
            point(0, v1),
            gray,
          );
      }
    }
  }
}

export function oneWtc(sink, s, level) {
  const out = withFootprintCaps(sink),
    { outline, frame } = s,
    [a, b] = frame.half,
    c = frame.c;
  const corners = (cut, k) =>
    outwardRing(
      [
        [-1 + cut, -1],
        [1 - cut, -1],
        [1, -1 + cut],
        [1, 1 - cut],
        [1 - cut, 1],
        [-1 + cut, 1],
        [-1, 1 - cut],
        [-1, -1 + cut],
      ].map(([u, v]) => xy(frame, u * a * k, v * b * k)),
    );
  const a0 = corners(0.032, 1),
    t = corners(0.972, 0.953);
  extrude(out, 'foundation', outline, -3.1, 0.2, gray);
  glassSides(
    out,
    [
      [a0, 0.2],
      [a0, 33.5],
      [t, 417],
    ],
    level,
  );
  extrude(out, 'trim', t, 416.98, 418.83, gray);
  const n = [8, 12, 18, 24][level];
  lathe(
    out,
    'trim',
    c,
    [
      [419, 6.8, 6.8],
      [424, 5.2, 5.2],
      [430, 2.7, 2.7],
      [465, 2.5, 2.5],
      [494, 1.4, 1.4],
      [518, 0.83, 0.83],
      [541.32, 0.27, 0.27],
    ],
    n,
    gray,
  );
  if (level >= 1)
    for (const y of [423, 427, 433, 450, 468, 493, 510])
      lathe(
        out,
        'trim',
        c,
        [
          [y, 4.6 - (y - 423) * 0.035, 4.6 - (y - 423) * 0.035],
          [y + 0.21, 4.6 - (y - 423) * 0.035, 4.6 - (y - 423) * 0.035],
        ],
        n,
        marble,
      );
}

export function flatiron(sink, s, level) {
  const out = withFootprintCaps(sink),
    { outline, frame } = s;
  tier(out, outline, -2.2, 9.8, level, gray, 5.3);
  bays(out, outline, 9.79, 24.6, level, {
    wall: 'stone',
    ink: cream,
    glazed: dark,
    height: 4.8,
    width: 4,
  });
  bays(out, outline, 24.59, 72.3, level, {
    wall: 'stone',
    ink: cream,
    glazed: dark,
    height: 4.0,
    width: 4,
  });
  for (const y of [10, 24.5, 72.3, 79.5]) deck(out, outline, frame.c, y, marble, 1.018);
  bays(out, outline, 72.29, 80.7, level, {
    wall: 'stone',
    ink: marble,
    glazed: dark,
    height: 6.0,
    width: 4.15,
    arched: true,
  });
  extrude(out, 'stone', scale(outline, frame.c, 1.031), 80.7, 82.1, marble);
  extrude(out, 'stone', scale(outline, frame.c, 0.8), 82.08, 86.8, cream);
  if (level >= 2) ribs(out, frame, 0, 8.6, level, marble);
}

export function obelisk(sink, s, level) {
  const out = withFootprintCaps(sink),
    { frame, outline } = s,
    c = frame.c;
  const p = plan(frame);
  extrude(out, 'foundation', outline, -2, 0.38, cream);
  // Two marbles, a shade apart: the lower third (1848–1854, Texas, Maryland) is the paler and
  // cooler in every daylight photograph, the shaft above it (1879–1884) a little warmer.
  const lower = rgb('e4e2dc'),
    upper = rgb('ddd6c8');
  frustum(
    out,
    'stone',
    p,
    [
      [0.35, 1],
      [46, 0.8883],
    ],
    lower,
    c,
  );
  frustum(
    out,
    'stone',
    p,
    [
      [46, 0.8883],
      [152.35, 0.6192],
    ],
    upper,
    c,
  );
  frustum(
    out,
    'stone',
    p,
    [
      [152.35, 0.6192],
      [169.294, 0.0015],
    ],
    upper,
    c,
  );
  if (!level) return;
  const r = outwardRing(p);
  let i = 0;
  for (const [a, b] of r.map((a, k) => [a, r[(k + 1) % r.length]])) {
    const F = wallFace(a, b);
    if (i++ === 0)
      opening(out, F, F.length / 2, 0.45, 1.9, 2.71, {
        head: 'round',
        frame: cream,
        frameWidth: 0.14,
        glass: dark,
        sill: false,
      });
  }
  const high = outwardRing(scale(p, c, 0.622));
  for (let k = 0; k < high.length; k++) {
    const F = wallFace(high[k], high[(k + 1) % high.length]);
    for (const offset of [-0.83, 0.83]) {
      const u = F.length / 2 + offset;
      quad4(
        out,
        'glass',
        F.P(u - 0.42, 149.36, 0.078),
        F.P(u + 0.42, 149.36, 0.078),
        F.P(u + 0.42, 150.2, 0.078),
        F.P(u - 0.42, 150.2, 0.078),
        dark,
      );
    }
  }
}

function columnsOn(out, F, y0, y1, level, positions, r, color = marble) {
  for (const d of positions) {
    const [x, , z] = F.P(d, y0, 0.12);
    lathe(
      out,
      'stone',
      [x, z],
      [
        [y0, r * 1.15, r * 1.15],
        [y0 + 0.65, r, r],
        [y1 - 1, r * 0.81, r * 0.81],
        [y1, r * 1.14, r * 1.14],
      ],
      level >= 2 ? 8 : 5,
      color,
    );
  }
}

export function capitol(sink, s, level) {
  const out = withFootprintCaps(sink),
    { outline, cupola, wings, rotunda } = s;
  bays(out, outline, -1.2, 21.14, level, { ink: marble, width: 6.2, height: 6, glazed: dark });
  for (const wing of wings) {
    tier(out, wing, 21.07, 24.16, level, marble);
    const R = outwardRing(wing);
    const F = wallFace(R[0], R[1]);
    if (level >= 1) {
      const count = Math.max(2, Math.round(F.length / 5.2));
      columnsOn(
        out,
        F,
        2.7,
        20.86,
        level,
        Array.from({ length: count }, (_, i) => (F.length * (i + 0.5)) / count),
        0.85,
      );
    }
  }
  const n = [6, 14, 26, 40][level],
    c = cupola;
  extrude(out, 'stone', rotunda, 21.1, 28.6, marble);
  const lower = [
    [28.59, 17.8, 17.8],
    [30, 17.8, 17.8],
    [39.55, 17.1, 17.1],
    [40.85, 17.8, 17.8],
    [49.7, 15.3, 15.3],
    [51.35, 15.3, 15.3],
  ];
  lathe(out, 'stone', c, lower, n, marble);
  if (level >= 1)
    for (const [i, p] of circle(c, 17.17, [4, 14, 22, 30][level]).entries()) {
      lathe(
        out,
        'stone',
        p,
        [
          [30.1, 0.73, 0.73],
          [38.65, 0.62, 0.62],
          [39.43, 0.85, 0.85],
        ],
        level === 3 ? 8 : 6,
        marble,
      );
      if (level >= 2 && i % 2 === 0) {
        const a = Math.atan2(p[1] - c[1], p[0] - c[0]);
        beam(
          out,
          'stone',
          [c[0] + 15 * Math.cos(a), 41, c[1] + 15 * Math.sin(a)],
          [c[0] + 14.95 * Math.cos(a), 49.5, c[1] + 14.95 * Math.sin(a)],
          0.32,
          0.29,
          marble,
        );
      }
    }
  const shell = [
    [51.3, 14.7],
    [54, 14.53],
    [58.4, 13.8],
    [61.9, 12.35],
    [65.1, 10.02],
    [67.6, 7.22],
    [69.4, 3.74],
  ];
  lathe(
    out,
    'stone',
    c,
    shell.map(([y, r]) => [y, r, r]),
    n,
    marble,
  );
  if (level >= 2)
    for (let i = 0; i < 20; i++) {
      const a = (i * Math.PI) / 10;
      beamPath(
        out,
        'stone',
        shell.map(([y, r]) => [
          c[0] + (r + 0.06) * Math.cos(a),
          y,
          c[1] + (r + 0.06) * Math.sin(a),
        ]),
        0.16,
        0.18,
        cream,
      );
    }
  lathe(
    out,
    'stone',
    c,
    [
      [69.37, 3.76, 3.76],
      [71.4, 3.9, 3.9],
      [77.1, 2.59, 2.59],
      [80.85, 1.71, 1.71],
    ],
    n,
    marble,
  );
  lathe(
    out,
    'trim',
    c,
    [
      [80.78, 0.82, 0.82],
      [81.5, 1.2, 1.2],
      [83.8, 1.05, 1.05],
      [85.5, 0.55, 0.55],
      [87.62, 0.46, 0.46],
    ],
    level >= 2 ? 10 : 6,
    bronze,
  );
}

function vault(out, f, axis, u, v, span, low, top, level) {
  const swap = ([a, b]) => (axis ? [b, a] : [a, b]);
  const at = (x, y, z) => yPoint(xy(f, ...swap([x, z])), y);
  const segment = [5, 9, 15, 20][level];
  for (let i = 0; i < segment; i++) {
    const t0 = (i * Math.PI) / segment,
      t1 = ((i + 1) * Math.PI) / segment;
    const x0 = -u * Math.cos(t0),
      x1 = -u * Math.cos(t1),
      y0 = low + span * Math.sin(t0),
      y1 = low + span * Math.sin(t1);
    const [a, b, c, d] = [at(x0, y0, -v), at(x1, y1, -v), at(x1, y1, v), at(x0, y0, v)];
    quad4(out, 'stone', a, d, c, b, gray);
    for (const sign of [-1, 1]) {
      const q = [
        at(x0, y0, sign * v),
        at(x1, y1, sign * v),
        at(x1, top, sign * v),
        at(x0, top, sign * v),
      ];
      if (sign > 0 !== axis) q.reverse();
      quad4(out, 'stone', ...q, cream);
    }
    if (level >= 2) {
      for (const sign of [-1, 1])
        beam(
          out,
          'trim',
          at(x0, y0 + 0.32, sign * (v + 0.04)),
          at(x1, y1 + 0.32, sign * (v + 0.04)),
          0.46,
          0.78,
          light,
        );
    }
  }
}

export function parisArch(sink, s, level) {
  const out = withFootprintCaps(sink),
    { frame } = s,
    [half, depth] = frame.half,
    c = frame.c;
  const opening = 7.24;
  for (const sign of [-1, 1]) {
    const ring = rect(frame, sign * opening, sign * half, -depth, depth);
    extrude(out, 'stone', ring, -1, 31.7, cream);
    const edge = outwardRing(ring);
    if (level >= 1)
      for (const [i, a] of edge.entries()) {
        const F = wallFace(a, edge[(i + 1) % edge.length]);
        if (F.length < 6) continue;
        for (const y of [2.4, 13.2, 16.2])
          fbox(out, 'trim', F, 0.14, F.length - 0.14, y, y + 0.35, 0, 0.39, light);
        if (level >= 2)
          fbox(out, 'stone', F, F.length * 0.19, F.length * 0.81, 8, 17, 0, 0.53, light);
      }
  }
  vault(out, frame, false, opening, depth, 6.1, 23, 31.72, level);
  const p = plan(frame);
  extrude(out, 'stone', p, 31.71, 38.14, cream);
  extrude(out, 'stone', scale(p, c, 1.054), 38.14, 40.18, marble);
  const attic = scale(p, c, 0.965);
  extrude(out, 'stone', attic, 40.16, 48.57, cream);
  extrude(out, 'stone', scale(p, c, 1.018), 48.58, 49.91, light);
  if (level >= 2) {
    const ring = outwardRing(attic);
    for (let j = 0; j < ring.length; j++) {
      const F = wallFace(ring[j], ring[(j + 1) % ring.length]);
      for (let k = 0; k < Math.round(F.length / 3.2); k++) {
        const u = (k + 0.53) * 3.2;
        if (u + 1.05 < F.length)
          fbox(out, 'stone', F, u - 0.91, u + 0.91, 43.1, 46.6, 0.02, 0.43, light);
      }
    }
  }
}

export function elizabeth(sink, s, level) {
  const out = withFootprintCaps(sink),
    { outline, frame } = s,
    c = frame.c;
  const p = plan(frame),
    dial = scale(p, c, 1.045),
    upper = scale(p, c, 0.925);
  tier(out, outline, -1.35, 7, level, cream);
  tier(out, p, 7, 47.9, level, cream, 6.2);
  ribs(out, frame, 7.1, 50.6, level, light);
  deck(out, p, c, 49.08, marble, 1.104);
  extrude(out, 'stone', dial, 49.06, 61.4, cream);
  const r = outwardRing(dial);
  for (let k = 0; k < r.length; k++) {
    const F = wallFace(r[k], r[(k + 1) % r.length]);
    fbox(
      out,
      'trim',
      F,
      (F.length - 8.21) / 2,
      (F.length + 8.21) / 2,
      51.68,
      60.12,
      0.035,
      0.255,
      blue,
    );
  }
  clockFaces(out, dial, 56.12, 3.52, level, { face: marble, mark: dark });
  deck(out, p, c, 61.1, gold, 1.13);
  bays(out, upper, 61.4, 72.42, level, { ink: light, height: 5.3, width: 4.2, arched: true });
  deck(out, p, c, 72.37, gold, 1.083);
  frustum(
    out,
    'roof',
    p,
    [
      [72.42, 1.03],
      [79, 0.85],
      [83.8, 0.56],
      [87.4, 0.33],
      [94.5, 0.134],
    ],
    green,
    c,
  );
  lathe(
    out,
    'trim',
    c,
    [
      [94.49, 0.63, 0.63],
      [96.12, 0.13, 0.13],
    ],
    8,
    gold,
  );
  if (level >= 1)
    for (const q of dial) {
      const x = blend(c, q, 0.97);
      lathe(
        out,
        'stone',
        x,
        [
          [60.53, 1.18, 1.18],
          [74, 1.06, 1.06],
          [76.8, 0.75, 0.75],
          [79.25, 0.077, 0.077],
        ],
        level >= 2 ? 8 : 5,
        light,
      );
    }
}
