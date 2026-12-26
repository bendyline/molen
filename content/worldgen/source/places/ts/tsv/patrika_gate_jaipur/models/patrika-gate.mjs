/** Patrika Gate, Jaipur: nine arches in a row, balconies and windows above, domed pavilions on the roof. */
import {
  facade,
  fbox,
  lathe,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', metallic: 0, roughness: 0.88 },
  trim: { slot: 'trim', graph: 'plaster_lime', metallic: 0, roughness: 0.84 },
  roof: { slot: 'roof', graph: 'plaster_lime', metallic: 0, roughness: 0.86 },
  paint: { slot: 'wall', graph: 'plaster_lime', metallic: 0, roughness: 0.8 },
  steps: { slot: 'foundation', graph: 'stone_sandstone', metallic: 0, roughness: 0.92 },
  marble: { slot: 'trim', graph: 'stone_limestone', metallic: 0, roughness: 0.7 },
  bronze: { slot: 'trim', graph: 'metal_painted', metallic: 0.1, roughness: 0.6 },
  jali: { slot: 'window', localRef: 'palette:#ffffff', name: 'Pierced screens', roughness: 0.8 },
};

const C = {
  wall: rgb('c5877c'),
  light: rgb('d39c8e'),
  deep: rgb('ac6d63'),
  eave: rgb('b67a6f'),
  gold: rgb('d2ae6e'),
  dome: rgb('d0a186'),
  jali: rgb('99874e'),
  hole: rgb('5b4b36'),
  pedestal: rgb('cb9a8a'),
  marble: rgb('dad3c5'),
  steps: rgb('b7a797'),
  floor: rgb('c9bfb0'),
  bronze: rgb('4b4440'),
  shade: rgb('8e5f57'),
  teal: rgb('5d8f8c'),
  green: rgb('6d8a5c'),
  ochre: rgb('cda24f'),
  red: rgb('a9543f'),
  blue: rgb('4d6a80'),
  door: rgb('7b4a30'),
  white: rgb('eee6da'),
  far: rgb('c38a7e'),
  cream: rgb('dccbb4'),
  coping: rgb('d6bfa2'),
  lattice: rgb('c7b394'),
  niche: rgb('d3bfa5'),
};

const FOOT = -2.6;
/** Platform above the square; everything below is measured from the platform. */
const P = 1.8;
const DEPTH = 8.2;
const HALF = 16.45;
const THICK = 0.7;
const TOP = 16.3;
/** Middle, width and height of the nine openings (right half; the left half mirrors it). */
const BAYS = [
  { u: 0, w: 2.1, spring: 3.6, apex: 5.35, ceil: 5.7 },
  { u: 3.23, w: 1.9, spring: 4.1, apex: 5.4, ceil: 5.75 },
  { u: 6.45, w: 2.15, spring: 5.5, apex: 6.9, ceil: 7.3 },
  { u: 9.67, w: 2.05, spring: 3.1, apex: 4.25, ceil: 4.7 },
  { u: 12.86, w: 2.55, spring: 9.6, apex: 9.6, ceil: 10.0 },
];
const PIERS = [1.61, 4.85, 8.06, 11.27, 14.6];
const FRONT = facade([0, DEPTH / 2], [1, 0]);
const REAR = facade([0, -DEPTH / 2], [-1, 0]);

/** Outline moved out by d; the ring runs counterclockwise seen from above. */
function offset(ring, d) {
  if (!d) return ring;
  const n = ring.length;
  return ring.map((p, i) => {
    const a = ring[(i + n - 1) % n];
    const b = ring[(i + 1) % n];
    const u = Math.hypot(p[0] - a[0], p[1] - a[1]);
    const v = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const m = [-(p[1] - a[1]) / u, (p[0] - a[0]) / u];
    const k = [-(b[1] - p[1]) / v, (b[0] - p[0]) / v];
    const s = 1 + m[0] * k[0] + m[1] * k[1];
    return [p[0] + ((m[0] + k[0]) * d) / s, p[1] + ((m[1] + k[1]) * d) / s];
  });
}

/** A molding run round a closed outline: profile points are [out from the wall, height]. */
function sweep(out, slot, ring, profile, color) {
  const lines = profile.map(([d, y]) => offset(ring, d).map(([x, z]) => [x, y, z]));
  for (let j = 0; j + 1 < lines.length; j++)
    for (let i = 0; i < ring.length; i++) {
      const k = (i + 1) % ring.length;
      quad4(out, slot, lines[j][i], lines[j][k], lines[j + 1][k], lines[j + 1][i], color);
    }
}
/** The same along an open line from left to right as seen from in front. */
function run(out, slot, line, profile, color) {
  const at = ([d, y]) =>
    line.map((p, i) => {
      const a = line[Math.max(0, i - 1)];
      const b = line[Math.min(line.length - 1, i + 1)];
      const n = (q, r) => {
        const l = Math.hypot(r[0] - q[0], r[1] - q[1]);
        return l ? [-(r[1] - q[1]) / l, (r[0] - q[0]) / l] : undefined;
      };
      const m = n(a, p) ?? n(p, b);
      const k = n(p, b) ?? m;
      const s = 1 + m[0] * k[0] + m[1] * k[1];
      return [p[0] + ((m[0] + k[0]) * d) / s, y, p[1] + ((m[1] + k[1]) * d) / s];
    });
  const lines = profile.map(at);
  for (let j = 0; j + 1 < lines.length; j++)
    for (let i = 0; i + 1 < line.length; i++)
      quad4(out, slot, lines[j][i], lines[j][i + 1], lines[j + 1][i + 1], lines[j + 1][i], color);
}
const walls = (out, slot, ring, y0, y1, color) =>
  sweep(
    out,
    slot,
    ring,
    [
      [0, y0],
      [0, y1],
    ],
    color,
  );
/** Flat roof or floor inside an outline of any shape. */
function deck(out, slot, ring, y, color) {
  const ix = earcut(ring.flat(), []);
  for (let i = 0; i < ix.length; i += 3) {
    const t = turned(
      [0, 1, 2].map((j) => ring[ix[i + j]]),
      -1,
    );
    tri(out, slot, ...t.map(([x, z]) => [x, y, z]), color);
  }
}
const rect = (x0, x1, z0, z1) => [
  [x0, z1],
  [x1, z1],
  [x1, z0],
  [x0, z0],
];

const area = (r) =>
  r.reduce((s, p, i) => {
    const q = r[(i + 1) % r.length];
    return s + p[0] * q[1] - q[0] * p[1];
  }, 0);
const turned = (r, sign) => (Math.sign(area(r)) === sign ? r : r.slice().reverse());

/** Flat figure on a wall frame, d in front of it, with holes; outlines are [along, height]. */
function sheet(out, slot, F, d, outline, color, holes = []) {
  const rings = [turned(outline, 1), ...holes.map((h) => turned(h, -1))];
  const flat = rings.flat();
  const starts = [];
  let at = rings[0].length;
  for (const h of rings.slice(1)) {
    starts.push(at);
    at += h.length;
  }
  const ix = earcut(flat.flat(), starts);
  for (let i = 0; i < ix.length; i += 3) {
    const t = turned(
      [0, 1, 2].map((j) => flat[ix[i + j]]),
      1,
    );
    tri(out, slot, ...t.map(([u, y]) => F.P(u, y, d)), color);
  }
}
/** The same figure with thickness: front, outer edge and the reveals of its holes. */
function slab(out, slot, F, d0, d1, outline, color, holes = [], { back = false } = {}) {
  sheet(out, slot, F, d1, outline, color, holes);
  for (const r of [turned(outline, 1), ...holes.map((h) => turned(h, -1))])
    for (let i = 0; i < r.length; i++) {
      const [a, b] = [r[i], r[(i + 1) % r.length]];
      quad4(
        out,
        slot,
        F.P(a[0], a[1], d0),
        F.P(b[0], b[1], d0),
        F.P(b[0], b[1], d1),
        F.P(a[0], a[1], d1),
        color,
      );
    }
  if (back) {
    const B = facade(
      [F.P(0, 0, d0)[0], F.P(0, 0, d0)[2]],
      F.along.map((v) => -v),
    );
    const flip = (r) => r.map(([u, y]) => [-u, y]);
    sheet(out, slot, B, 0, flip(outline), color, holes.map(flip));
  }
}
const box4 = (u0, u1, y0, y1) => [
  [u0, y0],
  [u1, y0],
  [u1, y1],
  [u0, y1],
];
/** Opening outline: flat, round or cusped head; closed at the sill. */
function gap(u, y0, w, h, head, n) {
  const half = w / 2;
  if (head === 'flat') return box4(u - half, u + half, y0, y0 + h);
  const rise = head === 'round' ? half : half * 1.12;
  const spring = y0 + h - rise;
  let arch = roundArch(half, n).map(([a, b]) => [a, (b * rise) / half]);
  if (head === 'cusped') {
    const lobes = 9;
    arch = [];
    for (let i = 0; i < lobes; i++)
      for (let k = 0; k < n; k++) {
        const t = Math.PI - ((i + k / n) / lobes) * Math.PI;
        const swell = 0.9 + 0.1 * Math.sin((k / n) * Math.PI);
        const peak = 1 + 0.1 * Math.max(0, 1 - Math.abs(t - Math.PI / 2) / 0.35);
        arch.push([half * swell * Math.cos(t), rise * swell * Math.sin(t) * peak]);
      }
    arch.push([half * 0.9, 0]);
  }
  const heads = arch.map(([a, b]) => [u + a, spring + b]);
  return [
    [u + half * (head === 'cusped' ? 0.9 : 1), y0],
    ...heads.reverse(),
    [heads.at(-1)[0], y0],
  ];
}

const disc = (u, y, r, n, turn = 0) =>
  Array.from({ length: n }, (_, i) => {
    const t = ((i + turn) / n) * Math.PI * 2;
    return [u + r * Math.cos(t), y + r * Math.sin(t)];
  });
/** Points of a wall frame as plan positions, for moldings that run round a projection. */
const line = (F, points) => points.map(([u, d]) => [F.P(u, 0, d)[0], F.P(u, 0, d)[2]]);
/** Path round the front and the two short sides of a projecting block. */
const box = (F, u0, u1, d0, d1) =>
  line(F, [
    [u0, d0],
    [u0, d1],
    [u1, d1],
    [u1, d0],
  ]);

/** Arch outline with small lobes and a pointed crown, closed at the sill. */
function lobed(u, y0, w, spring, apex, detail, lobes = 9) {
  const half = w / 2;
  if (detail === 0) return box4(u - half, u + half, y0, (spring + apex) / 2 + 0.15);
  const rise = apex - spring;
  const arch = [];
  const n = detail === 3 ? 4 : 1;
  const m = detail === 1 ? 5 : lobes;
  for (let i = 0; i < m; i++)
    for (let k = 0; k < n; k++) {
      const t = Math.PI - ((i + k / n) / m) * Math.PI;
      const swell = n === 1 ? 1 : 0.88 + 0.12 * Math.sin((k / n) * Math.PI);
      arch.push([half * swell * Math.cos(t), rise * swell * Math.sin(t)]);
    }
  arch.push([half * (n === 1 ? 1 : 0.88), 0]);
  const e = arch[arch.length - 1][0];
  return [[u + e, y0], ...arch.reverse().map(([a, b]) => [u + a, spring + b]), [u - e, y0]];
}

/** Frame round a door: open at the foot, so that no sill crosses the way. */
function portal(out, slot, F, d0, d1, u0, u1, y0, y1, hole, color, options) {
  const h = turned(hole, -1);
  const k = h.reduce(
    (best, p, i) =>
      p[1] < h[best][1] - 1e-6 || (Math.abs(p[1] - h[best][1]) < 1e-6 && p[0] < h[best][0])
        ? i
        : best,
    0,
  );
  const inner = [...h.slice(k), ...h.slice(0, k)].map(([u, y], i, all) =>
    i === 0 || i === all.length - 1 ? [u, y0] : [u, y],
  );
  slab(
    out,
    slot,
    F,
    d0,
    d1,
    [[u0, y0], ...inner, [u1, y0], [u1, y1], [u0, y1]],
    color,
    [],
    options,
  );
}

/** Sloping stone eave round the front and the sides of a block. */
function eave(out, whole, y, reach, drop, detail, brackets = 0) {
  const path = detail === 0 && whole.length === 4 ? whole.slice(1, 3) : whole;
  run(
    out,
    'roof',
    path,
    detail === 0
      ? [
          [reach, y - drop],
          [0, y + 0.15],
        ]
      : detail === 1
        ? [
            [0, y - drop],
            [reach, y - drop],
            [0, y + 0.15],
          ]
        : [
            [0, y - 0.12],
            [reach, y - drop],
            [reach, y - drop + 0.1],
            [0, y + 0.16],
          ],
    C.eave,
  );
  const last = whole.length - 1;
  const closed = Math.hypot(whole[0][0] - whole[last][0], whole[0][1] - whole[last][1]) < 0.01;
  if (detail === 3 && !closed)
    for (const [p, q, s] of [
      [whole[0], whole[1], 1],
      [whole[last], whole[last - 1], -1],
    ]) {
      const G = facade(p, [s * (q[0] - p[0]), s * (q[1] - p[1])]);
      const c = [
        [0, y - 0.12],
        [reach, y - drop],
        [reach, y - drop + 0.1],
        [0, y + 0.16],
      ].map(([d, h]) => G.P(0, h, d));
      quad4(out, 'roof', ...(s > 0 ? c : c.reverse()), C.eave);
    }
  if (detail < 2 || !brackets) return;
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b] = [path[i], path[i + 1]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 0.8) continue;
    const G = facade(a, [b[0] - a[0], b[1] - a[1]]);
    const n = Math.max(2, Math.round(l / (detail === 3 ? brackets : brackets * 2.6)));
    for (let k = 0; k < n; k++) {
      const u = ((k + 0.5) / n) * l;
      if (detail === 3)
        fbox(out, 'trim', G, u - 0.06, u + 0.06, y - 0.95, y - 0.4, 0, 0.3, C.gold, {
          bottom: true,
        });
      fbox(
        out,
        'trim',
        G,
        u - 0.06,
        u + 0.06,
        y - 0.62,
        y - 0.22,
        detail === 3 ? 0.3 : 0,
        reach * 0.66,
        C.gold,
        { bottom: true },
      );
    }
  }
}

/** Pierced wall seen from both sides: full thickness close by, two sheets back to back farther off. */
function pierced(out, G, l0, l1, y0, y1, t, color, holes, detail) {
  if (detail === 3) {
    slab(out, 'wall', G, -t, 0, box4(l0, l1, y0, y1), color, holes, { back: true });
    return;
  }
  sheet(out, 'wall', G, 0, box4(l0, l1, y0, y1), color, holes);
  const B = facade(
    [G.P(0, 0, -0.05)[0], G.P(0, 0, -0.05)[2]],
    G.along.map((v) => -v),
  );
  const flip = (ring) => ring.map(([u, y]) => [-u, y]);
  sheet(out, 'wall', B, 0, box4(-l1, -l0, y0, y1), color, holes.map(flip));
}

/** Parapet of small open arches. */
function arcadeRail(out, path, y, h, detail) {
  if (detail === 0) return;
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b] = [path[i], path[i + 1]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const G = facade(a, [b[0] - a[0], b[1] - a[1]]);
    if (detail === 1) {
      fbox(out, 'wall', G, 0, l, y, y + h, -0.16, 0, C.light);
      sheet(out, 'jali', G, 0.03, box4(0.2, l - 0.2, y + 0.3, y + h - 0.25), C.shade);
      continue;
    }
    const n = Math.max(2, Math.round(l / (detail === 2 ? 1.05 : 0.62)));
    const p = l / n;
    const holes = Array.from({ length: n }, (_, k) =>
      gap((k + 0.5) * p, y + 0.22, p * 0.62, h * 0.6, detail === 2 ? 'flat' : 'round', 6),
    );
    pierced(out, G, 0, l, y, y + h, 0.16, C.light, holes, detail);
    if (detail === 3)
      for (let k = 0; k <= n; k++) {
        const u = Math.min(Math.max(k * p, 0.08), l - 0.08);
        fbox(out, 'wall', G, u - 0.07, u + 0.07, y + h, y + h + 0.1, -0.15, 0.02, C.light);
      }
  }
}

/** Ribbed dome with a gilt spike. */
function dome(out, x, z, y, r, h, spike, detail) {
  const n = detail === 3 ? 20 : detail === 2 ? 8 : detail === 1 ? 6 : 5;
  const rows =
    detail > 2
      ? [
          [0, 0.94],
          [0.12, 0.98],
          [0.16, 1.05],
          [0.34, 1.08],
          [0.55, 1.0],
          [0.74, 0.8],
          [0.9, 0.48],
          [1, 0.16],
        ]
      : detail > 0
        ? detail === 1
          ? [
              [0, 0.98],
              [0.55, 1.02],
              [1, 0.14],
            ]
          : [
              [0, 0.95],
              [0.35, 1.06],
              [0.72, 0.8],
              [1, 0.14],
            ]
        : [
            [0, 1],
            [0.5, 1],
            [1, 0.15],
          ];
  lathe(
    out,
    'roof',
    [x, z],
    rows.map(([t, k]) => [y + h * t, r * k, r * k]),
    n,
    C.dome,
    {
      rotation: Math.PI / n,
      capTop: true,
    },
  );
  if (detail === 3)
    lathe(
      out,
      'trim',
      [x, z],
      [
        [y + h * 0.11, r * 0.99, r * 0.99],
        [y + h * 0.15, r * 1.1, r * 1.1],
        [y + h * 0.2, r * 1.06, r * 1.06],
      ],
      n,
      C.gold,
      { rotation: Math.PI / n, capTop: false },
    );
  if (detail === 0) return;
  const q = detail === 3 ? 8 : detail === 2 ? 4 : 3;
  const s = r * 0.2;
  lathe(
    out,
    'trim',
    [x, z],
    detail < 3
      ? [
          [y + h * 0.99, s, s],
          [y + h + spike, 0.02, 0.02],
        ]
      : [
          [y + h * 0.98, s * 1.2, s * 1.2],
          [y + h + spike * 0.12, s * 0.8, s * 0.8],
          [y + h + spike * 0.5, s * 0.25, s * 0.25],
          [y + h + spike * 0.62, s * 0.5, s * 0.5],
          [y + h + spike * 0.74, s * 0.2, s * 0.2],
          [y + h + spike, 0.015, 0.015],
        ],
    q,
    C.gold,
    { capTop: false },
  );
}

/** Open round pavilion: columns, eave, dome. */
function chhatri(out, x, z, y0, r, h, domeH, spike, detail) {
  const n = 8;
  const rot = Math.PI / 8;
  if (detail < 2) {
    lathe(
      out,
      'jali',
      [x, z],
      [
        [y0, r * 0.7, r * 0.7],
        [y0 + h, r * 0.7, r * 0.7],
      ],
      detail === 0 ? 4 : 6,
      C.shade,
      { capTop: false },
    );
  } else {
    for (let i = 0; i < n; i++) {
      const t = rot + (i / n) * Math.PI * 2;
      lathe(
        out,
        'wall',
        [x + r * 0.9 * Math.cos(t), z + r * 0.9 * Math.sin(t)],
        detail === 3
          ? [
              [y0, 0.11, 0.11],
              [y0 + 0.25, 0.08, 0.08],
              [y0 + h - 0.3, 0.07, 0.07],
              [y0 + h - 0.15, 0.12, 0.12],
            ]
          : [
              [y0, 0.09, 0.09],
              [y0 + h - 0.15, 0.08, 0.08],
            ],
        detail === 3 ? 6 : 4,
        C.light,
        { capTop: false },
      );
    }
    // Arched heads between the columns
    const R = r * 0.9;
    for (let i = 0; i < n; i++) {
      const t0 = rot + (i / n) * Math.PI * 2;
      const t1 = rot + ((i + 1) / n) * Math.PI * 2;
      const a = [x + R * Math.cos(t1), z + R * Math.sin(t1)];
      const b = [x + R * Math.cos(t0), z + R * Math.sin(t0)];
      const G = facade(a, [b[0] - a[0], b[1] - a[1]]);
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const k = detail === 3 ? 6 : 2;
      const arch = roundArch(l * 0.4, k).map(([u, v]) => [l / 2 + u, y0 + h - 0.62 + v]);
      const head = [[0, y0 + h - 0.62], ...arch, [l, y0 + h - 0.62], [l, y0 + h], [0, y0 + h]];
      if (detail === 3) slab(out, 'wall', G, -0.12, 0, head, C.wall, [], { back: true });
      else {
        sheet(out, 'wall', G, 0, head, C.wall);
        sheet(
          out,
          'wall',
          facade(
            [(a[0] + b[0]) / 2 - G.normal[0] * 0.04, (a[1] + b[1]) / 2 - G.normal[1] * 0.04],
            G.along.map((v) => -v),
          ),
          0,
          head.map(([p, q]) => [l / 2 - p, q]),
          C.wall,
        );
      }
    }
  }
  const e = detail === 0 ? 5 : detail === 1 ? 6 : 8;
  lathe(
    out,
    'roof',
    [x, z],
    detail < 2
      ? [
          [y0 + h - 0.1, r * 0.7, r * 0.7],
          [y0 + h - 0.12, r * 1.42, r * 1.42],
          [y0 + h + 0.35, r * 1.02, r * 1.02],
        ]
      : [
          [y0 + h - 0.02, r * 0.85, r * 0.85],
          [y0 + h - 0.12, r * 1.42, r * 1.42],
          [y0 + h - 0.03, r * 1.42, r * 1.42],
          [y0 + h + 0.35, r * 1.02, r * 1.02],
        ],
    e,
    C.eave,
    { rotation: Math.PI / e, capTop: true },
  );
  dome(out, x, z, y0 + h + 0.33, r, domeH, spike, detail);
}

/** Screen with a gilt frame: warm lattice, darker openings close by. */
function screen(out, F, d, u, y0, w, spring, apex, detail) {
  const shape = lobed(u, y0, w, spring, apex, Math.min(detail, 2), 7);
  sheet(out, 'jali', F, d, shape, C.jali);
  if (detail < 3) return;
  const nx = Math.max(3, Math.round(w / 0.2));
  const ny = Math.max(4, Math.round((spring - y0) / 0.2));
  const [px, py] = [w / nx, (spring - y0) / ny];
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++) {
      const [a, b] = [u - w / 2 + (i + 0.5) * px, y0 + (j + 0.5) * py];
      if (Math.abs(a - u) > w * 0.42) continue;
      sheet(
        out,
        'jali',
        F,
        d + 0.03,
        [
          [a - px * 0.32, b],
          [a, b - py * 0.32],
          [a + px * 0.32, b],
          [a, b + py * 0.32],
        ],
        C.hole,
      );
    }
}
function balusters(out, F, u0, u1, y0, y1, d, detail) {
  fbox(out, 'trim', F, u0, u1, y0, y1, d - 0.1, d, C.gold);
  if (detail < 3) return;
  const n = Math.round((u1 - u0) / 0.14);
  for (let i = 0; i < n; i++) {
    const u = u0 + ((i + 0.5) * (u1 - u0)) / n;
    sheet(out, 'jali', F, d + 0.03, box4(u - 0.035, u + 0.035, y0 + 0.07, y1 - 0.07), C.hole);
  }
}

/** Window balcony: box on brackets, screen under an arch, two colonnettes, straight or curved canopy. */
function jharokha(
  out,
  F,
  u,
  w,
  y0,
  y1,
  d0,
  reach,
  detail,
  { curved = false, brackets = true, rail = true, cap = 0 } = {},
) {
  const [a, b] = [u - w / 2, u + w / 2];
  const face = d0 + reach;
  const sill = y0 + 0.55;
  const head = y1 - 0.35;
  if (detail === 0) {
    sheet(out, 'jali', F, d0 + 0.06, box4(u - w * 0.36, u + w * 0.36, sill, head), C.jali);
    return;
  }
  const n = Math.min(detail, 2);
  const hole = lobed(u, sill + 0.06, w * 0.66, head - w * 0.42, head - 0.08, n, 7);
  fbox(out, 'wall', F, a, b, y0 + 0.25, sill, d0, face + 0.06, C.light, { bottom: true });
  if (detail < 3) {
    fbox(out, 'wall', F, a + 0.05, b - 0.05, sill, y1, d0, face, C.light);
    sheet(out, 'jali', F, face + 0.04, hole, C.jali);
    if (detail === 2 && rail)
      balusters(out, F, u - w * 0.36, u + w * 0.36, sill, sill + 0.42, face + 0.12, detail);
  } else {
    slab(out, 'wall', F, face - 0.14, face, box4(a + 0.05, b - 0.05, sill, y1), C.light, [hole]);
    for (const [e, f] of [
      [a + 0.05, a + 0.17],
      [b - 0.17, b - 0.05],
    ])
      fbox(out, 'wall', F, e, f, sill, y1, d0, face - 0.14, C.light);
    screen(out, F, face - 0.1, u, sill + 0.06, w * 0.66, head - w * 0.42, head - 0.08, detail);
    if (detail === 3)
      for (const s of [-1, 1]) {
        const p = F.P(u + s * (w * 0.41), 0, face + 0.06);
        lathe(
          out,
          'trim',
          [p[0], p[2]],
          [
            [sill, 0.09, 0.09],
            [sill + 0.25, 0.055, 0.055],
            [head - 0.35, 0.05, 0.05],
            [head - 0.2, 0.09, 0.09],
          ],
          detail === 3 ? 6 : 4,
          C.gold,
          { capTop: true },
        );
      }
    if (rail) balusters(out, F, u - w * 0.36, u + w * 0.36, sill, sill + 0.42, face + 0.12, detail);
  }
  if (brackets && detail > 1) {
    const m = detail === 3 ? 6 : 3;
    for (let i = 0; i < m; i++) {
      const v = a + 0.1 + (i * (w - 0.2)) / (m - 1);
      fbox(
        out,
        'trim',
        F,
        v - 0.055,
        v + 0.055,
        y0 - 0.25,
        y0 + 0.25,
        d0,
        d0 + reach * 0.7,
        C.gold,
        { bottom: true },
      );
    }
  }
  if (curved && detail > 0) {
    // Bent canopy with a small vaulted cap
    const k = detail === 3 ? 10 : detail === 2 ? 6 : 4;
    const R = w * 0.62;
    const arc = (r, lift) => roundArch(r, k).map(([p, q]) => [u + p, y1 - 0.42 + q * 0.72 + lift]);
    const outer = arc(R + 0.12, 0.04);
    slab(out, 'roof', F, d0, face + 0.45, [...arc(R, 0).reverse(), ...outer], C.eave, [], {
      back: false,
    });
    if (cap && detail > 1)
      slab(
        out,
        'roof',
        F,
        d0,
        face * 0.5 + d0 * 0.5 + 0.1,
        [...roundArch(w * 0.42, k).map(([p, q]) => [u + p, y1 + 0.18 + q * (cap / (w * 0.42))])],
        C.dome,
      );
  } else {
    eave(out, box(F, a, b, d0, face), y1 + 0.05, 0.4, 0.18, detail);
    if (cap && detail > 1) {
      fbox(
        out,
        'wall',
        F,
        a + 0.12,
        b - 0.12,
        y1 + 0.05,
        y1 + 0.05 + cap * 0.55,
        d0,
        face - 0.1,
        C.light,
      );
      slab(
        out,
        'roof',
        F,
        d0,
        face - 0.2,
        roundArch(w * 0.4, detail === 3 ? 8 : 4).map(([p, q]) => [
          u + p,
          y1 + 0.05 + cap * 0.55 + q * ((cap * 0.45) / (w * 0.4)),
        ]),
        C.dome,
      );
    }
  }
}

/** Round oriel on a carved bowl, under a dome or bent canopies. */
function oriel(out, F, u, d0, style, detail) {
  const p = F.P(u, 0, d0 + 0.1);
  const at = [p[0], p[2]];
  const n = detail === 3 ? 16 : detail === 2 ? 8 : 6;
  const y = P;
  if (detail === 0) {
    fbox(out, 'wall', F, u - 0.95, u + 0.95, y + 8.8, y + 12.9, d0, d0 + 1.05, C.light, {
      bottom: true,
    });
    sheet(out, 'jali', F, d0 + 1.1, box4(u - 0.75, u + 0.75, y + 10.0, y + 11.8), C.jali);
    return;
  }
  const bowl =
    style === 'bowl'
      ? [
          [y + 8.45, 0.3, 0.3],
          [y + 8.7, 0.62, 0.62],
          [y + 9.35, 0.95, 0.95],
          [y + 9.75, 1.12, 1.12],
          [y + 9.85, 1.28, 1.28],
          [y + 10.0, 1.28, 1.28],
        ]
      : [
          [y + 8.35, 0.1, 0.1],
          [y + 8.8, 0.35, 0.35],
          [y + 8.95, 0.62, 0.62],
          [y + 9.35, 0.66, 0.66],
          [y + 9.45, 1.08, 1.08],
          [y + 9.95, 1.24, 1.24],
        ];
  lathe(
    out,
    'wall',
    at,
    detail < 2
      ? [bowl[0], bowl[3], bowl[5]]
      : detail === 2
        ? [bowl[0], bowl[2], bowl[4], bowl[5]]
        : bowl,
    n,
    C.light,
    { capTop: true },
  );
  if (detail < 2) {
    lathe(
      out,
      'jali',
      at,
      [
        [y + 9.9, 0.92, 0.92],
        [y + 12, 0.92, 0.92],
      ],
      n,
      C.jali,
      { capTop: false },
    );
  } else {
    lathe(
      out,
      'jali',
      at,
      [
        [y + 9.95, 0.82, 0.82],
        [y + 11.95, 0.82, 0.82],
      ],
      n,
      C.jali,
      { capTop: false },
    );
    const k = 8;
    const base = Math.atan2(F.normal[1], F.normal[0]);
    for (let i = -2; i < 2; i++) {
      const t = base + ((i + 0.5) / k) * Math.PI * 2;
      const c = [at[0] + 0.98 * Math.cos(t), at[1] + 0.98 * Math.sin(t)];
      lathe(
        out,
        'trim',
        c,
        detail === 3
          ? [
              [y + 9.98, 0.1, 0.1],
              [y + 10.3, 0.07, 0.07],
              [y + 11.5, 0.06, 0.06],
              [y + 11.75, 0.11, 0.11],
              [y + 11.95, 0.11, 0.11],
            ]
          : [
              [y + 9.98, 0.08, 0.08],
              [y + 11.95, 0.08, 0.08],
            ],
        detail === 3 ? 6 : 4,
        C.gold,
        { capTop: false },
      );
      if (detail === 3 && i < 1) {
        // Lower screen of each light
        const m = base + ((i + 1) / k) * Math.PI * 2;
        const q = [at[0] + 0.86 * Math.cos(m), at[1] + 0.86 * Math.sin(m)];
        const G = facade(q, [Math.sin(m), -Math.cos(m)]);
        fbox(out, 'trim', G, -0.25, 0.25, y + 10.0, y + 10.55, -0.05, 0.04, C.gold);
      }
    }
  }
  lathe(
    out,
    'roof',
    at,
    detail === 1
      ? [
          [y + 11.8, 0.9, 0.9],
          [y + 11.8, 1.45, 1.45],
          [y + 13.15, 0.45, 0.45],
        ]
      : [
          [y + 11.9, 0.9, 0.9],
          [y + 11.8, 1.5, 1.5],
          [y + 11.9, 1.5, 1.5],
          [y + 12.25, 1.08, 1.08],
          [y + 12.6, 1.14, 1.14],
          [y + 12.95, 0.92, 0.92],
          [y + 13.15, 0.35, 0.35],
        ],
    n,
    style === 'bowl' ? C.dome : C.light,
    { capTop: true },
  );
}

/** Wide arch-headed canopy over the inner side arches. */
function bangla(out, F, u, y, w, h, reach, detail) {
  const n = detail === 3 ? 14 : detail === 2 ? 8 : 4;
  const rows = detail === 3 ? 4 : 2;
  // Quarter dome against the wall
  const at = (i, j) => {
    const t = Math.PI - (i / n) * Math.PI;
    const s = (j / rows) * (Math.PI / 2);
    return F.P(
      u + (w / 2) * Math.cos(t) * Math.cos(s * 0.999),
      y + h * Math.sin(s),
      reach * Math.sin(t) * Math.cos(s * 0.999) + 0.02,
    );
  };
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < n; i++) {
      const q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
      quad4(out, 'roof', q[0], q[1], q[2], q[3], j % 2 ? C.dome : C.light);
    }
  if (detail < 2) return;
  // Front lip
  for (let i = 0; i < n; i++) {
    const [a, b] = [at(i, 0), at(i + 1, 0)];
    quad4(out, 'trim', [a[0], a[1] - 0.16, a[2]], [b[0], b[1] - 0.16, b[2]], b, a, C.gold);
  }
}

/** Dark figures on the pedestals. */
function statue(out, F, u, kind, detail) {
  const y = P + 1.28;
  const d = 0.62;
  if (kind === 'elephant') {
    fbox(out, 'bronze', F, u - 0.3, u + 0.3, y + 0.45, y + 1.15, d - 0.4, d + 0.12, C.bronze, {
      bottom: true,
    });
    for (const s of [-1, 1])
      for (const e of detail === 3 ? [-0.32, 0.02] : [0.02])
        fbox(
          out,
          'bronze',
          F,
          u + s * 0.2 - 0.08,
          u + s * 0.2 + 0.08,
          y,
          y + 0.45,
          d + e - 0.08,
          d + e + 0.08,
          C.bronze,
        );
    fbox(out, 'bronze', F, u - 0.2, u + 0.2, y + 0.75, y + 1.25, d + 0.12, d + 0.32, C.bronze, {
      bottom: true,
    });
    fbox(out, 'bronze', F, u - 0.07, u + 0.07, y + 0.15, y + 0.8, d + 0.32, d + 0.42, C.bronze, {
      bottom: true,
    });
    if (detail === 3)
      for (const s of [-1, 1])
        fbox(
          out,
          'bronze',
          F,
          Math.min(u + s * 0.2, u + s * 0.42),
          Math.max(u + s * 0.2, u + s * 0.42),
          y + 0.7,
          y + 1.15,
          d + 0.14,
          d + 0.2,
          C.bronze,
          { bottom: true },
        );
  }
  const base = kind === 'elephant' ? y + 1.15 : y;
  const h = kind === 'elephant' ? 0.85 : 1.75;
  const p = F.P(u, 0, kind === 'elephant' ? d - 0.15 : d);
  lathe(
    out,
    'bronze',
    [p[0], p[2]],
    [
      [0, 0.2],
      [0.35, 0.24],
      [0.55, 0.17],
      [0.78, 0.24],
      [0.83, 0.08],
      [0.86, 0.12],
      [0.95, 0.13],
      [1, 0.05],
    ]
      .filter((_, i) => detail === 3 || i === 0 || i === 3 || i === 4 || i === 6)
      .map(([t, r]) => [base + h * t, r, r]),
    detail === 3 ? 8 : 4,
    C.bronze,
    { capTop: true },
  );
  if (kind === 'elephant')
    lathe(
      out,
      'bronze',
      [p[0], p[2]],
      [
        [base + 1.1, 0.02, 0.02],
        [base + 1.1, 0.3, 0.3],
        [base + 1.3, 0.03, 0.03],
      ],
      detail === 3 ? 8 : 5,
      C.bronze,
      { capTop: false },
    );
}

/** Tall end bay: framed door, ledges, one window balcony, wide eave. */
function endBay(out, F, s, detail) {
  const u = s * BAYS[4].u;
  const [a, b] = [u - 1.92, u + 1.92];
  const d = 0.9;
  const hole = box4(u - 1.28, u + 1.28, P - 0.02, P + 9.6);
  portal(out, 'wall', F, 0.001, d, a, b, P - 0.02, P + 15.8, hole, C.wall);
  if (detail > 0) {
    // Gilt molding round the door
    if (detail > 1)
      portal(
        out,
        'trim',
        F,
        d,
        d + 0.08,
        u - 1.5,
        u + 1.5,
        P + 1.0,
        P + 9.85,
        box4(u - 1.28, u + 1.28, P + 1.0, P + 9.6),
        C.gold,
      );
    eave(out, box(F, a - 0.02, b + 0.02, 0, d), P + 10.3, 0.5, 0.05, detail);
  }
  eave(out, box(F, a, b, -0.4, d), P + 15.75, 1.2, 0.55, detail);
  if (detail > 1) {
    for (const e of [-1, 1]) {
      const c = u + e * 1.69;
      fbox(out, 'trim', F, c - 0.16, c + 0.16, P + 1.05, P + 10.1, d, d + 0.14, C.light);
      if (detail === 3)
        for (const y of [2.4, 3.7, 5.0, 6.3, 7.6, 8.9])
          fbox(out, 'trim', F, c - 0.2, c + 0.2, P + y, P + y + 0.12, d, d + 0.2, C.gold, {
            bottom: true,
          });
    }
    // Hanging bracket arch in the door
    const n = detail === 3 ? 3 : 1;
    const top = lobed(u, P + 7.5, 2.36, P + 7.7, P + 8.75, detail === 3 ? 3 : 2, 7).slice(1, -1);
    const under = top.map(([p, q]) => [u + (p - u) * 0.84, q - 0.24]);
    slab(out, 'trim', F, 0.2, 0.42, [...top, ...under.reverse()], C.gold, [], { back: true });
    for (const e of [-1, 1])
      fbox(
        out,
        'trim',
        F,
        Math.min(u + e * 0.55, u + e * 1.28),
        Math.max(u + e * 0.55, u + e * 1.28),
        P + 8.62,
        P + 8.78,
        0.15,
        0.5,
        C.gold,
        { bottom: true },
      );
    if (detail === 3)
      for (const y of [11.05, 11.5])
        fbox(out, 'trim', F, a + 0.2, b - 0.2, P + y - 0.09, P + y, d, d + 0.1, C.light, {
          bottom: true,
        });
    if (n > 2)
      for (const e of [-1, 1]) {
        const c = u + e * 1.35;
        slab(out, 'trim', F, d, d + 0.04, gap(c, P + 11.9, 0.7, 2.6, 'round', 6), C.light, [
          gap(c, P + 11.98, 0.54, 2.44, 'round', 6),
        ]);
      }
  }
  if (s > 0) {
    jharokha(out, F, u + 0.05, 1.75, P + 11.95, P + 14.0, d, 0.5, detail, {
      brackets: false,
      rail: false,
      cap: 0.75,
    });
    if (detail > 0) {
      const p = F.P(u + 0.05, 0, d + 0.05);
      lathe(
        out,
        'trim',
        [p[0], p[2]],
        [
          [P + 10.75, 0.12, 0.12],
          [P + 11.3, 0.4, 0.4],
          [P + 12.0, 0.75, 0.5],
          [P + 12.2, 0.85, 0.55],
        ],
        detail === 3 ? 16 : detail === 2 ? 8 : 5,
        C.light,
        { capTop: true },
      );
    }
  } else if (detail === 0)
    sheet(out, 'jali', F, d + 0.04, box4(u - 0.5, u + 0.4, P + 12.2, P + 13.8), C.jali);
  else {
    const c = u - 0.1;
    fbox(out, 'trim', F, c - 0.95, c + 0.95, P + 11.9, P + 12.15, d, d + 0.4, C.light, {
      bottom: true,
    });
    slab(
      out,
      'trim',
      F,
      d,
      d + 0.28,
      lobed(c, P + 12.15, 1.6, P + 13.4, P + 14.55, Math.min(detail, 2), 7),
      C.light,
      [lobed(c, P + 12.2, 0.95, P + 13.3, P + 13.95, Math.min(detail, 2), 7)],
    );
    screen(out, F, d + 0.05, c, P + 12.2, 0.95, P + 13.3, P + 13.95, detail);
  }
}

/** Second bay from the end: low arch and two window balconies. */
function windowBay(out, F, s, detail) {
  const u = s * 9.55;
  if (detail > 1) {
    const c = s * BAYS[3].u;
    portal(
      out,
      'trim',
      F,
      0,
      0.1,
      c - 1.45,
      c + 1.45,
      P + 1.02,
      P + 5.0,
      lobed(c, P + 1.02, 2.12, P + 3.1, P + 4.32, detail, 9),
      C.light,
    );
    if (detail > 1)
      fbox(out, 'trim', F, c - 1.5, c + 1.5, P + 5.0, P + 5.12, 0, 0.18, C.gold, { bottom: true });
  }
  if (s > 0) {
    jharokha(out, F, u, 1.7, P + 6.0, P + 8.85, 0, 0.7, detail, { rail: false });
    if (detail > 0) {
      fbox(out, 'wall', F, u - 0.82, u + 0.82, P + 9.15, P + 11.2, 0, 0.55, C.light, {
        bottom: true,
      });
      if (detail === 3)
        for (let i = 0; i < 6; i++)
          for (let j = 0; j < 4; j++)
            sheet(
              out,
              'trim',
              F,
              0.59,
              disc(u - 0.63 + i * 0.25, P + 9.6 + j * 0.36, 0.09, 4),
              C.gold,
            );
      if (detail > 1)
        for (const y of [9.4, 11.0])
          fbox(out, 'trim', F, u - 0.9, u + 0.9, P + y - 0.08, P + y + 0.06, 0, 0.66, C.gold, {
            bottom: true,
          });
    }
    jharokha(out, F, u, 1.65, P + 11.15, P + 13.45, 0, 0.6, detail, {
      brackets: false,
      rail: false,
      cap: 1.0,
    });
  } else {
    jharokha(out, F, u, 1.7, P + 6.0, P + 8.95, 0, 0.7, detail);
    if (detail > 0) {
      fbox(out, 'wall', F, u - 0.86, u + 0.86, P + 9.2, P + 10.9, 0, 0.5, C.light, {
        bottom: true,
      });
      if (detail > 1) {
        sheet(out, 'jali', F, 0.54, gap(u, P + 9.75, 0.42, 0.6, 'round', 5), C.jali);
        eave(out, box(F, u - 0.32, u + 0.32, 0.5, 0.56), P + 10.42, 0.2, 0.1, detail);
      }
    }
    jharokha(out, F, u, 1.6, P + 10.7, P + 13.6, 0, 0.7, detail, {
      brackets: false,
      curved: true,
      cap: 0.75,
    });
  }
}

/** Third bay from the end: tall arch with the name, round oriel, three-light balcony. */
function nameBay(out, F, s, detail) {
  const u = s * BAYS[2].u;
  const c = s * 6.3;
  if (detail > 0) {
    portal(
      out,
      'wall',
      F,
      0,
      0.5,
      u - 1.55,
      u + 1.55,
      P + 1.02,
      P + 8.1,
      lobed(u, P + 1.02, 2.18, P + 5.5, P + 6.95, detail, 11),
      C.wall,
    );
    fbox(out, 'trim', F, u - 1.65, u + 1.65, P + 8.1, P + 8.25, 0, 0.62, C.gold, { bottom: true });
    if (detail === 1)
      sheet(out, 'trim', F, 0.55, box4(u - 1.2, u + 1.2, P + 7.45, P + 7.9), C.gold);
    else
      slab(out, 'trim', F, 0.5, 0.58, box4(u - 1.32, u + 1.32, P + 7.35, P + 8.0), C.gold, [
        box4(u - 1.22, u + 1.22, P + 7.45, P + 7.9),
      ]);
    if (detail > 1) {
      portal(
        out,
        'trim',
        F,
        0.5,
        0.56,
        u - 1.4,
        u + 1.4,
        P + 1.04,
        P + 7.25,
        box4(u - 1.28, u + 1.28, P + 1.04, P + 7.12),
        C.gold,
      );
      name(out, F, u, P + 7.52, s, detail);
    }
  }
  oriel(out, F, c, 0, s > 0 ? 'bowl' : 'steps', detail);
  // Balcony with three lights right under the roof line
  const w = 2.9;
  const [y0, y1, d] = [P + 14.95, P + 16.75, 0.85];
  if (detail < 3) {
    fbox(out, 'wall', F, c - w / 2, c + w / 2, y0 - 0.3, y1, 0, d, C.light, { bottom: detail > 0 });
    if (detail === 0)
      sheet(out, 'jali', F, d + 0.04, box4(c - 1.2, c + 1.2, y0 + 0.2, y1 - 0.25), C.jali);
    else
      for (const e of [-1, 0, 1])
        sheet(
          out,
          'jali',
          F,
          d + 0.04,
          detail === 1
            ? box4(c + e * 0.92 - 0.34, c + e * 0.92 + 0.34, y0 + 0.2, y1 - 0.25)
            : lobed(c + e * 0.92, y0 + 0.05, 0.68, y1 - 0.65, y1 - 0.22, 2, 5),
          C.jali,
        );
  } else {
    fbox(out, 'wall', F, c - w / 2, c + w / 2, y0 - 0.35, y0, 0, d + 0.1, C.light, {
      bottom: true,
    });
    const lights = [-1, 0, 1].map((e) =>
      lobed(c + e * 0.92, y0 + 0.05, 0.68, y1 - 0.65, y1 - 0.22, 2, 5),
    );
    slab(
      out,
      'wall',
      F,
      d - 0.14,
      d,
      box4(c - w / 2 + 0.03, c + w / 2 - 0.03, y0, y1),
      C.light,
      lights,
    );
    for (const e of [-1, 0, 1]) {
      screen(out, F, d - 0.1, c + e * 0.92, y0 + 0.05, 0.68, y1 - 0.65, y1 - 0.22, detail);
      fbox(
        out,
        'trim',
        F,
        c + e * 0.92 - 0.17,
        c + e * 0.92 + 0.17,
        y0 + 0.02,
        y0 + 0.45,
        d,
        d + 0.06,
        C.gold,
      );
    }
    // Wall behind the lights, seen from the roof
    fbox(out, 'wall', F, c - w / 2 + 0.03, c + w / 2 - 0.03, P + 15.9, y1 + 0.02, -0.2, 0, C.light);
    for (const e of [-1, 1]) {
      const g = c + e * (w / 2 - 0.09);
      fbox(out, 'wall', F, g - 0.06, g + 0.06, y0, y1, 0, d - 0.14, C.light);
    }
    if (s > 0) {
      const p = F.P(c, 0, 0.1);
      lathe(
        out,
        'trim',
        [p[0], p[2]],
        [
          [y0 - 1.15, 0.12, 0.12],
          [y0 - 0.75, 0.42, 0.42],
          [y0 - 0.33, 0.66, 0.66],
        ],
        detail === 3 ? 12 : 7,
        C.gold,
        { capTop: true },
      );
    } else
      for (let i = 0; i < (detail === 3 ? 8 : 4); i++) {
        const g = c - w / 2 + 0.15 + (i * (w - 0.3)) / (detail === 3 ? 7 : 3);
        fbox(out, 'trim', F, g - 0.06, g + 0.06, y0 - 0.85, y0 - 0.35, 0, 0.6, C.gold, {
          bottom: true,
        });
      }
  }
  if (detail === 0) return;
  eave(out, box(F, c - w / 2, c + w / 2, -0.7, d), y1 + 0.02, 0.6, 0.3, detail);
  // Stepped cap that carries the round pavilion
  fbox(out, 'roof', F, c - 1.35, c + 1.35, y1 + 0.02, y1 + 0.55, -1.9, d - 0.1, C.light);
  if (detail > 0)
    fbox(out, 'roof', F, c - 1.1, c + 1.1, y1 + 0.55, y1 + 0.95, -1.75, d - 0.35, C.dome);
}

/** Lettering of the sign boards, drawn as simple strokes. */
function name(out, F, u, y, s, detail) {
  if (detail < 3) {
    sheet(out, 'marble', F, 0.54, box4(u - 0.85, u + 0.85, y + 0.1, y + 0.2), C.white);
    return;
  }
  const w = 0.045;
  const stroke = (p, q) => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const [m, n] = [(-(q[1] - p[1]) / l) * (w / 2), ((q[0] - p[0]) / l) * (w / 2)];
    sheet(
      out,
      'marble',
      F,
      0.54,
      [
        [p[0] + m, p[1] + n],
        [p[0] - m, p[1] - n],
        [q[0] - m, q[1] - n],
        [q[0] + m, q[1] + n],
      ],
      C.white,
    );
  };
  if (s < 0) {
    // Hindi board: head line with short stems
    for (const [a, b] of [
      [-0.8, 0.1],
      [0.25, 0.8],
    ]) {
      stroke([u + a, y + 0.27], [u + b, y + 0.27]);
      for (let x = a + 0.12; x < b; x += 0.21) {
        stroke([u + x, y + 0.26], [u + x, y + 0.02]);
        stroke([u + x - 0.1, y + 0.13], [u + x, y + 0.1]);
      }
    }
    return;
  }
  const G = {
    P: [
      [0, 0, 0, 1],
      [0, 1, 1, 0.9],
      [1, 0.9, 1, 0.55],
      [1, 0.55, 0, 0.45],
    ],
    A: [
      [0, 0, 0.5, 1],
      [0.5, 1, 1, 0],
      [0.2, 0.35, 0.8, 0.35],
    ],
    T: [
      [0, 1, 1, 1],
      [0.5, 1, 0.5, 0],
    ],
    R: [
      [0, 0, 0, 1],
      [0, 1, 1, 0.9],
      [1, 0.9, 1, 0.55],
      [1, 0.55, 0, 0.45],
      [0.4, 0.45, 1, 0],
    ],
    I: [[0.5, 0, 0.5, 1]],
    K: [
      [0, 0, 0, 1],
      [1, 1, 0, 0.45],
      [0.2, 0.55, 1, 0],
    ],
    G: [
      [1, 0.9, 0.1, 1],
      [0.1, 1, 0, 0.1],
      [0, 0.1, 1, 0],
      [1, 0, 1, 0.45],
      [1, 0.45, 0.55, 0.45],
    ],
    E: [
      [0, 0, 0, 1],
      [0, 1, 1, 1],
      [0, 0.5, 0.8, 0.5],
      [0, 0, 1, 0],
    ],
  };
  [...'PATRIKA GATE'].forEach((ch, i) => {
    const x = u - 0.98 + i * 0.165;
    for (const [a, b, c, d] of G[ch] ?? [])
      stroke([x + a * 0.11, y + b * 0.27], [x + c * 0.11, y + d * 0.27]);
  });
}

/** Bay beside the middle: arch under a small vaulted canopy, tall narrow screen above. */
function slitBay(out, F, s, detail) {
  const u = s * BAYS[1].u;
  if (detail > 0) {
    const n = detail === 3 ? 14 : detail === 2 ? 8 : 5;
    const band = [
      ...roundArch(1.5, n).map(([a, b]) => [u + a, P + 4.1 + b * 0.95]),
      ...roundArch(1.32, n)
        .reverse()
        .map(([a, b]) => [u + a, P + 4.1 + b * 0.95]),
    ];
    if (detail > 1) slab(out, 'trim', F, 0, 0.75, band, C.gold);
    bangla(out, F, u, P + 5.5, 2.7, 0.95, 0.9, detail);
  }
  if (detail > 1)
    for (const e of detail === 3 ? [-1, 1] : []) {
      const p = F.P(u + e * 1.12, 0, 0.16);
      lathe(
        out,
        'trim',
        [p[0], p[2]],
        [
          [P + 2.0, 0.16, 0.16],
          [P + 2.2, 0.1, 0.1],
          [P + 3.6, 0.09, 0.09],
          [P + 3.8, 0.17, 0.17],
          [P + 4.1, 0.17, 0.17],
        ],
        detail === 3 ? 8 : 5,
        C.light,
        { capTop: true },
      );
    }
  const c = s * 4.15;
  if (detail === 0) {
    sheet(out, 'jali', F, 0.05, box4(c - 0.32, c + 0.32, P + 8.9, P + 12.5), C.jali);
    return;
  }
  if (detail === 1) fbox(out, 'wall', F, c - 0.6, c + 0.6, P + 8.5, P + 12.75, 0, 0.3, C.light);
  else
    slab(out, 'wall', F, 0, 0.3, box4(c - 0.6, c + 0.6, P + 8.5, P + 12.75), C.light, [
      box4(c - 0.31, c + 0.31, P + 8.8, P + 12.45),
    ]);
  sheet(
    out,
    'jali',
    F,
    detail === 1 ? 0.34 : 0.12,
    box4(c - 0.31, c + 0.31, P + 8.8, P + 12.45),
    C.jali,
  );
  if (detail === 3)
    for (let j = 0; j < 17; j++)
      for (let i = 0; i < 3; i++)
        sheet(out, 'jali', F, 0.15, disc(c - 0.2 + i * 0.2, P + 9.35 + j * 0.18, 0.055, 4), C.hole);
  fbox(out, 'trim', F, c - 0.7, c + 0.7, P + 12.75, P + 12.9, 0, 0.45, C.gold, { bottom: true });
  if (detail === 1) return;
  fbox(out, 'wall', F, c - 0.55, c + 0.55, P + 12.9, P + 13.2, 0, 0.3, C.light);
  fbox(out, 'trim', F, c - 0.6, c + 0.6, P + 13.2, P + 13.32, 0, 0.36, C.gold, { bottom: true });
  fbox(out, 'trim', F, c - 0.7, c + 0.7, P + 8.36, P + 8.5, 0, 0.46, C.gold, { bottom: true });
  if (detail > 1) balusters(out, F, c - 0.36, c + 0.36, P + 8.52, P + 8.98, 0.38, detail);
}

/** Middle: carved door frame, wide bay window under layered canopies in a tall lobed niche. */
function middle(out, F, detail) {
  const w = 3.4;
  const d = 0.6;
  const niche =
    detail === 0
      ? box4(-2.7, 2.7, P + 7.5, P + 14.3)
      : lobed(0, P + 7.5, 5.45, P + 13.0, P + 14.75, detail, 13);
  portal(out, 'wall', F, 0.001, d, -w, w, P + 7.5, P + 15.6, niche, C.wall);
  if (detail === 3)
    for (const e of [-1, 1])
      slab(
        out,
        'trim',
        F,
        d,
        d + 0.05,
        [
          [e * 3.2, P + 13.2],
          [e * 3.2, P + 15.0],
          [e * 0.6, P + 15.0],
          [e * 1.5, P + 14.85],
          [e * 2.6, P + 14.4],
          [e * 2.95, P + 13.7],
        ],
        C.gold,
      );
  eave(out, box(F, -w, w, -0.5, d), P + 15.75, 1.0, 0.35, detail);
  if (detail > 0) {
    // Frame of the middle arch
    portal(
      out,
      'wall',
      F,
      0,
      0.5,
      -1.75,
      1.75,
      P + 1.02,
      P + 6.5,
      lobed(0, P + 1.02, 2.24, P + 3.6, P + 5.42, detail, 11),
      C.wall,
    );
    portal(
      out,
      'trim',
      F,
      0.5,
      0.58,
      -1.75,
      1.75,
      P + 3.6,
      P + 6.5,
      box4(-1.6, 1.6, P + 3.6, P + 6.35),
      C.gold,
    );
    if (detail > 1) {
      const k = detail === 3 ? 12 : 8;
      const ogee = (r, h) => {
        const pts = [];
        for (let i = 0; i <= k; i++) {
          const t = Math.PI - (i / k) * Math.PI;
          pts.push([
            r * Math.cos(t),
            P +
              3.7 +
              h * (0.82 * Math.sin(t) + 0.18 * Math.max(0, 1 - Math.abs(t - Math.PI / 2) / 0.5)),
          ]);
        }
        return pts;
      };
      slab(out, 'trim', F, 0.5, 0.62, [...ogee(1.42, 2.25), ...ogee(1.24, 2.05).reverse()], C.gold);
      if (detail === 3)
        for (const e of [-1, 1])
          for (const [a, b, r] of [
            [1.2, 6.0, 0.17],
            [0.85, 6.15, 0.12],
            [1.35, 5.6, 0.13],
            [0.5, 6.2, 0.1],
          ])
            sheet(out, 'trim', F, 0.54, disc(e * a, P + b, r, 6), C.light);
      for (const e of detail === 3 ? [-1, 1] : []) {
        const p = F.P(e * 1.62, 0, 0.72);
        lathe(
          out,
          'trim',
          [p[0], p[2]],
          [
            [P + 1.06, 0.2, 0.2],
            [P + 1.3, 0.12, 0.12],
            [P + 3.3, 0.12, 0.12],
            [P + 3.5, 0.2, 0.2],
            [P + 3.62, 0.2, 0.2],
          ],
          detail === 3 ? 10 : 5,
          C.light,
          { capTop: true },
        );
      }
    }
  }
  // Bay window: flat middle, slanting sides
  const plan = line(F, [
    [-2.45, 0],
    [-1.4, 1.15],
    [1.4, 1.15],
    [2.45, 0],
  ]);
  if (detail === 0) {
    run(
      out,
      'wall',
      plan,
      [
        [0, P + 6.9],
        [0, P + 12.6],
        [-0.6, P + 13.4],
      ],
      C.light,
    );
    sheet(out, 'jali', F, 1.2, box4(-1.15, 1.15, P + 8.9, P + 11.9), C.jali);
    return;
  }
  run(
    out,
    'wall',
    plan,
    detail === 1
      ? [
          [-0.5, P + 6.6],
          [0.1, P + 7.4],
          [0, P + 8.4],
        ]
      : detail === 2
        ? [
            [-0.75, P + 6.55],
            [0.05, P + 7.2],
            [0.12, P + 7.45],
            [-0.1, P + 7.75],
            [0.12, P + 8.2],
            [0, P + 8.3],
          ]
        : [
            [-0.75, P + 6.55],
            [-0.35, P + 6.75],
            [-0.3, P + 7.05],
            [0.05, P + 7.2],
            [0.12, P + 7.45],
            [-0.1, P + 7.65],
            [-0.1, P + 7.9],
            [0.12, P + 8.1],
            [0.12, P + 8.25],
            [0, P + 8.3],
          ],
    C.light,
  );
  const faces = [0, 1, 2].map((i) => {
    const [a, b] = [plan[i], plan[i + 1]];
    return { G: facade(a, [b[0] - a[0], b[1] - a[1]]), l: Math.hypot(b[0] - a[0], b[1] - a[1]) };
  });
  // Closed floor and lid of the bay
  for (const y of [P + 12.6]) {
    const ring = plan.slice();
    const ix = earcut(ring.flat(), []);
    for (let i = 0; i < ix.length; i += 3) {
      const t = turned(
        [0, 1, 2].map((j) => ring[ix[i + j]]),
        -1,
      );
      tri(out, 'roof', ...t.map(([x, z]) => [x, y, z]), C.dome);
    }
  }
  faces.forEach(({ G, l }, i) => {
    const m = l / 2;
    const ww = i === 1 ? 2.2 : 0.78;
    const n = Math.min(detail, 2);
    const hole = lobed(m, P + 8.95, ww, P + (i === 1 ? 11.1 : 11.3), P + 12.0, n, i === 1 ? 9 : 5);
    slab(out, 'wall', G, -0.16, 0, box4(0, l, P + 8.3, P + 12.6), C.light, [hole]);
    sheet(out, 'jali', G, -0.12, hole, C.jali);
    if (detail > 1) {
      const bars = i === 1 ? [m - 0.38, m + 0.38] : [m];
      for (const u of bars)
        fbox(out, 'wall', G, u - 0.045, u + 0.045, P + 8.95, P + 11.7, -0.12, -0.03, C.light);
      for (const y of [9.95, 11.0])
        fbox(
          out,
          'wall',
          G,
          m - ww / 2,
          m + ww / 2,
          P + y - 0.045,
          P + y + 0.045,
          -0.12,
          -0.04,
          C.light,
        );
      balusters(out, G, m - ww / 2 - 0.06, m + ww / 2 + 0.06, P + 8.42, P + 8.9, 0.1, detail);
    }
  });
  // Canopies: three bent eaves, then layered shells
  const big = facade(line(F, [[0, 1.15]])[0], F.along);
  const k = detail === 3 ? 14 : detail === 2 ? 8 : 5;
  const bow = (r, h, y) => roundArch(r, k).map(([a, b]) => [a, y + (b * h) / r]);
  if (detail > 1)
    slab(
      out,
      'roof',
      big,
      -0.9,
      0.55,
      [...bow(1.62, 1.2, P + 11.75), ...bow(1.48, 1.08, P + 11.75).reverse()],
      C.light,
    );
  for (const i of detail > 1 ? [0, 2] : []) {
    const { G, l } = faces[i];
    slab(
      out,
      'roof',
      G,
      -0.4,
      0.45,
      [
        ...bow(0.82, 0.62, P + 11.75).map(([a, b]) => [a + l / 2, b]),
        ...bow(0.7, 0.52, P + 11.75)
          .reverse()
          .map(([a, b]) => [a + l / 2, b]),
      ],
      C.light,
    );
  }
  for (const [r, h, y, reach] of [
    [2.3, 1.0, 12.35, 1.25],
    [1.75, 0.85, 13.0, 0.95],
    [1.35, 0.6, 13.6, 0.7],
  ].slice(0, detail === 1 ? 1 : 3))
    bangla(out, F, 0, P + y, r * 2, h, reach, detail);
}

/** One long side with all its balconies; the rear is the same design turned half round. */
function longSide(out, F, detail) {
  const holes = [];
  for (const [i, b] of BAYS.entries())
    for (const s of i ? [-1, 1] : [1])
      holes.push(
        i === 4
          ? box4(s * b.u - b.w / 2, s * b.u + b.w / 2, P - 0.02, P + b.apex)
          : lobed(
              s * b.u,
              P - 0.02,
              b.w,
              P + b.spring,
              P + b.apex,
              detail,
              i === 0 || i === 2 ? 11 : 9,
            ),
      );
  if (detail < 2)
    sheet(
      out,
      'wall',
      F,
      0,
      box4(-14.73, 14.73, P - 0.05, P + TOP),
      detail === 0 ? C.far : C.wall,
      holes,
    );
  else
    slab(out, 'wall', F, -THICK, 0, box4(-14.73, 14.73, P - 0.05, P + TOP), C.wall, holes, {
      back: true,
    });
  // Pedestals of the piers
  for (const c of PIERS)
    for (const s of [-1, 1]) {
      const [e, d] = [0.52, c > 10 ? 1.3 : 1.0];
      if (detail < 2) continue;
      fbox(
        out,
        'wall',
        F,
        s * c - e,
        s * c + e,
        P,
        P + (detail === 3 ? 0.95 : 1.06),
        -0.02,
        d,
        C.pedestal,
      );
      if (detail > 2)
        fbox(
          out,
          'trim',
          F,
          s * c - e - 0.05,
          s * c + e + 0.05,
          P + 0.95,
          P + 1.06,
          -0.02,
          d + 0.05,
          C.gold,
          { bottom: true },
        );
    }
  if (detail > 1)
    for (const s of [-1, 1]) {
      fbox(out, 'wall', F, s * 4.85 - 0.24, s * 4.85 + 0.24, P + 1.06, P + 8.1, 0, 0.42, C.wall);
      for (const [c, kind] of [
        [4.85, 'guard'],
        [8.06, 'elephant'],
        [11.27, 'guard'],
      ]) {
        const e = c === 4.85 ? 0.5 : c > 10 ? 0.65 : 0.1;
        fbox(
          out,
          'wall',
          F,
          s * c - 0.3,
          s * c + 0.3,
          P + 1.06,
          P + 1.28,
          0,
          e + 0.4 + (c < 8 ? 0.1 : 0.45),
          C.pedestal,
        );
        const G = facade(line(F, [[0, c === 4.85 ? 0.2 : c > 10 ? 0.6 : 0.1]])[0], F.along);
        statue(out, G, s * c, kind, detail);
      }
    }
  if (detail === 3) {
    // Sunk panels on the plain wall between the balconies
    for (const s of [-1, 1])
      for (const [u, y, w, h] of [
        [8.15, 9.2, 0.7, 0.8],
        [8.15, 10.4, 0.7, 0.8],
        [8.15, 11.6, 0.7, 0.8],
        [8.15, 12.8, 0.7, 0.8],
        [8.2, 6.0, 0.6, 1.0],
        [8.2, 7.4, 0.6, 1.0],
        [4.1, 14.0, 0.9, 1.2],
        [9.4, 15.0, 0.8, 0.9],
        [10.3, 15.0, 0.6, 0.9],
      ])
        slab(
          out,
          'trim',
          F,
          0,
          0.035,
          box4(s * u - w / 2, s * u + w / 2, P + y, P + y + h),
          C.light,
          [box4(s * u - w / 2 + 0.06, s * u + w / 2 - 0.06, P + y + 0.06, P + y + h - 0.06)],
        );
  }
  if (detail > 1) {
    // Band of small arches under the top edge
    for (const s of [-1, 1])
      for (const [a, b] of [
        [7.9, 10.8],
        [3.5, 4.7],
      ])
        fbox(
          out,
          'trim',
          F,
          Math.min(s * a, s * b),
          Math.max(s * a, s * b),
          P + 15.55,
          P + 15.68,
          0,
          0.09,
          C.gold,
          { bottom: true },
        );
  }
  middle(out, F, detail);
  for (const s of [-1, 1]) {
    slitBay(out, F, s, detail);
    nameBay(out, F, s, detail);
    windowBay(out, F, s, detail);
    endBay(out, F, s, detail);
  }
}

/** Short side: two eaves, screens in arches, a bay window with bent canopies. */
function shortSide(out, sign, detail) {
  const [x0, x1] = sign > 0 ? [14.7, HALF] : [-HALF, -14.7];
  const z = DEPTH / 2 - 0.3;
  const ring = rect(x0, x1, -z, z);
  walls(out, 'wall', ring, P - 0.05, P + 14.3, detail === 0 ? C.far : C.wall);
  deck(out, 'roof', ring, P + 14.3, C.light);
  const inside = sign * 14.4;
  const path =
    sign > 0
      ? [
          [inside, z],
          [HALF, z],
          [HALF, -z],
          [inside, -z],
        ]
      : [
          [inside, -z],
          [-HALF, -z],
          [-HALF, z],
          [inside, z],
        ];
  eave(out, path, P + 14.25, 1.0, 0.3, detail, 0.55);
  eave(out, path, P + 6.0, 1.05, 0.25, detail, 0.55);
  arcadeRail(out, path, P + 14.4, 0.95, detail);
  if (detail < 2) return;
  const S = facade([sign * HALF, 0], [0, -sign]);
  const E = [
    [facade([sign * HALF, z], [1, 0]), sign > 0 ? -0.85 : 0.85],
    [facade([sign * HALF, -z], [-1, 0]), sign > 0 ? 0.85 : -0.85],
  ];
  const n = detail === 3 ? 2 : 1;
  const niche = (F, u, w) => {
    slab(
      out,
      'trim',
      F,
      0,
      0.09,
      box4(u - w / 2 - 0.12, u + w / 2 + 0.12, P + 1.1, P + 5.0),
      C.light,
      [lobed(u, P + 1.25, w, P + 3.5, P + 4.7, n + 1, 7)],
    );
    screen(out, F, 0.03, u, P + 1.25, w, P + 3.5, P + 4.7, detail);
    slab(
      out,
      'trim',
      F,
      0,
      0.09,
      box4(u - w / 2 - 0.12, u + w / 2 + 0.12, P + 7.2, P + 13.1),
      C.light,
      [lobed(u, P + 7.3, w, P + 11.4, P + 12.6, n + 1, 7)],
    );
    jharokha(out, F, u, w * 0.72, P + 7.7, P + 10.3, 0, 0.35, detail, {
      brackets: false,
      rail: false,
      curved: true,
    });
    for (const y of [6.45, 13.3])
      sheet(out, 'jali', F, 0.04, box4(u - w / 2, u + w / 2, P + y, P + y + 0.42), C.jali);
  };
  for (const [F, u] of E) niche(F, u, 1.25);
  for (const e of [-1, 1]) niche(S, e * 2.75, 1.5);
  // Bay window in the middle
  const plan = line(S, [
    [-1.6, 0],
    [-0.95, 0.75],
    [0.95, 0.75],
    [1.6, 0],
  ]);
  run(
    out,
    'wall',
    plan,
    [
      [-0.6, P + 6.7],
      [0.05, P + 7.7],
      [0.05, P + 8.1],
      [0, P + 8.15],
      [0, P + 11.9],
      [0.35, P + 11.9],
      [-0.35, P + 12.8],
      [-0.74, P + 13.0],
    ],
    C.light,
  );
  for (let i = 0; i < 3; i++) {
    const [a, b] = [plan[i], plan[i + 1]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const G = facade(a, [b[0] - a[0], b[1] - a[1]]);
    screen(out, G, 0.04, l / 2, P + 8.7, l * 0.62, P + 10.8, P + 11.5, detail);
    balusters(out, G, l * 0.16, l * 0.84, P + 8.2, P + 8.65, 0.12, detail);
  }
  slab(out, 'trim', S, 0, 0.09, box4(-1.5, 1.5, P + 1.1, P + 5.0), C.light, [
    lobed(0, P + 1.25, 2.3, P + 3.3, P + 4.7, n + 1, 9),
  ]);
  screen(out, S, 0.03, 0, P + 1.25, 2.3, P + 3.3, P + 4.7, detail);
}

/** The covered way through all nine bays: marble dado, painted panels, arches from bay to bay. */
function passage(out, detail) {
  const z = detail < 2 ? DEPTH / 2 : DEPTH / 2 - THICK;
  const all = BAYS.flatMap((b, i) => (i ? [{ ...b, u: -b.u }, b] : [b])).sort((a, b) => a.u - b.u);
  if (detail < 2) {
    // Straight tunnels
    for (const b of all) {
      const h =
        P + (b.apex === b.spring ? b.apex : detail === 0 ? (b.spring + b.apex) / 2 + 0.15 : b.apex);
      const e = b.w / 2;
      quad4(
        out,
        'paint',
        [b.u - e, P, z],
        [b.u - e, P, -z],
        [b.u - e, h, -z],
        [b.u - e, h, z],
        C.shade,
      );
      quad4(
        out,
        'paint',
        [b.u + e, P, -z],
        [b.u + e, P, z],
        [b.u + e, h, z],
        [b.u + e, h, -z],
        C.shade,
      );
      quad4(
        out,
        'paint',
        [b.u - e, h, -z],
        [b.u + e, h, -z],
        [b.u + e, h, z],
        [b.u - e, h, z],
        C.shade,
      );
    }
    return;
  }
  const hues = [C.teal, C.ochre, C.green, C.red, C.blue];
  const w = 2.7;
  for (const [i, b] of all.entries()) {
    const left = i === 0 ? -14.35 : (all[i - 1].u + b.u) / 2 + 0.36;
    const right = i === 8 ? 14.35 : (all[i + 1].u + b.u) / 2 - 0.36;
    const top = P + b.ceil;
    // Ceiling and its painted field
    quad4(out, 'paint', [left, top, -z], [right, top, -z], [right, top, z], [left, top, z], C.blue);
    if (detail === 3)
      quad4(
        out,
        'paint',
        [left + 0.5, top - 0.05, -z + 0.6],
        [right - 0.5, top - 0.05, -z + 0.6],
        [right - 0.5, top - 0.05, z - 0.6],
        [left + 0.5, top - 0.05, z - 0.6],
        C.ochre,
      );
    for (const s of [-1, 1]) {
      const x = s < 0 ? left : right;
      const G = facade([x, 0], [0, s]);
      const last = (s < 0 && i === 0) || (s > 0 && i === 8);
      const arch = last ? [] : [lobed(0, P - 0.02, w, P + 2.9, P + 4.1, detail, 9)];
      sheet(out, 'paint', G, 0, box4(-z, z, P - 0.02, top), C.ochre, arch);
      const hue = (k) => hues[(i * 2 + k + (s > 0 ? 1 : 0)) % 5];
      for (const e of [-1, 1]) {
        const [a, c] = e < 0 ? [-z + 0.08, -w / 2 - 0.12] : [w / 2 + 0.12, z - 0.08];
        fbox(out, 'marble', G, a, c, P, P + 1.05, 0, 0.12, C.marble);
        const m = (a + c) / 2;
        const g = (c - a) / 2 - 0.16;
        const rows = Math.max(1, Math.floor((b.ceil - 1.3) / 1.7));
        const pitch = (b.ceil - 1.35) / rows;
        for (let r = 0; r < rows; r++) {
          const y = P + 1.2 + r * pitch;
          sheet(
            out,
            'paint',
            G,
            0.04,
            r % 2 || detail === 2
              ? box4(m - g, m + g, y, y + pitch - 0.22)
              : gap(m, y, g * 2, pitch - 0.22, 'round', detail === 3 ? 8 : 4),
            hue(r),
          );
          if (detail === 3)
            sheet(
              out,
              'paint',
              G,
              0.075,
              disc(m, y + pitch * 0.4, g * 0.42, 8),
              r % 2 ? C.white : C.gold,
            );
        }
      }
      if (last) {
        sheet(out, 'paint', G, 0.04, lobed(0, P + 0.01, 2.3, P + 3.0, P + 4.2, detail, 9), C.ochre);
        sheet(out, 'paint', G, 0.08, box4(-0.6, 0.6, P + 0.01, P + 2.4), C.door);
      } else if (detail === 3) {
        const band = lobed(0, P + 1.1, w + 0.34, P + 2.95, P + 4.32, 3, 9);
        const b0 = turned(band, 1);
        const h0 = turned(lobed(0, P + 1.1, w + 0.02, P + 2.92, P + 4.12, 3, 9), 1);
        for (let q = 0; q < b0.length; q++) {
          const n1 = (q + 1) % b0.length;
          if (b0[q][1] < P + 1.11 && b0[n1][1] < P + 1.11) continue;
          quad4(
            out,
            'paint',
            G.P(...b0[q], 0.05),
            G.P(...b0[n1], 0.05),
            G.P(...h0[n1], 0.05),
            G.P(...h0[q], 0.05),
            C.white,
          );
        }
      }
    }
    // Reveal of the cross arch towards the next bay
    if (i < 8) {
      const next = (b.u + all[i + 1].u) / 2;
      const G = facade([next + 0.36, 0], [0, -1]);
      const hole = turned(lobed(0, P - 0.02, w, P + 2.9, P + 4.1, detail, 9), -1);
      for (let j = 0; j < hole.length; j++) {
        const [a, c] = [hole[j], hole[(j + 1) % hole.length]];
        quad4(
          out,
          'paint',
          G.P(a[0], a[1], -0.72),
          G.P(c[0], c[1], -0.72),
          G.P(c[0], c[1], 0),
          G.P(a[0], a[1], 0),
          C.red,
        );
      }
    }
  }
}

/** Roof: parapets, end pavilions, round pavilions and the five-domed crown. */
function crown(out, detail) {
  const body = rect(-14.71, 14.71, -DEPTH / 2 + 0.02, DEPTH / 2 - 0.02);
  walls(out, 'wall', body, P + 14, P + TOP, C.wall);
  deck(out, 'roof', offset(body, detail > 0 ? -0.3 : 0), P + (detail > 0 ? 15.95 : TOP), C.light);
  if (detail > 0)
    sweep(
      out,
      'trim',
      body,
      [
        [0.1, P + TOP - 0.14],
        [0.1, P + TOP],
        [-0.3, P + TOP],
        [-0.3, P + 15.9],
      ],
      C.gold,
    );
  for (const [F, z0] of [
    [FRONT, 1],
    [REAR, -1],
  ])
    for (const s of [-1, 1]) {
      // Railing over the end bays
      const u = s * BAYS[4].u;
      const path = box(F, u - 1.92, u + 1.92, -0.9, 0.86);
      if (detail > 0) deckOver(out, F, u - 1.92, u + 1.92, -0.9, 0.86, P + 15.95);
      arcadeRail(out, path, P + 15.85, 1.0, detail);
      // Round pavilions above the three-light balconies
      const p = F.P(s * 6.2, 0, -0.75);
      chhatri(
        out,
        p[0],
        p[2],
        P + (detail > 0 ? 17.7 : 17.3),
        0.95,
        detail > 0 ? 1.75 : 2.15,
        1.15,
        1.15,
        detail,
      );
      if (detail > 2)
        for (const e of [-1, 1]) {
          const q = F.P(s * 6.2 + e * 1.0, 0, 0.1);
          dome(out, q[0], q[2], P + 17.25, 0.32, 0.5, 0.6, Math.min(detail, 2));
        }
    }
  // Square pavilions over both ends
  for (const s of [-1, 1]) {
    const u = s * 12.7;
    const [h, y0, y1] = [1.45, P + 15.95, P + 18.35];
    const ring = rect(u - h, u + h, -h, h);
    if (detail < 2) {
      walls(out, 'wall', ring, y0, y1, C.wall);
      for (let i = 0; i < 4; i++) {
        const [a, b] = [ring[i], ring[(i + 1) % 4]];
        if (detail === 1 || i % 2 === 0)
          sheet(
            out,
            'jali',
            facade(a, [b[0] - a[0], b[1] - a[1]]),
            0.04,
            box4(0.3, 2 * h - 0.3, P + 16.5, y1 - 0.4),
            C.hole,
          );
      }
    } else {
      deck(out, 'wall', rect(u - h, u + h, -h, h), P + 16.35, C.light);
      walls(out, 'wall', ring, y0, P + 16.35, C.light);
      for (let i = 0; i < 4; i++) {
        const [a, b] = [ring[i], ring[(i + 1) % 4]];
        const G = facade(a, [b[0] - a[0], b[1] - a[1]]);
        const arches = [
          [0.5, 0.55],
          [h, 0.95],
          [2 * h - 0.5, 0.55],
        ].map(([m, w]) => lobed(m, P + 16.36, w, y1 - 0.75, y1 - 0.3, 2, detail === 3 ? 5 : 3));
        pierced(out, G, 0, 2 * h, P + 16.35, y1, 0.16, C.wall, arches, detail);
      }
    }
    sweep(
      out,
      'roof',
      ring,
      detail === 0
        ? [
            [0, y1 - 0.2],
            [0.55, y1 - 0.2],
            [-0.3, y1 + 0.5],
          ]
        : [
            [-0.3, y1 - 0.02],
            [0.55, y1 - 0.25],
            [0.55, y1 - 0.15],
            [-0.05, y1 + 0.2],
            [-0.05, y1 + 0.5],
            [-0.3, y1 + 0.5],
          ],
      C.eave,
    );
    deck(out, 'roof', offset(ring, -0.3), y1 + 0.5, C.dome);
    if (s > 0) {
      // Long vaulted roof
      sweep(
        out,
        'roof',
        rect(u - 1.2, u + 1.2, -1.05, 1.05),
        detail < 2
          ? [
              [0, y1 + 0.5],
              [-0.35, y1 + 1.35],
            ]
          : [
              [0, y1 + 0.5],
              [0.08, y1 + 0.75],
              [0, y1 + 1.0],
              [-0.22, y1 + 1.02],
              [-0.2, y1 + 1.2],
              [-0.42, y1 + 1.42],
            ],
        C.dome,
      );
      deck(
        out,
        'roof',
        offset(rect(u - 1.2, u + 1.2, -1.05, 1.05), detail < 2 ? -0.35 : -0.42),
        y1 + (detail < 2 ? 1.35 : 1.42),
        C.light,
      );
      if (detail > 0) dome(out, u, 0, y1 + 1.42, 0.3, 0.25, 0.7, Math.min(detail, 2));
    } else {
      // Two lotus bowls
      const n = detail === 3 ? 16 : detail === 2 ? 10 : 6;
      lathe(
        out,
        'roof',
        [u, 0],
        detail < 2
          ? [
              [y1 + 0.5, 1.2, 1.2],
              [y1 + 1.5, 0.3, 0.3],
            ]
          : [
              [y1 + 0.5, 1.0, 1.0],
              [y1 + 0.85, 1.3, 1.3],
              [y1 + 0.9, 0.7, 0.7],
              [y1 + 1.2, 0.85, 0.85],
              [y1 + 1.25, 0.4, 0.4],
              [y1 + 1.5, 0.22, 0.22],
            ],
        n,
        C.gold,
        { capTop: true },
      );
      if (detail > 0) dome(out, u, 0, y1 + 1.48, 0.2, 0.12, 1.0, Math.min(detail, 2));
    }
  }
  pavilion(out, detail);
}
/** Small flat roof behind a railing, in a wall frame. */
function deckOver(out, F, u0, u1, d0, d1, y) {
  quad4(out, 'roof', F.P(u0, y, d1), F.P(u1, y, d1), F.P(u1, y, d0), F.P(u0, y, d0), C.light);
}

function pavilion(out, detail) {
  // Lower storey with square panels and brackets
  const low = rect(-3.05, 3.05, -DEPTH / 2 + 0.05, DEPTH / 2 - 0.05);
  walls(out, 'wall', low, P + 15.9, P + 17.55, C.wall);
  sweep(
    out,
    'roof',
    low,
    detail < 2
      ? [
          [0, P + 17.15],
          [0.75, P + 17.15],
          [0, P + 17.65],
        ]
      : [
          [0, P + 17.35],
          [0.75, P + 17.15],
          [0.75, P + 17.25],
          [0, P + 17.65],
        ],
    C.eave,
  );
  deck(out, 'roof', low, P + 17.6, C.light);
  if (detail > 1)
    for (const F of [FRONT, REAR]) {
      const G = facade(line(F, [[0, -0.05]])[0], F.along);
      for (let i = 0; i < 6; i++) {
        const u = -2.45 + i * 0.98;
        slab(out, 'trim', G, 0, 0.05, box4(u - 0.34, u + 0.34, P + 16.35, P + 16.95), C.gold, [
          box4(u - 0.27, u + 0.27, P + 16.42, P + 16.88),
        ]);
      }
      fbox(out, 'trim', G, -3.1, 3.1, P + 16.0, P + 16.12, 0, 0.12, C.gold, { bottom: true });
    }
  // Upper storey: one open hall towards each side, the middle arches under a bent eave
  for (const F of [FRONT, REAR]) hall(out, F, detail);
}

function hall(out, F, detail) {
  const h = 2.95;
  const [y0, y1] = [P + 17.6, P + 19.95];
  const [d0, d1] = [-2.75, -0.15];
  const mid = (d0 + d1) / 2;
  if (detail === 0) {
    fbox(out, 'wall', F, -h, h, y0, y1 + 0.5, d0, d1, C.wall);
    sheet(out, 'jali', F, d1 + 0.05, box4(-2.6, 2.6, y0 + 0.4, y1 - 0.45), C.hole);
    eave(out, box(F, -h, h, d1 - 0.4, d1), y1, 0.7, 0.2, 0);
  } else {
    const sides = [
      { G: facade(line(F, [[0, d1]])[0], F.along), l: 2 * h, long: true },
      {
        G: facade(
          line(F, [[0, d0]])[0],
          F.along.map((v) => -v),
        ),
        l: 2 * h,
        long: true,
        inner: true,
      },
      { G: wallFrame(F, h, mid, 1), l: d1 - d0 },
      { G: wallFrame(F, -h, mid, -1), l: d1 - d0 },
    ];
    for (const { G, l, long, inner } of sides) {
      const arches = (
        long
          ? [
              [0, 1.05, 2.1],
              [-1.05, 0.72, 1.85],
              [1.05, 0.72, 1.85],
              [-2.25, 0.95, 1.85],
              [2.25, 0.95, 1.85],
            ]
          : [[0, 1.5, 1.95]]
      ).map(([m, w, t]) =>
        detail === 1
          ? box4(m - w / 2, m + w / 2, y0 + 0.2, y0 + t - 0.1)
          : lobed(m, y0 + 0.2, w, y0 + t - 0.5, y0 + t, detail, detail === 3 ? 7 : 5),
      );
      if (detail === 1) {
        sheet(out, 'wall', G, 0, box4(-l / 2, l / 2, y0, y1), C.wall);
        for (const a of arches) sheet(out, 'jali', G, 0.04, a, C.hole);
        if (!inner)
          eave(
            out,
            line(G, [
              [-l / 2, 0],
              [l / 2, 0],
            ]),
            y1,
            0.62,
            0.2,
            1,
          );
        continue;
      }
      pierced(out, G, -l / 2, l / 2, y0, y1, 0.2, C.wall, arches, detail);
      if (long && !inner) {
        const path = (s) =>
          line(
            G,
            s < 0
              ? [
                  [-l / 2, -0.3],
                  [-l / 2, 0],
                  [-1.68, 0],
                ]
              : [
                  [1.68, 0],
                  [l / 2, 0],
                  [l / 2, -0.3],
                ],
          );
        for (const s of [-1, 1]) eave(out, path(s), y1, 0.62, 0.2, detail);
      } else
        eave(
          out,
          line(G, [
            [-l / 2 + (long ? 0 : 0.3), 0],
            [l / 2 - (long ? 0 : 0.3), 0],
          ]),
          y1,
          0.62,
          0.2,
          detail,
        );
    }
    const plan = box(F, -h, h, d0, d1);
    if (detail > 1) {
      const lid = [
        [-h + 0.2, d1 - 0.2],
        [h - 0.2, d1 - 0.2],
        [h - 0.2, d0 + 0.2],
        [-h + 0.2, d0 + 0.2],
      ];
      quad4(out, 'wall', ...lid.map(([u, d]) => F.P(u, y0 + 0.19, d)), C.light);
      quad4(
        out,
        'wall',
        ...lid
          .slice()
          .reverse()
          .map(([u, d]) => F.P(u, y1 - 0.05, d)),
        C.shade,
      );
    }
    fbox(out, 'trim', F, -h + 0.04, h - 0.04, y1 - 0.02, y1 + 0.42, d0 + 0.04, d1 - 0.04, C.gold);
    void plan;
    // Bent eave over the middle and the field below it
    const k = detail === 3 ? 14 : detail === 2 ? 8 : 5;
    const arc = (r, q) => roundArch(r, k).map(([p, v]) => [p, y1 - 0.12 + (v * q) / r]);
    slab(
      out,
      'roof',
      F,
      d1 - 0.6,
      d1 + 0.6,
      [...arc(1.75, 1.15), ...arc(1.6, 1.0).reverse()],
      C.eave,
      [],
      { back: detail > 1 },
    );
    slab(out, 'wall', F, d1 - 0.5, d1 - 0.02, arc(1.62, 1.02), C.wall);
  }
  // A wide dome between two slim ones, and one at each end
  const at = (u, d) => {
    const p = F.P(u, 0, d);
    return [p[0], p[2]];
  };
  const base = y1 + 0.4;
  const drum = ([x, z], r0, r1, y) =>
    lathe(
      out,
      'roof',
      [x, z],
      [
        [base, r0, r0],
        [y + 0.02, r1, r1],
      ],
      detail === 3 ? 14 : detail === 2 ? 8 : 5,
      C.light,
      { capTop: false },
    );
  const c = at(0, mid - 0.1);
  if (detail === 0) {
    dome(out, c[0], c[1], base, 1.0, 2.9, 0, 0);
    for (const s of [-1, 1]) {
      const e = at(s * 2.0, mid);
      dome(out, e[0], e[1], base, 0.9, 1.6, 0, 0);
    }
    return;
  }
  drum(c, 1.05, 0.92, P + 21.75);
  dome(out, c[0], c[1], P + 21.75, 0.98, 1.4, 1.35, detail);
  for (const s of [-1, 1]) {
    const e = at(s * 2.28, mid);
    drum(e, 0.86, 0.84, P + 20.75);
    dome(out, e[0], e[1], P + 20.75, 0.86, 1.25, 0.75, detail);
    const f = at(s * 1.25, mid);
    drum(f, 0.5, 0.48, P + 21.75);
    dome(out, f[0], f[1], P + 21.75, 0.52, 1.0, 0.8, detail);
  }
}
/** Frame of a short side of a hall: u = 0 in its middle, facing along +u or -u of the long side. */
function wallFrame(F, u, d, s) {
  const [a, b] = [F.P(u, 0, d), F.P(u, 0, d - s)];
  return facade([a[0], a[2]], [b[0] - a[0], b[2] - a[2]]);
}

/** Platform with steps on all sides; toward the lower garden a terrace stands in the middle of the steps. */
function platform(out, detail) {
  const [X, Z, wide] = [17.2, 5.7, 9.2];
  const n = [0, 0, 8, 16][detail];
  const [rise, run_] = [2.88, 5.76];
  deck(out, 'marble', rect(-X, X, -Z, Z), P, C.floor);
  const profile = [
    [run_, FOOT],
    [run_, P - rise],
  ];
  for (let i = 0; i < n; i++) {
    const y = P - rise * (1 - (i + 1) / n);
    profile.push([run_ * (1 - i / n), y], [run_ * (1 - (i + 1) / n), y]);
  }
  if (n) profile.splice(1, 1);
  else if (detail) profile.push([0, P]);
  else profile.splice(0, 2, [run_ * 1.5, P - rise * 1.5], [0, P]);
  const around = [
    [-wide, -Z],
    [-X, -Z],
    [-X, Z],
    [X, Z],
    [X, -Z],
    [wide, -Z],
  ];
  run(out, 'steps', around, profile, C.steps);
  terrace(out, detail);
}
/** Garden terrace: low wall with blind arches, stepped cheek blocks, projecting middle and pale railings. */
function terrace(out, detail) {
  const F = REAR;
  const [edge, front, mid] = [1.6, 7.7, P - 1.35];
  const [half, c0, c1] = [10.4, 7.3, 9.2];
  const floor = (u0, u1, d0, d1) =>
    quad4(
      out,
      'marble',
      F.P(u0, mid, d1),
      F.P(u1, mid, d1),
      F.P(u1, mid, d0),
      F.P(u0, mid, d0),
      C.floor,
    );
  floor(-half, half, edge, front);
  sheet(out, 'marble', F, front, box4(-half, half, FOOT, mid), C.cream);
  for (const s of [-1, 1]) {
    const G = wallFrame(F, s * half, s > 0 ? front : 4.2, s * (front - 4.2));
    sheet(out, 'marble', G, 0, box4(0, front - 4.2, FOOT, mid), C.cream);
  }
  if (detail === 0) {
    sheet(out, 'marble', F, edge + 0.05, box4(-c1, c1, mid, P), C.cream);
    const d = edge + 2.7;
    tri(out, 'marble', F.P(c1, P, edge), F.P(c1, mid, edge), F.P(c1, mid, d), C.cream);
    tri(out, 'marble', F.P(-c1, P, edge), F.P(-c1, mid, d), F.P(-c1, mid, edge), C.cream);
    return;
  }
  sheet(out, 'marble', F, edge, box4(-c0, c0, mid, P), C.cream);
  for (const s of [-1, 1]) {
    const [a, b] = s > 0 ? [c0, c1] : [-c1, -c0];
    if (detail === 1) {
      fbox(out, 'marble', F, a, b, mid, P, edge - 0.02, 5.2, C.cream);
      continue;
    }
    const tops = [0.5, -0.1, -0.65];
    tops.forEach((t, i) => {
      const [d0, d1] = [edge - 0.4 + i * 1.45, edge + 1.05 + i * 1.45];
      fbox(
        out,
        'marble',
        F,
        a + i * 0.03,
        b - i * 0.03,
        i ? mid : P - 1.4,
        P + t - 0.1,
        d0,
        d1,
        C.cream,
      );
      fbox(
        out,
        'marble',
        F,
        a - 0.05,
        b + 0.05,
        P + t - 0.1,
        P + t,
        d0 + (i ? 0.06 : -0.05),
        d1 + 0.05,
        C.coping,
        {
          bottom: detail === 3,
        },
      );
      if (detail === 3)
        slab(
          out,
          'marble',
          F,
          d1,
          d1 + 0.03,
          box4(a + 0.2, b - 0.2, (i ? P + tops[i] : P + t) - 0.62, P + t - 0.2),
          C.coping,
          [box4(a + 0.26, b - 0.26, P + t - 0.56, P + t - 0.26)],
        );
    });
  }
  const rail = (G, u0, u1, d, y, h) => {
    fbox(out, 'marble', G, u0, u1, y, y + h, d - 0.09, d, C.cream);
    const m = Math.max(1, Math.round((u1 - u0) / (detail === 3 ? 0.92 : 2.4)));
    const p = (u1 - u0) / m;
    for (let i = 0; i < m; i++) {
      const [a, b] = [u0 + i * p + 0.14, u0 + (i + 1) * p - 0.14];
      sheet(out, 'marble', G, d + 0.03, box4(a, b, y + 0.16, y + h - 0.14), C.lattice);
      if (detail === 3)
        fbox(out, 'marble', G, a - 0.2, a - 0.08, y, y + h + 0.1, d - 0.12, d + 0.05, C.cream);
    }
  };
  if (detail > 1) {
    fbox(out, 'marble', F, -2.6, 2.6, mid, P, edge - 0.02, edge + 1, C.cream);
    for (const s of [-1, 1]) {
      const [a, b] = s > 0 ? [2.6, c0 - 0.06] : [-c0 + 0.06, -2.6];
      rail(F, a, b, edge, P, 0.72);
      if (detail === 3)
        rail(F, s > 0 ? a + 0.1 : a + 1.1, s > 0 ? b - 1.1 : b - 0.1, 4.2, mid, 0.6);
    }
    rail(F, -2.6, 2.6, edge + 1, P, 0.72);
    fbox(
      out,
      'marble',
      F,
      -half - 0.06,
      half + 0.06,
      mid - 0.1,
      mid + 0.03,
      front - 0.5,
      front + 0.07,
      C.coping,
      {
        bottom: detail === 3,
      },
    );
  }
  if (detail === 3) {
    const m = 14;
    const p = (2 * half) / m;
    for (let i = 0; i < m; i++) {
      const u = -half + (i + 0.5) * p;
      sheet(
        out,
        'marble',
        F,
        front + 0.03,
        gap(u, FOOT + 0.05, p - 0.3, mid - 0.24 - FOOT, 'round', 6),
        C.niche,
      );
    }
    for (let i = 0; i <= m; i++) {
      const u = Math.min(Math.max(-half + i * p, -half + 0.07), half - 0.07);
      fbox(
        out,
        'marble',
        F,
        u - 0.06,
        u + 0.06,
        FOOT,
        mid - 0.1,
        front - 0.02,
        front + 0.05,
        C.cream,
      );
    }
  }
}

function build(out, detail) {
  platform(out, detail);
  passage(out, detail);
  for (const F of [FRONT, REAR]) longSide(out, F, detail);
  for (const s of [-1, 1]) shortSide(out, s, detail);
  crown(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildMaster = (out) => build(out, 3);
