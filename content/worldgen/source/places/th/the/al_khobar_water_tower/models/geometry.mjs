/** Al-Khobar Water Tower: five flaring fins, a ribbed funnel and thirty bays of pointed windows. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  wall: { graph: 'concrete_plain', slot: 'wall', roughness: 0.86, metallic: 0 },
  trim: { graph: 'concrete_plain', slot: 'trim', roughness: 0.8, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    slot: 'window',
    roughness: 0.3,
    metallic: 0.12,
    name: 'Green window glass',
  },
};

const rose = rgb('d9b9a4');
const upper = rgb('dcc2b0');
const petal = rgb('cda891');
const recess = rgb('b48c76');
const shade = rgb('9c7a67');
const white = rgb('f2ebdf');
const green = rgb('5d7a73');
const greenLit = rgb('7d978c');
const bronze = rgb('6f6a60');
const roofing = rgb('d3bfae');
const funnelMean = rgb('d8bfad');
const bandMean = rgb('b7ab9e');

const RAD = Math.PI / 180;
const at = (deg, r, y) => [r * Math.sin(deg * RAD), y, r * Math.cos(deg * RAD)];
const sub = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unit = (a) => {
  const n = Math.hypot(...a) || 1;
  return a.map((v) => v / n);
};
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

function tri(out, slot, a, b, c, toward, tint) {
  if (Math.hypot(...cross(sub(b, a), sub(c, a))) < 1e-6) return;
  let p = [a, b, c];
  let n = normalFor(a, b, c);
  if (dot(n, toward) < 0) {
    p = [a, c, b];
    n = normalFor(a, c, b);
  }
  out.addTriangle(
    slot,
    'palette:#ffffff',
    p,
    n,
    p.map((q) => [
      (Math.abs(n[0]) > Math.abs(n[2]) ? q[2] : q[0]) / 3,
      (Math.abs(n[1]) > 0.8 ? q[2] : q[1]) / 3,
    ]),
    tint,
  );
}
function four(out, slot, a, b, c, d, toward, tint) {
  tri(out, slot, a, b, c, toward, tint);
  tri(out, slot, a, c, d, toward, tint);
}
/** A polygon that is star-shaped from its first point. */
function fan(out, slot, points, toward, tint) {
  for (let i = 1; i < points.length - 1; i++)
    tri(out, slot, points[0], points[i], points[i + 1], toward, tint);
}
const line = (rows) => (y) => {
  if (y <= rows[0][0]) return rows[0][1];
  for (let i = 1; i < rows.length; i++)
    if (y <= rows[i][0]) {
      const [a, ra] = rows[i - 1];
      const [b, rb] = rows[i];
      return ra + ((rb - ra) * (y - a)) / (b - a);
    }
  return rows.at(-1)[1];
};

// Outlines [height, radius], read from the 2009 and 2014 photographs.
const STEM = 6.4;
const FUNNEL = [
  [52, 6.4],
  [54.5, 6.7],
  [56.8, 7.7],
  [58.1, 8.7],
  [60.1, 10.8],
  [62.5, 13.6],
  [65, 16.4],
  [67.4, 19.3],
  [68.9, 21.2],
];
const funnel = line(FUNNEL);
const FIN = [
  [7, 25.6],
  [8.3, 22.8],
  [10, 18.1],
  [13, 13.3],
  [17.4, 9.6],
  [21.5, 7.4],
  [25.5, 6.5],
  [27.5, 6.4],
];
const CROWN = [
  [70.1, 23.2],
  [71.6, 22.6],
  [73.5, 21.5],
  [74, 21.15],
  [74.7, 20.65],
  [75.6, 19.9],
  [76.9, 18.7],
  [78.2, 16.4],
  [79.2, 13.8],
  [79.8, 12],
];
const crown = line(CROWN);
const TIER = [
  [79.8, 11.9],
  [80.7, 11.65],
  [81.5, 11.15],
  [82.2, 10.5],
  [82.8, 9.7],
  [83.5, 8.4],
  [84.2, 6.2],
];
const tier = line(TIER);
const LANTERN = [
  [84.2, 5.95],
  [85.6, 5.75],
  [86.5, 5.4],
  [87.1, 5.05],
  [87.6, 4.7],
];
const lantern = line(LANTERN);
const DOME = [
  [87.6, 4.7],
  [88.5, 3.75],
  [89.3, 2.55],
  [89.8, 1.3],
  [90, 0],
];
const LEVEL = [54.5, 55.7, 56.8, 58.1, 59.2, 60.1]; // rows of the lattice, 6 degrees apart

/** Raised white rib along a path of [degrees, height] on a surface of revolution. */
function rib(out, path, radius, width, lift, detail, tint = white) {
  const c = path.map(([t, y]) => at(t, radius(y) + lift, y));
  const rows = c.map((p, i) => {
    const [t, y] = path[i];
    const along = unit(sub(c[Math.min(i + 1, c.length - 1)], c[Math.max(i - 1, 0)]));
    const slope = (radius(y + 0.05) - radius(y - 0.05)) / 0.1;
    const n = unit([Math.sin(t * RAD), -slope, Math.cos(t * RAD)]);
    const side = unit(cross(along, n)).map((v) => (v * width) / 2);
    const back = n.map((v) => -v * (lift + 0.12));
    return { n, side, l: p.map((v, k) => v - side[k]), r: p.map((v, k) => v + side[k]), back };
  });
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1];
    const b = rows[i];
    four(out, 'trim', a.l, a.r, b.r, b.l, a.n, tint);
    if (detail < 3) continue;
    for (const [k, s] of [
      ['l', -1],
      ['r', 1],
    ])
      four(
        out,
        'trim',
        a[k],
        b[k],
        b[k].map((v, j) => v + b.back[j]),
        a[k].map((v, j) => v + a.back[j]),
        a.side.map((v) => v * s),
        tint,
      );
  }
}

/** Surface of revolution from rows of [height, radius]. */
function turn(out, slot, rows, steps, tint, start = 0, dip = 0) {
  for (let i = 0; i < steps; i++) {
    const a = start + (360 * i) / steps;
    const b = a + 360 / steps;
    const cut = (k) => (dip && k % 2 ? dip : 0);
    for (let j = 1; j < rows.length; j++) {
      const [y0, r0] = rows[j - 1];
      const [y1, r1] = rows[j];
      const m = (a + b) / 2;
      const n = [Math.sin(m * RAD) * (y1 - y0), r0 - r1, Math.cos(m * RAD) * (y1 - y0)];
      const color = typeof tint === 'function' ? tint(j) : tint;
      four(
        out,
        slot,
        at(a, r0 - cut(i), y0),
        at(b, r0 - cut(i + 1), y0),
        at(b, r1 - cut(i + 1), y1),
        at(a, r1 - cut(i), y1),
        n,
        color,
      );
    }
  }
}

/** One bay of a surface of revolution with recessed openings; opening.w(y) is its half width in degrees. */
function bay(out, center, half, rows, radius, openings, tint, deep, detail, lights) {
  const cell = (slot, t0, t1, y0, y1, r, color, parts) => {
    const n = [Math.sin(center * RAD), 0.2, Math.cos(center * RAD)];
    for (let k = 0; k < parts; k++) {
      const f = (e, g) => e[0] + ((e[1] - e[0]) * g) / parts;
      four(
        out,
        slot,
        at(f(t0, k), r(y0), y0),
        at(f(t0, k + 1), r(y0), y0),
        at(f(t1, k + 1), r(y1), y1),
        at(f(t1, k), r(y1), y1),
        n,
        color,
      );
    }
  };
  const inner = (y) => radius(y) - deep;
  for (let j = 1; j < rows.length; j++) {
    const y0 = rows[j - 1];
    const y1 = rows[j];
    const e = 1e-4;
    let last = [center - half, center - half];
    for (const o of openings) {
      const w0 = o.w(y0 + e);
      const w1 = o.w(y1 - e);
      const l = [center + o.c - w0, center + o.c - w1];
      const r = [center + o.c + w0, center + o.c + w1];
      cell('wall', [last[0], l[0]], [last[1], l[1]], y0, y1, radius, tint, 1);
      if (w0 > 0 || w1 > 0) {
        cell('glass', [l[0], r[0]], [l[1], r[1]], y0, y1, inner, lights(j), 1);
        if (detail >= 2)
          for (const [s, d] of [
            [l, 1],
            [r, -1],
          ]) {
            const side = [Math.cos(center * RAD) * d, 0, -Math.sin(center * RAD) * d];
            four(
              out,
              'trim',
              at(s[0], radius(y0), y0),
              at(s[1], radius(y1), y1),
              at(s[1], inner(y1), y1),
              at(s[0], inner(y0), y0),
              side,
              white,
            );
          }
        if (detail >= 2 && j === 1)
          four(
            out,
            'trim',
            at(l[0], radius(y0), y0),
            at(r[0], radius(y0), y0),
            at(r[0], inner(y0), y0),
            at(l[0], inner(y0), y0),
            [0, 1, 0],
            white,
          );
      }
      last = r;
    }
    cell('wall', [last[0], center + half], [last[1], center + half], y0, y1, radius, tint, 1);
  }
}

/** Stem: fifteen ribs, five glass slots (0, 72, ... degrees) and hollow flutes between the ribs. */
function stem(out, detail) {
  const lo = 7;
  const hi = LEVEL[0];
  const parts = detail >= 3 ? 6 : detail === 2 ? 4 : 2;
  for (let j = 0; j < 15; j++) {
    const t0 = -12 + 24 * j;
    const slot = j % 3 === 0;
    const pts = [];
    if (slot) pts.push([t0, 6.25], [t0 + 5.4, 5.35], [t0 + 18.6, 5.35], [t0 + 24, 6.25]);
    else
      for (let k = 0; k <= parts; k++) {
        const u = k / parts;
        pts.push([t0 + 24 * u, 6.25 - 0.62 * Math.sin(Math.PI * u) ** 0.75]);
      }
    for (let k = 1; k < pts.length; k++) {
      const m = (pts[k - 1][0] + pts[k][0]) / 2;
      const glass = slot && k === 2;
      const [a, b] = [pts[k - 1], pts[k]];
      const n =
        glass || !slot
          ? [Math.sin(m * RAD), 0, Math.cos(m * RAD)]
          : k === 1
            ? [Math.cos(t0 * RAD), 0, -Math.sin(t0 * RAD)]
            : [-Math.cos((t0 + 24) * RAD), 0, Math.sin((t0 + 24) * RAD)];
      four(
        out,
        glass ? 'glass' : 'wall',
        at(a[0], a[1], lo),
        at(b[0], b[1], lo),
        at(b[0], b[1], hi),
        at(a[0], a[1], hi),
        n,
        glass ? green : rose,
      );
    }
    if (slot && detail >= 2) {
      const flat = () => 5.42;
      const step = detail >= 3 ? 2 : 4;
      for (let y = lo + 6; y < hi - 2; y += step)
        rib(
          out,
          [
            [t0 + 5.6, y],
            [t0 + 18.4, y],
          ],
          flat,
          0.1,
          0.02,
          2,
          greenLit,
        );
      if (detail >= 3)
        for (const d of [9.6, 14.4])
          rib(
            out,
            [
              [t0 + d, lo + 4],
              [t0 + d, hi],
            ],
            flat,
            0.08,
            0.02,
            2,
            greenLit,
          );
    }
    if (detail)
      rib(
        out,
        [
          [t0, lo],
          [t0, LEVEL[0] + 0.3],
        ],
        () => STEM - 0.1,
        detail === 1 ? 0.75 : 0.56,
        0.12,
        detail,
      );
  }
}

/** Five curved fins between the glass slots, white along the outer edge. */
function fins(out, detail) {
  const rows = detail >= 2 ? FIN : [FIN[0], FIN[2], FIN[4], FIN[6]];
  for (let k = 0; k < 5; k++) {
    const t = 36 + 72 * k;
    const [s, c] = [Math.sin(t * RAD), Math.cos(t * RAD)];
    const p = (r, y, d) => [r * s + d * c, y, r * c - d * s];
    const half = 0.45;
    for (let j = 1; j < rows.length; j++) {
      const [y0, r0] = rows[j - 1];
      const [y1, r1] = rows[j];
      for (const d of [-half, half])
        four(
          out,
          'wall',
          p(5, y0, d),
          p(r0, y0, d),
          p(r1, y1, d),
          p(5, y1, d),
          [c * d, 0, -s * d],
          rose,
        );
      const n = [s * (y1 - y0), r0 - r1, c * (y1 - y0)];
      four(
        out,
        'trim',
        p(r0, y0, -half),
        p(r0, y0, half),
        p(r1, y1, half),
        p(r1, y1, -half),
        n,
        white,
      );
      if (detail >= 3) {
        const edge = half + 0.05;
        for (const d of [-edge, edge])
          four(
            out,
            'trim',
            p(r0 - 0.4, y0, d),
            p(r0 + 0.02, y0, d),
            p(r1 + 0.02, y1, d),
            p(r1 - 0.4, y1, d),
            [c * d, 0, -s * d],
            white,
          );
        for (const d of [-1, 1])
          four(
            out,
            'trim',
            p(r0 + 0.02, y0, d * half),
            p(r0 + 0.02, y0, d * edge),
            p(r1 + 0.02, y1, d * edge),
            p(r1 + 0.02, y1, d * half),
            n,
            white,
          );
      }
    }
  }
}

/** Stepped glass terraces in the five corners between the fins. */
function terraces(out, detail) {
  // [distance of the riser behind, distance of the glass, height of the tread]
  const steps = detail
    ? [
        [7.2, 8.6, 12.4],
        [8.6, 9.8, 11],
        [9.8, 11, 9.8],
        [11, 12.2, 8.7],
      ]
    : [
        [7.2, 9.4, 11.2],
        [9.4, 12.2, 8.9],
      ];
  for (let k = 0; k < 5; k++)
    for (const [s0, s1, yTop] of steps) {
      const w = 34.6;
      const t = 72 * k;
      const corner = (dist, d, y) => at(t + d * w, dist / Math.cos(w * RAD), y);
      const n = [Math.sin(t * RAD), 0, Math.cos(t * RAD)];
      four(
        out,
        'glass',
        corner(s1, -1, 7),
        corner(s1, 1, 7),
        corner(s1, 1, yTop - 0.25),
        corner(s1, -1, yTop - 0.25),
        n,
        green,
      );
      four(
        out,
        'trim',
        corner(s1, -1, yTop - 0.25),
        corner(s1, 1, yTop - 0.25),
        corner(s1, 1, yTop),
        corner(s1, -1, yTop),
        n,
        white,
      );
      four(
        out,
        'wall',
        corner(s0 - 2.4, -1, yTop),
        corner(s0 - 2.4, 1, yTop),
        corner(s1, 1, yTop),
        corner(s1, -1, yTop),
        [0, 1, 0],
        roofing,
      );
      if (detail >= 3)
        for (let i = -4; i <= 4; i++) {
          const e = (y, o) => {
            const half = s1 * Math.tan(w * RAD);
            const x = (i / 5) * half + o;
            return [
              Math.cos(t * RAD) * x + n[0] * (s1 + 0.04),
              y,
              -Math.sin(t * RAD) * x + n[2] * (s1 + 0.04),
            ];
          };
          four(
            out,
            'trim',
            e(7, -0.05),
            e(7, 0.05),
            e(yTop - 0.25, 0.05),
            e(yTop - 0.25, -0.05),
            n,
            greenLit,
          );
        }
    }
}

/** Funnel: a lattice where the stem ribs split, thirty ribs above it, and round-headed petals. */
function funnelRibs(out, detail) {
  const steps = detail >= 2 ? 60 : 30;
  const low = FUNNEL.filter(([y]) => y <= 58.2).map(([y, r]) => [y, r - 0.12]);
  low.splice(0, 1, [LEVEL[0], 6.45]);
  low.splice(1, 1);
  const high = FUNNEL.filter(([y]) => y >= 58).map(([y, r]) => [y, r - 0.12]);
  turn(out, 'wall', low, steps, detail >= 2 ? recess : funnelMean, 0);
  turn(out, 'wall', high, steps, detail >= 2 ? petal : funnelMean, 0, detail >= 2 ? -0.12 : 0);
  if (detail < 2) return;
  const wide = 0.42;
  const skin = funnel;
  const edge = (t0, a, t1, b) =>
    rib(
      out,
      [
        [t0, LEVEL[a]],
        [t1, LEVEL[b]],
      ],
      skin,
      wide,
      0.12,
      detail,
    );
  for (let j = 0; j < 15; j++) {
    const t = 12 + 24 * j;
    for (const s of [-1, 1]) {
      rib(
        out,
        [
          [t, LEVEL[0]],
          [t + s * 3.8, (LEVEL[0] + LEVEL[1]) / 2 - 0.05],
          [t + s * 6, LEVEL[1]],
          [t + s * 12, LEVEL[2]],
          [t + s * 18, LEVEL[3]],
        ],
        skin,
        wide,
        0.13,
        detail,
      );
      rib(
        out,
        [
          [t + s * 6, LEVEL[1]],
          [t, LEVEL[2]],
          [t - s * 6, LEVEL[3]],
        ],
        skin,
        wide,
        0.12,
        detail,
      );
    }
  }
  for (let k = 0; k < 5; k++) {
    const t = 72 * k;
    for (const s of [-1, 1]) {
      edge(t + s * 6, 3, t - 0, 4);
      edge(t + s * 6, 3, t + s * 12, 4);
      edge(t + s * 18, 3, t + s * 12, 4);
      edge(t, 4, t + s * 6, 5);
      edge(t + s * 12, 4, t + s * 6, 5);
    }
  }
  // Pointed heads of the flutes and glass slots, inside the arch of two neighboring ribs.
  for (let k = 0; k < 15; k++) {
    const t = 24 * k;
    const glass = k % 3 === 0;
    const skinIn = (y) => funnel(Math.max(y, 54.5)) + 0.02;
    const half = [
      [LEVEL[0], 11],
      [55.1, 8.2],
      [LEVEL[1], 5.6],
      [LEVEL[2] - 0.2, 0.4],
    ];
    for (let j = 1; j < half.length; j++) {
      const [[y0, w0], [y1, w1]] = [half[j - 1], half[j]];
      four(
        out,
        glass ? 'glass' : 'wall',
        at(t - w0, skinIn(y0), y0),
        at(t + w0, skinIn(y0), y0),
        at(t + w1, skinIn(y1), y1),
        at(t - w1, skinIn(y1), y1),
        [Math.sin(t * RAD), 0, Math.cos(t * RAD)],
        glass ? green : rose,
      );
    }
  }
  const up = detail >= 3 ? [62.5, 65, 67.2] : [63.5, 67.2];
  for (let k = 0; k < 30; k++) {
    const t = 6 + 12 * k;
    const from = [6, 66].includes(t % 72) ? 5 : 3;
    rib(
      out,
      [[t, LEVEL[from]], ...up.filter((y) => y > LEVEL[from] + 0.6).map((y) => [t, y])],
      skin,
      0.5,
      0.16,
      detail,
    );
    const arch =
      detail >= 3
        ? [
            [0, 67.2],
            [0.9, 68],
            [2.6, 68.6],
            [6, 68.9],
          ]
        : [
            [0, 67.2],
            [2, 68.4],
            [6, 68.9],
          ];
    for (const s of [-1, 1])
      rib(
        out,
        arch.map(([d, y]) => [t + s * d, y]),
        skin,
        0.5,
        0.17,
        detail,
      );
  }
}

const windowHalf = (y) =>
  y < 73.5 ? 4.35 : y < 73.95 ? 3.5 : Math.max(0, 2.75 * (1 - ((y - 73.95) / 1.6) ** 1.35));

/** The wide crown: thirty recessed windows with stepped shoulders under interlaced white arches. */
function crownBand(out, detail) {
  const sill = [
    [68.7, 20.7],
    [68.95, 21.35],
    [70.05, 22.75],
    [71.55, 22.55],
  ];
  const top = CROWN.filter(([y]) => y >= 75.6);
  if (detail < 2) {
    const steps = detail ? 30 : 15;
    turn(out, 'wall', sill, steps, funnelMean, 0);
    turn(
      out,
      'wall',
      [
        [71.55, 22.55],
        [74, 21.15],
        [75.6, 19.9],
      ],
      steps,
      detail ? upper : bandMean,
      0,
    );
    turn(out, 'wall', [...(detail ? top : [top[0], top[2], top.at(-1)])], steps, upper, 0);
    if (!detail) return;
    for (let k = 0; k < 30; k++) {
      const t = 6 + 12 * k;
      const r = (y) => crown(y) + 0.12;
      const n = [Math.sin(t * RAD), 0.3, Math.cos(t * RAD)];
      fan(
        out,
        'glass',
        [
          at(t, r(71.7), 71.7),
          at(t + 4.35, r(71.7), 71.7),
          at(t + 4, r(73.7), 73.7),
          at(t, r(75.4), 75.4),
          at(t - 4, r(73.7), 73.7),
          at(t - 4.35, r(71.7), 71.7),
        ],
        n,
        green,
      );
    }
    return;
  }
  turn(out, 'wall', sill, 60, petal, 0);
  turn(out, 'wall', top, 60, upper, 0);
  const rows =
    detail >= 3 ? [71.55, 73.5, 73.95, 74.4, 74.9, 75.3, 75.6] : [71.55, 73.5, 73.95, 74.8, 75.6];
  const arc = detail >= 3 ? [-6, -4.6, -2.4, 0, 2.4, 4.6, 6] : [-6, -3.4, 0, 3.4, 6];
  for (let k = 0; k < 30; k++) {
    const t = 6 + 12 * k;
    bay(out, t, 6, rows, crown, [{ c: 0, w: windowHalf }], upper, 0.75, detail, (j) =>
      j === 1 ? greenLit : green,
    );
    for (const s of [-1, 1]) {
      rib(
        out,
        [
          [t + s * 3.6, 73.97],
          [t + s * 2.75, 74.35],
          [t + s * 1.6, 75],
          [t + s * 0.2, 75.75],
        ],
        crown,
        0.36,
        0.1,
        detail,
      );
      rib(
        out,
        [
          [t + s * 4.75, 71.55],
          [t + s * 4.75, 73.6],
          [t + s * 3.75, 73.72],
          [t + s * 3.55, 74.1],
        ],
        crown,
        0.32,
        0.1,
        detail,
      );
    }
    if (detail >= 3) {
      const inner = (y) => crown(y) - 0.72;
      for (const d of [-2.2, 0, 2.2])
        rib(
          out,
          [
            [t + d, 71.6],
            [t + d, 73.5],
          ],
          inner,
          0.08,
          0.02,
          2,
          bronze,
        );
    }
    const p = 12 * k;
    rib(
      out,
      arc.map((d) => [p + d, 76.85 - 1.2 * (Math.abs(d) / 6) ** 2.2]),
      crown,
      0.4,
      0.1,
      detail,
    );
    // Pier: down over the widest edge and in to the crest of the petal below.
    const pier = line([
      [68.9, 21.2],
      [70.1, 23.05],
      [71.6, 22.6],
      [73.5, 21.5],
    ]);
    rib(
      out,
      [
        [p, 68.9],
        [p, 70.1],
        [p, 71.6],
        [p, 73.6],
      ],
      pier,
      0.72,
      0.18,
      detail,
    );
  }
}

/** Second tier: ten wide pointed windows and ten pairs; above it the lantern with thirty lights. */
function top(out, detail) {
  if (detail < 2) {
    const steps = detail ? 30 : 10;
    turn(
      out,
      'wall',
      detail ? [TIER[0], TIER[2], TIER[4], TIER[6]] : [TIER[0], TIER[3], TIER[6]],
      steps,
      detail ? upper : bandMean,
      0,
    );
    turn(out, 'wall', [TIER[6], LANTERN[0], LANTERN[2], LANTERN[4]], steps, bandMean, 0);
    turn(out, 'wall', detail ? DOME : [DOME[0], DOME[2], DOME[4]], steps, upper, 0);
    if (detail)
      for (let k = 0; k < 10; k++) {
        const t = 18 + 36 * k;
        const r = (y) => tier(y) + 0.1;
        fan(
          out,
          'glass',
          [
            at(t, r(80), 80),
            at(t + 7, r(80), 80),
            at(t + 6, r(81.3), 81.3),
            at(t, r(82.7), 82.7),
            at(t - 6, r(81.3), 81.3),
            at(t - 7, r(80), 80),
          ],
          [Math.sin(t * RAD), 0.4, Math.cos(t * RAD)],
          green,
        );
      }
  } else {
    const rows = [79.95, 81, 81.35, 81.9, 82.4, 82.8];
    const big = (y) => (y < 81 ? 7.1 : Math.max(0, 7.1 * (1 - ((y - 81) / 1.8) ** 1.5)));
    const small = (y) => (y < 81 ? 2.7 : Math.max(0, 2.3 * (1 - (y - 81) / 0.9)));
    turn(
      out,
      'trim',
      [
        [79.7, 12.1],
        [79.95, 12.05],
      ],
      60,
      white,
      0,
    );
    turn(
      out,
      'wall',
      [
        [79.95, 12.05],
        [79.95, 11.4],
      ],
      60,
      white,
      0,
    );
    turn(
      out,
      'wall',
      [
        [82.8, 9.7],
        [83.5, 8.4],
        [84.2, 6.2],
      ],
      60,
      upper,
      0,
    );
    for (let k = 0; k < 10; k++) {
      const t = 18 + 36 * k;
      bay(out, t, 9, rows, tier, [{ c: 0, w: big }], upper, 0.35, detail, () => greenLit);
      bay(
        out,
        t + 18,
        9,
        rows,
        tier,
        [
          { c: -4.4, w: small },
          { c: 4.4, w: small },
        ],
        upper,
        0.35,
        detail,
        () => green,
      );
      for (const s of [-1, 1]) {
        rib(
          out,
          [
            [t + s * 7.7, 79.95],
            [t + s * 7.7, 81.05],
            [t + s * 6, 81.7],
            [t + s * 3.7, 82.3],
            [t, 83],
          ],
          tier,
          0.3,
          0.1,
          detail,
        );
        rib(
          out,
          [
            [t + 18 + s * 8.1, 79.95],
            [t + 18 + s * 8.1, 81.1],
            [t + 18 + s * 6.4, 81.9],
            [t + 18 + s * 3.6, 82.5],
            [t + 18, 83.05],
          ],
          tier,
          0.26,
          0.1,
          detail,
        );
        for (const c of [-4.4, 4.4])
          if (detail >= 3)
            rib(
              out,
              [
                [t + 18 + c + s * 3.1, 80],
                [t + 18 + c + s * 3, 81.05],
                [t + 18 + c, 82.05],
              ],
              tier,
              0.18,
              0.08,
              detail,
            );
      }
    }
    const light = (y) => (y < 86.5 ? 3.7 : Math.max(0, 3.7 * (1 - ((y - 86.5) / 1) ** 1.6)));
    for (let k = 0; k < 30; k++)
      bay(
        out,
        6 + 12 * k,
        6,
        [84.2, 86.5, 87.1, 87.6],
        lantern,
        [{ c: 0, w: light }],
        white,
        0.22,
        detail,
        () => green,
      );
    turn(
      out,
      'wall',
      [
        [84.2, 6.2],
        [84.2, 5.93],
      ],
      60,
      upper,
      0,
    );
    turn(out, 'wall', DOME, 30, upper, 0);
    if (detail >= 3)
      for (let k = 0; k < 10; k++) {
        const t = 18 + 36 * k;
        const r = 4.02;
        const p = (d, y, o) => at(t + d, r + o, y);
        four(
          out,
          'glass',
          p(-3, 88.1, 0.33),
          p(3, 88.1, 0.33),
          p(3, 88.5, -0.18),
          p(-3, 88.5, -0.18),
          [Math.sin(t * RAD), 0.8, Math.cos(t * RAD)],
          bronze,
        );
      }
  }
  if (detail)
    for (let k = 0; k < 4; k++)
      four(
        out,
        'trim',
        at(90 * k, 0.07, 89.95),
        at(90 * k + 90, 0.07, 89.95),
        at(90 * k + 90, 0.05, 92),
        at(90 * k, 0.05, 92),
        [Math.sin((90 * k + 45) * RAD), 0, Math.cos((90 * k + 45) * RAD)],
        bronze,
      );
}

const ROOF = 7.3;
const FOOT = -1.5;
// Arches of the ring building: [angle, half pitch, radius]; mirrored about the entrance axis.
const BAYS = [
  [33.6, 4.1, 48.2],
  ...[41.4, 48.9, 56.4, 63.9, 71.4, 78.9].map((t) => [t, 3.75, 52]),
  ...[86.6, 94.5, 102.4, 110.3].map((t) => [t, 3.95, 55.5]),
  [125.6, 3.95, 54.2],
  [133.5, 3.95, 54.2],
];
const BLANKS = [
  [114.25, 121.65, 54.9],
  [137.45, 140.6, 54.2],
];

function ringBuilding(out, detail) {
  for (const s of [-1, 1]) {
    for (const [t, hp, r] of BAYS) archBay(out, s * t, hp, r, detail);
    for (const [a, b, r] of BLANKS) wedge(out, s * a, s * b, r, detail);
    // Radial walls where the ring steps in or out.
    for (const [t, r0, r1, cut] of [
      [29.5, 43, 48.2, 0],
      [37.68, 45, 52, 0],
      [82.6, 49, 55.5, 0],
      [114.25, 50, 55.5, 0],
      [121.65, 50, 54.9, 1],
      [140.6, 38, 54.2, 1],
    ]) {
      const side = (t > 100 ? 1 : -1) * s;
      const edge = cut
        ? [
            [0, 5.7],
            [1.2, ROOF],
          ]
        : [
            [0, 4.95],
            [0.5, 6],
            [1.5, 6.95],
            [3.2, ROOF],
          ];
      const outline = [[r0, FOOT], [r1, FOOT], ...edge.map(([d, y]) => [r1 - d, y]), [r0, ROOF]];
      fan(
        out,
        'wall',
        outline.map(([r, y]) => at(s * t, r, y)),
        [Math.cos(s * t * RAD) * side, 0, -Math.sin(s * t * RAD) * side],
        rose,
      );
    }
  }
  // Entrance front behind the domes, and the plain sea side (not photographed).
  const arcs = [
    [-29.5, 29.5, 44, 'glass'],
    [140.6, 219.4, 39, 'wall'],
  ];
  for (const [a, b, r, slot] of arcs) {
    const n = detail >= 2 ? 10 : detail ? 5 : 2;
    for (let i = 0; i < n; i++) {
      const p = a + ((b - a) * i) / n;
      const q = a + ((b - a) * (i + 1)) / n;
      const o = [Math.sin(((p + q) / 2) * RAD), 0, Math.cos(((p + q) / 2) * RAD)];
      four(
        out,
        slot,
        at(p, r, FOOT),
        at(q, r, FOOT),
        at(q, r, 6),
        at(p, r, 6),
        o,
        slot === 'glass' ? shade : rose,
      );
      four(out, 'trim', at(p, r, 6), at(q, r, 6), at(q, r, ROOF), at(p, r, ROOF), o, upper);
    }
  }
  // Flat roof, following the steps of the outer edge.
  const back = 3.2;
  const edges = [];
  const push = (a, b, r) => edges.push([a, b, r]);
  push(-29.5, 29.5, 44);
  push(140.6, 219.4, 39);
  for (const s of [-1, 1]) {
    for (const [t, hp, r] of BAYS)
      push(s * t - hp, s * t + hp, (r - back) / Math.cos(hp * RAD) + 0.03);
    for (const [a, b, r] of BLANKS) push(Math.min(s * a, s * b), Math.max(s * a, s * b), r - 1.2);
  }
  for (const [a, b, r] of edges) {
    const w = b - a;
    const n = w > 20 ? (detail >= 2 ? 10 : detail ? 5 : 2) : 1;
    for (let i = 0; i < n; i++) {
      const p = a + (w * i) / n;
      const q = a + (w * (i + 1)) / n;
      four(
        out,
        'wall',
        at(p, 5, ROOF),
        at(q, 5, ROOF),
        at(q, r, ROOF),
        at(p, r, ROOF),
        [0, 1, 0],
        roofing,
      );
    }
  }
}

/** One bay: white stepped arch, curved cornice, glass set back, and a sloping buttress on each side. */
function archBay(out, t, hp, r, detail) {
  const o = [Math.sin(t * RAD), 0, Math.cos(t * RAD)];
  const e = [Math.cos(t * RAD), 0, -Math.sin(t * RAD)];
  const half = r * Math.tan(hp * RAD);
  const face = r;
  const p = (x, y, z) => [e[0] * x + o[0] * z, y, e[2] * x + o[2] * z];
  const outer = (x) => 4.95 + 1.95 * Math.max(0, 1 - (Math.abs(x) / (half * 0.86)) ** 1.9);
  const w = half - 0.45;
  // Opening outline from the left foot over the point to the right foot.
  const open = [
    [-w, 4.15],
    [-w * 0.86, 4.2],
    [-w * 0.84, 4.75],
    [-w * 0.74, 4.85],
    [-w * 0.55, 5.6],
    [-w * 0.27, 6.2],
    [0, 6.5],
    [w * 0.27, 6.2],
    [w * 0.55, 5.6],
    [w * 0.74, 4.85],
    [w * 0.84, 4.75],
    [w * 0.86, 4.2],
    [w, 4.15],
  ];
  const back = face - 2.6;
  if (detail === 0) {
    four(
      out,
      'wall',
      p(-half, FOOT, face - 1),
      p(half, FOOT, face - 1),
      p(half, ROOF, face - 3.2),
      p(-half, ROOF, face - 3.2),
      [o[0], 0.3, o[2]],
      bandMean,
    );
    return;
  }
  if (detail === 1) {
    four(
      out,
      'glass',
      p(-half, FOOT, face - 0.6),
      p(half, FOOT, face - 0.6),
      p(half, 4.8, face - 0.6),
      p(-half, 4.8, face - 0.6),
      o,
      green,
    );
    fan(
      out,
      'glass',
      [
        p(0, 4.8, face - 0.6),
        p(half * 0.75, 4.8, face - 0.6),
        p(0, 6.6, face - 0.6),
        p(-half * 0.75, 4.8, face - 0.6),
      ],
      o,
      green,
    );
    for (const s of [-1, 1])
      tri(
        out,
        'trim',
        p(s * half, 4.8, face - 0.6),
        p(s * half * 0.75, 4.8, face - 0.6),
        p(0, 6.6, face - 0.6),
        o,
        white,
      );
    for (const s of [-1, 1])
      four(
        out,
        'wall',
        p(0, 6.6, face - 0.6),
        p(s * half, 4.8, face - 0.6),
        p(s * half, ROOF, face - 3.2),
        p(0, ROOF, face - 3.2),
        [o[0], 0.6, o[2]],
        upper,
      );
    buttress(out, p, -half, 0.32, face, back, e, o, detail);
    return;
  }
  const xs = open.map(([x]) => x);
  const crest = [
    [-half, outer(half)],
    ...xs.slice(1, -1).map((x) => [x * 1.06, outer(x * 1.06)]),
    [half, outer(half)],
  ];
  for (let i = 1; i < open.length; i++) {
    const [a, b, c, d] = [open[i - 1], open[i], crest[i], crest[i - 1]];
    four(
      out,
      'trim',
      p(a[0], a[1], face),
      p(b[0], b[1], face),
      p(c[0], c[1], face),
      p(d[0], d[1], face),
      o,
      white,
    );
    // Soffit back to the glass, cornice back to the roof.
    const mid = (a[0] + b[0]) / 2;
    const dir =
      Math.abs(a[1] - b[1]) > Math.abs(a[0] - b[0]) ? p(mid > 0 ? -1 : 1, 0, 0) : [0, -1, 0];
    four(
      out,
      'wall',
      p(a[0], a[1], face),
      p(b[0], b[1], face),
      p(b[0], b[1], back),
      p(a[0], a[1], back),
      dir,
      petal,
    );
    const lift = (q, f) => q + (ROOF - q) * f;
    const rows =
      detail >= 3
        ? [
            [0, 0],
            [0.5, 0.45],
            [1.5, 0.85],
            [3.2, 1],
          ]
        : [
            [0, 0],
            [0.9, 0.7],
            [3.2, 1],
          ];
    for (let j = 1; j < rows.length; j++) {
      const [z0, f0] = rows[j - 1];
      const [z1, f1] = rows[j];
      four(
        out,
        'wall',
        p(d[0], lift(d[1], f0), face - z0),
        p(c[0], lift(c[1], f0), face - z0),
        p(c[0], lift(c[1], f1), face - z1),
        p(d[0], lift(d[1], f1), face - z1),
        [o[0], 0.8, o[2]],
        upper,
      );
    }
  }
  four(
    out,
    'glass',
    p(-half, 0.55, back + 0.02),
    p(half, 0.55, back + 0.02),
    p(half, 6.6, back + 0.02),
    p(-half, 6.6, back + 0.02),
    o,
    green,
  );
  four(
    out,
    'wall',
    p(-half, FOOT, back + 1.2),
    p(half, FOOT, back + 1.2),
    p(half, 0.55, back + 1.2),
    p(-half, 0.55, back + 1.2),
    o,
    rose,
  );
  four(
    out,
    'wall',
    p(-half, 0.55, back),
    p(half, 0.55, back),
    p(half, 0.55, back + 1.2),
    p(-half, 0.55, back + 1.2),
    [0, 1, 0],
    upper,
  );
  if (detail >= 3) {
    const z = back + 0.07;
    for (const x of [-0.6, -0.2, 0.2, 0.6])
      four(
        out,
        'trim',
        p(x * w - 0.05, 0.55, z),
        p(x * w + 0.05, 0.55, z),
        p(x * w + 0.05, 6.4, z),
        p(x * w - 0.05, 6.4, z),
        o,
        bronze,
      );
    for (const y of [2.6, 4.2])
      four(
        out,
        'trim',
        p(-w, y, z + 0.03),
        p(w, y, z + 0.03),
        p(w, y + 0.12, z + 0.03),
        p(-w, y + 0.12, z + 0.03),
        o,
        bronze,
      );
  }
  buttress(out, p, -half, 0.36, face, back, e, o, detail);
  buttress(out, p, half, 0.36, face, back, e, o, detail);
}

function buttress(out, p, x, h, face, back, e, o, detail) {
  const toe = 4.4;
  const slope = toe / 4.5;
  const reach = toe - FOOT * slope;
  const shape = [
    [back, FOOT],
    [face + reach, FOOT],
    [face + 0.03, 4.6],
    [face + 0.03, 4.95],
    [back, 4.95],
  ];
  for (const s of [-1, 1])
    fan(
      out,
      'wall',
      shape.map(([z, y]) => p(x + s * h, y, z)),
      [e[0] * s, 0, e[2] * s],
      rose,
    );
  four(
    out,
    'trim',
    p(x - h, FOOT, face + reach),
    p(x + h, FOOT, face + reach),
    p(x + h, 4.6, face + 0.03),
    p(x - h, 4.6, face + 0.03),
    [o[0], 0.8, o[2]],
    white,
  );
  if (detail >= 2)
    four(
      out,
      'trim',
      p(x - h, 4.6, face + 0.03),
      p(x + h, 4.6, face + 0.03),
      p(x + h, 4.95, face + 0.03),
      p(x - h, 4.95, face + 0.03),
      o,
      white,
    );
}

/** Solid bay with the same slope as the buttresses. */
function wedge(out, a, b, r, detail) {
  const m = (a + b) / 2;
  const o = [Math.sin(m * RAD), 0, Math.cos(m * RAD)];
  const toe = (4.4 * (4.6 - FOOT)) / 4.5;
  const flip = Math.sign(b - a);
  four(
    out,
    'wall',
    at(a, r + toe, FOOT),
    at(b, r + toe, FOOT),
    at(b, r, 4.6),
    at(a, r, 4.6),
    [o[0], 0.8, o[2]],
    rose,
  );
  four(out, 'trim', at(a, r, 4.6), at(b, r, 4.6), at(b, r, 5.7), at(a, r, 5.7), o, white);
  four(
    out,
    'trim',
    at(a, r, 5.7),
    at(b, r, 5.7),
    at(b, r - 1.2, ROOF),
    at(a, r - 1.2, ROOF),
    [o[0], 0.8, o[2]],
    upper,
  );
  if (!detail) return;
  for (const [t, s] of [
    [a, -flip],
    [b, flip],
  ]) {
    const n = [Math.cos(t * RAD) * s, 0, -Math.sin(t * RAD) * s];
    fan(
      out,
      'wall',
      [
        at(t, r - 6, FOOT),
        at(t, r + toe, FOOT),
        at(t, r, 4.6),
        at(t, r, 5.7),
        at(t, r - 1.2, ROOF),
        at(t, r - 6, ROOF),
      ],
      n,
      rose,
    );
  }
}

/** Entrance canopies: ten scalloped arches on columns round each ribbed dome. */
function canopy(out, cx, cz, r, domeRadius, domeTop, detail) {
  const p = (deg, q, y) => [cx + q * Math.sin(deg * RAD), y, cz + q * Math.cos(deg * RAD)];
  const n = 10;
  const step = 360 / n;
  const away = (deg, up = 0) => [Math.sin(deg * RAD), up, Math.cos(deg * RAD)];
  const base = 6.9;
  if (detail < 2) {
    const k = detail ? 10 : 5;
    for (let i = 0; i < k; i++) {
      const [a, b] = [(360 * i) / k, (360 * (i + 1)) / k];
      const m = (a + b) / 2;
      four(out, 'wall', p(a, r, 5), p(b, r, 5), p(b, r, 7.1), p(a, r, 7.1), away(m), funnelMean);
      four(
        out,
        'wall',
        p(a, r, 7.1),
        p(b, r, 7.1),
        p(b, domeRadius, base),
        p(a, domeRadius, base),
        [0, 1, 0],
        roofing,
      );
      four(out, 'wall', p(a, r, 5), p(b, r, 5), p(b, 0.5, 5), p(a, 0.5, 5), [0, -1, 0], shade);
      const mid = [domeRadius * 0.74, base + (domeTop - base) * 0.67];
      four(
        out,
        'wall',
        p(a, domeRadius, base),
        p(b, domeRadius, base),
        p(b, ...mid),
        p(a, ...mid),
        away(m, 0.6),
        funnelMean,
      );
      tri(out, 'wall', p(a, ...mid), p(b, ...mid), p(0, 0, domeTop), away(m, 1), funnelMean);
      if (detail) column(out, p(a, r - 0.45, 0), 0.38, 5, 4);
    }
    return;
  }
  const curve =
    detail >= 3
      ? [-1, -0.8, -0.72, -0.5, -0.25, 0, 0.25, 0.5, 0.72, 0.8, 1]
      : [-1, -0.76, -0.4, 0, 0.4, 0.76, 1];
  const inner = (u) =>
    Math.abs(u) > 0.78 ? 5.35 : 5.35 + 1.45 * (1 - (Math.abs(u) / 0.8) ** 1.9) ** 0.8;
  const outer = (u) => 6.45 + 1.05 * (1 - Math.abs(u) ** 1.8);
  for (let i = 0; i < n; i++) {
    const m = step * i + step / 2;
    const deg = (u) => m + (u * step) / 2;
    for (let j = 1; j < curve.length; j++) {
      const [a, b] = [curve[j - 1], curve[j]];
      const low = (u) => (Math.abs(u) === 1 ? 4.9 : inner(u));
      four(
        out,
        'trim',
        p(deg(a), r, low(a)),
        p(deg(b), r, low(b)),
        p(deg(b), r, outer(b)),
        p(deg(a), r, outer(a)),
        away(m),
        white,
      );
      four(
        out,
        'wall',
        p(deg(a), r, outer(a)),
        p(deg(b), r, outer(b)),
        p(deg(b), domeRadius, base),
        p(deg(a), domeRadius, base),
        away(m, 2),
        upper,
      );
      four(
        out,
        'wall',
        p(deg(a), r, low(a)),
        p(deg(b), r, low(b)),
        p(deg(b), r * 0.62, 6.2),
        p(deg(a), r * 0.62, 6.2),
        [0, -1, 0],
        petal,
      );
    }
    four(
      out,
      'wall',
      p(step * i, r * 0.62, 6.2),
      p(step * (i + 1), r * 0.62, 6.2),
      p(step * (i + 1), 0.3, 6.2),
      p(step * i, 0.3, 6.2),
      [0, -1, 0],
      shade,
    );
    column(out, p(step * i, r - 0.45, 0), 0.36, 5.3, detail >= 3 ? 8 : 4);
  }
  const rows = detail >= 3 ? 8 : 5;
  const profile = Array.from({ length: rows + 1 }, (_, i) => {
    const f = (i / rows) * 90 * RAD;
    return [base + (domeTop - base) * Math.sin(f), domeRadius * Math.cos(f)];
  });
  const steps = 20;
  for (let i = 0; i < steps; i++)
    for (let j = 1; j < profile.length; j++) {
      const [a, b] = [(360 * i) / steps, (360 * (i + 1)) / steps];
      const [[y0, r0], [y1, r1]] = [profile[j - 1], profile[j]];
      four(
        out,
        'wall',
        p(a, r0, y0),
        p(b, r0, y0),
        p(b, r1, y1),
        p(a, r1, y1),
        away((a + b) / 2, 0.8),
        j < rows * 0.45 ? recess : petal,
      );
    }
  // White lattice: ten ribs each way, a quarter turn from base to crown.
  const parts = detail >= 3 ? 9 : 6;
  for (let i = 0; i < n; i++)
    for (const s of [-1, 1]) {
      const pts = Array.from({ length: parts + 1 }, (_, k) => {
        const g = k / parts;
        const f = g * 76 * RAD;
        const lift = 0.1;
        return {
          deg: step * i + s * 72 * g,
          r: (domeRadius + lift) * Math.cos(f),
          y: base + (domeTop - base + lift) * Math.sin(f),
          f,
        };
      });
      for (let k = 1; k < pts.length; k++) {
        const [a, b] = [pts[k - 1], pts[k]];
        const width = (q) => 0.17 + 0.05 * Math.cos(q.f);
        const c = [p(a.deg, a.r, a.y), p(b.deg, b.r, b.y)];
        const nrm = away((a.deg + b.deg) / 2, 0.4 + 2 * Math.sin((a.f + b.f) / 2));
        const side = unit(cross(sub(c[1], c[0]), unit(nrm)));
        const o = (q, w, d) => q.map((v, x) => v + side[x] * w * d);
        four(
          out,
          'trim',
          o(c[0], width(a), -1),
          o(c[0], width(a), 1),
          o(c[1], width(b), 1),
          o(c[1], width(b), -1),
          nrm,
          white,
        );
      }
    }
  const cap = [
    [domeTop - 0.12, 0.95],
    [domeTop + 0.35, 0.75],
    [domeTop + 0.6, 0],
  ];
  for (let i = 0; i < 10; i++)
    for (let j = 1; j < cap.length; j++)
      four(
        out,
        'trim',
        p(36 * i, cap[j - 1][1], cap[j - 1][0]),
        p(36 * i + 36, cap[j - 1][1], cap[j - 1][0]),
        p(36 * i + 36, cap[j][1], cap[j][0]),
        p(36 * i, cap[j][1], cap[j][0]),
        away(36 * i + 18, 0.8),
        white,
      );
}

function column(out, [x, , z], r, top, sides) {
  for (let i = 0; i < sides; i++) {
    const [a, b] = [(2 * Math.PI * i) / sides, (2 * Math.PI * (i + 1)) / sides];
    const q = (t, y) => [x + r * Math.sin(t), y, z + r * Math.cos(t)];
    four(
      out,
      'wall',
      q(a, FOOT),
      q(b, FOOT),
      q(b, top),
      q(a, top),
      [Math.sin((a + b) / 2), 0, Math.cos((a + b) / 2)],
      rose,
    );
  }
}

function entrance(out, detail) {
  canopy(out, 0, 53.4, 8.4, 6.4, 11, detail);
  for (const s of [-1, 1]) canopy(out, s * 14.85, 47.1, 5.9, 4, 9.2, detail);
  // Flat link between the three canopies and the entrance front.
  const y0 = 5.6;
  const y1 = 6.4;
  const pts = [at(-15, 43.5, 0), at(15, 43.5, 0), at(10, 51.5, 0), at(-10, 51.5, 0)];
  const lift = (q, y) => [q[0], y, q[2]];
  four(out, 'wall', ...pts.map((q) => lift(q, y1)), [0, 1, 0], roofing);
  four(out, 'wall', ...pts.map((q) => lift(q, y0)), [0, -1, 0], shade);
  for (const [a, b] of [
    [1, 2],
    [2, 3],
    [3, 0],
  ]) {
    const mid = mix(pts[a], pts[b], 0.5);
    four(
      out,
      'trim',
      lift(pts[a], y0),
      lift(pts[b], y0),
      lift(pts[b], y1),
      lift(pts[a], y1),
      [mid[0], 0, a === 2 ? 10 : 0.5],
      white,
    );
  }
}

function build(out, detail) {
  if (detail) stem(out, detail);
  else
    turn(
      out,
      'wall',
      [
        [7, 6.3],
        [54.5, 6.4],
      ],
      10,
      funnelMean,
      0,
    );
  if (!detail)
    for (let k = 0; k < 5; k++)
      four(
        out,
        'glass',
        at(72 * k - 7, 6.45, 9),
        at(72 * k + 7, 6.45, 9),
        at(72 * k + 7, 6.45, 54),
        at(72 * k - 7, 6.45, 54),
        [Math.sin(72 * k * RAD), 0, Math.cos(72 * k * RAD)],
        green,
      );
  fins(out, detail);
  terraces(out, detail);
  if (detail) funnelRibs(out, detail);
  else
    turn(
      out,
      'wall',
      [
        [54.5, 6.4],
        [58.1, 8.7],
        [68.9, 21.2],
      ],
      15,
      funnelMean,
      0,
    );
  crownBand(out, detail);
  top(out, detail);
  ringBuilding(out, detail);
  entrance(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildMaster = (out) => build(out, 3);
