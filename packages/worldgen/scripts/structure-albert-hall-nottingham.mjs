/** Albert Hall, Nottingham: terracotta front and tower, brick hall and tiled rear on the mapped outline. */
import './install-deterministic-math.mjs';
import fs from 'node:fs';
import earcut from 'earcut';
import { beam, cross, normalFor, sphere } from './authored-structure-mesh.mjs';
import { rgb } from './landmark-model-helpers.mjs';

const plan = JSON.parse(
    fs.readFileSync(
      new URL(
        '../../../content/worldgen/source/places/gc/gcr/albert_hall_nottingham/plan-controls.json',
        import.meta.url,
      ),
    ),
  ),
  ref = 'palette:#ffffff',
  tau = Math.PI * 2,
  FOUNDATION = -4.1,
  FRONT_FOOT = -0.9,
  C = {
    buff: rgb('b7a58b'),
    brick: rgb('89624e'),
    roof: rgb('666860'),
    glass: rgb('45504e'),
    metal: rgb('4d504b'),
    joint: rgb('8e806c'),
  },
  pale = rgb('d3cdbd'),
  surfaces = {
    buff: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.93, metallic: 0 },
    brick: { slot: 'wall', graph: 'brick', roughness: 0.94, metallic: 0 },
    roof: { slot: 'roof', graph: 'slate', roughness: 0.87, metallic: 0 },
    glass: { slot: 'trim', localRef: 'palette:#feffff', roughness: 0.29, metallic: 0.04 },
    metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.73, metallic: 0.35 },
    joint: { slot: 'trim', localRef: ref, roughness: 1, metallic: 0 },
  };
const rect = (x, z, w, l) => [
    [x - w / 2, z - l / 2],
    [x + w / 2, z - l / 2],
    [x + w / 2, z + l / 2],
    [x - w / 2, z + l / 2],
  ],
  area = (p) =>
    p.reduce(
      (s, a, i) => s + a[0] * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * a[1],
      0,
    ) / 2,
  vary = (c, k) => c.map((v) => Math.min(1, Math.max(0, v * k)));
function tri(o, s, p, h, col = C[s]) {
  p = p.map((p) => p.map(Math.fround));
  const n = cross(
    p[1].map((v, i) => v - p[0][i]),
    p[2].map((v, i) => v - p[0][i]),
  );
  if (Math.hypot(...n) < 1e-8) return;
  if (h && n.reduce((s, v, i) => s + v * h[i], 0) < 0) [p[1], p[2]] = [p[2], p[1]];
  o.addTriangle(
    s,
    ref,
    p,
    normalFor(...p),
    p.map((p) => [p[0] + p[2], p[1]]),
    col,
  );
}
function Q(o, s, p, h, col = C[s]) {
  tri(o, s, [p[0], p[1], p[2]], h, col);
  tri(o, s, [p[0], p[2], p[3]], h, col);
}
function cap(o, s, p, y, up = true, col = C[s]) {
  const ix = earcut(p.flat());
  for (let i = 0; i < ix.length; i += 3)
    tri(
      o,
      s,
      ix.slice(i, i + 3).map((j) => [p[j][0], y, p[j][1]]),
      [0, up ? 1 : -1, 0],
      col,
    );
}
function prism(o, s, p, y0, y1, col = C[s]) {
  const sign = area(p) > 0 ? 1 : -1;
  for (let i = 0; i < p.length; i++) {
    const j = (i + 1) % p.length;
    Q(
      o,
      s,
      [
        [p[i][0], y0, p[i][1]],
        [p[j][0], y0, p[j][1]],
        [p[j][0], y1, p[j][1]],
        [p[i][0], y1, p[i][1]],
      ],
      [sign * (p[j][1] - p[i][1]), 0, sign * (p[i][0] - p[j][0])],
      col,
    );
  }
  cap(o, s, p, y0, false, col);
  cap(o, s, p, y1, true, col);
}
function extrude(o, s, p, z0, z1, col = C[s]) {
  const ix = earcut(p.flat()),
    sign = area(p) > 0 ? 1 : -1;
  for (const [z, sg] of [
    [z0, -1],
    [z1, 1],
  ])
    for (let i = 0; i < ix.length; i += 3)
      tri(
        o,
        s,
        ix.slice(i, i + 3).map((j) => [p[j][0], p[j][1], z]),
        [0, 0, sg],
        col,
      );
  for (let i = 0; i < p.length; i++) {
    const j = (i + 1) % p.length;
    Q(
      o,
      s,
      [
        [p[i][0], p[i][1], z0],
        [p[j][0], p[j][1], z0],
        [p[j][0], p[j][1], z1],
        [p[i][0], p[i][1], z1],
      ],
      [sign * (p[j][1] - p[i][1]), sign * (p[i][0] - p[j][0]), 0],
      col,
    );
  }
}
const B = (o, s, a, b, w, h = w, col = C[s]) => beam(o, s, a, b, w, h, col);
function lathe(o, s, x, z, profile, n, col = C[s], flute = 0) {
  let last;
  for (const [y, r] of profile) {
    const p = Array.from({ length: n }, (_, i) => {
      const a = (i * tau) / n,
        rr = r * (1 - (flute ? (0.045 * (1 - Math.cos(a * flute))) / 2 : 0));
      return [x + rr * Math.cos(a), z + rr * Math.sin(a)];
    });
    if (last) {
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        Q(
          o,
          s,
          [
            [last.p[i][0], last.y, last.p[i][1]],
            [last.p[j][0], last.y, last.p[j][1]],
            [p[j][0], y, p[j][1]],
            [p[i][0], y, p[i][1]],
          ],
          [Math.cos(((i + 0.5) * tau) / n), 0, Math.sin(((i + 0.5) * tau) / n)],
          col,
        );
      }
    } else cap(o, s, p, y, false, col);
    last = { p, y };
  }
  cap(o, s, last.p, last.y, true, col);
}
function frame(o, x, y, w, h, z, d) {
  if (d === 0) return;
  if (d === 1) {
    for (const sign of [-1, 1])
      Q(
        o,
        'buff',
        [
          [x + (sign * w) / 2 - 0.08, y, z],
          [x + (sign * w) / 2 + 0.08, y, z],
          [x + (sign * w) / 2 + 0.08, y + h, z],
          [x + (sign * w) / 2 - 0.08, y + h, z],
        ],
        [0, 0, 1],
        pale,
      );
    for (const yy of [y, y + h])
      Q(
        o,
        'buff',
        [
          [x - w / 2, yy - 0.08, z],
          [x + w / 2, yy - 0.08, z],
          [x + w / 2, yy + 0.08, z],
          [x - w / 2, yy + 0.08, z],
        ],
        [0, 0, 1],
        pale,
      );
    return;
  }
  for (const s of [-1, 1])
    B(o, 'buff', [x + (s * w) / 2, y, z], [x + (s * w) / 2, y + h, z], 0.16, 0.18, pale);
  for (const yy of [y, y + h])
    B(o, 'buff', [x - w / 2, yy, z], [x + w / 2, yy, z], 0.17, 0.18, pale);
}
function window(o, x, y, w, h, z, d) {
  Q(
    o,
    'glass',
    [
      [x - w / 2, y, z],
      [x + w / 2, y, z],
      [x + w / 2, y + h, z],
      [x - w / 2, y + h, z],
    ],
    [0, 0, 1],
  );
  frame(o, x, y, w, h, z + 0.06, d);
  if (d === 1) {
    Q(
      o,
      'buff',
      [
        [x - 0.03, y, z + 0.09],
        [x + 0.03, y, z + 0.09],
        [x + 0.03, y + h, z + 0.09],
        [x - 0.03, y + h, z + 0.09],
      ],
      [0, 0, 1],
      pale,
    );
    Q(
      o,
      'buff',
      [
        [x - w / 2, y + h * 0.5 - 0.025, z + 0.09],
        [x + w / 2, y + h * 0.5 - 0.025, z + 0.09],
        [x + w / 2, y + h * 0.5 + 0.025, z + 0.09],
        [x - w / 2, y + h * 0.5 + 0.025, z + 0.09],
      ],
      [0, 0, 1],
      pale,
    );
    return;
  }
  if (d >= 2) {
    B(o, 'buff', [x, y, z + 0.09], [x, y + h, z + 0.09], 0.055, 0.06, pale);
    const n = d === 3 ? Math.max(2, Math.round(h / 1.3)) : 2;
    for (let i = 1; i < n; i++)
      B(
        o,
        'buff',
        [x - w / 2, y + (i * h) / n, z + 0.09],
        [x + w / 2, y + (i * h) / n, z + 0.09],
        0.045,
        0.055,
        pale,
      );
  }
}
function archRing(o, s, x, spring, r, rz, z, width, d, col = C[s], start = 0, end = Math.PI) {
  const n = [4, 7, 14, 24][d];
  for (let i = 0; i < n; i++) {
    const a = start + ((end - start) * i) / n,
      b = start + ((end - start) * (i + 1)) / n,
      p = [
        [x + r * Math.cos(a), spring + rz * Math.sin(a)],
        [x + r * Math.cos(b), spring + rz * Math.sin(b)],
        [x + (r + width) * Math.cos(b), spring + (rz + width) * Math.sin(b)],
        [x + (r + width) * Math.cos(a), spring + (rz + width) * Math.sin(a)],
      ];
    if (d < 3)
      Q(
        o,
        s,
        p.map((p) => [...p, z]),
        [0, 0, 1],
        col,
      );
    else extrude(o, s, p, z - 0.12, z + 0.12, col);
  }
}
function archFill(o, s, x, y, w, spring, rise, z, d, col = C[s]) {
  const n = [4, 7, 14, 24][d],
    p = [
      [x - w / 2, y],
      [x + w / 2, y],
      [x + w / 2, spring],
      ...Array.from({ length: n }, (_, i) => {
        const a = ((i + 1) * Math.PI) / n;
        return [x + (w / 2) * Math.cos(a), spring + rise * Math.sin(a)];
      }),
    ];
  extrude(o, s, p, z - 0.035, z + 0.035, col);
}
function roundWindow(o, x, y, r, z, d) {
  const n = [6, 10, 20, 32][d],
    p = Array.from({ length: n }, (_, i) => [
      x + r * Math.cos((i * tau) / n),
      y + r * Math.sin((i * tau) / n),
    ]);
  extrude(o, 'glass', p, z - 0.02, z + 0.02);
  archRing(o, 'buff', x, y, r, r, z + 0.05, 0.16, d, C.buff, 0, tau);
  if (d >= 1) {
    B(o, 'buff', [x - r, y, z + 0.1], [x + r, y, z + 0.1], 0.06, 0.06, pale);
    B(o, 'buff', [x, y - r, z + 0.1], [x, y + r, z + 0.1], 0.06, 0.06, pale);
  }
}
function column(o, x, z, y, h, r, d) {
  const n = [4, 6, 12, 32][d],
    prof =
      d < 2
        ? [
            [y, r * 1.15],
            [y + 0.25, r],
            [y + h - 0.4, r * 0.85],
            [y + h, r * 1.3],
          ]
        : [
            [y, r * 1.3],
            [y + 0.15, r * 1.3],
            [y + 0.32, r],
            [y + h * 0.4, r * 0.98],
            [y + h - 0.5, r * 0.83],
            [y + h - 0.27, r * 1.1],
            [y + h - 0.12, r * 1.32],
            [y + h, r * 1.32],
          ];
  lathe(o, 'buff', x, z, prof, n, C.buff, d === 3 ? 16 : 0);
  if (d >= 1) prism(o, 'buff', rect(x, z, r * 3, r * 2.7), y + h, y + h + 0.16);
  if (d >= 3)
    for (const sign of [-1, 1]) {
      const cx = x + sign * r * 0.85,
        cy = y + h - 0.18;
      archRing(o, 'buff', cx, cy, r * 0.4, r * 0.4, z + r * 0.75, r * 0.11, d, C.buff, 0, tau);
    }
}
function pediment(o, x, y, w, h, z, d, fill = true) {
  if (fill)
    extrude(
      o,
      'buff',
      [
        [x - w / 2, y],
        [x + w / 2, y],
        [x, y + h],
      ],
      z - 0.35,
      z + 0.03,
    );
  B(o, 'buff', [x - w / 2 - 0.15, y, z + 0.18], [x, y + h + 0.1, z + 0.18], 0.25, 0.3);
  B(o, 'buff', [x, y + h + 0.1, z + 0.18], [x + w / 2 + 0.15, y, z + 0.18], 0.25, 0.3);
  if (d)
    for (const s of [-1, 1])
      B(
        o,
        'buff',
        [x + s * w * 0.5, y - 0.12, z + 0.14],
        [x + s * w * 0.15, y - 0.12, z + 0.14],
        0.22,
        0.3,
      );
}
function festoon(o, x, y, z, w, h, d) {
  if (d < 2) return;
  const n = d === 3 ? 15 : 5;
  for (let i = 0; i < n; i++) {
    const a = i / n,
      b = (i + 1) / n,
      P = (t) => [x + (t - 0.5) * w, y - h * Math.sin(Math.PI * t), z];
    B(o, 'buff', P(a), P(b), 0.12, 0.16);
    if (d === 3 && i % 2 === 0) sphere(o, 'buff', P((a + b) / 2), [0.15, 0.22, 0.1], C.buff, 6, 3);
  }
}
function shield(o, x, y, z, d) {
  if (d < 2) return;
  const p = [
    [x - 0.38, y + 0.52],
    [x + 0.38, y + 0.52],
    [x + 0.45, y + 0.1],
    [x + 0.27, y - 0.35],
    [x, y - 0.55],
    [x - 0.27, y - 0.35],
    [x - 0.45, y + 0.1],
  ];
  extrude(o, 'buff', p, z - 0.05, z + 0.16);
  for (const s of [-1, 1]) festoon(o, x + s * 0.72, y + 0.25, z + 0.16, 0.7, 0.42, d);
  if (d === 3)
    for (let i = 0; i < 8; i++) {
      const a = (i * tau) / 8;
      sphere(
        o,
        'buff',
        [x + Math.cos(a) * 0.6, y + Math.sin(a) * 0.73, z + 0.14],
        [0.16, 0.2, 0.12],
        C.buff,
        6,
        3,
      );
    }
}
function balustrade(o, x0, x1, y, z, d) {
  if (d === 0) {
    Q(
      o,
      'buff',
      [
        [x0, y, z],
        [x1, y, z],
        [x1, y + 1.0, z],
        [x0, y + 1.0, z],
      ],
      [0, 0, 1],
    );
    return;
  }
  B(o, 'buff', [x0, y, z], [x1, y, z], 0.24, 0.2);
  B(o, 'buff', [x0, y + 1, z], [x1, y + 1, z], 0.3, 0.2);
  const count = Math.max(2, Math.ceil((x1 - x0) / (d === 1 ? 1.3 : 0.55)));
  for (let i = 0; i <= count; i++) {
    const x = x0 + ((x1 - x0) * i) / count;
    if (d === 1) prism(o, 'buff', rect(x, z, 0.16, 0.2), y + 0.1, y + 0.9);
    else
      lathe(
        o,
        'buff',
        x,
        z,
        [
          [y + 0.1, 0.12],
          [y + 0.2, 0.08],
          [y + 0.46, 0.15],
          [y + 0.64, 0.11],
          [y + 0.8, 0.06],
          [y + 0.9, 0.11],
        ],
        d === 3 ? 8 : 6,
      );
  }
}
// Heights of the hall behind the front, read from two open photographs with the mapped width of 27 m:
// rear eaves 10 m, ridge about 17.5 m above the pavement before the west front.
const EAVES = 10,
  RIDGE = 17.5,
  HIP = -29.2,
  ROOF = { x0: -15.42, x1: 12.08, z0: -43.05, z1: -4.6, cx: -1.7 },
  FALL = (RIDGE - EAVES) / (HIP - ROOF.z0);
const cream = rgb('d9d3c3'),
  creamJoint = rgb('bcb5a4'),
  band = rgb('8c5b48'),
  frameBrown = rgb('4a3935'),
  spandrel = rgb('4b302b'),
  doorRed = rgb('6c3631'),
  hungTile = rgb('a9a59a');
const domeStone = vary(C.buff, 0.8);
const northX = (z) => -15.09 + 0.0037 * z;
function flatArch(o, s, x, y, w, spring, rise, z, d, col = C[s]) {
  if (d === 3) return archFill(o, s, x, y, w, spring, rise, z, d, col);
  const n = [4, 6, 14][d],
    p = [
      [x - w / 2, y],
      [x + w / 2, y],
    ].concat(
      Array.from({ length: n + 1 }, (_, i) => {
        const a = (i * Math.PI) / n;
        return [x + (w / 2) * Math.cos(a), spring + rise * Math.sin(a)];
      }),
    );
  for (let i = 1; i < p.length - 1; i++)
    tri(
      o,
      s,
      [
        [...p[0], z],
        [...p[i], z],
        [...p[i + 1], z],
      ],
      [0, 0, 1],
      col,
    );
}
const pane = (o, s, x0, x1, y0, y1, z, col = C[s]) =>
  Q(
    o,
    s,
    [
      [x0, y0, z],
      [x1, y0, z],
      [x1, y1, z],
      [x0, y1, z],
    ],
    [0, 0, 1],
    col,
  );
function bar(o, x0, y0, x1, y1, z, w, d, col) {
  if (d === 3) return B(o, 'metal', [x0, y0, z], [x1, y1, z], w, 0.07, col);
  if (x0 === x1) pane(o, 'metal', x0 - w / 2, x0 + w / 2, y0, y1, z + 0.035, col);
  else pane(o, 'metal', x0, x1, y0 - w / 2, y0 + w / 2, z + 0.035, col);
}
/** Wall skin with real openings: the outer face, the reveals and the outer edges. */
function skin(o, s, x0, x1, y0, y1, zBack, zFace, holes, col) {
  const outer = [
      [x0, y0],
      [x1, y0],
      [x1, y1],
      [x0, y1],
    ],
    at = [],
    flat = outer.flat();
  let count = 4;
  for (const hole of holes) {
    at.push(count);
    count += hole.length;
    flat.push(...hole.flat());
  }
  const ix = earcut(flat, at);
  for (let i = 0; i < ix.length; i += 3)
    tri(
      o,
      s,
      ix.slice(i, i + 3).map((j) => [flat[2 * j], flat[2 * j + 1], zFace]),
      [0, 0, 1],
      col,
    );
  const ring = (p, outward) => {
    const mx = p.reduce((t, q) => t + q[0], 0) / p.length,
      my = p.reduce((t, q) => t + q[1], 0) / p.length;
    for (let i = 0; i < p.length; i++) {
      const a = p[i],
        b = p[(i + 1) % p.length],
        h = [((a[0] + b[0]) / 2 - mx) * outward, ((a[1] + b[1]) / 2 - my) * outward, 0];
      Q(
        o,
        s,
        [
          [...a, zBack],
          [...b, zBack],
          [...b, zFace],
          [...a, zFace],
        ],
        h,
        col,
      );
    }
  };
  ring(outer, 1);
  for (const hole of holes) ring(hole, -1);
}
const disc = (x, y, r, n) =>
  Array.from({ length: n }, (_, i) => [
    x + r * Math.cos((i * tau) / n),
    y + r * Math.sin((i * tau) / n),
  ]);
/** East side on the yard: cream tiles, glazed bays, round windows and a balcony (1988 conversion). */
function rear(o, d) {
  // Local x runs to the right when one looks at the rear; z points away from the wall.
  const p = rotated(o, 0, -42.6, Math.PI),
    FACE = 0.25,
    PLINTH = -1.82,
    TOP = 9.2;
  const tiles = [
      [-11.84, -7.3],
      [-4.27, -2.2],
      [4.92, 7.5],
      [10.84, 15.25],
    ],
    rounds = [
      [-9.93, 6.8],
      [-9.93, 3.95],
      [-9.93, 1.3],
      [12.99, 6.8],
      [12.99, 3.9],
      [12.99, 1.15],
    ],
    doors = [
      [11.6, 12.42],
      [13.15, 14.65],
    ],
    bays = [
      [-7.3, -4.27, 3],
      [-2.2, -0.14, 2],
      [0.47, 2.5, 2],
      [3.04, 4.92, 2],
      [7.5, 10.84, 3],
    ];
  const n = [6, 8, 14, 28][d];
  prism(p, 'brick', rect(1.705, 0.16, 27.09, 0.36), TOP, EAVES, band);
  for (const [a, b] of tiles) {
    if (d < 2) {
      pane(p, 'joint', a, b, PLINTH, TOP, FACE, cream);
      pane(p, 'brick', a, b, FOUNDATION, PLINTH, FACE, band);
      continue;
    }
    const inside = rounds.filter(([x]) => x > a && x < b).map(([x, y]) => disc(x, y, 0.56, n)),
      gates = doors.filter(([x]) => x > a && x < b);
    if (gates.length) {
      const LINTEL = -0.34,
        xs = [a, ...gates.flat(), b];
      skin(p, 'joint', a, b, LINTEL, TOP, 0, FACE, inside, cream);
      for (let i = 0; i < xs.length; i += 2)
        skin(p, 'joint', xs[i], xs[i + 1], PLINTH, LINTEL, 0, FACE, [], cream);
    } else skin(p, 'joint', a, b, PLINTH, TOP, 0, FACE, inside, cream);
    if (gates.length) {
      const xs = [a, ...doors.flat(), b];
      for (let i = 0; i < xs.length; i += 2)
        skin(p, 'brick', xs[i], xs[i + 1], FOUNDATION, PLINTH, 0, FACE, [], band);
      for (const [u, v] of doors)
        skin(p, 'brick', u, v, FOUNDATION, -2.45, 0, FACE + 0.04, [], vary(band, 0.8));
    } else skin(p, 'brick', a, b, FOUNDATION, PLINTH, 0, FACE, [], band);
    const step = d === 3 ? 0.38 : 0.76;
    for (let y = PLINTH + step; y < TOP - 0.1; y += step) {
      // The joint lines stop at the round windows and doors.
      const cuts = [
        ...rounds
          .filter(([x, yy]) => x > a && x < b && Math.abs(yy - y) < 0.9)
          .map(([x]) => [x - 0.92, x + 0.92]),
        ...(y < -0.3 ? doors.filter(([x]) => x > a && x < b) : []),
      ];
      let from = a;
      for (const [u, v] of [...cuts, [b, b]]) {
        if (u - from > 0.05)
          pane(p, 'joint', from, u, y - 0.012, y + 0.012, FACE + 0.03, creamJoint);
        from = v;
      }
    }
  }
  for (const [x, y] of rounds) {
    if (d === 0) continue;
    const z = d === 1 ? FACE + 0.05 : 0.04,
      q = disc(x, y, d === 1 ? 0.6 : 0.62, n);
    for (let i = 1; i < n - 1; i++)
      tri(
        p,
        'glass',
        [
          [...q[0], z],
          [...q[i], z],
          [...q[i + 1], z],
        ],
        [0, 0, 1],
      );
    archRing(p, 'brick', x, y, 0.56, 0.56, d === 3 ? FACE : FACE + 0.08, 0.3, d, band, 0, tau);
    if (d === 3) {
      bar(p, x - 0.56, y, x + 0.56, y, 0.1, 0.06, d, frameBrown);
      bar(p, x, y - 0.56, x, y + 0.56, 0.1, 0.06, d, frameBrown);
    }
  }
  for (const [u, v] of doors) {
    const z = d < 2 ? FACE + 0.05 : 0.05;
    pane(p, 'metal', u, v, -2.45, -0.34, z, doorRed);
    if (d < 2) continue;
    const leaves = v - u > 1 ? 2 : 1,
      w = (v - u) / leaves;
    for (let i = 0; i < leaves; i++)
      pane(p, 'glass', u + i * w + 0.14, u + (i + 1) * w - 0.14, -1.25, -0.6, z + 0.04);
    if (d === 3) {
      for (let i = 0; i <= leaves; i++)
        bar(p, u + i * w, -2.45, u + i * w, -0.34, z + 0.02, 0.09, d, vary(doorRed, 0.8));
      for (const y of [-2.3, -1.4, -0.4]) bar(p, u, y, v, y, z + 0.02, 0.09, d, vary(doorRed, 0.8));
    }
  }
  for (const [a, b, columns] of bays) {
    const entrance = columns === 2,
      bottom = entrance ? -1.67 : -1.45,
      rows = entrance
        ? [8.2, 7.2, 6.55, 5.5, 4.4, 3.1, 2.5, 1.5, 0.6]
        : [8.2, 7.16, 6.39, 5.4, 4.5, 3.57, 2.58, 1.4, 0.2, -0.45];
    pane(p, 'glass', a, b, bottom, TOP, 0.04);
    if (d < 2) pane(p, 'brick', a, b, FOUNDATION, bottom, FACE - 0.05, vary(band, 0.75));
    else skin(p, 'brick', a, b, FOUNDATION, bottom, 0, FACE - 0.05, [], vary(band, 0.75));
    for (const [y0, y1] of entrance
      ? [
          [6.55, 7.2],
          [2.5, 3.1],
        ]
      : [
          [6.39, 7.16],
          [2.58, 3.57],
        ])
      pane(p, 'metal', a, b, y0, y1, 0.08, spandrel);
    if (d === 0) continue;
    for (let i = d === 1 ? 1 : 0; i <= columns - (d === 1 ? 1 : 0); i++) {
      const x = a + ((b - a) * i) / columns;
      bar(p, x, bottom, x, TOP, 0.1, 0.1, d, frameBrown);
    }
    for (const y of d === 1 ? rows.filter((_, i) => i % 3 === 0) : [bottom + 0.05, ...rows])
      bar(p, a, y, b, y, 0.1, 0.09, d, frameBrown);
  }
  for (const x of [0.165, 2.77])
    lathe(
      p,
      'joint',
      x,
      0.02,
      [
        [-1.75, 0.29],
        [TOP + 0.02, 0.29],
      ],
      [4, 6, 12, 24][d],
      cream,
    );
  // Steps and landing before the three glazed doors.
  if (d >= 1) {
    prism(p, 'brick', rect(1.3, 0.85, 8.1, 1.3), -3.3, -1.67, vary(band, 0.85));
    if (d >= 2)
      for (let i = 1; i < 4; i++)
        prism(
          p,
          'joint',
          rect(1.3, 1.5 + i * 0.32 - 0.17, 8.1, 0.36),
          -3.3,
          -1.67 - i * 0.2,
          vary(cream, 0.82),
        );
  }
  if (d >= 1) {
    const a = -2.55,
      b = 5.3,
      y = 3.05,
      z0 = 0.2,
      z1 = 1.35;
    prism(p, 'metal', rect((a + b) / 2, (z0 + z1) / 2, b - a, z1 - z0), y, y + 0.16, frameBrown);
    B(p, 'metal', [a, y + 1.25, z1 - 0.05], [b, y + 1.25, z1 - 0.05], 0.07, 0.07);
    if (d >= 2) {
      for (const x of [a + 0.04, b - 0.04])
        B(p, 'metal', [x, y + 1.25, z0], [x, y + 1.25, z1], 0.07, 0.07);
      B(p, 'metal', [a, y + 0.32, z1 - 0.05], [b, y + 0.32, z1 - 0.05], 0.045, 0.045);
      for (const x of [a + 0.6, 0.165, 2.77, b - 0.6])
        B(p, 'metal', [x, y - 0.1, z0], [x, y - 0.1, z1 - 0.1], 0.12, 0.2);
      const posts = d === 3 ? 40 : 5;
      for (let i = 0; i <= posts; i++) {
        const x = a + 0.04 + ((b - a - 0.08) * i) / posts,
          w = i % 10 === 0 || d === 2 ? 0.07 : 0.025;
        B(p, 'metal', [x, y + 0.16, z1 - 0.05], [x, y + 1.25, z1 - 0.05], w, w);
      }
    }
  }
  if (d === 3) {
    B(p, 'joint', [7.3, -1.8, FACE + 0.06], [7.3, TOP, FACE + 0.06], 0.11, 0.11, cream);
    for (const x of [-2.6, -0.1, 2.6, 5.2]) {
      B(p, 'metal', [x, -0.75, 1.4], [x, -1.4, 2.6], 0.05, 0.05);
      B(p, 'metal', [x, -1.7, 1.4], [x, -0.75, 1.4], 0.05, 0.05);
      B(p, 'metal', [x, -2.6, 2.6], [x, -1.4, 2.6], 0.05, 0.05);
    }
  }
}
function hallRoof(o, d) {
  const { x0, x1, z0, z1, cx } = ROOF,
    up = (z) => EAVES + (z - z0) * FALL;
  Q(
    o,
    'roof',
    [
      [x0, EAVES, z0],
      [x0, EAVES, z1],
      [cx, RIDGE, z1],
      [cx, RIDGE, HIP],
    ],
    [-1, 1, 0],
  );
  Q(
    o,
    'roof',
    [
      [x1, EAVES, z1],
      [x1, EAVES, z0],
      [cx, RIDGE, HIP],
      [cx, RIDGE, z1],
    ],
    [1, 1, 0],
  );
  tri(
    o,
    'roof',
    [
      [x1, EAVES, z0],
      [x0, EAVES, z0],
      [cx, RIDGE, HIP],
    ],
    [0, 1, -1],
  );
  tri(
    o,
    'roof',
    [
      [x0, EAVES, z1],
      [x1, EAVES, z1],
      [cx, RIDGE, z1],
    ],
    [0, 0, 1],
  );
  // Soffit under the eaves.
  Q(
    o,
    'roof',
    [
      [x0, EAVES, z0],
      [x1, EAVES, z0],
      [x1, EAVES, z1],
      [x0, EAVES, z1],
    ],
    [0, -1, 0],
  );
  // Lean-to roof over the lower south-west projection behind the tower.
  const w = 15.55,
    y = EAVES - (w - x1) * ((RIDGE - EAVES) / (x1 - cx)),
    e = -15.3;
  Q(
    o,
    'roof',
    [
      [x1, EAVES, e],
      [w, y, e],
      [w, y, -5],
      [x1, EAVES, -5],
    ],
    [1, 1, 0],
  );
  Q(
    o,
    'roof',
    [
      [x1, EAVES - 0.12, e],
      [w, y - 0.12, e],
      [w, y - 0.12, -5],
      [x1, EAVES - 0.12, -5],
    ],
    [-1, -1, 0],
  );
  Q(
    o,
    'roof',
    [
      [x1, EAVES, e],
      [w, y, e],
      [w, y - 0.12, e],
      [x1, EAVES - 0.12, e],
    ],
    [0, 0, -1],
  );
  Q(
    o,
    'roof',
    [
      [w, y, e],
      [w, y, -5],
      [w, y - 0.12, -5],
      [w, y - 0.12, e],
    ],
    [1, 0, 0],
  );
  tri(
    o,
    'brick',
    [
      [11.7, 8.05, -15.08],
      [15.38, 8.05, -15.08],
      [11.7, EAVES, -15.08],
    ],
    [0, 0, -1],
  );
  // Roof box hung with pale tiles on the rear slope, under its own hipped slate roof.
  const bx = -0.9,
    front = -37.6,
    top = 14.5;
  prism(o, 'joint', rect(bx, (front - 33.4) / 2, 6.2, 4.2), up(front) - 0.6, top, hungTile);
  const a = bx - 3.35,
    b = bx + 3.35,
    f = front - 0.25,
    peak = 16.5,
    back = z0 + (top - EAVES) / FALL + 0.6;
  tri(
    o,
    'roof',
    [
      [b, top, f],
      [a, top, f],
      [bx, peak, f + 3.3],
    ],
    [0, 1, -1],
  );
  for (const [x, s] of [
    [a, -1],
    [b, 1],
  ])
    Q(
      o,
      'roof',
      [
        [x, top, f],
        [x, top, back],
        [bx, peak, z0 + (peak - EAVES) / FALL + 0.6],
        [bx, peak, f + 3.3],
      ],
      [s, 1, 0],
    );
  Q(
    o,
    'roof',
    [
      [a, top, f],
      [b, top, f],
      [b, top, back],
      [a, top, back],
    ],
    [0, -1, 0],
  );
  prism(o, 'brick', rect(2.4, -42.45, 1.6, 1.2), EAVES - 0.3, 11.05, band);
  if (d >= 1) prism(o, 'brick', rect(2.4, -42.45, 1.8, 1.4), 11.0, 11.2, vary(band, 0.85));
  // Long rooflight in the upper part of the north slope.
  const on = (t, z, lift) => [
      x0 + t * (cx - x0) - lift * 0.48,
      EAVES + t * (RIDGE - EAVES) + lift * 0.88,
      z,
    ],
    r0 = -26.5,
    r1 = -8.5;
  Q(
    o,
    'glass',
    [on(0.6, r0, 0.08), on(0.6, r1, 0.08), on(0.84, r1, 0.08), on(0.84, r0, 0.08)],
    [-1, 1, 0],
  );
  if (d === 0) return;
  B(o, 'roof', [cx, RIDGE, HIP], [cx, RIDGE, z1], 0.22, 0.22);
  if (d >= 2) {
    const bars = d === 3 ? 18 : 6;
    for (let i = 0; i <= bars; i++) {
      const z = r0 + ((r1 - r0) * i) / bars;
      B(o, 'joint', on(0.59, z, 0.11), on(0.85, z, 0.11), 0.07, 0.07, pale);
    }
    for (const t of [0.6, 0.84]) B(o, 'joint', on(t, r0, 0.11), on(t, r1, 0.11), 0.1, 0.08, pale);
  }
  if (d >= 2) {
    B(o, 'metal', [x0 - 0.05, EAVES, z0], [x0 - 0.05, EAVES, z1], 0.14, 0.14);
    B(o, 'metal', [x1 + 0.05, EAVES, z0], [x1 + 0.05, EAVES, -15.3], 0.14, 0.14);
    B(o, 'metal', [x0, EAVES, z0 - 0.05], [x1, EAVES, z0 - 0.05], 0.14, 0.14);
  }
}
function body(o, d) {
  // Zero is the pavement before the west front; behind the hall the ground lies up to 2.8 m lower.
  // The brick walls go on below the ground as their own foundation.
  const line = plan.outline,
    hall = [
      [11.838, -42.6],
      [-15.247, -42.6],
      line[2],
      line[3],
      line[4],
      [11.55, -0.7],
      line[14],
      line[15],
      line[16],
    ],
    wing = [[11.5, -0.7], [15.1, -0.7], line[13], [11.5, -15.083]];
  prism(o, 'brick', hall, FOUNDATION, EAVES);
  prism(o, 'brick', wing, FOUNDATION, 8.1);
  hallRoof(o, d);
  rear(o, d);
  // The terracotta front stands up as a block one bay deep before the lower hall.
  prism(o, 'buff', rect(-3, -2.35, 24.28, 4.5), FRONT_FOOT, 16.5);
  prism(o, 'buff', rect(-3, 0.12, 24.3, 0.45), FRONT_FOOT, 16.5);
  for (const [y, h, dep] of [
    [0.28, 0.28, 0.5],
    [4.8, 0.35, 0.62],
    [15.8, 0.28, 0.62],
    [16.25, 0.32, 0.85],
    [16.7, 0.28, 1.0],
  ]) {
    prism(o, 'buff', rect(-3, 0.08, 24.7, dep), y, y + h);
    if (d >= 1 && y > 1)
      prism(o, 'buff', rect(-15.12, -2.35, dep * 0.6, 4.62), y + 0.01, y + h - 0.01);
  }
  if (d >= 1) {
    const side = rotated(o, -15.1, 0, -Math.PI / 2);
    balustrade(side, -3.6, -2.2, 16.95, 0, d);
    prism(o, 'buff', rect(-14.95, -4.1, 0.5, 0.95), 16.9, 18.1);
  }
  if (d >= 2) {
    for (let y = 0.65; y < 4.7; y += 0.48)
      Q(
        o,
        'joint',
        [
          [-15.1, y - 0.012, 0.385],
          [9.1, y - 0.012, 0.385],
          [9.1, y + 0.012, 0.385],
          [-15.1, y + 0.012, 0.385],
        ],
        [0, 0, 1],
      );
  }
  if (d === 0) return;
  // South side: five semicircular windows in three lights, each over a small window.
  for (let i = 0; i < 5; i++) {
    const proxy = rotated(o, 11.94, -18 - i * 5.25, Math.PI / 2);
    flatArch(proxy, 'glass', 0, 6.6, 4.6, 6.6, 2.1, 0.06, d);
    archRing(proxy, 'buff', 0, 6.6, 2.3, 2.1, 0.12, 0.16, d);
    if (d >= 2) {
      for (const u of [-0.8, 0.8])
        B(proxy, 'buff', [u, 6.6, 0.16], [u, 8.52, 0.16], 0.12, 0.12, pale);
      B(proxy, 'buff', [-2.45, 6.52, 0.12], [2.45, 6.52, 0.12], 0.18, 0.16);
    }
    window(proxy, 0, 1.6, 1.7, 2.1, 0.06, d);
  }
  // North side: tall round-headed windows and two small ones beside the rear corner.
  for (let i = 0; i < 9; i++) {
    const z = -35.1 + i * 3.05,
      proxy = rotated(o, northX(z), z, -Math.PI / 2);
    flatArch(proxy, 'glass', 0, 4.5, 1.15, 7.1, 0.57, 0.06, d);
    if (d < 2) continue;
    archRing(
      proxy,
      'brick',
      0,
      7.1,
      0.575,
      0.57,
      d === 3 ? 0.06 : 0.1,
      0.22,
      d,
      vary(C.brick, 0.85),
    );
    B(proxy, 'buff', [-0.7, 4.42, 0.08], [0.7, 4.42, 0.08], 0.16, 0.2);
    if (d === 3) {
      B(proxy, 'buff', [0, 4.5, 0.12], [0, 7.6, 0.12], 0.06, 0.06, pale);
      for (const y of [5.4, 6.3, 7.1])
        B(proxy, 'buff', [-0.56, y, 0.12], [0.56, y, 0.12], 0.05, 0.06, pale);
    }
  }
  if (d >= 2)
    for (const y of [7.8, -0.45])
      window(rotated(o, northX(-39.9), -39.9, -Math.PI / 2), 0, y, 0.7, 1.2, 0.05, 2);
  if (d === 3)
    for (const z of [-41.9, -33.6, -21.4])
      B(o, 'metal', [northX(z) - 0.09, -1.5, z], [northX(z) - 0.09, EAVES, z], 0.11, 0.11);
}
function entrance(o, x, w, h, z, d) {
  pane(o, 'metal', x - w / 2, x + w / 2, -0.5, h, z, doorRed);
  if (d < 2) return;
  for (const s of [-1, 1]) {
    const c = x + (s * w) / 4;
    pane(o, 'glass', c - w / 4 + 0.12, c + w / 4 - 0.1, 1.15, h - 0.25, z + 0.04);
    if (d < 3) continue;
    for (const y of [0.2, 1.05, h - 0.15])
      B(o, 'metal', [c - w / 4, y, z + 0.04], [c + w / 4, y, z + 0.04], 0.13, 0.07, doorRed);
    B(o, 'metal', [c, 0.2, z + 0.05], [c, h - 0.2, z + 0.05], 0.04, 0.06, doorRed);
  }
  for (const u of [-w / 2, 0, w / 2])
    B(o, 'metal', [x + u, -0.4, z + 0.05], [x + u, h, z + 0.05], 0.1, 0.09, vary(doorRed, 0.8));
}
function facade(o, d) {
  for (const x of [-13, -8, -3, 2, 7]) {
    if (x === -3) {
      for (let i = 0; i < 3; i++) window(o, x + (i - 1) * 1.45, 5.8, 1.1, 7.4, 0.42, d);
      for (const s of [-1, 1]) column(o, x + s * 2.8, 0.8, 5.1, 8.75, 0.38, d);
      prism(o, 'buff', rect(x, 0.7, 6.6, 1.0), 14.0, 14.45);
      archRing(o, 'buff', x, 14.4, 2.65, 1.25, 0.9, 0.3, d, C.buff, 0.1 * Math.PI, 0.43 * Math.PI);
      archRing(o, 'buff', x, 14.4, 2.65, 1.25, 0.9, 0.3, d, C.buff, 0.57 * Math.PI, 0.9 * Math.PI);
      pediment(o, x, 17, 8.8, 2.8, 0.28, d);
      shield(o, x, 18.0, 0.58, d);
      prism(o, 'buff', rect(x, -0.55, 7.4, 0.9), 16.6, 19.0);
      prism(o, 'buff', rect(x, -0.55, 5.4, 1), 18.9, 21.5);
      prism(o, 'buff', rect(x, -0.55, 5.9, 1.25), 21.3, 21.7);
      for (let i = 0; i < 4; i++) window(o, x + (i - 1.5) * 1.18, 0.9, 0.75, 2.8, 0.43, d);
    } else if (x === -8 || x === 2) {
      window(o, x, 5.8, 1.7, 6.2, 0.44, d);
      pediment(o, x, 12.3, 2.6, 0.8, 0.48, d);
      roundWindow(o, x, 14.25, 0.82, 0.45, d);
      festoon(o, x, 13.5, 0.62, 2.3, 0.7, d);
      // Blind arch with a plain field over two pairs of brown doors.
      flatArch(o, 'buff', x, 2.42, 3.7, 2.42, 1.85, 0.43, d, vary(C.buff, 0.95));
      archRing(o, 'buff', x, 2.4, 1.85, 1.85, 0.66, 0.27, d);
      for (const s of [-1, 1]) prism(o, 'buff', rect(x + s * 2.05, 0.5, 0.42, 0.55), -0.5, 2.5);
      for (const s of [-1, 1]) entrance(o, x + s * 0.94, 1.5, 2.4, 0.43, d);
      if (d >= 1) prism(o, 'buff', rect(x, 0.5, 0.36, 0.4), -0.5, 2.42);
    } else {
      window(o, x, 5.8, 1.5, 5.2, 0.44, d);
      window(o, x, 12.2, 1.25, 2.8, 0.44, d);
      pediment(o, x, 15.3, 2.5, 0.7, 0.46, d);
      entrance(o, x, 2.3, 2.3, 0.43, d);
      flatArch(o, 'metal', x, 2.3, 2.3, 2.3, 0.28, 0.43, d, doorRed);
      archRing(o, 'buff', x, 2.3, 1.15, 0.28, 0.6, 0.3, d);
      prism(o, 'buff', rect(x, -0.85, 3.3, 2.5), 16.6, 19.05);
      archFill(o, 'glass', x, 17.1, 1.7, 17.9, 0.85, 0.46, d);
      archRing(o, 'buff', x, 17.9, 0.85, 0.85, 0.61, 0.2, d);
      pediment(o, x, 19.0, 4.0, 1.45, 0.43, d);
      extrude(
        o,
        'buff',
        [
          [x - 1.8, 19.05],
          [x + 1.8, 19.05],
          [x, 20.5],
        ],
        -2.2,
        0.05,
      );
    }
  }
  // Heavy rusticated pilasters and stepped keystones are separate masonry, not painted stripes.
  for (const x of [-15.0, -10.6, -5.55, -0.45, 4.55, 9.0]) {
    if (d < 2) {
      prism(o, 'buff', rect(x, 0.45, 0.7, 0.5), 5.0, 16.5);
      continue;
    }
    // Street level: every second block on a plain shaft.
    if (d === 2) prism(o, 'buff', rect(x, 0.48, 0.74, 0.56), 5, 15.74);
    for (let i = 0; i < 18; i += d === 3 ? 1 : 2) {
      const y = 5 + i * 0.6;
      prism(
        o,
        'buff',
        rect(x, 0.5, 0.74 + (i % 2 ? 0 : 0.28), 0.6 + (i % 2 ? 0 : 0.14)),
        y,
        y + 0.54,
        vary(C.buff, 0.96 + (i % 3) * 0.035),
      );
    }
    prism(o, 'buff', rect(x, 0.57, 1.05, 0.85), 15.7, 16.2);
  }
  balustrade(o, -10.9, -6.1, 16.65, 0.3, d);
  balustrade(o, 0.1, 5.2, 16.65, 0.3, d);
  for (const x of [-13, -8, 2, 7]) {
    prism(o, 'buff', rect(x, 0.53, 0.5, 0.3), 12.0, 12.8);
    if (d >= 2) festoon(o, x, 5.65, 0.64, 1.8, 0.35, d);
  }
  if (d >= 2) {
    for (const x of [-8, 2])
      for (const s of [-1, 1]) {
        B(o, 'buff', [x + s * 1.05, 14.9, 0.58], [x + s * 1.2, 14.2, 0.58], 0.11, 0.16);
        shield(o, x + s * 1.3, 13.4, 0.65, 2);
      }
    for (const x of [-6.5, 0.5]) festoon(o, x, 18.4, 0.57, 1.6, 0.75, d);
  }
}
function rotated(o, x, z, a) {
  const c = Math.cos(a),
    s = Math.sin(a),
    T = (p) => [x + c * p[0] + s * p[2], p[1], z - s * p[0] + c * p[2]];
  return {
    addTriangle(slot, r, p, _n, uv, col) {
      o.addTriangle(slot, r, p.map(T), normalFor(...p.map(T)), uv, col);
    },
    addQuad(slot, r, p, _n, uv, col) {
      o.addQuad(slot, r, p.map(T), normalFor(...p.map(T)), uv, col);
    },
    addConvexPolygon(slot, r, p, _n, uv, col) {
      o.addConvexPolygon(slot, r, p.map(T), normalFor(...p.map(T)), uv, col);
    },
  };
}
function portal(o, y, d) {
  const w = 2.6,
    r = w / 2,
    spring = y + 3.8,
    top = y + 5.7,
    n = [3, 5, 10, 18][d];
  for (const x of [-1.65, 1.65]) prism(o, 'buff', rect(x, 2.05, 0.65, 0.7), y, top);
  const poly = [
    [-r, top],
    [r, top],
    [r, spring],
    ...Array.from({ length: n }, (_, i) => {
      const a = ((i + 1) * Math.PI) / n;
      return [r * Math.cos(a), spring + r * Math.sin(a)];
    }),
  ];
  extrude(o, 'buff', poly, 1.7, 2.4);
  if (d >= 1) {
    for (const x of [-1.65, 1.65]) column(o, x, 2.5, y + 0.1, 5.3, 0.22, d);
    archRing(o, 'buff', 0, spring, r, r, 2.48, 0.2, d);
    archRing(o, 'buff', 0, top, 1.8, 0.7, 2.5, 0.24, d);
    if (d >= 2) balustrade(o, -1.25, 1.25, y + 0.08, 2.05, d);
  }
}
function tower(o, d) {
  const x = 12.2,
    z = -3.25;
  prism(o, 'buff', rect(x, z, 6.2, 6.3), FRONT_FOOT, 24.6);
  for (const y of [4.8, 18.8, 23.9, 24.5]) prism(o, 'buff', rect(x, z, 6.7, 6.8), y, y + 0.35);
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      const px = x + s * 2.65,
        pz = z + t * 2.7;
      prism(o, 'buff', rect(px, pz, 0.9, 0.95), FRONT_FOOT, 25.3);
      if (d >= 2)
        for (let j = 0; j < 35; j += d === 3 ? 1 : 2) {
          const y = 0.3 + j * 0.7;
          for (const side of [-1, 1])
            Q(
              o,
              'joint',
              [
                [px - 0.46, y - 0.015, pz + side * 0.48],
                [px + 0.46, y - 0.015, pz + side * 0.48],
                [px + 0.46, y + 0.015, pz + side * 0.48],
                [px - 0.46, y + 0.015, pz + side * 0.48],
              ],
              [0, 0, side],
            );
        }
      lathe(
        o,
        'buff',
        px,
        pz,
        [
          [25.2, 0.5],
          [25.5, 0.45],
          [25.9, 0.52],
          [26.25, 0.35],
          [26.5, 0.12],
        ],
        d === 0 ? 4 : d === 1 ? 6 : 12,
      );
    }
  for (const a of [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2]) {
    const p = rotated(o, x, z, a);
    if (d >= 1) {
      window(p, 0, 20.0, 0.6, 1.1, 3.2, d);
      shield(p, 0, 19.5, 3.3, d === 3 ? 2 : 0);
      if (d >= 2) {
        Q(
          p,
          'joint',
          [
            [-1.8, 6.3, 3.16],
            [1.8, 6.3, 3.16],
            [1.8, 17.7, 3.16],
            [-1.8, 17.7, 3.16],
          ],
          [0, 0, 1],
          vary(C.buff, 0.94),
        );
        for (const yy of [6.3, 17.7]) B(p, 'buff', [-1.9, yy, 3.25], [1.9, yy, 3.25], 0.22, 0.25);
      }
    }
    portal(p, 25, d);
  }
  // Main entrance belongs to the tower, with an arched gated recess.
  archFill(o, 'metal', x, 0.1, 2.4, 2.6, 1.2, 0.15, d);
  archRing(o, 'buff', x, 2.6, 1.2, 1.2, 0.35, 0.25, d);
  if (d >= 2)
    for (let i = 0; i < 9; i++)
      B(o, 'metal', [x - 1 + i * 0.25, 0.2, 0.3], [x - 1 + i * 0.25, 3.2, 0.3], 0.04, 0.045);
  lathe(
    o,
    'buff',
    x,
    z,
    [
      [30.55, 2.75],
      [31.1, 2.9],
      [31.35, 2.9],
    ],
    d === 0 ? 8 : d === 1 ? 12 : 24,
  );
  const prof = [
    [31.35, 2.8],
    [31.65, 2.75],
    [32.0, 2.58],
    [32.6, 2.36],
    [33.25, 1.95],
    [33.8, 1.45],
    [34.2, 1.05],
    [34.65, 0.65],
    [35, 0.3],
  ];
  lathe(
    o,
    'buff',
    x,
    z,
    d === 0 ? prof.filter((_, i) => i % 2 === 0) : prof,
    d === 0 ? 8 : d === 1 ? 12 : d === 2 ? 24 : 40,
    domeStone,
  );
  lathe(
    o,
    'buff',
    x,
    z,
    [
      [35, 0.3],
      [35.22, 0.42],
      [35.5, 0.22],
      [35.65, 0.15],
    ],
    d === 0 ? 4 : 12,
  );
  B(o, 'metal', [x, 35.6, z], [x, 37, z], 0.06, 0.06);
  if (d >= 1)
    lathe(
      o,
      'metal',
      x,
      z,
      [
        [36.9, 0.14],
        [37, 0.14],
      ],
      8,
    );
}
function build(o, _f, d = 3) {
  if (d === 0) return skyline(o);
  body(o, d);
  facade(o, d);
  tower(o, d);
}
function skyline(o) {
  body(o, 0);
  for (const x of [-13, -8, -3, 2, 7]) {
    window(o, x, 5.8, x === -3 ? 4.6 : 1.6, 7, 0.44, 0);
    if (x === -8 || x === 2) {
      const p = Array.from({ length: 8 }, (_, i) => [
        x + 0.85 * Math.cos((i * tau) / 8),
        14.25 + 0.85 * Math.sin((i * tau) / 8),
      ]);
      const ix = earcut(p.flat());
      for (let i = 0; i < ix.length; i += 3)
        tri(
          o,
          'glass',
          ix.slice(i, i + 3).map((j) => [...p[j], 0.45]),
          [0, 0, 1],
        );
    }
  }
  for (const [x, w, h, y] of [
    [-13, 4, 1.45, 19],
    [7, 4, 1.45, 19],
    [-3, 8.8, 2.8, 17],
  ]) {
    extrude(
      o,
      'buff',
      [
        [x - w / 2, y],
        [x + w / 2, y],
        [x, y + h],
      ],
      -0.3,
      0.4,
    );
  }
  prism(o, 'buff', rect(-3, -0.55, 5.5, 1.1), 16.6, 21.7);
  for (const x of [-5.8, -0.2])
    lathe(
      o,
      'buff',
      x,
      0.8,
      [
        [5.1, 0.5],
        [14.2, 0.5],
      ],
      4,
    );
  for (const x of [-8, 2]) pane(o, 'metal', x - 1.75, x + 1.75, -0.5, 2.4, 0.42, doorRed);
  const tx = 12.2,
    tz = -3.25;
  prism(o, 'buff', rect(tx, tz, 6.2, 6.3), FRONT_FOOT, 24.6);
  prism(o, 'buff', rect(tx, tz, 6.7, 6.8), 24.5, 25);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      lathe(
        o,
        'buff',
        tx + sx * 2.65,
        tz + sz * 2.7,
        [
          [24.8, 0.5],
          [25.8, 0.5],
          [26.5, 0.1],
        ],
        4,
      );
  for (const a of [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2])
    portal(rotated(o, tx, tz, a), 25, 0);
  lathe(
    o,
    'buff',
    tx,
    tz,
    [
      [30.55, 2.75],
      [31.35, 2.9],
    ],
    8,
  );
  lathe(
    o,
    'buff',
    tx,
    tz,
    [
      [31.35, 2.8],
      [32.6, 2.36],
      [33.8, 1.45],
      [35, 0.3],
    ],
    8,
    domeStone,
  );
  B(o, 'metal', [tx, 35, tz], [tx, 37, tz], 0.12, 0.12);
}
export const albertHallSkyline = (o, f) => build(o, f, 0);
export const albertHallDistrict = (o, f) => build(o, f, 1);
export const albertHallStreet = (o, f) => build(o, f, 2);
export const albertHallModel = {
  id: 'albert_hall_nottingham',
  key: 'albert_hall_nottingham',
  recipe: 'structure-albert-hall-nottingham.mjs',
  cell: 'gc/gcr',
  title: 'Albert Hall, Nottingham',
  category: 'concert-hall',
  progressLedger: 'qualla-002.PROGRESS.md',
  build,
  surfaces,
  brief:
    'The complete Albert Hall in Nottingham: the five-bay Baroque front in buff terracotta with rusticated piers, central columns, broken pediment, cartouche, end dormers and pierced balustrade; the square tower with corner pinnacles, open turret, stone dome and finial; behind them the lower brick hall under its hipped slate roof with roof box and rooflight, five semicircular windows on the south side, round-headed windows on the north side, and the cream-tiled rear with glazed bays, round windows, balcony and steps.',
  camera: [-43, 30, 63],
  lookAt: [0, 14, -12],
  portableGroundY: -0.7,
  mediumFiContext: { scale: 1.2, groundY: -0.7 },
  qaCameras: [
    {
      name: 'complete-native-hall-tower-and-hipped-roof',
      position: [43, 44, 63],
      lookAt: [0, 15, -17],
      reviewLod: 'skyline',
    },
    {
      name: 'terracotta-baroque-five-bay-front-and-open-tower',
      position: [-24, 23, 43],
      lookAt: [0, 15, 0],
    },
    {
      name: 'cream-tiled-rear-with-round-windows-balcony-and-roof-box',
      position: [-17, 7, -76],
      lookAt: [-1, 5.5, -41],
    },
    {
      name: 'deep-brick-return-five-diocletian-windows-and-slate-roof',
      position: [50, 31, -33],
      lookAt: [0, 13, -22],
    },
  ],
  quality: 'medium-fi-exterior',
  reviewStatus: 'review-in-qa.json',
  geographicStatus: 'preview-proposal',
  groundContactBasis:
    'Zero is the pavement 4 m before the west front, chosen before the model was built. The height of the door sill was not surveyed.',
  runtimeLodOverlay: {
    module: 'packages/worldgen/scripts/structure-albert-hall-nottingham.mjs',
    level: 'skyline',
    export: 'albertHallSkyline',
    errorMeters: 2.8,
    surfaces,
    authoredLevels: {
      district: { export: 'albertHallDistrict', errorMeters: 1.2, surfaces },
      street: { export: 'albertHallStreet', errorMeters: 0.35, surfaces },
    },
  },
  limitations: [
    plan.geometryBasis,
    'Heights are estimates from photographs, not a survey. The front was compared with a person at its foot; the eaves and ridge of the hall follow from two photographs of the rear and the mapped width of 27 m, to about half a metre. The tower height of 37 m with its finial is an estimate.',
    'The rear follows a photograph of 28 September 2026. The lettering, the ramp beside the steps, lamps, vents and cooling units are left out. Of the round-headed windows on the north side only the four nearest the rear can be seen in the photograph; the others repeat their spacing.',
    'The south side is described in the official list entry but appears in none of the open photographs found: the five semicircular windows are recorded, their exact places and the small windows below them are assumed. The roof of the low wing behind the tower is also assumed.',
    'Carving, capitals and festoons are simplified. The turret is open; glazing and doors are closed. The neighbouring Playhouse, the former mission house, interiors and street furniture are not part of the model.',
    'The placement record replaces the mapped building. The brick walls continue 4.1 m below the pavement before the front, because the ground falls by about 2.5 m towards the rear; the real depth of the foundation is not known.',
  ],
};
