/** Rajasthan Vidhan Sabha, Jaipur: square stone building with arcades, four gate blocks, corner towers and a dome. */
import {
  facade,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', metallic: 0, roughness: 0.9 },
  plaster: { slot: 'wall', graph: 'plaster_lime', metallic: 0, roughness: 0.9 },
  trim: { slot: 'trim', graph: 'stone_limestone', metallic: 0, roughness: 0.86 },
  dome: { slot: 'roof', graph: 'plaster_lime', metallic: 0, roughness: 0.84 },
  roof: { slot: 'roof', graph: 'concrete_plain', metallic: 0, roughness: 0.93 },
  paving: { slot: 'foundation', graph: 'stone_sandstone', metallic: 0, roughness: 0.94 },
  opening: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Glass, screens and gilt',
    roughness: 0.55,
  },
};

const C = {
  stone: rgb('c9a48c'),
  light: rgb('d6b69d'),
  trim: rgb('d9bca4'),
  shade: rgb('b48d77'),
  recess: rgb('c49a84'),
  white: rgb('e2dccf'),
  dome: rgb('e2cfb8'),
  cone: rgb('dcc8b0'),
  jali: rgb('b3a08e'),
  jaliDark: rgb('8a7766'),
  glass: rgb('3c454c'),
  sky: rgb('6f7f89'),
  slit: rgb('55483f'),
  grille: rgb('8a7060'),
  gold: rgb('a88a48'),
  goldDark: rgb('6f5a31'),
  dark: rgb('4a4540'),
  paving: rgb('bfa58e'),
  steps: rgb('c5a78e'),
  roof: rgb('a5978a'),
  hut: rgb('cf9f88'),
  far: rgb('cfb5a1'),
  orange: rgb('d98a3a'),
  green: rgb('3f7a45'),
};

/** Heights above the ground at the building. */
const FOOT = -4.5;
const [MAIN, UPPER, EAVE, PARAPET] = [6.1, 17.6, 25.8, 27.4];
const [SLAB, FLANK, TOWER, ROOF] = [28.9, 27.8, 19.5, 26.2];
/** Distances of the wall planes from the middle: gate block, its flanks, corner towers, arcades, back of the gate blocks, upper corners. */
const [GATE, SIDE, CORNER, ARCADE, REAR, INNER] = [57.1, 56.4, 56.2, 54.8, 51.5, 47.1];
/** Half widths: slab and gate block, end of the forward upper wing, start of the towers. */
const [SL, GB, UW, TW] = [10.7, 15.2, 30.5, 46.6];
const DEEP = 3.2;
/** Middles of the six arches of each wing. */
const BAYS = [17.95, 22.98, 28.0, 33.04, 38.07, 43.1];
const ARCH = 3.9;
const TERRACE = 5.2;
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

const flat = (u0, u1, d0, d1, y, F) => [
  F.P(u0, y, d1),
  F.P(u1, y, d1),
  F.P(u1, y, d0),
  F.P(u0, y, d0),
];
/** Level face seen from above, or from below. */
const floor = (out, slot, F, u0, u1, d0, d1, y, color) =>
  quad4(out, slot, ...flat(u0, u1, d0, d1, y, F), color);
const soffit = (out, slot, F, u0, u1, d0, d1, y, color) =>
  quad4(out, slot, ...flat(u0, u1, d0, d1, y, F).reverse(), color);
/** Upright face across a wall frame at u; it looks toward +u or -u. */
function cheek(out, slot, F, u, d0, d1, y0, y1, side, color) {
  const q = [F.P(u, y0, d1), F.P(u, y0, d0), F.P(u, y1, d0), F.P(u, y1, d1)];
  quad4(out, slot, ...(side > 0 ? q : [q[1], q[0], q[3], q[2]]), color);
}
const wallFace = (out, slot, F, d, u0, u1, y0, y1, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
const span = (s, a, b) => (s > 0 ? [a, b] : [-b, -a]);

/** Pointed arch with soft lobes. */
const arch = (u, y0, w, spring, apex, detail) =>
  lobed(u, y0, w, spring, apex, detail === 3 ? 2 : Math.min(detail, 2), detail === 3 ? 11 : 5);

/** Pierced stone railing along an open path of plan points. */
function rail(out, path, y, h, detail, { slope } = {}) {
  if (detail === 0) return;
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b] = [path[i], path[i + 1]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const G = facade(a, [b[0] - a[0], b[1] - a[1]]);
    if (detail === 1) {
      wallFace(out, 'trim', G, 0, 0, l, y, y + h, C.trim);
      const B = facade(b, [a[0] - b[0], a[1] - b[1]]);
      wallFace(out, 'trim', B, 0.08, 0, l, y, y + h, C.trim);
      continue;
    }
    fbox(out, 'trim', G, 0, l, y, y + h, -0.22, 0, C.trim);
    const step = detail === 3 ? 1.1 : 4;
    const n = Math.max(1, Math.round(l / step));
    for (let k = 0; k < n; k++) {
      const [p, q] = [(k * l) / n + 0.16, ((k + 1) * l) / n - 0.16];
      if (q - p > 0.2) sheet(out, 'trim', G, 0.03, box4(p, q, y + 0.22, y + h - 0.2), C.shade);
    }
    if (detail === 3 && slope === undefined)
      for (let k = 0; k <= n; k++) {
        const u = Math.min(Math.max((k * l) / n, 0.12), l - 0.12);
        fbox(out, 'trim', G, u - 0.11, u + 0.11, y + h, y + h + 0.16, -0.2, 0, C.trim);
      }
  }
}

/** Stone eave on brackets along an open or closed path. */
function eave(out, path, y, reach, detail, bracket = 1.05) {
  if (detail === 0) return;
  run(
    out,
    'trim',
    path,
    detail === 1
      ? [
          [0, y - 0.2],
          [reach, y - 0.25],
          [0, y + 0.15],
        ]
      : [
          [0, y - 0.1],
          [reach, y - 0.28],
          [reach, y - 0.14],
          [0, y + 0.16],
        ],
    C.trim,
  );
  if (detail < 2) return;
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b] = [path[i], path[i + 1]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 1) continue;
    const G = facade(a, [b[0] - a[0], b[1] - a[1]]);
    const n = Math.max(1, Math.round(l / (detail === 3 ? bracket : bracket * 7)));
    for (let k = 0; k < n; k++) {
      const u = ((k + 0.5) * l) / n;
      fbox(out, 'trim', G, u - 0.1, u + 0.1, y - 0.62, y - 0.18, 0, reach * 0.62, C.light, {
        bottom: true,
      });
    }
  }
}

/** Small roof pavilion: square on four posts or round on eight, wide eave, ribbed dome, spike. */
function chhatri(out, x, z, y, { r, h, dome: top, spike, posts }, detail) {
  const turnBy = Math.PI / posts;
  const spot = (i, k) => {
    const t = turnBy + (i / posts) * Math.PI * 2;
    return [x + r * k * Math.cos(t), z + r * k * Math.sin(t)];
  };
  if (detail < 2) {
    const q4 = { rotation: Math.PI / 4 };
    lathe(
      out,
      'trim',
      [x, z],
      [
        [y, r * 0.6, r * 0.6],
        [y + h, r * 0.6, r * 0.6],
      ],
      4,
      C.shade,
      { ...q4, capTop: false },
    );
    if (detail)
      lathe(
        out,
        'trim',
        [x, z],
        [
          [y + h, r * 1.5, r * 1.5],
          [y + h + 0.25, r * 0.85, r * 0.85],
        ],
        4,
        C.trim,
        { ...q4, capTop: false },
      );
    const b = y + h + (detail ? 0.2 : 0);
    lathe(
      out,
      'dome',
      [x, z],
      detail
        ? [
            [b, r * 0.85, r * 0.85],
            [b + top * 0.55, r * 0.8, r * 0.8],
            [b + top * 1.25, 0.03, 0.03],
          ]
        : [
            [b, r * 1.35, r * 1.35],
            [b + top * 1.25, 0.03, 0.03],
          ],
      detail ? 6 : 4,
      C.light,
      { ...q4, capTop: false },
    );
    return;
  }
  {
    for (let i = 0; i < posts; i++) {
      const c = spot(i, 0.95);
      const w = posts === 4 ? 0.17 : 0.13;
      lathe(
        out,
        'trim',
        c,
        detail === 3
          ? [
              [y, w * 1.3, w * 1.3],
              [y + 0.25, w, w],
              [y + h - 0.3, w * 0.85, w * 0.85],
              [y + h, w * 1.4, w * 1.4],
            ]
          : [
              [y, w, w],
              [y + h, w, w],
            ],
        detail === 3 ? 8 : 4,
        C.light,
        { capTop: false },
      );
      if (detail < 3 && posts === 4) continue;
      // Arched heads between the posts
      const e = spot(i + 1, 0.95);
      const [a, b] = [e, c];
      const G = facade(a, [b[0] - a[0], b[1] - a[1]]);
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const n = detail === 3 ? 8 : 4;
      const bow = Array.from({ length: n + 1 }, (_, k) => {
        const t = Math.PI - (k / n) * Math.PI;
        return [l / 2 + (l / 2 - w) * Math.cos(t), y + h * 0.62 + h * 0.26 * Math.sin(t)];
      });
      const head = [
        [w * 0.5, y + h * 0.62],
        ...bow,
        [l - w * 0.5, y + h * 0.62],
        [l - w * 0.5, y + h],
        [w * 0.5, y + h],
      ];
      slab(out, 'trim', G, -0.1, 0.02, head, C.light, [], { back: true });
    }
  }
  const e = detail === 0 ? 4 : detail === 1 ? posts : posts === 4 ? 4 : 8;
  const k = posts === 4 ? 1.62 : 1.38;
  lathe(
    out,
    'trim',
    [x, z],
    detail < 2
      ? [
          [y + h - 0.05, r * 0.5, r * 0.5],
          [y + h - 0.02, r * k, r * k],
          [y + h + 0.28, r * 0.95, r * 0.95],
        ]
      : [
          [y + h, r * 0.8, r * 0.8],
          [y + h - 0.06, r * k, r * k],
          [y + h + 0.04, r * k, r * k],
          [y + h + 0.3, r * 0.98, r * 0.98],
        ],
    e,
    C.trim,
    { capTop: detail > 0, rotation: turnBy },
  );
  const n = detail === 3 ? 16 : detail === 2 ? 8 : detail === 1 ? 6 : 4;
  const b = y + h + 0.26;
  const q = posts === 4 ? r * 0.82 : r * 0.92;
  const rows =
    detail === 0
      ? [
          [0, 1],
          [0.55, 0.9],
          [1, 0],
        ]
      : detail < 3
        ? [
            [0, 0.95],
            [0.35, 1.02],
            [0.7, 0.7],
            [1, 0.1],
          ]
        : [
            [0, 0.92],
            [0.12, 0.98],
            [0.3, 1.04],
            [0.52, 0.95],
            [0.72, 0.7],
            [0.88, 0.36],
            [1, 0.12],
          ];
  lathe(
    out,
    'dome',
    [x, z],
    rows.map(([t, w]) => [b + top * t, q * w, q * w]),
    n,
    C.light,
    { rotation: turnBy, capTop: true },
  );
  if (detail > 1)
    lathe(
      out,
      'trim',
      [x, z],
      detail === 3
        ? [
            [b + top * 0.98, q * 0.16, q * 0.16],
            [b + top + spike * 0.4, q * 0.07, q * 0.07],
            [b + top + spike, 0.015, 0.015],
          ]
        : [
            [b + top * 0.98, q * 0.13, q * 0.13],
            [b + top + spike, 0.015, 0.015],
          ],
      detail === 3 ? 8 : 4,
      C.trim,
      { capTop: false },
    );
}
const SMALL = { r: 1.2, h: 1.95, dome: 1.3, spike: 0.75, posts: 4 };
const LARGE = { r: 1.95, h: 2.0, dome: 1.95, spike: 0.9, posts: 8 };

/** Hall behind a row of arches: pierced front, floor, ceiling, white rear wall with its windows. */
function arcade(out, F, d, u0, u1, bays, levels, detail, turn = 0) {
  const { sill, top, spring, apex, rows } = levels;
  if (detail === 0) {
    wallFace(out, 'stone', F, d, u0, u1, sill, top, C.stone);
    const m = [bays[0] - ARCH / 2, bays[bays.length - 1] + ARCH / 2].sort((a, b) => a - b);
    wallFace(
      out,
      'plaster',
      F,
      d + 0.06,
      Math.max(u0, Math.min(m[0], u1 - 4)),
      Math.min(u1, m[1]),
      sill + 0.6,
      spring,
      C.far,
    );
    return;
  }
  const holes = bays.map((u) => arch(u, sill + 0.02, ARCH, spring, apex, detail));
  if (detail === 1) sheet(out, 'stone', F, d, box4(u0, u1, sill, top), C.stone, holes);
  else
    slab(out, 'stone', F, d - 0.6, d, box4(u0, u1, sill, top), C.stone, holes, {
      back: detail === 3,
    });
  const back = d - DEEP;
  // At the corners the halls of two sides meet in an open bay; the front and the rear draw its floor
  const end = INNER - DEEP;
  const wallSpan = turn ? [Math.max(u0, -end), Math.min(u1, end)] : [u0, u1];
  const deckSpan = turn === 2 ? wallSpan : [u0, u1];
  wallFace(out, 'plaster', F, back, ...wallSpan, sill, top, C.white);
  floor(out, 'paving', F, ...deckSpan, back, d, sill + 0.03, C.paving);
  if (detail > 1) soffit(out, 'plaster', F, ...deckSpan, back, d, top - 0.3, C.white);
  for (const u of bays)
    for (const [y0, y1, w, head] of rows) {
      const color = head ? C.sky : C.glass;
      if (detail === 1) {
        if (!head) wallFace(out, 'opening', F, back + 0.06, u - w / 2, u + w / 2, y0, y1, color);
        continue;
      }
      const shape = head
        ? [
            [u - w / 2, y0],
            [u + w / 2, y0],
            ...Array.from({ length: detail === 3 ? 9 : 5 }, (_, k, n = detail === 3 ? 8 : 4) => [
              u + (w / 2) * Math.cos((k / n) * Math.PI),
              y0 + (y1 - y0) * (0.45 + 0.55 * Math.sin((k / n) * Math.PI)),
            ]),
          ]
        : box4(u - w / 2, u + w / 2, y0, y1);
      sheet(out, 'opening', F, back + 0.04, shape, color);
      if (detail < 3) continue;
      if (!head) {
        for (const [a, b, p, q] of [
          [u - w / 2 - 0.1, u + w / 2 + 0.1, y0 - 0.12, y0],
          [u - w / 2 - 0.1, u + w / 2 + 0.1, y1, y1 + 0.1],
        ])
          fbox(out, 'plaster', F, a, b, p, q, back, back + 0.14, C.trim, { bottom: true });
        for (const t of [-1, 1])
          fbox(
            out,
            'opening',
            F,
            u + t * w * 0.17 - 0.03,
            u + t * w * 0.17 + 0.03,
            y0,
            y1,
            back + 0.04,
            back + 0.1,
            C.white,
          );
      } else
        for (const t of [-1, 0, 1])
          fbox(
            out,
            'opening',
            F,
            u + t * w * 0.25 - 0.03,
            u + t * w * 0.25 + 0.03,
            y0,
            y0 + (y1 - y0) * 0.8,
            back + 0.04,
            back + 0.1,
            C.white,
          );
    }
  if (detail < 3) return;
  // Bases and capitals of the piers
  const list = bays.slice().sort((a, b) => a - b);
  for (let i = 0; i <= list.length; i++) {
    const a = i === 0 ? u0 : list[i - 1] + ARCH / 2;
    const b = i === list.length ? u1 : list[i] - ARCH / 2;
    if (b - a < 0.3 || b - a > 2) continue;
    fbox(out, 'trim', F, a - 0.08, b + 0.08, sill + 1.25, sill + 1.6, d - 0.66, d + 0.08, C.light, {
      bottom: true,
    });
    fbox(
      out,
      'trim',
      F,
      a - 0.08,
      b + 0.08,
      spring - 0.4,
      spring - 0.05,
      d - 0.66,
      d + 0.08,
      C.light,
      { bottom: true },
    );
    fbox(
      out,
      'trim',
      F,
      (a + b) / 2 - 0.16,
      (a + b) / 2 + 0.16,
      spring,
      top - 0.75,
      d,
      d + 0.08,
      C.light,
    );
  }
}
const LOWER = {
  sill: MAIN,
  top: UPPER - 0.02,
  spring: 14.75,
  apex: 16.6,
  rows: [
    [6.95, 8.8, 1.9],
    [10.95, 12.75, 1.9],
    [14.95, 16.4, 2.1, true],
  ],
};
const HIGH = {
  sill: UPPER,
  top: EAVE,
  spring: 22.45,
  apex: 24.3,
  rows: [
    [18.6, 20.35, 1.9],
    [22.15, 24.05, 2.1, true],
  ],
};

/** One wing beside a gate block: base with slits, lower arcade, terrace, upper arcade in two planes. */
function wing(out, F, s, detail, screen, low) {
  const at = (a, b) => span(s, a, b);
  const bays = BAYS.map((u) => u * s);
  const [a, b] = at(GB, TW);
  const from = screen ? 3 : 0;
  // Base
  wallFace(out, 'stone', F, ARCADE, a, b, FOOT, MAIN, detail ? C.light : C.stone);
  if (detail > 0)
    for (const u of bays.slice(from))
      if (detail < 3)
        wallFace(
          out,
          'opening',
          F,
          ARCADE + 0.05,
          u - 1.05,
          u + 1.05,
          2.5,
          4.8,
          detail === 1 ? C.shade : C.grille,
        );
      else {
        for (let k = 0; k < 4; k++)
          sheet(
            out,
            'opening',
            F,
            ARCADE + 0.04,
            box4(u - 1.05 + k * 0.6, u - 0.75 + k * 0.6, 2.5, 4.8),
            C.slit,
          );
        fbox(out, 'trim', F, u - 1.25, u + 1.25, 2.2, 2.42, ARCADE, ARCADE + 0.14, C.trim, {
          bottom: true,
        });
        fbox(out, 'trim', F, u - 1.25, u + 1.25, 4.95, 5.15, ARCADE, ARCADE + 0.14, C.trim, {
          bottom: true,
        });
      }
  if (low && detail === 2)
    for (const u of bays.slice(from))
      wallFace(out, 'opening', F, ARCADE + 0.05, u - 1, u + 0.95, 0.2, 1.3, C.grille);
  if (low && detail === 3)
    for (const u of bays.slice(from))
      for (let k = 0; k < 3; k++)
        sheet(
          out,
          'opening',
          F,
          ARCADE + 0.04,
          box4(u - 1.0 + k * 0.7, u - 0.45 + k * 0.7, 0.2, 1.3),
          C.slit,
        );
  const [p, q] = screen ? at(UW, TW) : [a, b];
  arcade(out, F, ARCADE, p, q, bays.slice(from), LOWER, detail);
  if (detail > 1) {
    for (const u of bays.slice(from)) {
      const l = [u - ARCH / 2 - 0.05, u + ARCH / 2 + 0.05];
      rail(
        out,
        line(F, [
          [l[0], ARCADE - 0.12],
          [l[1], ARCADE - 0.12],
        ]),
        MAIN + 0.02,
        1.15,
        detail,
        { slope: 0 },
      );
    }
    fbox(out, 'trim', F, a, b, MAIN - 0.22, MAIN, ARCADE, ARCADE + 0.16, C.trim, { bottom: true });
  }
  if (screen) cheek(out, 'plaster', F, s * UW, ARCADE - DEEP, ARCADE, MAIN, UPPER, s, C.stone);
  // Terrace edge
  const [e, f] = screen ? at(UW + 0.4, TW) : [a, b];
  eave(
    out,
    line(F, [
      [e, ARCADE],
      [f, ARCADE],
    ]),
    UPPER - 0.25,
    0.95,
    detail,
  );
  rail(
    out,
    line(F, [
      [e, ARCADE + 0.3],
      [f, ARCADE + 0.3],
    ]),
    UPPER,
    1.05,
    detail,
  );
  if (detail > 1) wallFace(out, 'trim', F, ARCADE + 0.02, e, f, UPPER - 0.3, UPPER + 0.02, C.trim);
  if (detail > 1) floor(out, 'paving', F, e, f, ARCADE - 0.1, ARCADE + 0.3, UPPER + 0.03, C.paving);
  // Upper wing beside the gate, then the part that stands back
  const [i0, i1] = at(GB, UW);
  const [o0, o1] = at(UW, INNER);
  if (!screen) arcade(out, F, ARCADE, i0, i1, bays.slice(0, 3), HIGH, detail);
  arcade(
    out,
    F,
    INNER,
    o0,
    o1,
    bays.slice(3).map((u) => u - s * 0.05),
    HIGH,
    detail,
    low ? 2 : 1,
  );
  cheek(out, 'stone', F, s * UW, INNER - (detail ? DEEP : 0), ARCADE, UPPER, EAVE, s, C.stone);
  if (detail > 0 && !screen)
    cheek(out, 'plaster', F, s * (UW - 0.3), ARCADE - DEEP, ARCADE, UPPER, EAVE, -s, C.white);
  const path =
    s > 0
      ? [
          [GB, ARCADE],
          [UW, ARCADE],
          [UW, INNER],
          [INNER, INNER],
        ]
      : [
          [-INNER, INNER],
          [-UW, INNER],
          [-UW, ARCADE],
          [-GB, ARCADE],
        ];
  parapet(out, F, path, detail);
  if (detail > 0) {
    const c = F.P(s * (UW - 1.5), 0, ARCADE - 1.5);
    chhatri(out, c[0], c[2], PARAPET - 0.1, SMALL, detail);
  }
}
/** Eave and parapet above the upper arcades. */
function parapet(out, F, path, detail) {
  const way = line(F, path);
  run(
    out,
    'stone',
    way,
    [
      [0, EAVE],
      [0, PARAPET],
    ],
    C.light,
  );
  eave(out, way, EAVE, 1.05, detail);
  if (detail === 0) return;
  run(
    out,
    'stone',
    way,
    [
      [0, PARAPET],
      [-0.45, PARAPET],
      [-0.45, ROOF],
    ],
    C.light,
  );
  if (detail < 3) return;
  for (let i = 0; i + 1 < way.length; i++) {
    const [a, b] = [way[i], way[i + 1]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const G = facade(a, [b[0] - a[0], b[1] - a[1]]);
    const n = Math.round(l / 1.25);
    for (let k = 0; k < n; k++) {
      const u = ((k + 0.5) * l) / n;
      sheet(
        out,
        'trim',
        G,
        0.03,
        [
          [u - 0.36, EAVE + 0.45],
          [u + 0.36, EAVE + 0.45],
          [u + 0.36, PARAPET - 0.5],
          [u, PARAPET - 0.2],
          [u - 0.36, PARAPET - 0.5],
        ],
        C.trim,
      );
    }
  }
}

/** Tall blind arch filled with a stone screen. */
function screenArch(out, F, d, u, w, y0, y1, detail, color = C.jali) {
  if (detail === 0) return;
  const rise = Math.min(w * 0.55, 1.7);
  const shape = lobed(u, y0, w, y1 - rise, y1, detail === 3 ? 2 : 1, detail === 3 ? 9 : 5);
  sheet(out, 'opening', F, d + 0.04, shape, color);
  if (detail < 3) return;
  const [nx, ny] = [Math.round(w / 0.42), Math.round((y1 - rise - y0) / 0.55)];
  for (let i = 1; i < nx; i++)
    sheet(
      out,
      'opening',
      F,
      d + 0.07,
      box4(u - w / 2 + (i * w) / nx - 0.035, u - w / 2 + (i * w) / nx + 0.035, y0, y1 - rise),
      C.jaliDark,
    );
  for (let j = 1; j <= ny; j++) {
    const y = y0 + (j * (y1 - rise - y0)) / ny;
    sheet(
      out,
      'opening',
      F,
      d + 0.1,
      box4(u - w * 0.47, u + w * 0.47, y - 0.035, y + 0.035),
      C.jaliDark,
    );
  }
}

/** Low tower on a corner: tall screened niche with hood and balcony on both outer sides. */
function corner(out, sx, sz, detail) {
  const ring = rect(
    sx > 0 ? TW : -CORNER,
    sx > 0 ? CORNER : -TW,
    sz > 0 ? TW : -CORNER,
    sz > 0 ? CORNER : -TW,
  );
  walls(out, 'stone', ring, FOOT, TOWER, C.stone);
  if (detail === 0) deck(out, 'roof', ring, TOWER, C.light);
  else {
    sweep(
      out,
      'trim',
      ring,
      [
        [0.02, TOWER - 0.35],
        [0.14, TOWER - 0.3],
        [0.14, TOWER],
        [-0.4, TOWER],
        [-0.4, TOWER - 0.8],
      ],
      C.trim,
    );
    deck(out, 'roof', offset(ring, -0.4), TOWER - 0.8, C.roof);
  }
  const m = (TW + CORNER) / 2;
  for (const [F, u] of [
    [facade([0, 0], [sz, 0]), sx * sz * m],
    [facade([0, 0], [0, -sx]), -sx * sz * m],
  ]) {
    if (detail === 0) {
      wallFace(out, 'opening', F, CORNER + 0.06, u - 1.3, u + 1.3, 8, 15.6, C.jali);
      continue;
    }
    if (detail > 1) {
      const frame = box4(u - 1.95, u + 1.95, 7.6, 17.2);
      slab(out, 'stone', F, CORNER, CORNER + 0.28, frame, C.light, [
        lobed(u, 7.9, 2.7, 14.4, 16.1, 2, 9),
      ]);
      screenArch(out, F, CORNER, u, 2.7, 7.9, 16.1, detail);
      fbox(out, 'trim', F, u - 2.3, u + 2.3, 17.2, 17.45, CORNER, CORNER + 0.75, C.trim, {
        bottom: true,
      });
      fbox(out, 'trim', F, u - 1.95, u + 1.95, 6.8, 7.0, CORNER, CORNER + 0.85, C.trim, {
        bottom: true,
      });
      const G = F;
      rail(
        out,
        line(G, [
          [u - 1.9, CORNER],
          [u - 1.9, CORNER + 0.8],
          [u + 1.9, CORNER + 0.8],
          [u + 1.9, CORNER],
        ]),
        7.0,
        1.0,
        detail,
        { slope: 0 },
      );
      for (const k of [-1.4, -0.47, 0.47, 1.4])
        fbox(out, 'trim', F, u + k - 0.12, u + k + 0.12, 6.3, 6.8, CORNER, CORNER + 0.5, C.light, {
          bottom: true,
        });
    } else screenArch(out, F, CORNER, u, 2.7, 7.9, 16.1, 1);
    if (detail === 3)
      for (let k = 0; k < 4; k++)
        sheet(
          out,
          'opening',
          F,
          CORNER + 0.04,
          box4(u - 1.05 + k * 0.6, u - 0.75 + k * 0.6, 2.5, 4.8),
          C.slit,
        );
    else
      wallFace(
        out,
        'opening',
        F,
        CORNER + 0.05,
        u - 1.05,
        u + 1.05,
        2.5,
        4.8,
        detail === 1 ? C.shade : C.grille,
      );
  }
  chhatri(out, sx * (CORNER - 1.75), sz * (CORNER - 1.75), TOWER - 0.1, SMALL, detail);
}

/** Outline of the stepped recess of a gate, from its sill up. */
const recess = (y, detail) =>
  detail < 2
    ? [
        [-7.6, y],
        [7.6, y],
        [7.6, 17.4],
        [4.5, 20.4],
        [4.5, 22.7],
        [-4.5, 22.7],
        [-4.5, 20.4],
        [-7.6, 17.4],
      ]
    : (() => {
        const half = [
          [7.6, y],
          [7.6, 16.9],
          [7.45, 17.6],
          [6.9, 18.4],
          [6.75, 19.2],
          [6.1, 19.6],
          [5.7, 20.4],
          [4.9, 20.6],
          [4.5, 21.0],
          [4.5, 22.7],
        ];
        return [
          ...half,
          ...half
            .slice()
            .reverse()
            .map(([a, b]) => [-a, b]),
        ];
      })();
/** Pointed arch line of a gate window; k moves it outward. */
function ogee(half, y0, crown, n, k = 0) {
  const side = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = t * Math.PI * 0.5;
    const x = half * Math.cos(a * 0.94) ** 0.9;
    side.push([
      x * (1 - 0.12 * t ** 6) + k,
      y0 + (crown - y0) * (0.9 * Math.sin(a) ** 1.05 + 0.1 * t ** 7),
    ]);
  }
  side[n] = [0, crown + k * 1.3];
  return [
    ...side,
    ...side
      .slice(0, n)
      .reverse()
      .map(([x, y]) => [-x, y]),
  ];
}

/** Gate block in the middle of a side. */
function gate(out, F, kind, detail) {
  const front = kind === 'front';
  const sill = front ? MAIN - 0.1 : 1.8;
  const back = GATE - 2.6;
  const hole = recess(sill, detail);
  // Body: flanks, sides, slab with the recess, tops
  for (const s of [-1, 1]) {
    const [a, b] = span(s, SL, GB);
    wallFace(out, 'stone', F, SIDE, a, b, FOOT, FLANK, C.stone);
    cheek(out, 'stone', F, s * GB, REAR, SIDE, FOOT, FLANK, s, C.stone);
    cheek(out, 'stone', F, s * SL, SIDE, GATE, FOOT, SLAB, s, C.light);
    cheek(out, 'stone', F, s * SL, REAR, SIDE, FLANK, SLAB, s, C.light);
    floor(out, 'paving', F, a, b, REAR, SIDE, FLANK, C.light);
  }
  if (detail === 0) {
    wallFace(out, 'stone', F, GATE, -SL, SL, FOOT, SLAB, C.light);
    sheet(out, 'stone', F, GATE + 0.06, hole, C.recess);
    sheet(
      out,
      'opening',
      F,
      GATE + 0.12,
      [
        [-4.3, 14.4],
        [4.3, 14.4],
        [4.1, 16.5],
        [0, 20.1],
        [-4.1, 16.5],
      ],
      C.glass,
    );
    if (front) wallFace(out, 'opening', F, GATE + 0.12, -4.4, 4.4, sill, 13.4, C.gold);
  } else {
    slab(out, 'stone', F, back, GATE, box4(-SL, SL, FOOT, SLAB), C.light, [hole]);
    sheet(out, 'stone', F, back, hole, C.recess);
  }
  floor(out, 'roof', F, -SL, SL, REAR, detail ? back : GATE, SLAB, C.light);
  const R = facade(
    [F.P(0, 0, REAR)[0], F.P(0, 0, REAR)[2]],
    F.along.map((v) => -v),
  );
  wallFace(out, 'stone', R, 0, -GB, GB, ROOF, FLANK, C.stone);
  wallFace(out, 'stone', R, 0, -SL, SL, FLANK, SLAB, C.stone);
  if (detail === 0) return;
  // Window under the pointed arch
  const y0 = 14.3;
  const crown = 20.2;
  const n = detail === 3 ? 12 : detail === 2 ? 7 : 4;
  const inner = ogee(4.3, y0, crown, n);
  sheet(out, 'opening', F, back + 0.05, inner, C.glass);
  if (detail > 1) {
    const outer = ogee(4.3, y0, crown, n, 0.62);
    const frame = [...outer, ...inner.slice().reverse()];
    slab(out, 'trim', F, back, back + 0.4, frame, C.light);
    const bars = detail === 3 ? 9 : 5;
    for (let k = 0; k < bars; k++) {
      const t = ((k + 0.5) / bars) * Math.PI;
      const [ca, sa] = [Math.cos(t), Math.sin(t)];
      const reach = (r) => [r * ca, y0 + 0.3 + r * sa];
      const [p, q] = [reach(1.5), reach(front ? 3.7 : 4.0)];
      const w = 0.08;
      sheet(
        out,
        'opening',
        F,
        back + 0.12,
        [
          [p[0] - w * sa, p[1] + w * ca],
          [p[0] + w * sa, p[1] - w * ca],
          [q[0] + w * sa, q[1] - w * ca],
          [q[0] - w * sa, q[1] + w * ca],
        ],
        front ? C.gold : C.light,
      );
    }
    if (detail === 3)
      for (const r of [1.5, 2.6]) {
        const m = 14;
        const band = (k) =>
          Array.from({ length: m + 1 }, (_, i) => [
            k * Math.cos((i / m) * Math.PI),
            y0 + 0.3 + k * Math.sin((i / m) * Math.PI),
          ]);
        sheet(
          out,
          'opening',
          F,
          back + 0.16,
          [...band(r + 0.07), ...band(r - 0.07).reverse()],
          front ? C.gold : C.light,
        );
      }
  }
  if (front) {
    fbox(out, 'trim', F, -4.4, 4.4, 13.4, 14.3, back, back + 0.3, C.light, { bottom: true });
    fbox(out, 'opening', F, -4.4, 4.4, sill, 13.4, back, back + 0.12, C.gold);
    for (const u of [-2.25, 2.25])
      fbox(out, 'trim', F, u - 0.16, u + 0.16, sill, 13.4, back, back + 0.35, C.light);
    if (detail > 1) {
      const doors =
        detail === 3 ? [-3.9, -2.95, -1.5, -0.5, 0.5, 1.5, 2.95, 3.9] : [-3.3, -1, 1, 3.3];
      const w = detail === 3 ? 0.36 : 0.75;
      for (const u of doors)
        for (const [a, b] of detail === 3
          ? [
              [6.3, 8.1],
              [8.4, 10.6],
              [10.9, 13.1],
            ]
          : [
              [6.4, 9.6],
              [9.9, 13.1],
            ])
          sheet(out, 'opening', F, back + 0.16, box4(u - w, u + w, a, b), C.goldDark);
    }
    crest(out, F, detail);
  } else {
    fbox(out, 'trim', F, -4.4, 4.4, 12.7, 14.3, back, back + 0.3, C.light, { bottom: true });
    wallFace(out, 'opening', F, back + 0.06, -4.4, 4.4, 11.0, 12.7, C.glass);
    wallFace(out, 'opening', F, back + 0.06, -4.4, 4.4, sill + 0.1, 8.9, C.glass);
    if (detail > 1) {
      for (const u of [-2.9, -1.45, 0, 1.45, 2.9])
        fbox(out, 'trim', F, u - 0.12, u + 0.12, sill, 8.9, back, back + 0.3, C.light);
      fbox(out, 'trim', F, -4.4, 4.4, 5.2, 6.4, back, back + 0.34, C.light, { bottom: true });
    }
    for (const s of [-1, 1]) screenArch(out, F, SIDE, s * 12.95, 2.2, 6.3, 21.1, detail);
  }
  if (detail > 1) {
    // Raised border of the recess
    const lip = recess(sill, detail)
      .slice(1, -1)
      .map(([u, y]) => [u + Math.sign(u) * 0.55, y + (y > 22 ? 0.55 : 0)]);
    const all = recess(sill, detail).slice(1, -1);
    slab(
      out,
      'trim',
      F,
      GATE,
      GATE + 0.16,
      [
        [lip[0][0], sill + 0.4],
        ...lip,
        [lip[lip.length - 1][0], sill + 0.4],
        [all[all.length - 1][0], sill + 0.4],
        ...all.slice().reverse(),
        [all[0][0], sill + 0.4],
      ],
      C.trim,
    );
  }
  if (!front) sweepTop(out, F, detail);
  if (front) crown3(out, F, detail);
  for (const s of front ? [-1, 1] : []) {
    if (detail === 1)
      wallFace(
        out,
        'opening',
        F,
        SIDE + 0.05,
        s * 12.95 - 0.8,
        s * 12.95 + 0.8,
        14.6,
        17.2,
        C.shade,
      );
    else bayWindow(out, F, s * 12.95, SIDE, detail);
  }
}
/** Plain top of the gates on the other sides. */
function sweepTop(out, F, detail) {
  if (detail < 2) return;
  run(
    out,
    'trim',
    box(F, -SL, SL, REAR, GATE),
    [
      [0.02, SLAB - 0.5],
      [0.12, SLAB - 0.45],
      [0.12, SLAB + 0.02],
      [0, SLAB + 0.02],
    ],
    C.trim,
  );
}
const STEM = [
  [0.75, 1],
  [0.75, 0],
];
/** Devanagari letters of the name over the gate: width and strokes in a unit height. */
const LETTERS = {
  ra: [
    0.55,
    [
      [
        [0.35, 1],
        [0.38, 0.78],
        [0.12, 0.58],
        [0.45, 0.05],
      ],
    ],
  ],
  aa: [
    0.4,
    [
      [
        [0.2, 1],
        [0.2, 0],
      ],
    ],
  ],
  ja: [
    0.95,
    [
      STEM,
      [
        [0.75, 0.62],
        [0.35, 0.6],
        [0.18, 0.42],
        [0.25, 0.15],
        [0.48, 0.12],
        [0.5, 0.32],
      ],
    ],
  ],
  s: [
    0.55,
    [
      [
        [0.3, 1],
        [0.33, 0.78],
        [0.1, 0.58],
        [0.42, 0.05],
      ],
      [
        [0.25, 0.5],
        [0.55, 0.5],
      ],
    ],
  ],
  sa: [
    0.95,
    [
      STEM,
      [
        [0.3, 1],
        [0.33, 0.78],
        [0.1, 0.58],
        [0.42, 0.05],
      ],
      [
        [0.25, 0.5],
        [0.75, 0.5],
      ],
    ],
  ],
  tha: [
    0.95,
    [
      STEM,
      [
        [0.1, 0.88],
        [0.3, 0.82],
        [0.12, 0.6],
        [0.32, 0.48],
        [0.14, 0.28],
        [0.35, 0.14],
        [0.75, 0.32],
      ],
    ],
  ],
  na: [
    0.95,
    [
      STEM,
      [
        [0.75, 0.52],
        [0.32, 0.5],
        [0.14, 0.4],
        [0.24, 0.26],
        [0.36, 0.42],
      ],
    ],
  ],
  va: [
    0.95,
    [
      STEM,
      [
        [0.75, 0.68],
        [0.35, 0.72],
        [0.14, 0.5],
        [0.35, 0.24],
        [0.75, 0.42],
      ],
    ],
  ],
  dha: [
    0.95,
    [
      STEM,
      [
        [0.1, 0.9],
        [0.32, 0.82],
        [0.14, 0.58],
        [0.18, 0.32],
        [0.45, 0.22],
        [0.75, 0.42],
      ],
    ],
  ],
  bha: [
    0.95,
    [
      STEM,
      [
        [0.1, 0.92],
        [0.3, 0.86],
        [0.28, 0.5],
        [0.12, 0.4],
        [0.26, 0.28],
        [0.32, 0.5],
        [0.75, 0.5],
      ],
    ],
  ],
  i: [
    0.4,
    [
      [
        [0.2, 1],
        [0.2, 0],
      ],
      [
        [0.2, 1.05],
        [0.35, 1.32],
        [0.75, 1.32],
        [1.1, 1.05],
      ],
    ],
  ],
};
/** State emblem and the name of the state assembly in Devanagari. */
function crest(out, F, detail) {
  if (detail < 2) {
    wallFace(out, 'opening', F, GATE + 0.05, -0.7, 0.7, 24.2, 26.5, C.dark);
    return;
  }
  const d = GATE + 0.06;
  const half = [
    [0.5, 24.1],
    [0.72, 24.35],
    [0.72, 24.62],
    [0.58, 24.7],
    [0.62, 25.2],
    [0.92, 25.5],
    [0.95, 26.0],
    [0.7, 26.3],
    [0.42, 26.15],
    [0.32, 26.5],
    [0.1, 26.65],
  ];
  sheet(
    out,
    'opening',
    F,
    d,
    [
      ...half,
      ...half
        .slice()
        .reverse()
        .map(([u, y]) => [-u, y]),
    ],
    C.dark,
  );
  for (const [from, to, word] of [
    [-5.0, -1.35, ['ra', 'aa', 'ja', 's', 'tha', 'aa', 'na']],
    [1.35, 5.2, ['i', 'va', 'dha', 'aa', 'na', 'sa', 'bha', 'aa']],
  ]) {
    const k = (to - from) / word.reduce((sum, g) => sum + LETTERS[g][0], 0);
    if (detail < 3) {
      sheet(out, 'opening', F, d, box4(from, to, 25.05, 25.75), C.shade);
      continue;
    }
    sheet(out, 'opening', F, d, box4(from, to, 25.74, 25.86), C.dark);
    let u = from;
    for (const g of word) {
      const [w, strokes] = LETTERS[g];
      for (const stroke of strokes)
        for (let i = 0; i + 1 < stroke.length; i++) {
          const [p, q] = [stroke[i], stroke[i + 1]].map(([x, y]) => [u + x * k, 25 + y * 0.8]);
          const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
          const [nx, ny] = [((q[1] - p[1]) / l) * 0.05, ((p[0] - q[0]) / l) * 0.05];
          sheet(
            out,
            'opening',
            F,
            d + 0.03,
            [
              [p[0] + nx, p[1] + ny],
              [q[0] + nx, q[1] + ny],
              [q[0] - nx, q[1] - ny],
              [p[0] - nx, p[1] - ny],
            ],
            C.dark,
          );
        }
      u += w * k;
    }
  }
}
/** Hanging window on a flank, and the small niche at its foot. */
function bayWindow(out, F, u, d, detail) {
  const [y0, y1] = [14.0, 17.2];
  fbox(out, 'trim', F, u - 1.05, u + 1.05, y0, y0 + 0.35, d, d + 1.0, C.trim, { bottom: true });
  slab(out, 'trim', F, d + 0.8, d + 0.92, box4(u - 0.95, u + 0.95, y0 + 0.35, y1), C.light, [
    lobed(u, y0 + 0.9, 1.25, y1 - 1.1, y1 - 0.4, 2, 7),
  ]);
  for (const s of [-1, 1])
    fbox(
      out,
      'trim',
      F,
      ...span(s, 0.8, 0.95).map((v) => v + u),
      y0 + 0.35,
      y1,
      d,
      d + 0.8,
      C.light,
    );
  wallFace(out, 'opening', F, d + 0.7, u - 0.8, u + 0.8, y0 + 0.35, y1, C.glass);
  fbox(out, 'trim', F, u - 1.6, u + 1.6, y1, y1 + 0.18, d, d + 1.35, C.trim, { bottom: true });
  const p = F.P(u, 0, d + 0.25);
  const n = detail === 3 ? 14 : 8;
  lathe(
    out,
    'dome',
    [p[0], p[2]],
    [
      [y1 + 0.18, 0.95, 0.95],
      [y1 + 0.6, 1.0, 1.0],
      [y1 + 1.05, 0.7, 0.7],
      [y1 + 1.35, 0.14, 0.14],
      [y1 + 1.9, 0.02, 0.02],
    ],
    n,
    C.light,
    {},
  );
  for (const k of [-0.75, 0, 0.75])
    fbox(out, 'trim', F, u + k - 0.1, u + k + 0.1, y0 - 0.55, y0, d, d + 0.6, C.light, {
      bottom: true,
    });
  sheet(out, 'stone', F, d + 0.05, lobed(u, MAIN + 0.4, 2.1, 8.2, 9.2, 2, 7), C.recess);
  sheet(out, 'stone', F, d + 0.09, lobed(u, MAIN + 0.4, 1.3, 7.7, 8.4, 2, 7), C.shade);
}
/** Open hall with a bent roof over the main gate, railings, two round pavilions and the flag. */
function crown3(out, F, detail) {
  const [d0, d1, w] = [52.5, 57.0, 4.9];
  const y = SLAB;
  rail(
    out,
    line(F, [
      [-SL, REAR],
      [-SL, GATE + 0.45],
      [SL, GATE + 0.45],
      [SL, REAR],
    ]),
    y,
    0.95,
    detail,
  );
  if (detail > 1) {
    fbox(out, 'trim', F, -SL, SL, y - 0.22, y, GATE, GATE + 0.45, C.trim, { bottom: true });
    const n = detail === 3 ? 16 : 7;
    for (let k = 0; k < n; k++)
      fbox(
        out,
        'trim',
        F,
        -SL + ((k + 0.5) * 2 * SL) / n - 0.12,
        -SL + ((k + 0.5) * 2 * SL) / n + 0.12,
        y - 0.65,
        y - 0.22,
        GATE,
        GATE + 0.3,
        C.light,
        { bottom: true },
      );
  }
  const top = 32.7;
  const ring = line(F, [
    [-w, d1],
    [w, d1],
    [w, d0],
    [-w, d0],
  ]);
  if (detail === 1) walls(out, 'trim', ring, y, top, C.light);
  else {
    fbox(out, 'trim', F, -w - 0.3, w + 0.3, y, y + 0.35, d0 - 0.3, d1 + 0.02, C.trim);
    for (let i = 0; i < 4; i++) {
      const [a, b] = [ring[i], ring[(i + 1) % 4]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const G = facade(a, [b[0] - a[0], b[1] - a[1]]);
      const m = i % 2 ? 2 : 5;
      const p = l / m;
      const holes = Array.from({ length: m }, (_, k) =>
        lobed((k + 0.5) * p, y + 0.37, p - 0.5, y + 2.2, y + 2.95, 2, detail === 3 ? 9 : 5),
      );
      slab(out, 'trim', G, -0.35, 0, box4(0, l, y + 0.35, top), C.light, holes, { back: true });
    }
    soffit(out, 'trim', F, -w + 0.35, w - 0.35, d0 + 0.35, d1 - 0.35, top - 0.05, C.light);
  }
  if (detail === 1) {
    sheet(out, 'opening', F, d1 + 0.05, box4(-w + 0.4, w - 0.4, y + 0.5, y + 2.6), C.shade);
    sweep(
      out,
      'dome',
      ring,
      [
        [0, top - 0.1],
        [1.15, top],
        [0.25, top + 0.4],
        [0.3, top + 2],
        [-1.2, top + 3.4],
      ],
      C.light,
    );
    deck(out, 'dome', offset(ring, -1.2), top + 3.4, C.light);
  } else {
    sweep(
      out,
      'trim',
      ring,
      [
        [-0.05, top - 0.02],
        [1.15, top - 0.12],
        [1.15, top + 0.02],
        [0.1, top + 0.3],
      ],
      C.trim,
    );
    const rows =
      detail === 3
        ? [
            [0.1, 0.3],
            [0.38, 0.75],
            [0.42, 1.5],
            [0.2, 2.3],
            [-0.35, 2.95],
            [-1.1, 3.3],
            [-1.75, 3.42],
          ]
        : [
            [0.1, 0.3],
            [0.42, 1.2],
            [0.1, 2.4],
            [-0.9, 3.2],
            [-1.75, 3.42],
          ];
    sweep(
      out,
      'dome',
      ring,
      rows.map(([a, b]) => [a, top + b]),
      C.light,
    );
    deck(out, 'dome', offset(ring, -1.75), top + 3.42, C.light);
    const m = (d0 + d1) / 2;
    for (const u of [-1.5, 0, 1.5, 3]) {
      const c = F.P(u, 0, m);
      lathe(
        out,
        'trim',
        [c[0], c[2]],
        [
          [top + 3.42, 0.2, 0.2],
          [top + 3.9, 0.13, 0.13],
          [top + 4.2, 0.2, 0.2],
          [top + 4.9, 0.02, 0.02],
        ],
        detail === 3 ? 8 : 4,
        C.trim,
        { capTop: false },
      );
    }
    const c = F.P(-3.05, 0, m);
    lathe(
      out,
      'opening',
      [c[0], c[2]],
      [
        [top + 3.42, 0.07, 0.07],
        [42.1, 0.05, 0.05],
      ],
      detail === 3 ? 8 : 4,
      C.white,
      {},
    );
    const B = facade(
      [F.P(0, 0, m)[0], F.P(0, 0, m)[2]],
      F.along.map((v) => -v),
    );
    for (const [k, color] of [C.orange, C.white, C.green].entries()) {
      const [a, b] = [40.65 + (2 - k) * 0.45, 40.65 + (3 - k) * 0.45];
      wallFace(out, 'opening', F, m + 0.02, -3.0, -0.95, a, b, color);
      wallFace(out, 'opening', B, 0.02, 0.95, 3.0, a, b, color);
    }
  }
  for (const s of [-1, 1]) {
    const [a, b] = span(s, SL, GB);
    if (detail > 1)
      fbox(out, 'trim', F, a, b, FLANK - 0.2, FLANK, SIDE, SIDE + 0.35, C.trim, { bottom: true });
    rail(
      out,
      line(
        F,
        s > 0
          ? [
              [SL, SIDE + 0.3],
              [GB + 0.25, SIDE + 0.3],
              [GB + 0.25, REAR],
            ]
          : [
              [-GB - 0.25, REAR],
              [-GB - 0.25, SIDE + 0.3],
              [-SL, SIDE + 0.3],
            ],
      ),
      FLANK,
      0.95,
      detail,
    );
    if (detail > 1)
      floor(out, 'paving', F, ...span(s, GB, GB + 0.25), REAR, SIDE + 0.3, FLANK + 0.02, C.light);
    const c = F.P(s * 12.95, 0, 54.1);
    if (detail > 0)
      lathe(
        out,
        'trim',
        [c[0], c[2]],
        [
          [FLANK, 2.15, 2.15],
          [FLANK + 0.55, 2.15, 2.15],
        ],
        8,
        C.light,
        { rotation: Math.PI / 8 },
      );
    chhatri(out, c[0], c[2], FLANK + 0.55, LARGE, detail);
  }
}

/** Projecting stair tower with rows of screened arches, on the two long sides. */
function screenTower(out, F, s, detail) {
  const [a, b] = span(s, 19.9, UW);
  const d = 57.5;
  const top = PARAPET + 0.15;
  wallFace(out, 'stone', F, d, a, b, FOOT, top, C.light);
  cheek(out, 'stone', F, s * UW, ARCADE, d, FOOT, top, s, C.light);
  cheek(out, 'stone', F, s * 19.9, SIDE - 0.4, d, FOOT, top, -s, C.light);
  floor(out, 'roof', F, a, b, ARCADE, d, top - (detail ? 0.6 : 0), C.roof);
  wallFace(out, 'stone', F, SIDE - 0.4, ...span(s, GB, 19.9), FOOT, PARAPET, C.stone);
  floor(out, 'roof', F, ...span(s, GB, 19.9), detail ? REAR : ARCADE, SIDE - 0.4, PARAPET, C.light);
  const R = facade(
    [F.P(0, 0, REAR)[0], F.P(0, 0, REAR)[2]],
    F.along.map((v) => -v),
  );
  if (detail) wallFace(out, 'stone', R, 0, ...span(-s, GB, 19.9), ROOF, PARAPET, C.stone);
  const u = [s * 22.55, s * 27.75];
  if (detail === 0) {
    wallFace(out, 'opening', F, d + 0.06, a + 0.8, b - 0.8, 6.5, 24.2, C.jali);
    return;
  }
  const path = line(F, [
    [a, SIDE - 0.4],
    [a, d],
    [b, d],
    [b, ARCADE],
  ]);
  eave(out, path, 25.9, 1.0, detail);
  if (detail > 1)
    run(
      out,
      'trim',
      path,
      [
        [0, top],
        [-0.4, top],
        [-0.4, top - 0.6],
      ],
      C.trim,
    );
  for (const v of u) {
    screenArch(out, F, d, v, 4.0, 18.2, 24.3, detail);
    screenArch(out, F, d, v, 4.0, 6.5, 16.6, detail);
    if (detail > 1) screenArch(out, F, d, v, 4.0, -0.6, 5.1, detail);
  }
  const G = facade(
    [F.P(s * UW, 0, 0)[0], F.P(s * UW, 0, 0)[2]],
    F.normal.map((v) => -s * v),
  );
  const m = -s * 56.1;
  for (const [y0, y1] of [
    [18.2, 24.3],
    [6.5, 16.6],
  ])
    screenArch(out, G, 0, m, 1.7, y0, y1, detail);
  if (detail > 1) {
    const l = [a, b];
    for (const y of [17.3, 5.8])
      fbox(out, 'trim', F, l[0], l[1], y, y + 0.22, d, d + 0.14, C.trim, { bottom: true });
    const w = s * 17.55;
    fbox(out, 'trim', F, w - 1.3, w + 1.3, 15.7, 15.95, SIDE - 0.4, SIDE + 0.7, C.trim, {
      bottom: true,
    });
    rail(
      out,
      line(F, [
        [w - 1.25, SIDE - 0.4],
        [w - 1.25, SIDE + 0.65],
        [w + 1.25, SIDE + 0.65],
        [w + 1.25, SIDE - 0.4],
      ]),
      15.95,
      0.95,
      detail,
      { slope: 0 },
    );
  }
}

/** Covered drive in front of a side gate. */
function porch(out, F, detail) {
  const [d1, w, y0, y1] = [71.6, 5.6, 9.0, 10.5];
  if (detail < 2)
    fbox(out, 'trim', F, -w, w, y0, y1, GATE - (detail ? 2.5 : 0), d1, C.light, { bottom: true });
  else {
    fbox(out, 'trim', F, -w + 0.5, w - 0.5, y0, y0 + 0.5, GATE - 2.5, d1 - 0.5, C.light, {
      bottom: true,
    });
    fbox(out, 'trim', F, -w, w, y0 + 0.5, y0 + 0.68, GATE - 0.02, d1, C.trim, { bottom: true });
    fbox(out, 'trim', F, -w + 0.4, w - 0.4, y0 + 0.68, y1, GATE - 0.02, d1 - 0.4, C.light);
    rail(
      out,
      line(F, [
        [-w + 0.45, GATE],
        [-w + 0.45, d1 - 0.35],
        [w - 0.45, d1 - 0.35],
        [w - 0.45, GATE],
      ]),
      y0 + 0.75,
      0.55,
      detail,
      { slope: 0 },
    );
  }
  const posts =
    detail === 0
      ? [
          [-4.5, 70.4],
          [4.5, 70.4],
        ]
      : [
          [-4.5, 70.4],
          [4.5, 70.4],
          [-4.5, 62.7],
          [4.5, 62.7],
          [-4.5, 58.8],
          [4.5, 58.8],
        ];
  for (const [u, d] of posts) {
    fbox(out, 'trim', F, u - 0.55, u + 0.55, FOOT, y0, d - 0.55, d + 0.55, C.light);
    if (detail === 3)
      for (const [a, b] of [
        [0, 0.8],
        [y0 - 0.6, y0 - 0.02],
      ])
        fbox(out, 'trim', F, u - 0.68, u + 0.68, a, b, d - 0.68, d + 0.68, C.trim, {
          bottom: true,
        });
  }
  // Platform and steps on both sides of the door
  fbox(out, 'paving', F, -7.6, 7.6, FOOT, 1.9, GATE - 2.6, 59.8, C.paving);
  if (detail === 0) return;
  const n = detail === 3 ? 10 : detail === 2 ? 5 : 1;
  for (let k = 0; k < n; k++)
    fbox(
      out,
      'paving',
      F,
      -3.8,
      3.8,
      FOOT,
      1.9 - ((k + 1) * 1.9) / (n + 1),
      59.8 + (k * 2.6) / n,
      59.8 + ((k + 1) * 2.6) / n,
      C.steps,
    );
}

/** Dome on its glazed drum, with cone and state emblem. */
function dome(out, detail) {
  const n = [10, 22, 34, 64][detail];
  const c = [0, 0];
  const ring = (rows) => rows.map(([r, y]) => [y, r, r]);
  const rot = { rotation: Math.PI / n, capTop: false };
  lathe(
    out,
    'dome',
    c,
    ring(
      detail > 1
        ? [
            [15.85, ROOF],
            [15.85, 30.4],
            [16.35, 30.5],
            [16.35, 31.05],
            [15.85, 31.2],
          ]
        : [
            [15.85, ROOF],
            [15.85, 31.2],
          ],
    ),
    n,
    C.white,
    rot,
  );
  lathe(
    out,
    'dome',
    c,
    ring(
      [
        [
          [15.85, 31.2],
          [13.9, 35.6],
          [9.9, 40.7],
          [4.9, 43.7],
        ],
        [
          [15.85, 31.2],
          [15.0, 33.5],
          [12.7, 37.5],
          [9.9, 40.7],
          [4.9, 43.7],
        ],
        [
          [15.85, 31.2],
          [15.3, 32.9],
          [14.0, 35.4],
          [12.0, 38.4],
          [9.9, 40.7],
          [7.3, 42.5],
          [4.9, 43.7],
        ],
        [
          [15.85, 31.2],
          [15.65, 32.2],
          [15.15, 33.4],
          [14.4, 34.8],
          [13.4, 36.4],
          [12.3, 38.0],
          [11.1, 39.5],
          [9.7, 40.9],
          [8.1, 42.05],
          [6.5, 42.95],
          [4.9, 43.7],
        ],
      ][detail],
    ),
    n,
    C.dome,
    rot,
  );
  const m = [8, 12, 20, 32][detail];
  const cone = { rotation: Math.PI / m, capTop: false };
  if (detail > 1)
    lathe(
      out,
      'trim',
      c,
      ring([
        [4.7, 43.6],
        [5.15, 43.75],
        [5.15, 44.0],
        [3.9, 44.15],
      ]),
      m,
      C.trim,
      cone,
    );
  lathe(
    out,
    'dome',
    c,
    ring(
      detail < 2
        ? [
            [4.9, 43.7],
            [2.7, 45.5],
            [1.3, 47.8],
          ]
        : [
            [4.1, 44.05],
            [2.95, 45.3],
            [2.3, 46.2],
            [1.85, 47.0],
            [1.3, 47.8],
            [1.45, 47.95],
            [1.45, 48.3],
            [1.1, 48.4],
          ],
    ),
    m,
    C.cone,
    { ...cone, capTop: true },
  );
  const e = [4, 6, 8, 12][detail];
  // State emblem: round plate and four lions back to back
  lathe(
    out,
    'opening',
    c,
    ring(
      detail < 2
        ? [
            [1.0, 47.8],
            [1.2, 50.6],
            [0.9, 52.2],
          ]
        : [
            [1.1, 48.4],
            [1.2, 48.7],
            [0.9, 48.9],
            [1.15, 49.35],
            [1.15, 49.75],
            [0.75, 49.9],
            [0.7, 51.2],
            [0.45, 51.7],
          ],
    ),
    e,
    C.dark,
    { rotation: Math.PI / 4, capTop: true },
  );
  if (detail > 1)
    for (let k = 0; k < 4; k++) {
      const t = Math.PI / 4 + (k * Math.PI) / 2;
      const at = (r) => [r * Math.cos(t), r * Math.sin(t)];
      const m2 = detail === 3 ? 8 : 5;
      lathe(
        out,
        'opening',
        at(0.66),
        ring([
          [0.5, 49.75],
          [0.42, 50.5],
          [0.6, 51.1],
          [0.5, 51.5],
        ]),
        m2,
        C.dark,
        { capTop: true },
      );
      lathe(
        out,
        'opening',
        at(0.82),
        ring([
          [0.3, 51.2],
          [0.5, 51.6],
          [0.46, 52.0],
          [0.16, 52.3],
        ]),
        m2,
        C.dark,
        { capTop: true },
      );
    }
  if (detail === 0) {
    lathe(
      out,
      'opening',
      c,
      ring([
        [15.95, 27.8],
        [15.95, 29.6],
      ]),
      n,
      C.glass,
      rot,
    );
    return;
  }
  const step = detail === 3 ? 1 : detail === 2 ? 1 : 1;
  for (let k = 0; k < n; k += step) {
    const t = (i) => Math.PI / n + (i / n) * Math.PI * 2;
    const p = (i) => [15.85 * Math.cos(t(i)), 15.85 * Math.sin(t(i))];
    const [a, b] = [p(k + 1), p(k)];
    const G = facade(a, [b[0] - a[0], b[1] - a[1]]);
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const wide = detail === 3 && k % 4 === 0;
    wallFace(out, 'opening', G, 0.04, wide ? 0.5 : 0.1, l - 0.1, 27.8, 29.6, C.glass);
    if (wide) fbox(out, 'trim', G, 0, 0.4, ROOF, 30.4, 0, 0.35, C.white);
  }
}

/** Flat roofs, stair heads and plant rooms round the dome. */
function roofs(out, detail) {
  const [a, i, g] = [ARCADE, INNER, UW];
  const cross = [
    [g, a],
    [g, i],
    [i, i],
    [i, g],
    [a, g],
    [a, -g],
    [i, -g],
    [i, -i],
    [g, -i],
    [g, -a],
    [-g, -a],
    [-g, -i],
    [-i, -i],
    [-i, -g],
    [-a, -g],
    [-a, g],
    [-i, g],
    [-i, i],
    [-g, i],
    [-g, a],
  ];
  deck(
    out,
    'roof',
    detail ? offset(turned(cross, -1), -0.45) : turned(cross, -1),
    detail ? ROOF : PARAPET,
    detail ? C.roof : C.roof,
  );
  // Terrace over the lower floors
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const x = [sx * g, sx * a].sort((p, q) => p - q);
      const z = [sz * g, sz * a].sort((p, q) => p - q);
      deck(out, 'paving', rect(x[0], x[1], z[0], z[1]), UPPER + (detail ? 0 : -0.02), C.paving);
    }
  const base = detail ? ROOF : PARAPET;
  for (const [x0, x1, z0, z1, top, open] of [
    [-33, -24, -20.5, -16, 30.7, 1],
    [-28, -17, -12.2, -6.6, 30.7, 1],
    [-20, 0, -34, -25, 32.6, 0],
    [-36, -30, -31, -26, 29.8, 0],
    [13, 18, 9.7, 15.1, 31.3, 1],
    [20, 33, -4, 14, 32.8, 0],
  ]) {
    const ring = rect(x0, x1, z0, z1);
    walls(out, 'plaster', ring, base, top, C.hut);
    deck(out, 'roof', ring, top, C.roof);
    if (detail < 2) continue;
    sweep(
      out,
      'plaster',
      ring,
      [
        [0.02, top - 0.45],
        [0.12, top - 0.4],
        [0.12, top + 0.02],
        [0, top + 0.02],
      ],
      C.hut,
    );
    const F = facade([x0, z1], [1, 0]);
    const G = facade([x0, z0], [0, 1]);
    for (const [H, l] of [
      [F, x1 - x0],
      [G, z1 - z0],
    ]) {
      const n = Math.round(l / 3.5);
      for (let k = 0; k < n; k++)
        sheet(
          out,
          'opening',
          H,
          0.04,
          open
            ? box4(((k + 0.15) * l) / n, ((k + 0.85) * l) / n, base + 0.05, base + 2.1)
            : box4(((k + 0.4) * l) / n, ((k + 0.6) * l) / n, base + 1.6, base + 2.8),
          C.dark,
        );
    }
  }
}

/** Forecourt terrace over the two drives, its ramps and the great stairs. */
function forecourt(out, detail) {
  const [x, z1] = [19.6, 91.6];
  const y = TERRACE;
  const F = facade([0, 0], [1, 0]);
  const cut = 1.9;
  const top = [
    [-x, ARCADE],
    [-x, z1 - 1.1],
    [-x + cut, z1],
    [x - cut, z1],
    [x, z1 - 1.1],
    [x, ARCADE],
  ];
  deck(out, 'paving', turned(top, -1), y, C.paving);
  const drives = [
    [60.2, 64.7],
    [78.0, 83.1],
  ];
  const head = 3.4;
  for (const s of [-1, 1]) {
    // Side walls with the openings of the drives; u runs along the wall
    const G = s < 0 ? facade([-x, 0], [0, 1]) : facade([x, 0], [0, -1]);
    const v = (z) => (s < 0 ? z : -z);
    const face = (a, b, y0, y1) =>
      wallFace(out, 'stone', G, 0, Math.min(v(a), v(b)), Math.max(v(a), v(b)), y0, y1, C.stone);
    if (detail === 0) face(ARCADE, z1 - 1.1, FOOT, y);
    else {
      face(ARCADE, z1 - 1.1, head, y);
      face(ARCADE, drives[0][0], FOOT, head);
      face(drives[0][1], drives[1][0], FOOT, head);
      face(drives[1][1], z1 - 1.1, FOOT, head);
    }
  }
  run(
    out,
    'stone',
    [
      [-x, z1 - 1.1],
      [-x + cut, z1],
      [x - cut, z1],
      [x, z1 - 1.1],
    ],
    [
      [0, FOOT],
      [0, y],
    ],
    C.stone,
  );
  if (detail > 0)
    for (const [a, b] of drives) {
      soffit(out, 'stone', F, -x, x, a, b, head, C.shade);
      const back = facade([0, a], [1, 0]);
      const fore = facade([0, b], [-1, 0]);
      wallFace(out, 'stone', back, 0, -x, x, FOOT, head, C.shade);
      wallFace(out, 'stone', fore, 0, -x, x, FOOT, head, C.shade);
    }
  // Door steps
  if (detail > 1)
    for (let k = 0; k < 3; k++)
      fbox(
        out,
        'paving',
        F,
        -7.6 - (2 - k) * 0.35,
        7.6 + (2 - k) * 0.35,
        y,
        y + (k + 1) * 0.2,
        GATE - 0.1,
        GATE + (3 - k) * 0.35,
        C.steps,
      );
  // Ramps
  for (const s of [-1, 1]) {
    const [x0, x2, za, zb] = [s * x, s * 46.5, 68, 75];
    const p = (u, h, z) => [u, h, z];
    const q = [p(x0, y, zb), p(x2, 0, zb), p(x2, 0, za), p(x0, y, za)];
    quad4(out, 'paving', ...(s > 0 ? q : [q[1], q[0], q[3], q[2]]), C.paving);
    for (const [z, look] of [
      [zb, 1],
      [za, -1],
    ]) {
      const h = detail ? 0.95 : 0;
      const w = [p(x0, FOOT, z), p(x2, FOOT, z), p(x2, h, z), p(x0, y + h, z)];
      quad4(out, 'stone', ...(s * look > 0 ? w : [w[1], w[0], w[3], w[2]]), C.stone);
      if (!detail) continue;
      const i = z - look * 0.25;
      const v = [p(x0, y, i), p(x2, 0, i), p(x2, h, i), p(x0, y + h, i)];
      quad4(out, 'stone', ...(s * look > 0 ? [v[1], v[0], v[3], v[2]] : v), C.stone);
      const t = [p(x0, y + h, z), p(x2, h, z), p(x2, h, i), p(x0, y + h, i)];
      quad4(out, 'trim', ...(s * look > 0 ? t : [t[1], t[0], t[3], t[2]]), C.trim);
    }
    const end = s > 0 ? facade([x2, 0], [0, -1]) : facade([x2, 0], [0, 1]);
    const u = s > 0 ? [-zb, -za] : [za, zb];
    wallFace(out, 'stone', end, 0, u[0], u[1], FOOT, 0, C.stone);
    if (detail)
      for (const [a, b] of s > 0
        ? [
            [-zb, -zb + 0.25],
            [-za - 0.25, -za],
          ]
        : [
            [za, za + 0.25],
            [zb - 0.25, zb],
          ])
        wallFace(out, 'stone', end, 0, a, b, 0, 0.95, C.stone);
  }
  // Railings
  const side = [
    [-x, z1 - 1.1],
    [-x + cut, z1],
    [-4.9, z1],
  ];
  rail(out, [[-x, 75], ...side], y, 0.9, detail);
  rail(out, [...side.map(([a, b]) => [-a, b]).reverse(), [x, 75]], y, 0.9, detail);
  rail(
    out,
    [
      [-x, ARCADE + 0.3],
      [-x, 68],
    ],
    y,
    0.9,
    detail,
  );
  rail(
    out,
    [
      [x, 68],
      [x, ARCADE + 0.3],
    ],
    y,
    0.9,
    detail,
  );
  // Stairs: a flight that widens, two wide flights, low platforms beside them
  const flights = [
    [y, 3.4, 91.6, 94.6, 4.9, 9.2],
    [3.4, 1.6, 95.8, 98.8, 9.2, 9.2],
    [1.6, -1.3, 100, 104.8, 9.2, 9.2],
  ];
  for (const [h0, h1, a, b, w0, w1] of flights) {
    const n = [1, 1, 5, Math.round((h0 - h1) / 0.18)][detail];
    if (detail < 2) {
      const q = [
        [-w1, h1, b],
        [w1, h1, b],
        [w0, h0, a],
        [-w0, h0, a],
      ];
      quad4(out, 'paving', ...q, C.steps);
      for (const s of [-1, 1]) {
        const t = [
          [s * w1, h1, b],
          [s * w1, h1, a],
          [s * w0, h0, a],
        ];
        if (w0 !== w1) tri(out, 'paving', ...(s > 0 ? t : [t[1], t[0], t[2]]), C.steps);
      }
    } else
      for (let k = 0; k < n; k++) {
        const w = w0 + ((w1 - w0) * (k + 1)) / n;
        const hi = h0 - ((k + 1) * (h0 - h1)) / n;
        const lo = k === n - 1 ? hi - 0.02 : h0 - ((k + 2) * (h0 - h1)) / n;
        fbox(
          out,
          'paving',
          F,
          -w,
          w,
          Math.min(lo, hi - 0.02),
          hi,
          z1,
          a + ((k + 1) * (b - a)) / n,
          C.steps,
        );
      }
  }
  for (const [h, a, b] of [
    [3.4, 94.6, 95.8],
    [1.6, 98.8, 100],
  ])
    fbox(out, 'paving', F, -9.2, 9.2, h - 0.4, h, a, b, C.steps);
  const low = facade([0, 0], [1, 0]);
  for (const s of [-1, 1]) {
    // Cheeks of the stairs under the landings
    const c = [
      [95.8, 3.4],
      [98.8, 1.6],
      [100, 1.6],
      [104.8, -1.3],
      [104.8, FOOT],
      [z1, FOOT],
      [z1, 3.4],
    ];
    const G = s > 0 ? facade([9.25, 0], [0, -1]) : facade([-9.25, 0], [0, 1]);
    sheet(
      out,
      'stone',
      G,
      0,
      c.map(([z, h]) => [s > 0 ? -z : z, h]),
      C.stone,
    );
    const [a, b] = span(s, 9.25, x);
    fbox(out, 'stone', low, a, b, FOOT, 1.9, z1, 96.4, C.stone);
    if (detail > 1)
      rail(
        out,
        s > 0
          ? [
              [9.4, 96.4],
              [x, 96.4],
              [x, z1],
            ]
          : [
              [-x, z1],
              [-x, 96.4],
              [-9.4, 96.4],
            ],
        1.9,
        0.85,
        detail,
      );
  }
  wallFace(out, 'stone', facade([0, 104.8], [1, 0]), 0, -9.2, 9.2, FOOT, -1.3, C.stone);
}

function build(out, detail) {
  const sides = [
    [facade([0, 0], [1, 0]), 'front', 0],
    [facade([0, 0], [0, 1]), 'side', 1],
    [facade([0, 0], [-1, 0]), 'rear', 0],
    [facade([0, 0], [0, -1]), 'side', -1],
  ];
  for (const [F, kind, mir] of sides) {
    gate(out, F, kind, detail);
    for (const s of [-1, 1]) wing(out, F, s, detail, mir === s, mir !== 0);
    if (mir) {
      screenTower(out, F, mir, detail);
      porch(out, F, detail);
    }
    if (kind === 'rear') fbox(out, 'paving', F, -9, 9, FOOT, 1.9, GATE - 2.6, 62, C.paving);
  }
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      corner(out, sx, sz, detail);
      chhatri(out, sx * (INNER - 1.5), sz * (INNER - 1.5), PARAPET - 0.1, SMALL, detail);
    }
  roofs(out, detail);
  dome(out, detail);
  forecourt(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildMaster = (out) => build(out, 3);
