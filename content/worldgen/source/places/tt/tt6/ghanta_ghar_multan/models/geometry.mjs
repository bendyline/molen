/** Ghanta Ghar, Multan: U-shaped brick building with arcades, a clock tower, two open corner towers and domed turrets. */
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
  brick: { slot: 'wall', graph: 'brick', metallic: 0, roughness: 0.9 },
  plaster: { slot: 'wall', graph: 'plaster_lime', metallic: 0, roughness: 0.9 },
  trim: { slot: 'trim', graph: 'plaster_lime', metallic: 0, roughness: 0.86 },
  dome: { slot: 'roof', graph: 'brick', metallic: 0, roughness: 0.88 },
  roof: { slot: 'roof', graph: 'concrete_plain', metallic: 0, roughness: 0.94 },
  paving: { slot: 'foundation', graph: 'stone_sandstone', metallic: 0, roughness: 0.94 },
  opening: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Glass, iron and clock faces',
    roughness: 0.55,
  },
};

const C = {
  brick: rgb('bb6f50'),
  light: rgb('c67d5f'),
  recess: rgb('9f5b44'),
  dome: rgb('bf7958'),
  eave: rgb('c2a08b'),
  white: rgb('e4ddd0'),
  shade: rgb('cfc6b9'),
  cream: rgb('d2bd8b'),
  creamDark: rgb('a08c63'),
  shadeLow: rgb('75634a'),
  dark: rgb('3d3430'),
  door: rgb('5b4133'),
  iron: rgb('5e3d33'),
  blue: rgb('2f3a5c'),
  face: rgb('e9e7df'),
  ink: rgb('2e2d30'),
  roof: rgb('a3988b'),
  paving: rgb('a8957f'),
  far: rgb('8d6a51'),
};

const FOOT = -2.6;
/** Heights above the ground at the building: veranda, first floor, cornice, roof, parapet. */
const [VER, FIRST, CORNICE, ROOF, PARAPET] = [0.75, 5.1, 9.75, 9.7, 10.55];
/** Wall planes measured from the middle of the outline. */
const [FRONT, SIDE, REAR] = [13.6, 18.9, -13.9];
const DEEP = 2.4;
/** Court open to the rear: its two sides and its front. */
const [COURT_W, COURT_E, COURT] = [-7.3, 4.6, 0.2];
const FRONT_BAYS = [3.89, 7.05, 11.53, 14.81];
const SIDE_BAYS = [10.05, 6.95, 0.9, -2.25, -6.45, -9.55];
const PIERS = [3.73, -4.6];
const TURRET = [9.33, 13.81];
const END = [18.37, -13.86];
const CORNER = [18, 13];
/** Clock tower: middle and half width below and above its string course. */
const TZ = 14.55;
const [TW, TU] = [2.17, 2.06];
const STRING = 10.8;
const EIGHTH = Math.PI / 8;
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
const floor = (out, slot, F, u0, u1, d0, d1, y, color) =>
  quad4(out, slot, ...flat(u0, u1, d0, d1, y, F), color);
const soffit = (out, slot, F, u0, u1, d0, d1, y, color) =>
  quad4(out, slot, ...flat(u0, u1, d0, d1, y, F).reverse(), color);
const wallFace = (out, slot, F, d, u0, u1, y0, y1, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
/** Frame of a wall whose outer side looks at an angle from +Z toward +X. */
const look = (c, a) => facade(c, [Math.cos(a), -Math.sin(a)]);
const span = (s, a, b) => (s > 0 ? [a, b] : [-b, -a]);
const turn8 = { rotation: EIGHTH, capTop: false };
/** Ring of a turned body: rows of radius and height. */
const rows = (list) => list.map(([r, y]) => [y, r, r]);

/** Half ring over an opening, from one springing to the other. */
function archBand(u, spring, r0, h0, r1, h1, n) {
  const side = (r, h, k) => {
    const t = (k / n) * Math.PI;
    return [u + r * Math.cos(t), spring + h * Math.sin(t) ** 0.9];
  };
  const ks = Array.from({ length: n + 1 }, (_, k) => k);
  return [...ks.map((k) => side(r1, h1, k)), ...ks.reverse().map((k) => side(r0, h0, k))];
}
/** White lintel cut out as a small scalloped arch. */
function lintel(out, F, d, u, w, y0, y1, detail, slot = 'trim') {
  const h = y1 - y0;
  const half = w / 2;
  const cut =
    detail === 3
      ? [
          [0.36, 0],
          [0.34, 0.28],
          [0.2, 0.42],
          [0.1, 0.58],
          [0, 0.72],
          [-0.1, 0.58],
          [-0.2, 0.42],
          [-0.34, 0.28],
          [-0.36, 0],
        ]
      : [
          [0.36, 0],
          [0, 0.7],
          [-0.36, 0],
        ];
  sheet(
    out,
    slot,
    F,
    d,
    [
      [u + half, y0],
      [u + half, y1],
      [u - half, y1],
      [u - half, y0],
      ...cut.map(([a, b]) => [u - a * w, y0 + b * h]),
    ],
    C.white,
  );
}
/** Iron railing between two points of a wall frame. */
function grate(out, F, u0, u1, y0, y1, d, detail, step = 0.17) {
  if (detail === 1) return;
  if (detail < 3) {
    // Farther off, two bars that cover as much as the bars of the near model
    for (const [a, b] of [
      [y1 - 0.12, y1],
      [y0 + 0.08, y0 + 0.28],
    ])
      fbox(out, 'opening', F, u0, u1, a, b, d - 0.04, d, C.iron);
    return;
  }
  fbox(out, 'opening', F, u0, u1, y1 - 0.07, y1, d - 0.05, d, C.iron, { bottom: true });
  fbox(out, 'opening', F, u0, u1, y0 + 0.05, y0 + 0.1, d - 0.05, d, C.iron, { bottom: true });
  const n = Math.max(2, Math.round((u1 - u0) / step));
  for (let k = 0; k <= n; k++) {
    const u = u0 + ((u1 - u0) * k) / n;
    fbox(out, 'opening', F, u - 0.018, u + 0.018, y0 + 0.1, y1 - 0.07, d - 0.04, d - 0.005, C.iron);
  }
}

/** One arcaded wall with its veranda: pierced front in two storeys, floors, cream rear wall. */
function arcade(out, F, d, u0, u1, bays, side, detail) {
  if (detail === 0) {
    wallFace(out, 'brick', F, d, u0, u1, FOOT, CORNICE, C.brick);
    for (let i = 0; i < bays.length; i += 2) {
      const [a, b] = [bays[i], bays[i + 1]].sort((p, q) => p - q);
      wallFace(out, 'plaster', F, d + 0.06, a - 0.9, b + 0.9, 5.2, 8.5, C.far);
      wallFace(out, 'plaster', F, d + 0.06, a - 0.9, b + 0.9, 0.8, 3.5, C.far);
    }
    return;
  }
  const lobes = detail === 3 ? 11 : detail === 2 ? 4 : 3;
  const low = bays.map((u) => lobed(u, VER, 1.94, 2.65, 3.68, detail === 3 ? 2 : 1, lobes));
  const high = bays.map((u) => lobed(u, FIRST, 1.9, 7.9, 8.76, detail === 3 ? 2 : 1, lobes));
  const outline = box4(u0, u1, FOOT, CORNICE);
  if (detail === 1) sheet(out, 'brick', F, d, outline, C.brick, [...low, ...high]);
  else
    slab(out, 'brick', F, d - 0.45, d, outline, C.brick, [...low, ...high], { back: detail === 3 });
  const back = d - DEEP;
  for (const [y0, y1, color] of [
    [VER, 4.35, side ? C.shadeLow : C.creamDark],
    [FIRST, 9.35, side ? C.creamDark : C.cream],
  ]) {
    wallFace(out, 'plaster', F, back, u0, u1, y0, y1, color);
    floor(out, 'paving', F, u0, u1, back, d, y0 + 0.02, C.paving);
    if (detail > 1) soffit(out, 'plaster', F, u0, u1, back, d, y1, color);
  }
  for (const u of bays) {
    // Doors in the rear wall
    if (detail > 1) {
      for (const [y0, h] of [
        [VER, 2.6],
        [FIRST, 2.7],
      ]) {
        const door = lobed(u, y0 + 0.03, 1.2, y0 + h - 0.55, y0 + h, 1, 5);
        sheet(out, 'opening', F, back + 0.04, door, C.door);
      }
    }
    // White band over the upper arch, frame over the lower one
    const n = detail === 3 ? 14 : detail === 2 ? 6 : 4;
    sheet(out, 'trim', F, d + 0.04, archBand(u, 7.9, 0.95, 0.87, 1.1, 1.02, n), C.white);
    const frame = (y0, y1) => {
      const [a, b, t] = [u - 1.24, u + 1.24, 0.1];
      sheet(
        out,
        'trim',
        F,
        d + 0.04,
        [
          [a, y0],
          [a + t, y0],
          [a + t, y1 - t],
          [b - t, y1 - t],
          [b - t, y0],
          [b, y0],
          [b, y1],
          [a, y1],
        ],
        C.white,
      );
    };
    if (detail > 1) {
      frame(2.72, 4.1);
      if (side) frame(8.0, 9.25);
    }
    for (const s of [-1, 1]) {
      const [a, b] = span(s, 0.78, 1.1).map((v) => v + u);
      const m = s * 0.16;
      if (detail === 1) {
        wallFace(out, 'trim', F, d + 0.04, a, b, 7.3, 7.9, C.white);
        continue;
      }
      fbox(out, 'trim', F, a - 0.02, b, 7.55, 7.92, d - 0.5, d + 0.1, C.white, { bottom: true });
      fbox(out, 'trim', F, a + 0.03, b - 0.05, FIRST, 5.72, d - 0.5, d + 0.1, C.white);
      if (detail === 3) {
        fbox(out, 'trim', F, a + 0.04, b - 0.05, 7.3, 7.55, d - 0.44, d + 0.07, C.white, {
          bottom: true,
        });
      }
      fbox(out, 'brick', F, a + 0.06, b - 0.08, 5.72, 7.55, d - 0.4, d + 0.05, C.light);
      // Impost of the lower arches
      fbox(
        out,
        'trim',
        F,
        u + s * 0.88 + Math.min(m, 0) * 3,
        u + s * 0.88 + Math.max(m, 0) * 3,
        2.42,
        2.7,
        d - 0.5,
        d + 0.09,
        C.white,
        { bottom: true },
      );
      if (detail === 3 && !side) {
        const p = u + s * 1.1;
        sheet(
          out,
          'trim',
          F,
          d + 0.04,
          s > 0
            ? [
                [p - 0.2, 9.18],
                [p, 8.9],
                [p, 9.18],
              ]
            : [
                [p, 9.18],
                [p, 8.9],
                [p + 0.2, 9.18],
              ],
          C.white,
        );
      }
      if (detail === 3)
        sheet(
          out,
          'trim',
          F,
          d + 0.04,
          [
            [u + s * 1.0, 3.6],
            [u + s * 1.0 + 0.1, 3.7],
            [u + s * 1.0, 3.8],
            [u + s * 1.0 - 0.1, 3.7],
          ],
          C.white,
        );
    }
    if (detail === 3) {
      sheet(out, 'trim', F, d + 0.04, box4(u - 0.035, u + 0.035, 8.97, 9.2), C.white);
      sheet(out, 'trim', F, d + 0.045, box4(u - 0.1, u + 0.1, 9.06, 9.12), C.white);
    }
    grate(out, F, u - 0.8, u + 0.8, FIRST + 0.05, 5.78, d - 0.16, detail);
    grate(out, F, u - 0.94, u + 0.94, VER + 0.03, 1.5, d - 0.16, detail);
  }
}

/** Cornices, parapet with its row of small crosses, and roof. */
function crownings(out, detail) {
  const ring = turned(
    [
      [-SIDE, FRONT],
      [SIDE, FRONT],
      [SIDE, REAR],
      [COURT_E, REAR],
      [COURT_E, COURT],
      [COURT_W, COURT],
      [COURT_W, REAR],
      [-SIDE, REAR],
    ],
    -1,
  );
  if (detail === 0) {
    sweep(
      out,
      'brick',
      ring,
      [
        [0, CORNICE],
        [0, PARAPET],
      ],
      C.light,
    );
    deck(out, 'roof', ring, PARAPET, C.roof);
    return;
  }
  sweep(
    out,
    'trim',
    ring,
    detail === 1
      ? [
          [0, 4.6],
          [0.2, 4.74],
          [0, 4.9],
        ]
      : [
          [0.1, 4.68],
          [0.2, 4.73],
          [0.2, 4.83],
          [0, 4.9],
        ],
    C.white,
  );
  sweep(
    out,
    'trim',
    ring,
    detail === 1
      ? [
          [0, 9.75],
          [0.18, 9.88],
          [0, 10],
        ]
      : [
          [0.1, 9.83],
          [0.2, 9.87],
          [0.2, 9.96],
          [0, 10],
        ],
    C.white,
  );
  if (detail > 1)
    for (const y of [4.52, 9.68])
      sweep(
        out,
        'brick',
        ring,
        [
          [0, y],
          [0.1, y + 0.06],
          [0.1, y + 0.16],
        ],
        C.light,
      );
  sweep(
    out,
    'brick',
    ring,
    [
      [0, 10],
      [0, PARAPET],
      [-0.3, PARAPET],
      [-0.3, ROOF],
    ],
    C.light,
  );
  deck(out, 'roof', offset(ring, -0.3), ROOF, C.roof);
  if (detail < 2) return;
  for (const [a, b] of [
    [
      [-SIDE, FRONT],
      [SIDE, FRONT],
    ],
    [
      [SIDE, FRONT],
      [SIDE, REAR],
    ],
    [
      [-SIDE, REAR],
      [-SIDE, FRONT],
    ],
  ]) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const G = facade(a, [(b[0] - a[0]) / l, (b[1] - a[1]) / l]);
    const n = Math.round(l / (detail === 3 ? 0.56 : 2.2));
    for (let k = 0; k < n; k++) {
      const u = ((k + 0.5) * l) / n;
      if (detail === 2) {
        sheet(out, 'trim', G, 0.035, box4(u - 0.09, u + 0.09, 10.12, 10.24), C.white);
        continue;
      }
      sheet(
        out,
        'brick',
        G,
        0.035,
        [
          [u + 0.05, 10.04],
          [u + 0.23, 10.04],
          [u + 0.23, 10.4],
          [u + 0.14, 10.5],
          [u + 0.05, 10.4],
        ],
        C.recess,
      );
      sheet(out, 'trim', G, 0.04, box4(u - 0.1, u + 0.02, 10.13, 10.17), C.white);
      sheet(out, 'trim', G, 0.045, box4(u - 0.06, u - 0.02, 10.08, 10.23), C.white);
    }
  }
}

/** Bulb dome with white collar, cap and dark blue finial. */
function bulb(out, x, z, y, { r, collar, body, cap, spike }, detail, ribs = true) {
  const n = [6, 6, 10, 24][detail];
  const at = (list, k = 1) => list.map(([a, b]) => [y + b * k, a * r, a * r]);
  const o = { rotation: Math.PI / n, capTop: false };
  if (detail > 0)
    lathe(
      out,
      'trim',
      [x, z],
      detail > 1
        ? [
            [y, r * 1.0, r * 1.0],
            [y + collar * 0.4, r * 0.95, r * 0.95],
            [y + collar * 0.6, r * 1.04, r * 1.04],
            [y + collar, r * 1.03, r * 1.03],
          ]
        : [
            [y, r, r],
            [y + collar, r * 1.06, r * 1.06],
          ],
      n,
      C.white,
      o,
    );
  const b = y + (detail ? collar : 0);
  const h = body + (detail ? 0 : collar);
  const shape = [
    [
      [0.95, 0],
      [0.98, 0.45],
      [0.35, 1],
    ],
    [
      [0.93, 0],
      [1, 0.4],
      [0.78, 0.78],
      [0.4, 1],
    ],
    [
      [0.9, 0],
      [1, 0.3],
      [0.97, 0.55],
      [0.74, 0.82],
      [0.42, 1],
    ],
    [
      [0.88, 0],
      [0.96, 0.15],
      [1, 0.34],
      [0.99, 0.5],
      [0.92, 0.65],
      [0.78, 0.8],
      [0.6, 0.92],
      [0.42, 1],
    ],
  ][detail];
  lathe(
    out,
    'dome',
    [x, z],
    shape.map(([a, t]) => [b + t * h, a * r, a * r]),
    n,
    C.dome,
    o,
  );
  const c = b + h;
  lathe(
    out,
    'trim',
    [x, z],
    detail < 2
      ? [
          [c - 0.02, r * 0.52, r * 0.52],
          [c + cap, r * 0.12, r * 0.12],
        ]
      : detail === 2
        ? [
            [c - cap * 0.12, r * 0.5, r * 0.5],
            [c - cap * 0.06, r * 0.63, r * 0.63],
            [c + cap * 0.1, r * 0.42, r * 0.42],
            [c + cap, r * 0.1, r * 0.1],
          ]
        : [
            [c - cap * 0.16, r * 0.5, r * 0.5],
            [c - cap * 0.08, r * 0.64, r * 0.64],
            [c + cap * 0.02, r * 0.6, r * 0.6],
            [c + cap * 0.1, r * 0.4, r * 0.4],
            [c + cap * 0.6, r * 0.27, r * 0.27],
            [c + cap * 0.9, r * 0.18, r * 0.18],
            [c + cap, r * 0.06, r * 0.06],
          ],
    detail < 2 ? 5 : detail === 2 ? 8 : 16,
    C.white,
    { ...o, capTop: true },
  );
  if (ribs && detail === 3)
    for (let i = 0; i < 8; i++) {
      const G = look([x, z], (i * Math.PI) / 4);
      quad4(
        out,
        'dome',
        G.P(-r * 0.06, c + cap * 0.1, r * 0.42),
        G.P(r * 0.06, c + cap * 0.1, r * 0.42),
        G.P(r * 0.04, c + cap * 0.6, r * 0.29),
        G.P(-r * 0.04, c + cap * 0.6, r * 0.29),
        C.recess,
      );
    }
  if (detail < 1) return;
  const s = c + cap;
  lathe(
    out,
    'opening',
    [x, z],
    detail < 3
      ? [
          [s - 0.03, spike * 0.09, spike * 0.09],
          [s + spike, 0.01, 0.01],
        ]
      : [
          [s - 0.03, spike * 0.07, spike * 0.07],
          [s + spike * 0.1, spike * 0.06, spike * 0.06],
          [s + spike * 0.2, spike * 0.15, spike * 0.15],
          [s + spike * 0.3, spike * 0.05, spike * 0.05],
          [s + spike * 0.36, spike * 0.09, spike * 0.09],
          [s + spike, 0.008, 0.008],
        ],
    detail === 3 ? 8 : 3,
    C.blue,
    { capTop: false },
  );
}
/** Eight-sided stone eave with brackets. */
function eave8(out, x, z, y, r0, r1, drop, detail, perSide = 3) {
  const o = { rotation: EIGHTH, capTop: false };
  const n = detail === 0 ? 4 : 8;
  const p = detail === 0 ? { rotation: Math.PI / 4, capTop: true } : o;
  lathe(
    out,
    'dome',
    [x, z],
    rows(
      detail < 2
        ? [
            [r0, y - drop * 0.5],
            [r1, y - drop],
            [r0, y + drop * 0.7],
          ]
        : [
            [r1, y - drop],
            [r1, y - drop + 0.07],
            [r0, y + drop * 0.7],
          ],
    ),
    n,
    C.eave,
    p,
  );
  if (detail > 1)
    lathe(
      out,
      'trim',
      [x, z],
      rows([
        [r0 * 0.98, y - drop * 0.35 - 0.32],
        [r0 * 0.98, y - drop * 0.35],
        [r1, y - drop],
      ]),
      8,
      C.white,
      o,
    );
  if (detail < 3) return;
  const a = Math.cos(EIGHTH);
  for (let i = 0; i < 8; i++) {
    const G = look([x, z], (i * Math.PI) / 4);
    const w = 2 * r0 * Math.sin(EIGHTH);
    for (let k = 0; k < perSide; k++) {
      const u = ((k + 0.5) / perSide - 0.5) * w;
      fbox(
        out,
        'trim',
        G,
        u - 0.05,
        u + 0.05,
        y - drop - 0.12,
        y - drop * 0.45,
        r0 * a - 0.02,
        r0 * a + (r1 - r0) * 0.55,
        C.white,
        { bottom: true },
      );
    }
  }
}
/** Eight faces round a tower; the callback draws those that look outward. */
const faces = (c, r, angles, draw) => angles.forEach((a) => draw(look(c, a), r * Math.cos(EIGHTH)));

/** Tall open tower on a front corner. */
function cornerTower(out, sx, detail) {
  const c = [sx * CORNER[0], CORNER[1]];
  const R = 1.77;
  if (detail === 0) {
    lathe(
      out,
      'brick',
      c,
      rows([
        [R, FOOT],
        [R, 9],
      ]),
      6,
      C.brick,
      { capTop: false },
    );
    lathe(
      out,
      'trim',
      c,
      rows([
        [R, 9],
        [2.55, 10.3],
      ]),
      6,
      C.white,
      { capTop: true },
    );
    lathe(
      out,
      'brick',
      c,
      rows([
        [1.15, 10.3],
        [1.15, 13.7],
      ]),
      4,
      C.recess,
      { capTop: false },
    );
    eave8(out, ...c, 13.95, 1.65, 2.42, 0.25, 0);
    bulb(out, ...c, 14.2, { r: 1.45, collar: 0.8, body: 1.95, cap: 0.85, spike: 1.2 }, 0);
    return;
  }
  lathe(
    out,
    'brick',
    c,
    rows(
      detail > 1
        ? [
            [1.95, FOOT],
            [1.95, 0.55],
            [R, 0.7],
            [R, 9],
          ]
        : [
            [R, FOOT],
            [R, 9],
          ],
    ),
    8,
    C.brick,
    turn8,
  );
  lathe(
    out,
    'trim',
    c,
    rows([
      [R, 4.62],
      [R + 0.18, 4.72],
      [R + 0.18, 4.83],
      [R, 4.9],
    ]),
    8,
    C.white,
    turn8,
  );
  if (detail > 1)
    lathe(
      out,
      'trim',
      c,
      rows([
        [R, 5.36],
        [R + 0.12, 5.42],
        [R + 0.12, 5.52],
        [R, 5.56],
      ]),
      8,
      C.white,
      turn8,
    );
  lathe(
    out,
    'trim',
    c,
    rows(
      detail > 1
        ? [
            [R, 8.68],
            [R + 0.12, 8.74],
            [R + 0.12, 9.05],
            [R + 0.02, 9.08],
            [2.0, 9.5],
            [2.42, 9.92],
            [2.62, 10.12],
            [2.62, 10.3],
          ]
        : [
            [R, 8.7],
            [R + 0.1, 9.05],
            [2.62, 10.12],
            [2.62, 10.3],
          ],
    ),
    8,
    C.white,
    turn8,
  );
  deck(
    out,
    'paving',
    turned(
      Array.from({ length: 8 }, (_, i) => [
        c[0] + 2.62 * Math.cos(EIGHTH + (i * Math.PI) / 4),
        c[1] + 2.62 * Math.sin(EIGHTH + (i * Math.PI) / 4),
      ]),
      -1,
    ),
    10.3,
    C.shade,
  );
  const out3 = [-1, 0, 1, 2, 3].map((k) => (sx * k * Math.PI) / 4);
  faces(c, R, out3, (F, d) => {
    if (detail === 1) {
      wallFace(out, 'opening', F, d + 0.05, -0.26, 0.26, 5.7, 6.9, C.dark);
      wallFace(out, 'trim', F, d + 0.05, -0.32, 0.32, 6.9, 7.3, C.white);
      return;
    }
    sheet(out, 'brick', F, d + 0.03, box4(-0.5, 0.5, 5.58, 7.6), C.recess);
    sheet(out, 'trim', F, d + 0.06, box4(-0.34, 0.34, 6.42, 7.34), C.white);
    if (detail === 3)
      for (const u of [-0.17, 0.17])
        sheet(out, 'trim', F, d + 0.09, box4(u - 0.13, u + 0.13, 7.02, 7.28), C.shade);
    sheet(
      out,
      'opening',
      F,
      d + 0.1,
      lobed(0, 5.7, 0.46, 6.45, 6.88, 1, detail === 3 ? 7 : 3),
      C.dark,
    );
    if (detail === 3)
      for (const u of [-0.12, 0, 0.12])
        fbox(out, 'opening', F, u - 0.012, u + 0.012, 5.7, 6.35, d + 0.1, d + 0.13, C.shade);
    sheet(out, 'brick', F, d + 0.03, box4(-0.5, 0.5, 7.85, 8.28), C.recess);
    sheet(out, 'trim', F, d + 0.06, box4(-0.38, 0.38, 7.94, 8.19), C.white);
    sheet(out, 'brick', F, d + 0.03, box4(-0.42, 0.42, 1.2, 3.85), C.recess);
    lintel(out, F, d + 0.06, 0, 0.7, 3.28, 3.78, detail);
    if (detail === 3)
      for (let k = 0; k < 3; k++)
        fbox(
          out,
          'trim',
          F,
          (k - 1) * 0.42 - 0.06,
          (k - 1) * 0.42 + 0.06,
          9.1,
          10.05,
          d - 0.05,
          d + 0.3 + 0.35,
          C.shade,
          { bottom: true },
        );
  });
  // Balcony, columns and arches
  for (let i = 0; i < 8; i++) {
    const F = look(c, (i * Math.PI) / 4);
    const [d, h] = [2.5 * Math.cos(EIGHTH), 2.5 * Math.sin(EIGHTH)];
    if (detail === 1) wallFace(out, 'opening', F, d, -h, h, 10.95, 11.08, C.iron);
    else grate(out, F, -h, h, 10.32, 11.08, d, detail, 0.24);
    const t = EIGHTH + (i * Math.PI) / 4;
    const p = [c[0] + 1.5 * Math.cos(t), c[1] + 1.5 * Math.sin(t)];
    if (detail === 1) {
      lathe(
        out,
        'brick',
        p,
        [
          [10.3, 0.2, 0.2],
          [13.5, 0.2, 0.2],
        ],
        3,
        C.light,
        { capTop: false },
      );
      continue;
    }
    const n = detail === 3 ? 10 : 5;
    lathe(
      out,
      'trim',
      p,
      detail === 3
        ? [
            [10.3, 0.24, 0.24],
            [10.75, 0.24, 0.24],
            [10.8, 0.18, 0.18],
            [11.0, 0.21, 0.21],
          ]
        : [
            [10.3, 0.23, 0.23],
            [11.0, 0.2, 0.2],
          ],
      n,
      C.white,
      { capTop: false },
    );
    lathe(
      out,
      'brick',
      p,
      [
        [11, 0.17, 0.17],
        [12.15, 0.16, 0.16],
      ],
      n,
      C.light,
      { capTop: false },
    );
    lathe(
      out,
      'trim',
      p,
      detail === 3
        ? [
            [12.15, 0.18, 0.18],
            [12.35, 0.17, 0.17],
            [12.55, 0.27, 0.27],
            [12.7, 0.27, 0.27],
          ]
        : [
            [12.15, 0.17, 0.17],
            [12.7, 0.27, 0.27],
          ],
      n,
      C.white,
      { capTop: false },
    );
    const [e, q] = [1.52 * Math.cos(EIGHTH), 1.52 * Math.sin(EIGHTH)];
    const head = lobed(0, 12.6, q * 2 - 0.34, 12.75, 13.25, 1, detail === 3 ? 7 : 3).slice(2);
    for (const u of [-1, 1])
      wallFace(out, 'brick', F, e + 0.04, ...span(u, q - 0.13, q + 0.015), 12.7, 13.45, C.light);
    slab(
      out,
      'trim',
      F,
      e - 0.2,
      e,
      [
        [-q, 12.68],
        ...head.slice().sort((m, k) => m[0] - k[0]),
        [q, 12.68],
        [q, 13.45],
        [-q, 13.45],
      ],
      C.white,
      [],
      { back: true },
    );
  }
  lathe(
    out,
    'brick',
    c,
    rows([
      [1.62, 13.42],
      [1.62, 13.86],
    ]),
    8,
    C.light,
    turn8,
  );
  if (detail > 1)
    deck(
      out,
      'plaster',
      turned(
        Array.from({ length: 8 }, (_, i) => [
          c[0] + 1.55 * Math.cos(EIGHTH + (i * Math.PI) / 4),
          c[1] + 1.55 * Math.sin(EIGHTH + (i * Math.PI) / 4),
        ]),
        1,
      ).slice(),
      13.44,
      C.shade,
    );
  eave8(out, ...c, 13.95, 1.65, 2.42, 0.25, detail);
  lathe(
    out,
    'brick',
    c,
    rows([
      [1.66, 14.05],
      [1.66, 14.35],
      [1.4, 14.38],
    ]),
    8,
    C.light,
    turn8,
  );
  bulb(out, ...c, 14.36, { r: 1.47, collar: 0.6, body: 2.0, cap: 0.86, spike: 1.16 }, detail);
}

/** Eight-sided turret with bands, niches and a small dome. */
function turret(out, x, z, angles, detail) {
  const c = [x, z];
  const R = 0.82;
  if (detail === 0) {
    lathe(
      out,
      'brick',
      c,
      rows([
        [R, FOOT],
        [R, 11.8],
      ]),
      4,
      C.brick,
      { rotation: Math.PI / 4, capTop: false },
    );
    eave8(out, x, z, 12, 0.8, 1.42, 0.14, 0);
    bulb(out, x, z, 12.1, { r: 0.76, collar: 0.4, body: 1.2, cap: 0.55, spike: 0.6 }, 0);
    return;
  }
  lathe(
    out,
    'brick',
    c,
    rows([
      [R, FOOT],
      [R, 11.85],
    ]),
    8,
    C.brick,
    turn8,
  );
  for (const [y0, y1, e] of detail === 1
    ? [
        [4.52, 4.92, 0.16],
        [9.95, 10.55, 0.16],
      ]
    : [
        [4.56, 4.92, 0.15],
        [7.38, 7.6, 0.09],
        [8.76, 8.88, 0.06],
        [10.18, 10.5, 0.15],
        [3.5, 3.6, 0.05],
      ])
    lathe(
      out,
      'trim',
      c,
      rows([
        [R, y0],
        [R + e, y0 + 0.06],
        [R + e, y1 - 0.08],
        [R, y1],
      ]),
      8,
      C.white,
      turn8,
    );
  if (detail > 1)
    faces(c, R, angles, (F, d) => {
      for (const [y0, y1] of [
        [5.35, 6.8],
        [1.5, 3.1],
      ]) {
        sheet(out, 'brick', F, d + 0.03, box4(-0.23, 0.23, y0, y1), C.recess);
        lintel(out, F, d + 0.06, 0, 0.46, y1 - 0.38, y1, detail);
      }
      lintel(out, F, d + 0.05, 0, 0.46, 11.15, 11.55, detail);
    });
  eave8(out, x, z, 12, 0.84, 1.42, 0.14, detail, 2);
  lathe(
    out,
    'brick',
    c,
    rows([
      [0.86, 12.06],
      [0.86, 12.18],
      [0.7, 12.2],
    ]),
    8,
    C.light,
    turn8,
  );
  bulb(out, x, z, 12.18, { r: 0.76, collar: 0.3, body: 1.24, cap: 0.55, spike: 0.6 }, detail);
}

/** Square pier on a long side with bands, niche, plate and low double-spiked cap. */
function pier(out, F, u, detail) {
  const [w, d0, d1] = [0.62, SIDE - 0.62, SIDE + 0.62];
  if (detail === 0) {
    fbox(out, 'brick', F, u - w, u + w, FOOT, 11.1, d0, d1, C.light);
    fbox(out, 'trim', F, u - w, u + w, 11.1, 12, d0, d1, C.white);
    return;
  }
  fbox(out, 'brick', F, u - w, u + w, FOOT, 11.05, d0, d1, C.brick);
  const bands =
    detail === 1
      ? [
          [4.55, 4.9, 0.14],
          [9.7, 9.98, 0.12],
        ]
      : [
          [4.5, 4.9, 0.16],
          [5.06, 5.24, 0.08],
          [7.62, 7.82, 0.1],
          [9.1, 9.24, 0.07],
          [9.72, 9.98, 0.14],
          [3.0, 3.16, 0.07],
        ];
  for (const [y0, y1, e] of bands)
    fbox(out, 'trim', F, u - w - e, u + w + e, y0, y1, d0, d1 + e, C.white, { bottom: true });
  if (detail > 1) {
    sheet(out, 'brick', F, d1 + 0.03, box4(u - 0.36, u + 0.36, 8.05, 8.9), C.recess);
    sheet(
      out,
      'trim',
      F,
      d1 + 0.06,
      Array.from({ length: detail === 3 ? 12 : 6 }, (_, i, n = detail === 3 ? 12 : 6) => [
        u + 0.27 * Math.cos((i / n) * Math.PI * 2),
        8.47 + 0.27 * Math.sin((i / n) * Math.PI * 2),
      ]),
      C.white,
    );
    for (const [y0, y1] of [
      [5.45, 7.35],
      [1.3, 2.85],
    ]) {
      sheet(out, 'brick', F, d1 + 0.03, box4(u - 0.32, u + 0.32, y0, y1), C.recess);
      lintel(out, F, d1 + 0.06, u, 0.62, y1 - 0.45, y1, detail);
    }
    sheet(out, 'brick', F, d1 + 0.03, box4(u - 0.34, u + 0.34, 3.4, 4.15), C.recess);
    for (const k of [-0.28, 0.28]) lintel(out, F, d1 + 0.04, u + k, 0.4, 10.35, 10.8, detail);
  }
  const ring = turned(
    line(F, [
      [u - w, d1],
      [u + w, d1],
      [u + w, d0],
      [u - w, d0],
    ]),
    -1,
  );
  sweep(
    out,
    'dome',
    ring,
    detail > 1
      ? [
          [0, 11.0],
          [0.55, 10.98],
          [0.55, 11.06],
          [0, 11.25],
        ]
      : [
          [0, 11.0],
          [0.55, 11.0],
          [0, 11.25],
        ],
    C.eave,
  );
  const cap =
    detail > 1
      ? [
          [-0.02, 11.22],
          [0.02, 11.5],
          [-0.12, 11.56],
          [-0.08, 11.75],
          [-0.16, 11.92],
          [-0.34, 12.05],
        ]
      : [
          [0, 11.2],
          [-0.05, 11.7],
          [-0.34, 12.05],
        ];
  sweep(out, 'trim', ring, cap, C.white);
  deck(out, 'trim', offset(ring, -0.34), 12.05, C.white);
  for (const k of [-0.2, 0.2]) {
    const p = F.P(u + k, 0, SIDE);
    lathe(
      out,
      'opening',
      [p[0], p[2]],
      detail === 3
        ? [
            [12.03, 0.05, 0.05],
            [12.14, 0.1, 0.1],
            [12.24, 0.04, 0.04],
            [12.6, 0.008, 0.008],
          ]
        : [
            [12.03, 0.08, 0.08],
            [12.6, 0.008, 0.008],
          ],
      detail === 3 ? 6 : 3,
      C.blue,
      { capTop: false },
    );
  }
}

/** Height of the arched hood at t from -1 to 1: at the wall, at its edge, and of the parapet over it. */
const hood = (t) => [
  17.62 - 0.95 * Math.abs(t) ** 2.2,
  17.35 - 1.2 * Math.abs(t) ** 2,
  18.5 - 0.62 * t * t,
];

/** Clock tower with porch. */
function clockTower(out, detail) {
  const c = [0, TZ];
  const low = rect(-TW, TW, FRONT - DEEP - 0.3, TZ + TW);
  walls(out, 'brick', low, FOOT, ROOF, C.brick);
  walls(out, 'brick', rect(-TW, TW, TZ - TW, TZ + TW), ROOF - 0.05, STRING, C.brick);
  const up = rect(-TU, TU, TZ - TU, TZ + TU);
  if (detail === 0) {
    walls(out, 'brick', up, STRING, 17.4, C.brick);
    sweep(
      out,
      'trim',
      up,
      [
        [0, 17.3],
        [0.8, 16.5],
        [0, 18.2],
      ],
      C.white,
    );
    deck(out, 'trim', up, 18.2, C.white);
    for (let i = 0; i < 4; i++) {
      const F = look(c, (i * Math.PI) / 2);
      wallFace(out, 'opening', F, TU + 0.06, -0.95, 0.95, 14.2, 16.4, C.face);
    }
    lathe(
      out,
      'brick',
      c,
      rows([
        [1.6, 18.2],
        [1.6, 21.4],
      ]),
      6,
      C.recess,
      { capTop: false },
    );
    eave8(out, ...c, 21.75, 1.72, 2.45, 0.25, 0);
    bulb(out, ...c, 21.95, { r: 1.53, collar: 0.9, body: 2.1, cap: 0.95, spike: 1.25 }, 0);
    fbox(out, 'brick', facade([0, 0], [1, 0]), -2.55, 2.55, FOOT, 5.6, FRONT - 0.2, 17.15, C.light);
    return;
  }
  walls(out, 'brick', up, STRING, 17.2, C.brick);
  sweep(
    out,
    'trim',
    up,
    [
      [0.11, STRING - 0.05],
      [0.18, STRING - 0.02],
      [0.18, STRING + 0.05],
      [0, STRING + 0.1],
    ],
    C.white,
  );
  for (let i = 0; i < 4; i++) clockFace(out, look(c, (i * Math.PI) / 2), detail);
  // Corner blocks with plates and small domes
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const [x, z] = [sx * (TU - 0.12), TZ + sz * (TU - 0.12)];
      const post = rect(x - 0.3, x + 0.3, z - 0.3, z + 0.3);
      walls(out, 'trim', post, 17.3, 18.5, C.white);
      sweep(
        out,
        'trim',
        post,
        [
          [0, 18.48],
          [0.4, 18.42],
          [0.4, 18.48],
          [-0.1, 18.66],
        ],
        C.shade,
      );
      deck(out, 'trim', offset(post, -0.1), 18.66, C.shade);
      if (detail === 1)
        lathe(
          out,
          'dome',
          [x, z],
          [
            [18.62, 0.27, 0.27],
            [18.95, 0.25, 0.25],
            [19.5, 0.01, 0.01],
          ],
          4,
          C.dome,
          { capTop: false },
        );
      else
        bulb(
          out,
          x,
          z,
          18.62,
          { r: 0.27, collar: 0.08, body: 0.4, cap: 0.12, spike: 0.42 },
          2,
          false,
        );
    }
  // Base and lantern
  lathe(
    out,
    'trim',
    c,
    rows([
      [2.0, 17.6],
      [2.0, 18.4],
      [1.85, 19.3],
    ]),
    8,
    C.white,
    turn8,
  );
  deck(out, 'trim', rect(-TU, TU, TZ - TU, TZ + TU), 17.7, C.shade);
  lathe(
    out,
    'brick',
    c,
    rows([
      [1.84, 19.28],
      [1.84, 19.5],
      [1.75, 19.55],
      [1.75, 19.75],
      [1.2, 19.76],
    ]),
    8,
    C.brick,
    { ...turn8, capTop: true },
  );
  for (let i = 0; i < 8; i++) {
    const F = look(c, (i * Math.PI) / 4);
    const [e, q] = [1.68 * Math.cos(EIGHTH), 1.68 * Math.sin(EIGHTH)];
    const w = q * 2 - 0.52;
    const hole = lobed(0, 19.77, w, 21.0, 21.28, 1, detail === 3 ? 7 : 3);
    const lid = 21.72;
    if (detail === 1)
      sheet(out, 'brick', F, e, box4(-q, q, 19.75, lid), C.brick, [
        box4(-w / 2, w / 2, 19.77, 21.2),
      ]);
    else {
      slab(out, 'brick', F, e - 0.3, e, box4(-q, q, 19.75, lid), C.brick, [hole], { back: true });
      for (const s of [-1, 1]) {
        fbox(
          out,
          'trim',
          F,
          ...span(s, w / 2 - 0.04, q + 0.02),
          20.72,
          20.95,
          e - 0.3,
          e + 0.05,
          C.white,
          { bottom: true },
        );
        fbox(
          out,
          'trim',
          F,
          ...span(s, w / 2 - 0.03, q + 0.02),
          19.75,
          19.9,
          e - 0.3,
          e + 0.05,
          C.white,
        );
      }
      sheet(
        out,
        'trim',
        F,
        e + 0.04,
        [
          ...lobed(0, 20.95, w, 21.0, 21.28, 1, detail === 3 ? 7 : 3).slice(2),
          [-w / 2 - 0.02, 20.96],
          [-w / 2 - 0.02, 21.45],
          [w / 2 + 0.02, 21.45],
          [w / 2 + 0.02, 20.96],
        ],
        C.white,
      );
    }
  }
  if (detail > 1)
    deck(
      out,
      'plaster',
      turned(
        Array.from({ length: 8 }, (_, i) => [
          c[0] + 1.6 * Math.cos(EIGHTH + (i * Math.PI) / 4),
          c[1] + 1.6 * Math.sin(EIGHTH + (i * Math.PI) / 4),
        ]),
        1,
      ),
      21.45,
      C.shade,
    );
  eave8(out, ...c, 21.75, 1.72, 2.45, 0.25, detail);
  lathe(
    out,
    'brick',
    c,
    rows([
      [1.74, 21.85],
      [1.74, 22.2],
      [1.5, 22.22],
    ]),
    8,
    C.light,
    turn8,
  );
  bulb(
    out,
    ...c,
    22.2,
    { r: 1.55, collar: 0.62, body: 2.34, cap: 0.94, spike: 1.24 },
    detail,
    false,
  );
  front(out, detail);
}

/** One side of the clock tower above the string course. */
function clockFace(out, F, detail) {
  const d = TU;
  // Panel between the pilasters
  if (detail > 1) sheet(out, 'brick', F, d + 0.03, box4(-1.0, 1.0, 11.0, 14.1), C.recess);
  const [cy, r] = [15.15, 0.78];
  const n = detail === 3 ? 28 : detail === 2 ? 14 : 8;
  const circle = (k) =>
    Array.from({ length: n }, (_, i) => [
      k * Math.cos((i / n) * Math.PI * 2),
      cy + k * Math.sin((i / n) * Math.PI * 2),
    ]);
  if (detail > 1)
    sheet(
      out,
      'brick',
      F,
      d + 0.03,
      lobed(0, 14.1, 2.1, 15.3, 16.5, 1, detail === 3 ? 11 : 5),
      C.light,
    );
  sheet(
    out,
    'trim',
    F,
    d + (detail > 1 ? 0.12 : 0.05),
    archBand(0, 15.25, 1.08, 1.12, 1.56, 1.66, detail === 3 ? 22 : detail === 2 ? 10 : 6),
    C.white,
  );
  if (detail === 3)
    for (let k = 0; k < 13; k++) {
      // Scalloped inner edge and leaves of the arch
      const t = ((k + 0.5) / 13) * Math.PI;
      const [x, y] = [Math.cos(t), Math.sin(t)];
      sheet(
        out,
        'trim',
        F,
        d + 0.16,
        [
          [1.02 * x - 0.1 * y, 15.25 + 1.06 * y + 0.1 * x],
          [0.99 * x, 15.25 + 0.99 * y],
          [1.02 * x + 0.1 * y, 15.25 + 1.06 * y - 0.1 * x],
          [1.2 * x, 15.25 + 1.22 * y],
        ],
        C.shade,
      );
    }
  sheet(out, 'trim', F, d + (detail > 1 ? 0.1 : 0.05), circle(r + 0.12), C.white);
  if (detail > 1) {
    sheet(out, 'opening', F, d + 0.135, circle(r), C.ink);
    sheet(out, 'opening', F, d + 0.165, circle(r - 0.045), C.face);
    for (let k = 0; k < 12; k++) {
      const t = (k / 12) * Math.PI * 2;
      const [x, y] = [Math.sin(t), Math.cos(t)];
      if (detail === 2 && k % 3) continue;
      const w = 0.045;
      const p = (q, s) => [q * x + s * w * y, cy + q * y - s * w * x];
      sheet(
        out,
        'opening',
        F,
        d + 0.195,
        [p(0.48, 1), p(0.66, 1), p(0.66, -1), p(0.48, -1)],
        C.ink,
      );
    }
    for (const [t, l, w] of [
      [0.45, 0.42, 0.035],
      [3.55, 0.62, 0.025],
    ]) {
      const [x, y] = [Math.sin(t), Math.cos(t)];
      sheet(
        out,
        'opening',
        F,
        d + 0.225,
        [
          [w * y, cy - w * x],
          [l * x, cy + l * y],
          [-w * y, cy + w * x],
          [-0.1 * x, cy - 0.1 * y],
        ],
        C.ink,
      );
    }
  }
  for (const s of [-1, 1]) {
    const [a, b] = span(s, 1.03, 1.5);
    if (detail === 1) {
      wallFace(out, 'trim', F, d + 0.05, a, b, 14.3, 15.25, C.white);
      continue;
    }
    fbox(out, 'brick', F, a + 0.05, b - 0.05, 10.75, 14.42, d, d + 0.16, C.light);
    fbox(out, 'trim', F, a, b + 0.03, 14.75, 15.22, d, d + 0.22, C.white, { bottom: true });
    fbox(out, 'trim', F, a + 0.03, b - 0.03, 14.4, 14.75, d, d + 0.19, C.white, { bottom: true });
    fbox(out, 'trim', F, a - 0.02, b + 0.02, 11.35, 11.85, d, d + 0.22, C.white, { bottom: true });
    if (detail === 3) {
      const m = (a + b) / 2;
      const p = F.P(m, 0, d + 0.1);
      lathe(
        out,
        'trim',
        [p[0], p[2]],
        [
          [10.35, 0.02, 0.02],
          [10.5, 0.16, 0.16],
          [10.75, 0.27, 0.27],
          [10.82, 0.27, 0.27],
        ],
        8,
        C.white,
        { rotation: EIGHTH },
      );
    }
  }
  // Dentils, window, balcony
  if (detail === 3)
    for (let k = 0; k < 9; k++)
      sheet(
        out,
        'trim',
        F,
        d + 0.06,
        [
          [-0.95 + k * 0.211, 14.05],
          [-0.95 + (k + 1) * 0.211, 14.05],
          [-0.95 + (k + 0.5) * 0.211, 13.82],
        ],
        C.white,
      );
  else if (detail === 2) sheet(out, 'trim', F, d + 0.06, box4(-0.95, 0.95, 13.93, 14.05), C.white);
  const door = lobed(0, 11.05, 0.55, 12.4, 12.85, 1, detail === 3 ? 7 : 3);
  if (detail > 1) sheet(out, 'trim', F, d + 0.06, box4(-0.48, 0.48, 11.6, 13.15), C.white);
  sheet(out, 'opening', F, d + 0.1, detail === 1 ? box4(-0.3, 0.3, 11.1, 12.7) : door, C.dark);
  if (detail === 3)
    for (let k = 0; k < 7; k++)
      sheet(
        out,
        'opening',
        F,
        d + 0.13,
        box4(-0.26, 0.26, 11.2 + k * 0.17, 11.26 + k * 0.17),
        C.door,
      );
  if (detail > 1) {
    fbox(out, 'opening', F, -0.98, 0.98, 11.0, 11.08, d, d + 0.8, C.iron, { bottom: true });
    grate(out, F, -0.98, 0.98, 11.02, 11.92, d + 0.8, detail, 0.2);
    for (const s of [-1, 1]) {
      const e = F.P(s * 0.98, 0, 0);
      const G = facade(
        [e[0], e[2]],
        F.normal.map((v) => -s * v),
      );
      grate(out, G, ...span(-s, d, d + 0.8), 11.02, 11.92, 0.03, detail, 0.2);
    }
    for (const u of [-0.7, 0, 0.7]) {
      fbox(out, 'trim', F, u - 0.09, u + 0.09, 10.6, 11.0, d, d + 0.6, C.white, { bottom: true });
      fbox(out, 'trim', F, u - 0.08, u + 0.08, 10.1, 10.6, d, d + 0.3, C.white, { bottom: true });
    }
  } else fbox(out, 'opening', F, -0.98, 0.98, 11.0, 11.9, d, d + 0.7, C.iron, { bottom: true });
  // Arched hood, parapet above it
  const m = detail === 3 ? 18 : detail === 2 ? 7 : 4;
  const reach = 0.95;
  const at = (t, k) => {
    const [a, b, e] = hood(t);
    if (k === 0) return F.P(t * d, a, d);
    if (k === 1) return F.P(t * (d + reach), b, d + reach);
    if (k === 2) return F.P(t * d, e, d);
    if (k === 3) return F.P(t * d, a + 0.12, d);
    if (k === 4) return F.P(t * (d + reach), b + 0.08, d + reach);
    return F.P(t * (d - 0.25), e, d - 0.25);
  };
  for (let i = 0; i < m; i++) {
    const [t0, t1] = [-1 + (2 * i) / m, -1 + (2 * (i + 1)) / m];
    const q = (a, b) => [at(t0, a), at(t1, a), at(t1, b), at(t0, b)];
    if (detail > 1) quad4(out, 'trim', at(t0, 0), at(t1, 0), at(t1, 1), at(t0, 1), C.shade);
    quad4(out, 'trim', ...q(1, 4), C.white);
    quad4(out, 'trim', ...q(4, 3), C.eave);
    quad4(out, 'trim', ...q(3, 2), C.white);
    quad4(out, 'trim', ...q(2, 5), C.white);
    if (detail === 3) {
      const h = (t, k) => [t * d, hood(t)[2] - k];
      sheet(
        out,
        'trim',
        F,
        d + 0.04,
        [h(t0 + 0.02, 0.36), h(t1 - 0.02, 0.36), h(t1 - 0.02, 0.1), h(t0 + 0.02, 0.1)],
        C.shade,
      );
    }
  }
  // Wall between its flat top and the hood, inner side of the parapet
  const under = Array.from({ length: m + 1 }, (_, i) => 1 - (2 * i) / m).map((t) => [
    t * d,
    hood(t)[0],
  ]);
  sheet(
    out,
    'brick',
    F,
    d,
    [[-d, 16.6], [d, 16.6], ...under.filter(([, y]) => y > 16.61)],
    C.brick,
  );
  if (detail > 1) {
    const B = look(
      [F.P(0, 0, d - 0.25)[0], F.P(0, 0, d - 0.25)[2]],
      Math.atan2(-F.normal[0], -F.normal[1]),
    );
    sheet(
      out,
      'trim',
      B,
      0,
      [
        [-d + 0.25, 17.6],
        [d - 0.25, 17.6],
        ...Array.from({ length: m + 1 }, (_, i) => 1 - (2 * i) / m).map((t) => [
          t * (d - 0.25),
          hood(t)[2],
        ]),
      ],
      C.shade,
    );
    for (const s of [-1, 1]) {
      fbox(out, 'trim', F, ...span(s, d - 0.14, d + 0.02), 15.75, 16.55, d, d + 0.16, C.white, {
        bottom: true,
      });
      fbox(
        out,
        'trim',
        F,
        ...span(s, d - 0.14, d + 0.02),
        16.2,
        16.55,
        d + 0.16,
        d + 0.46,
        C.white,
        { bottom: true },
      );
    }
  }
}

/** Lower front of the clock tower: large blind arch, side windows, shallow porch with two small turrets. */
function front(out, detail) {
  const F = facade([0, 0], [1, 0]);
  const f = TZ + TW;
  const n = detail === 3 ? 13 : 5;
  if (detail > 1) {
    sheet(
      out,
      'brick',
      F,
      f + 0.03,
      lobed(0, 5.6, 2.9, 7.85, 9.35, 1, detail === 3 ? 15 : 7),
      C.light,
    );
    sheet(
      out,
      'brick',
      F,
      f + 0.07,
      lobed(0, 5.6, 2.46, 7.8, 9.15, detail === 3 ? 2 : 1, n),
      C.recess,
    );
    fbox(out, 'brick', F, -1.25, 1.25, 7.12, 7.3, f, f + 0.18, C.light, { bottom: true });
    for (const [u, y] of [
      [-0.55, 8.35],
      [0, 8.6],
      [0.55, 8.35],
      [-0.8, 7.75],
      [-0.27, 7.75],
      [0.27, 7.75],
      [0.8, 7.75],
    ])
      lintel(out, F, f + 0.11, u, 0.44, y - 0.2, y + 0.18, detail);
    for (const u of [-0.55, 0.55]) {
      sheet(
        out,
        'opening',
        F,
        f + 0.11,
        lobed(u, 5.62, 0.7, 6.65, 7.0, 1, detail === 3 ? 5 : 3),
        C.dark,
      );
      if (detail === 3)
        for (const y of [5.95, 6.3, 6.62])
          sheet(out, 'opening', F, f + 0.15, box4(u - 0.33, u + 0.33, y - 0.02, y + 0.02), C.iron);
    }
    for (const u of [-1.1, 0, 1.1])
      fbox(out, 'brick', F, u - 0.12, u + 0.12, 5.6, 7.12, f, f + 0.17, C.light);
  } else sheet(out, 'opening', F, f + 0.05, lobed(0, 5.6, 2.2, 7.8, 9.1, 1, 5), C.recess);
  for (const s of [-1, 1]) {
    const G = look([0, TZ], (s * Math.PI) / 2);
    const u = 0;
    if (detail > 1) {
      sheet(
        out,
        'brick',
        G,
        TW + 0.03,
        lobed(u, 5.6, 1.3, 7.35, 8.05, 1, detail === 3 ? 11 : 5),
        C.light,
      );
      sheet(
        out,
        'trim',
        G,
        TW + 0.07,
        lobed(u, 6.95, 1.0, 7.3, 7.88, 1, detail === 3 ? 9 : 5),
        C.white,
      );
      sheet(out, 'opening', G, TW + 0.07, box4(u - 0.42, u + 0.42, 5.6, 6.85), C.dark);
      if (detail === 3) {
        for (const k of [-0.27, 0, 0.27])
          sheet(
            out,
            'opening',
            G,
            TW + 0.11,
            box4(u + k - 0.09, u + k + 0.09, 7.05, 7.4),
            C.recess,
          );
        fbox(out, 'opening', G, u - 0.03, u + 0.03, 5.6, 6.85, TW + 0.07, TW + 0.12, C.iron);
      }
    } else wallFace(out, 'opening', G, TW + 0.05, u - 0.45, u + 0.45, 5.7, 7.6, C.far);
  }
  // Porch
  const [w, z0, z1] = [2.5, FRONT - 0.3, 17.0];
  const ring = [
    [-w, z0],
    [-w, z1],
    [w, z1],
    [w, z0],
  ];
  const G = facade([0, z1], [1, 0]);
  const gate = [
    [1.2, 0.2],
    [1.2, 2.0],
    [1.05, 2.6],
    [0.6, 3.05],
    [0.2, 3.35],
    [0, 3.72],
    [-0.2, 3.35],
    [-0.6, 3.05],
    [-1.05, 2.6],
    [-1.2, 2.0],
    [-1.2, 0.2],
  ];
  if (detail === 1) wallFace(out, 'brick', G, 0, -w, w, FOOT, 4.55, C.brick);
  else slab(out, 'brick', G, -0.5, 0, box4(-w, w, FOOT, 4.55), C.brick, [gate]);
  sheet(out, 'opening', G, detail === 1 ? 0.05 : -0.45, gate, C.door);
  if (detail > 1)
    sheet(
      out,
      'brick',
      G,
      0.035,
      [...gate.map(([a, b]) => [a * 1.17, b === 0.2 ? b : b + 0.17]), ...gate.slice().reverse()],
      C.light,
    );
  if (detail === 3) {
    for (let k = -5; k <= 5; k++)
      fbox(
        out,
        'opening',
        G,
        k * 0.21 - 0.015,
        k * 0.21 + 0.015,
        0.25,
        3.6 - Math.abs(k) * 0.24,
        -0.45,
        -0.42,
        C.dark,
      );
    for (const y of [0.6, 1.3, 2])
      fbox(out, 'opening', G, -1.18, 1.18, y - 0.03, y + 0.03, -0.45, -0.41, C.dark, {
        bottom: true,
      });
  }
  for (const s of [-1, 1]) {
    const H = look([s * w, 0], (s * Math.PI) / 2);
    const [a, b] = span(-s, z0, z1);
    wallFace(out, 'brick', H, 0, a, b, FOOT, 4.55, C.brick);
    const m = -s * 15.2;
    if (detail > 1)
      sheet(
        out,
        'plaster',
        H,
        0.04,
        gate.map(([p, q]) => [m + p * 0.62, 0.5 + q * 0.78]),
        C.creamDark,
      );
    fbox(out, 'brick', F, ...span(s, 2.22, 2.88), FOOT, 4.55, z1 - 0.55, z1 + 0.12, C.light);
  }
  run(
    out,
    'trim',
    ring,
    detail > 1
      ? [
          [0, 4.5],
          [0.62, 4.62],
          [0.62, 4.7],
          [0.02, 5.02],
        ]
      : [
          [0, 4.5],
          [0.62, 4.66],
          [0, 5.02],
        ],
    C.eave,
  );
  run(
    out,
    'trim',
    ring,
    detail > 1
      ? [
          [0.02, 5.0],
          [0.1, 5.06],
          [0.02, 5.14],
          [0.06, 5.55],
          [0.06, 5.66],
          [-0.22, 5.66],
          [-0.22, 5.05],
        ]
      : [
          [0.04, 5.0],
          [0.04, 5.66],
          [-0.22, 5.66],
          [-0.22, 5.05],
        ],
    C.white,
  );
  quad4(out, 'paving', [-w, 5.08, z1], [w, 5.08, z1], [w, 5.08, z0], [-w, 5.08, z0], C.shade);
  if (detail === 3)
    for (let k = 0; k < 14; k++) {
      const u = -w + ((k + 0.5) * 2 * w) / 14;
      sheet(out, 'trim', G, 0.1, archBand(u, 5.16, 0.09, 0.2, 0.14, 0.3, 6), C.shade);
    }
  for (const s of [-1, 1]) {
    const [x, z] = [s * 2.55, 16.78];
    const post = rect(x - 0.34, x + 0.34, z - 0.34, z + 0.34);
    walls(out, 'trim', post, 5.0, 5.7, C.white);
    walls(out, 'brick', post, 5.7, 6.3, C.light);
    sweep(
      out,
      'trim',
      post,
      detail > 1
        ? [
            [0, 6.22],
            [0.5, 6.18],
            [0.5, 6.24],
            [-0.05, 6.45],
          ]
        : [
            [0, 6.2],
            [0.5, 6.2],
            [-0.05, 6.45],
          ],
      C.eave,
    );
    bulb(
      out,
      x,
      z,
      6.42,
      { r: 0.36, collar: 0.14, body: 0.5, cap: 0.2, spike: 0.42 },
      detail,
      false,
    );
  }
}

/** Plain rear and court walls with arched windows; not shown in open photographs. */
function rearWalls(out, detail) {
  const ring = turned(
    [
      [-SIDE, REAR],
      [COURT_W, REAR],
      [COURT_W, COURT],
      [COURT_E, COURT],
      [COURT_E, REAR],
      [SIDE, REAR],
    ],
    1,
  );
  const way = ring[0][0] > ring.at(-1)[0] ? ring : ring.slice().reverse();
  for (let i = 0; i + 1 < way.length; i++) {
    const [a, b] = [way[i], way[i + 1]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const G = facade(a, [(b[0] - a[0]) / l, (b[1] - a[1]) / l]);
    wallFace(out, 'brick', G, 0, 0, l, FOOT, CORNICE, C.brick);
    const n = Math.floor(l / 3.1);
    if (detail === 0) continue;
    for (let k = 0; k < n; k++) {
      const u = ((k + 0.5) * l) / n;
      for (const [y0, h] of [
        [1.2, 2.3],
        [5.9, 2.6],
      ]) {
        if (detail === 1) {
          wallFace(out, 'opening', G, 0.05, u - 0.5, u + 0.5, y0, y0 + h, C.dark);
          continue;
        }
        sheet(
          out,
          'trim',
          G,
          0.035,
          lobed(u, y0 - 0.1, 1.24, y0 + h - 0.45, y0 + h + 0.12, 1, 7),
          C.white,
        );
        sheet(out, 'opening', G, 0.07, lobed(u, y0, 1.0, y0 + h - 0.5, y0 + h, 1, 7), C.dark);
      }
    }
  }
}

function build(out, detail) {
  const F = facade([0, 0], [1, 0]);
  for (const s of [-1, 1]) {
    arcade(
      out,
      F,
      FRONT,
      ...span(s, TW, SIDE),
      FRONT_BAYS.map((u) => s * u),
      false,
      detail,
    );
    const G = look([0, 0], (s * Math.PI) / 2);
    const [a, b] = span(-s, REAR + (s > 0 ? 0 : 0), detail ? FRONT - DEEP : FRONT);
    arcadeSide(out, G, a, b, s, detail);
    for (const z of PIERS) pier(out, G, -s * z, detail);
    cornerTower(out, s, detail);
    turret(
      out,
      s * TURRET[0],
      TURRET[1],
      [-1, 0, 1].map((k) => (k * Math.PI) / 4),
      detail,
    );
    turret(
      out,
      s * END[0],
      END[1],
      [0, 1, 2, 3, 4].map((k) => (s * k * Math.PI) / 4),
      detail,
    );
  }
  crownings(out, detail);
  rearWalls(out, detail);
  clockTower(out, detail);
}
/** The long side: its pierced wall reaches the corner, its veranda ends at the front one. */
function arcadeSide(out, G, a, b, s, detail) {
  arcade(
    out,
    G,
    SIDE,
    a,
    b,
    SIDE_BAYS.map((z) => -s * z),
    true,
    detail,
  );
  if (!detail) return;
  // Short piece of wall beside the corner tower, and the closed rear end of the veranda
  const [p, q] = span(-s, FRONT - DEEP, FRONT);
  wallFace(out, 'brick', G, SIDE, p, q, FOOT, CORNICE, C.brick);
  const E = facade([0, REAR + 0.4], [1, 0]);
  wallFace(out, 'plaster', E, 0, ...span(s, SIDE - DEEP, SIDE - 0.45), VER, 9.35, C.cream);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildMaster = (out) => build(out, 3);
