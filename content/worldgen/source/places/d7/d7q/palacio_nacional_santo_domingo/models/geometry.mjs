/**
 * Palacio Nacional, Santo Domingo. Plan in metres along the building: x runs along the front toward
 * the east, z across it toward the south front, y 0 is the floor of the porch. The plan is the
 * OpenStreetMap ring of way 221169529 with its two courts, turned by 17.9 degrees and made
 * symmetrical; heights, bays and the dome are measured in open photographs with that ring as scale.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { graph: 'plaster_lime', slot: 'wall', roughness: 0.86 },
  trim: { graph: 'plaster_lime', slot: 'trim', roughness: 0.82 },
  base: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.92 },
  marble: { graph: 'stone_marble', slot: 'foundation', roughness: 0.7 },
  dome: { graph: 'plaster_lime', slot: 'roof', roughness: 0.8 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.92 },
  tile: { graph: 'metal_painted', slot: 'roof', roughness: 0.8 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'Dark panes and bronze',
    slot: 'window',
    roughness: 0.4,
  },
};
const C = {
  wall: rgb('dcc79f'),
  trim: rgb('e6d5b2'),
  shade: rgb('c4ad84'),
  court: rgb('cf9f7c'),
  base: rgb('b3aea2'),
  marble: rgb('b4b9bf'),
  dome: rgb('ddd2b3'),
  rib: rgb('e6dcc0'),
  roof: rgb('b7b1a2'),
  paving: rgb('b98a58'),
  tile: rgb('9c4637'),
  pane: rgb('2a2d31'),
  shadow: rgb('6b604c'),
  bronze: rgb('453e35'),
};
const FOOT = -8;
const PLINTH = -0.2;
const COURT = -3.1;
const FLOOR = 3.95;
const CEILING = 8.1;
const CORNICE = [9.25, 9.7];
const ROOF = 10.2;
const PARAPET = 12.1;
const PAVILION = 12.4;
/** Front planes: wings, middle block, end pavilions, back of their galleries; then the rear. */
const Z = {
  wing: 27.75,
  middle: 30,
  pavilion: 30.5,
  gallery: 26.5,
  rearWing: -28.1,
  rearMiddle: -30.5,
  rearPavilion: -31,
};
const X = { middle: 10.9, inner: 34.2, outer: 53.3, side: 50.4, rearMiddle: 6.2, rearInner: 35.4 };
const SIDE = [-12.9, 9.5];
const COURTS = { x: [10, 31.7], z: [-6.5, 10.7], deep: 2.8 };
const BAY = 3.97;
const FIRST = 11.64;
const DOME = [0, 20];
const RIBS = 16;

const rect = (x0, x1, z0, z1) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];
const mirror = (half) => [...half, ...half.map(([x, z]) => [-x, z]).reverse()];
/** East half of the outline from the rear axis round to the front axis. */
const outline = (front = Z.pavilion) =>
  mirror([
    [X.rearMiddle, Z.rearMiddle],
    [X.rearMiddle, Z.rearWing],
    [X.rearInner, Z.rearWing],
    [X.rearInner, Z.rearPavilion],
    [X.outer, Z.rearPavilion],
    [X.outer, SIDE[0]],
    [X.side, SIDE[0]],
    [X.side, SIDE[1]],
    [X.outer, SIDE[1]],
    [X.outer, front],
    [X.inner, front],
    [X.inner, Z.wing],
    [X.middle, Z.wing],
    [X.middle, Z.middle],
  ]);
const courts = (d = 0) =>
  [-1, 1].map((s) => {
    const [a, b] = COURTS.x.map((x, i) => s * (x + (i ? d : -d))).sort((p, q) => p - q);
    return rect(a, b, COURTS.z[0] - d, COURTS.z[1] + d);
  });
/** The ring moved out by d; all its edges are axis-aligned or not, corners stay sharp. */
function grow(points, d) {
  const r = outwardRing(points);
  const n = r.length;
  const edge = r.map((a, i) => {
    const b = r[(i + 1) % n];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    return { t, p: [a[0] - t[1] * d, a[1] + t[0] * d] };
  });
  return r.map((_, i) => {
    const [e, f] = [edge[(i + n - 1) % n], edge[i]];
    const k = e.t[0] * f.t[1] - e.t[1] * f.t[0];
    const s = ((f.p[0] - e.p[0]) * f.t[1] - (f.p[1] - e.p[1]) * f.t[0]) / k;
    return [e.p[0] + e.t[0] * s, e.p[1] + e.t[1] * s];
  });
}
const flat = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

/** A strip fixed to a wall: front, top, and on request its underside; the ends only close up. */
function ledge(out, slot, F, u0, u1, y0, y1, d, color, { ends = true, under = false } = {}) {
  flat(out, slot, F, u0, u1, y0, y1, d, color);
  quad4(out, slot, F.P(u0, y1, d), F.P(u1, y1, d), F.P(u1, y1, 0), F.P(u0, y1, 0), color);
  if (under)
    quad4(out, slot, F.P(u0, y0, 0), F.P(u1, y0, 0), F.P(u1, y0, d), F.P(u0, y0, d), color);
  if (!ends) return;
  quad4(out, slot, F.P(u0, y0, 0), F.P(u0, y0, d), F.P(u0, y1, d), F.P(u0, y1, 0), color);
  quad4(out, slot, F.P(u1, y0, d), F.P(u1, y0, 0), F.P(u1, y1, 0), F.P(u1, y1, d), color);
}
/** Rail, foot and turned balusters between two points of a wall frame. */
function balustrade(out, F, u0, u1, y0, d, level, h = 0.92) {
  if (level < 3) {
    fbox(out, 'trim', F, u0, u1, y0, y0 + h, d - 0.2, d, C.trim);
    return;
  }
  fbox(out, 'trim', F, u0, u1, y0, y0 + 0.16, d - 0.22, d, C.trim);
  fbox(out, 'trim', F, u0, u1, y0 + h - 0.16, y0 + h, d - 0.24, d + 0.02, C.trim, { bottom: true });
  const n = Math.max(2, Math.round((u1 - u0) / 0.4));
  for (let i = 0; i < n; i++) {
    const u = u0 + ((i + 0.5) * (u1 - u0)) / n;
    const [a, b] = [y0 + 0.16, y0 + h - 0.16];
    const p = [
      [-0.09, -0.17],
      [0.09, -0.17],
      [0, -0.03],
    ];
    for (let k = 0; k < 3; k++) {
      const [[m, e], [q, g]] = [p[k], p[(k + 1) % 3]];
      quad4(
        out,
        'trim',
        F.P(u + m, a, d + e),
        F.P(u + q, a, d + g),
        F.P(u + q, b, d + g),
        F.P(u + m, b, d + e),
        C.trim,
      );
    }
  }
}
/** Little pediment over a window. */
function hood(out, F, u, y, w, h, d, level) {
  const [a, b, c] = [
    [u - w, y],
    [u + w, y],
    [u, y + h],
  ];
  tri(out, 'trim', F.P(...a, d), F.P(...b, d), F.P(...c, d), C.trim);
  if (level < 2) return;
  for (const [p, q] of [
    [c, a],
    [b, c],
  ])
    quad4(out, 'trim', F.P(...p, 0), F.P(...q, 0), F.P(...q, d), F.P(...p, d), C.trim);
  fbox(out, 'trim', F, u - w, u + w, y - 0.16, y, 0, d - 0.04, C.trim, { bottom: true });
}
function pane(out, F, u, w, y0, y1, level) {
  flat(out, 'glass', F, u - w / 2, u + w / 2, y0, y1, 0.05, C.pane);
  if (level < 2) return;
  if (level < 3) {
    const [a, b] = [u - w / 2, u + w / 2];
    flat(out, 'trim', F, a - 0.2, a, y0 - 0.05, y1 + 0.2, 0.09, C.trim);
    flat(out, 'trim', F, b, b + 0.2, y0 - 0.05, y1 + 0.2, 0.09, C.trim);
    flat(out, 'trim', F, a, b, y1, y1 + 0.2, 0.09, C.trim);
    return;
  }
  for (const e of [-1, 1]) {
    const [a, b] = [u + (e * w) / 2, u + e * (w / 2 + 0.2)].sort((p, q) => p - q);
    ledge(out, 'trim', F, a, b, y0 - 0.05, y1 + 0.2, 0.12, C.trim);
  }
  ledge(out, 'trim', F, u - w / 2, u + w / 2, y1, y1 + 0.2, 0.12, C.trim, {
    ends: false,
    under: true,
  });
  const m = y0 + (y1 - y0) * 0.62;
  flat(out, 'trim', F, u - 0.04, u + 0.04, y0, y1, 0.09, C.shade);
  flat(out, 'trim', F, u - w / 2, u + w / 2, m, m + 0.07, 0.09, C.shade);
}
/** One bay: tall window with balcony and pediment above a square window with a straight hood. */
function bay(out, F, u, level, { balcony = true } = {}) {
  pane(out, F, u, 1.24, balcony ? FLOOR : 4.98, 7, level);
  pane(out, F, u, 1.24, 0.66, 2.57, level);
  if (!level) return;
  hood(out, F, u, 7.5, 1.05, 0.6, 0.34, level);
  if (level < 2) {
    flat(out, 'trim', F, u - 1.2, u + 1.2, 2.95, 3.2, 0.2, C.trim);
    if (balcony)
      ledge(out, 'trim', F, u - 1.18, u + 1.18, 3.72, 4.87, 0.8, C.trim, { under: true });
    return;
  }
  ledge(out, 'trim', F, u - 1.2, u + 1.2, 2.95, 3.2, 0.3, C.trim, { under: true });
  ledge(out, 'trim', F, u - 0.85, u + 0.85, 0.42, 0.62, 0.18, C.trim);
  if (!balcony) return;
  ledge(out, 'trim', F, u - 1.18, u + 1.18, 3.72, FLOOR, 0.8, C.trim, { under: true });
  balustrade(out, F, u - 1.15, u + 1.15, FLOOR, 0.78, level);
  if (level < 3) return;
  for (const e of [-1, 1]) {
    fbox(out, 'trim', F, u + e * 1.06 - 0.09, u + e * 1.06 + 0.09, FLOOR, 4.87, 0, 0.6, C.trim);
    ledge(out, 'trim', F, u + e * 0.8 - 0.13, u + e * 0.8 + 0.13, 3.35, 3.72, 0.5, C.trim, {
      under: true,
    });
  }
}
function pilaster(out, F, u, level) {
  if (!level) return;
  if (level < 2) {
    flat(out, 'trim', F, u - 0.36, u + 0.36, PLINTH, 8, 0.14, C.trim);
    return;
  }
  ledge(out, 'trim', F, u - 0.36, u + 0.36, PLINTH, 7.3, 0.14, C.wall);
  if (level < 3) {
    ledge(out, 'trim', F, u - 0.44, u + 0.44, 7.35, 8, 0.24, C.trim, { under: true });
    return;
  }
  ledge(out, 'trim', F, u - 0.42, u + 0.42, PLINTH, 0.12, 0.2, C.trim);
  ledge(out, 'trim', F, u - 0.34, u + 0.34, 7.3, 7.62, 0.2, C.trim, { under: true });
  ledge(out, 'trim', F, u - 0.46, u + 0.46, 7.62, 8, 0.26, C.trim, { under: true });
  for (const e of [-0.2, 0, 0.2])
    flat(out, 'trim', F, u + e - 0.045, u + e + 0.045, 0.4, 7.1, 0.18, C.shade);
}
/** Windows of the stone ground storey. */
const cellar = (out, F, u, level, w = 1.2) => {
  if (!level) return;
  flat(out, 'glass', F, u - w / 2, u + w / 2, -2.3, -1.05, 0.2, C.pane);
  if (level > 1)
    fbox(out, 'base', F, u - w / 2 - 0.1, u + w / 2 + 0.1, -2.45, -2.3, 0.1, 0.27, C.base);
};

/** Round column of the giant order, with a leafy capital under a square slab. */
function column(out, x, z, y0, y1, r, level) {
  if (level < 2) {
    lathe(
      out,
      'trim',
      [x, z],
      [
        [y0, r, r],
        [y1 - 0.7, r * 0.88, r * 0.88],
        [y1, r * 1.4, r * 1.4],
      ],
      level ? 6 : 4,
      C.trim,
      {
        capTop: false,
        rotation: Math.PI / 4,
      },
    );
    return;
  }
  const c = [x, z];
  const top = y1 - 0.9;
  if (level < 3) {
    const at = (y, k) => [y, r * k, r * k];
    const cut = [
      at(y0, 1.3),
      at(y0 + 0.35, 1.05),
      at(top, 0.86),
      at(top + 0.4, 1.1),
      at(y1 - 0.15, 1.4),
    ];
    lathe(out, 'trim', c, cut, 10, C.trim, { capTop: false });
    const s = r * 1.42;
    extrude(out, 'trim', rect(x - s, x + s, z - s, z + s), y1 - 0.18, y1, C.trim, { bottom: true });
    return;
  }
  extrude(
    out,
    'trim',
    rect(x - r * 1.4, x + r * 1.4, z - r * 1.4, z + r * 1.4),
    y0,
    y0 + 0.16,
    C.trim,
  );
  const at = (y, k) => [y, r * k, r * k];
  lathe(
    out,
    'trim',
    c,
    [at(y0 + 0.16, 1.32), at(y0 + 0.28, 1.32), at(y0 + 0.36, 1.05), at(y0 + 2.8, 1), at(top, 0.86)],
    14,
    C.trim,
    { capTop: false },
  );
  lathe(
    out,
    'trim',
    c,
    [
      at(top, 0.98),
      at(top + 0.08, 0.98),
      at(top + 0.1, 0.9),
      at(top + 0.36, 1.16),
      at(top + 0.4, 0.95),
      at(top + 0.74, 1.42),
    ],
    12,
    C.trim,
    { capBottom: true },
  );
  const s = r * 1.42;
  extrude(out, 'trim', rect(x - s, x + s, z - s, z + s), y1 - 0.18, y1, C.trim, { bottom: true });
  for (const [i, j] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]) {
    const [a, b] = [x + i * s * 0.86, z + j * s * 0.86];
    extrude(
      out,
      'trim',
      rect(a - 0.09, a + 0.09, b - 0.09, b + 0.09),
      y1 - 0.5,
      y1 - 0.17,
      C.trim,
      {
        bottom: true,
      },
    );
  }
}

function body(out, level) {
  const ring = outline();
  const inner = outline(Z.gallery);
  const holes = level > 1 ? courts(COURTS.deep) : courts();
  const wells = courts();
  extrude(out, 'base', grow(ring, 0.15), FOOT, PLINTH, C.base, { holes });
  extrude(out, 'wall', level ? inner : ring, PLINTH, level ? CEILING : PARAPET, C.wall, {
    holes,
    topSlot: 'roof',
    topColor: C.roof,
  });
  if (level) {
    extrude(out, 'wall', ring, CEILING, ROOF, C.wall, {
      holes: wells,
      bottom: true,
      topSlot: 'roof',
      topColor: C.roof,
    });
    extrude(out, 'trim', grow(ring, 0.5), ...CORNICE, C.trim, { holes: wells, bottom: true });
    if (level > 2) {
      extrude(out, 'trim', grow(ring, 0.2), CORNICE[0] - 0.22, CORNICE[0], C.trim, {
        holes: wells,
        bottom: true,
      });
      extrude(out, 'trim', grow(ring, 0.12), 8.4, 8.55, C.trim, { holes: wells, bottom: true });
    }
  }
  if (!level) return;
  // Solid parapet; the end pavilions and the middle stand a little higher.
  const r = outwardRing(ring);
  for (let i = 0; i < r.length; i++) {
    const [a, b] = [r[i], r[(i + 1) % r.length]];
    const F = facade(a, [b[0] - a[0], b[1] - a[1]]);
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const wing = Math.abs(a[1] - b[1]) < 0.01 && (a[1] === Z.wing || a[1] === Z.rearWing);
    const recess = Math.abs(a[0]) === X.side && a[0] === b[0];
    const rear = a[1] === Z.rearMiddle && b[1] === Z.rearMiddle;
    const y = wing || recess ? PARAPET : rear ? 12.65 : PAVILION;
    fbox(out, 'wall', F, 0, L, ROOF, y, -0.45, 0, C.wall);
    if (level < 3) continue;
    fbox(out, 'trim', F, -0.06, L + 0.06, y, y + 0.09, -0.5, 0.08, C.trim, { bottom: true });
    if (L < 5) continue;
    const n = Math.round(L / BAY);
    for (let k = 1; k < n; k++)
      ledge(out, 'trim', F, (k * L) / n - 0.2, (k * L) / n + 0.2, CORNICE[1], y, 0.07, C.wall);
    if (!wing)
      for (let k = 0; k < n; k++)
        flat(
          out,
          'trim',
          F,
          (k * L) / n + 0.5,
          ((k + 1) * L) / n - 0.5,
          y - 0.9,
          y - 0.45,
          0.05,
          C.shade,
        );
  }
  court(out, level);
}

/** Two storeys of open galleries round each court, over a ground storey on piers. */
function court(out, level) {
  for (const [i, well] of courts().entries()) {
    const [x0, x1] = [well[0][0], well[1][0]];
    const [z0, z1] = COURTS.z;
    const deep = COURTS.deep;
    extrude(out, 'marble', grow(well, level > 1 ? deep + 0.1 : 0.1), COURT - 0.3, COURT, C.paving);
    if (level > 1)
      for (const y of [PLINTH - 0.3, FLOOR - 0.3])
        extrude(out, 'wall', courts(deep)[i], y, y + 0.3, C.court, { holes: [well], bottom: true });
    // Faces that look into the court; depth behind them is negative.
    for (const [F, L] of [
      [facade([x0, z0], [1, 0]), x1 - x0],
      [facade([x1, z1], [-1, 0]), x1 - x0],
      [facade([x0, z1], [0, -1]), z1 - z0],
      [facade([x1, z0], [0, 1]), z1 - z0],
    ]) {
      const n = Math.round(L / 3.6);
      const w = L / n;
      if (level < 2) {
        for (const [a, b] of [
          [0.7, 3.5],
          [4.9, 7.9],
        ])
          for (let k = 0; k < n; k++)
            flat(out, 'glass', F, k * w + 0.2, (k + 1) * w - 0.2, a, b, 0.05, C.pane);
        continue;
      }
      for (let k = 0; k < n; k++) {
        const u = k * w;
        for (const [a, b] of [
          [PLINTH, FLOOR - 0.3],
          [FLOOR, CEILING],
        ]) {
          if (level > 2) fbox(out, 'trim', F, u - 0.24, u + 0.24, a, a + 0.95, -0.5, -0.02, C.trim);
          const [p, , q] = F.P(u, 0, -0.26);
          const [foot, head] = [level > 2 ? a + 0.95 : a, b];
          const shaft = [
            [foot, 0.2, 0.2],
            [head, 0.17, 0.17],
          ];
          lathe(out, 'trim', [p, q], shaft, level > 2 ? 8 : 5, C.trim, { capTop: false });
          fbox(out, 'trim', F, u + 0.24, u + w - 0.24, a, a + 0.9, -0.34, -0.14, C.court);
          flat(out, 'glass', F, u + w / 2 - 0.6, u + w / 2 + 0.6, a, a + 2.5, 0.06 - deep, C.pane);
        }
        fbox(out, 'wall', F, u - 0.3, u + 0.3, COURT, PLINTH - 0.3, -0.6, -0.02, C.court);
        for (let m = 0; level > 2 && m < 4; m++) {
          const v = u + ((m + 0.5) * w) / 4;
          fbox(out, 'trim', F, v - 0.14, v + 0.14, ROOF, ROOF + 0.45, -0.16, 0, C.trim);
        }
      }
      fbox(out, 'trim', F, 0, L, ...CORNICE, 0, 0.3, C.trim, { bottom: true });
    }
  }
}

/** Front of an end pavilion: rusticated piers, three giant columns, galleries on two floors. */
function pavilion(out, s, level) {
  const F = facade([s > 0 ? X.inner : -X.outer, Z.pavilion], [1, 0]);
  const u = (x) => (s > 0 ? x - X.inner : X.outer - x);
  if (!level) {
    for (const [a, b] of [
      [0.7, 3.6],
      [5, 8],
    ])
      flat(out, 'glass', F, ...[u(36.25), u(50.7)].sort((p, q) => p - q), a, b, 0.05, C.shadow);
    for (const x of [39.5, 43.4, 47.3])
      flat(out, 'trim', F, u(x) - 0.4, u(x) + 0.4, 0, CEILING, 0.2, C.trim);
    return;
  }
  const span = (a, b) => [u(a), u(b)].sort((p, q) => p - q);
  const deep = Z.pavilion - Z.gallery;
  const back = facade([s > 0 ? X.inner : -X.outer, Z.gallery], [1, 0]);
  const [i0, i1] = span(X.inner, 36.25);
  const [o0, o1] = span(50.7, X.outer);
  fbox(out, 'wall', F, i0, i1, PLINTH, CEILING, -deep, 0, C.wall);
  fbox(out, 'wall', F, o0, o1, PLINTH, CEILING, -1.5, 0, C.wall);
  // The outer end wall with its tall openings.
  const [e0, e1] = span(X.outer - 0.6, X.outer);
  fbox(out, 'wall', F, e0, e1, PLINTH, CEILING, -deep, -3.1, C.wall);
  fbox(out, 'wall', F, e0, e1, 7.2, CEILING, -3.1, -1.5, C.wall, { bottom: true });
  fbox(out, 'wall', F, e0, e1, FLOOR - 0.95, FLOOR, -3.1, -1.5, C.wall, { bottom: true });
  const [g0, g1] = span(36.25, 50.7);
  const [w0, w1] = [Math.min(g0, e0), Math.max(g1, e1)];
  fbox(out, 'trim', F, w0, w1, FLOOR - 0.3, FLOOR, -deep, -0.06, C.trim, { bottom: true });
  const posts = [39.5, 43.4, 47.3];
  for (const x of posts) {
    const [a, b] = [u(x) - 0.55, u(x) + 0.55];
    fbox(out, 'base', F, a - 0.1, b + 0.1, FOOT, PLINTH, 0, 0.35, C.base);
    fbox(out, 'trim', F, a, b, PLINTH, 0.7, -0.75, 0.3, C.wall);
    column(out, s * x, Z.pavilion - 0.22, 0.7, CEILING, 0.4, level);
  }
  const edges = [36.25, ...posts, 50.7];
  for (let k = 0; k + 1 < edges.length; k++) {
    const [a, b] = span(edges[k] + (k ? 0.55 : 0), edges[k + 1] - (k < 3 ? 0.55 : 0));
    balustrade(out, F, a, b, PLINTH, -0.1, level, 0.85);
    balustrade(out, F, a, b, FLOOR, -0.1, level, 1.02);
    const m = (a + b) / 2;
    cellar(out, F, m, level, 1.5);
    pane(out, back, m, 1.3, FLOOR, 7, level);
    pane(out, back, m, 1.3, 0.4, 2.57, level);
    if (level > 1) {
      hood(out, back, m, 7.42, 1.05, 0.5, 0.3, level);
      fbox(out, 'trim', back, m - 1.1, m + 1.1, 2.9, 3.12, 0, 0.25, C.trim);
    }
  }
  if (level < 3) return;
  const lines = (G, a, b) => {
    for (let y = 0.35; y < CEILING; y += 0.52)
      flat(out, 'trim', G, a, b, y, y + 0.06, 0.04, C.shade);
  };
  lines(F, i0, i1);
  lines(F, o0, o1);
  const inside =
    s > 0 ? facade([X.inner, Z.wing], [0, 1]) : facade([-X.inner, Z.pavilion], [0, -1]);
  lines(inside, 0.05, Z.pavilion - Z.wing);
}

function walls(out, level) {
  for (const s of [-1, 1]) {
    // South front of the wing: six bays between pilasters.
    const S = facade([s > 0 ? X.middle : -X.inner, Z.wing], [1, 0]);
    const u = (x) => (s > 0 ? x - X.middle : X.inner - x);
    for (let k = 0; k < 6; k++) {
      const x = FIRST + k * BAY;
      bay(out, S, u(Math.max(x, X.middle + 1.25)), level);
      if (k) cellar(out, S, u(x), level);
      pilaster(out, S, u(k < 5 ? x + BAY / 2 : 33.55), level);
    }
    pavilion(out, s, level);
    // Outer side: four bays, five set back, four bays.
    const side = (z0, z1, x, n, from) => {
      const F = s > 0 ? facade([x, z1], [0, -1]) : facade([-x, z0], [0, 1]);
      const at = (z) => (s > 0 ? z1 - z : z - z0);
      for (let k = 0; k < n; k++) {
        const z = z0 + ((k + 0.5) * (from - z0)) / n;
        bay(out, F, at(z), level);
        cellar(out, F, at(z), level);
        if (k) pilaster(out, F, at(z0 + (k * (from - z0)) / n), level);
      }
    };
    side(SIDE[1], Z.pavilion, X.outer, 4, Z.gallery);
    side(...SIDE, X.side, 5, SIDE[1]);
    side(Z.rearPavilion, SIDE[0], X.outer, 4, SIDE[0]);
    // Rear: end pavilion, wing with an arcade on the upper floor.
    const R = facade([s > 0 ? X.outer : -X.rearInner, Z.rearPavilion], [-1, 0]);
    const w = X.outer - X.rearInner;
    for (let k = 0; k < 4; k++) {
      bay(out, R, ((k + 0.5) * w) / 4, level);
      cellar(out, R, ((k + 0.5) * w) / 4, level);
      if (k) pilaster(out, R, (k * w) / 4, level);
    }
    const W = facade([s > 0 ? X.rearInner : -X.rearMiddle, Z.rearWing], [-1, 0]);
    const v = (x) => (s > 0 ? X.rearInner - x : x - X.rearMiddle);
    for (const x of [8.4, 12.4]) {
      bay(out, W, v(x), level, { balcony: false });
      pilaster(out, W, v(x + 2), level);
    }
    arcade(out, W, v, level);
  }
  // Middle of the rear: four windows between pilasters, two of them close together.
  const M = facade([X.rearMiddle, Z.rearMiddle], [-1, 0]);
  for (const x of [-4, -1.05, 1.05, 4]) bay(out, M, X.rearMiddle - x, level, { balcony: false });
  for (const x of [-5.75, -2.5, 2.5, 5.75]) pilaster(out, M, X.rearMiddle - x, level);
  flat(out, 'glass', M, X.rearMiddle - 1.3, X.rearMiddle + 1.3, FOOT + 3, -0.9, 0.2, C.pane);
  if (level > 1) {
    arms(out, M, X.rearMiddle, 11.2, 1.1, C.shade);
    // The parapet swells up behind the arms.
    fbox(out, 'wall', M, X.rearMiddle - 2.2, X.rearMiddle + 2.2, 12.6, 13, -0.42, 0.04, C.wall);
    fbox(out, 'wall', M, X.rearMiddle - 1.4, X.rearMiddle + 1.4, 12.9, 13.25, -0.4, 0.06, C.wall);
  }
}
function arcade(out, W, v, level) {
  const n = 12;
  const [a, b] = [v(15.6), v(34)].sort((p, q) => p - q);
  const step = (b - a) / n;
  if (!level) {
    flat(out, 'glass', W, a, b, 4.9, 7.3, 0.05, C.pane);
    return;
  }
  for (let k = 0; k < n; k++) {
    const u = a + (k + 0.5) * step;
    const half = step / 2 - 0.2;
    const head = roundArch(half, level > 1 ? 8 : 4).map(([x, y]) => W.P(u + x, 6.7 + y, 0.05));
    fan(
      out,
      'glass',
      [W.P(u - half, 4.85, 0.05), W.P(u + half, 4.85, 0.05), ...head.slice().reverse()],
      C.pane,
    );
    if (level > 1) {
      fbox(out, 'trim', W, u + step / 2 - 0.14, u + step / 2 + 0.14, FLOOR, 6.75, 0, 0.16, C.trim);
      flat(out, 'trim', W, u - half, u + half, 4.05, 4.75, 0.05, C.shade);
    }
    if (k % 2) {
      pane(out, W, u, 1.24, 0.66, 2.57, level);
      cellar(out, W, u, level, 2);
    }
  }
  fbox(out, 'trim', W, a, b, 3.72, FLOOR, 0, 0.22, C.trim, { bottom: true });
  fbox(out, 'trim', W, a, b, 4.75, 4.9, 0, 0.18, C.trim, { bottom: true });
}
/** Relief of the arms: an oval wreath with a shield. */
function arms(out, F, u, y, r, color) {
  const oval = (k, d) =>
    Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return F.P(u + r * k * Math.cos(a), y + r * 1.12 * k * Math.sin(a), d);
    });
  const [p, q] = [oval(1, 0), oval(0.92, 0.16)];
  for (let i = 0; i < 12; i++)
    quad4(out, 'glass', p[i], p[(i + 1) % 12], q[(i + 1) % 12], q[i], color);
  fan(out, 'glass', q, color);
  fbox(out, 'glass', F, u - r * 0.42, u + r * 0.42, y - r * 0.55, y + r * 0.5, 0.16, 0.26, C.shade);
}

function porch(out, level) {
  const W = facade([-X.middle, Z.middle], [1, 0]);
  const u = (x) => x + X.middle;
  const front = 34.9;
  // A drive passes below the porch, open at both ends; the wall under the steps closes it to the south.
  extrude(out, 'base', rect(-X.middle, X.middle, Z.middle, front), -0.6, -0.16, C.base, {
    bottom: true,
  });
  extrude(out, 'base', rect(-X.middle, X.middle, front - 0.7, front), FOOT, -0.6, C.base);
  extrude(
    out,
    'marble',
    rect(-X.middle - 0.1, X.middle + 0.1, Z.middle, front + 0.1),
    -0.16,
    0,
    C.marble,
  );
  const xs = [2.68, 3.99, 7.98, 9.29];
  for (const s of [-1, 1]) for (const x of xs) column(out, s * x, 33.55, 0, 8.28, 0.37, level);
  extrude(out, 'trim', rect(-9.85, 9.85, Z.middle, 34), 8.28, 9.45, C.trim, { bottom: true });
  extrude(out, 'trim', rect(-10.3, 10.3, Z.middle, 34.5), 9.45, 9.8, C.trim, { bottom: true });
  pediment(out, level);
  for (const s of [-1, 1]) {
    pane(out, W, u(s * 5.7), 1.4, FLOOR, 6.9, level);
    pane(out, W, u(s * 5.7), 1.4, 0, 2.55, level);
    pane(out, W, u(s * 1.54), 1.5, 0, 2.95, level);
    if (level) {
      hood(out, W, u(s * 5.7), 7.4, 1.05, 0.55, 0.34, level);
      fbox(out, 'trim', W, u(s * 5.7) - 1.2, u(s * 5.7) + 1.2, 3.72, FLOOR, 0, 0.8, C.trim, {
        bottom: true,
      });
      balustrade(out, W, u(s * 5.7) - 1.15, u(s * 5.7) + 1.15, FLOOR, 0.78, level);
    }
    if (level > 1) {
      fbox(out, 'trim', W, u(s * 5.7) - 1.2, u(s * 5.7) + 1.2, 2.95, 3.2, 0, 0.3, C.trim, {
        bottom: true,
      });
      // Fanlight and pilasters of the main doorway, half a pediment on each side.
      const head = roundArch(0.95, 8).map(([x, y]) => W.P(u(s * 1.54) + x, 3.5 + y, 0.13));
      fan(
        out,
        'trim',
        [W.P(u(s * 1.54) - 0.95, 3.2, 0.13), W.P(u(s * 1.54) + 0.95, 3.2, 0.13), ...head.reverse()],
        C.shade,
      );
      fbox(out, 'trim', W, u(s * 3.35) - 0.26, u(s * 3.35) + 0.26, 0, 5.1, 0, 0.42, C.trim);
      fbox(out, 'trim', W, u(s * 2.62) - 0.2, u(s * 2.62) + 0.2, 0, 5.1, 0, 0.25, C.trim);
      const F = W;
      const p = [u(s * 3.75), u(s * 1.45)];
      const low = [5.6, 6.95];
      const face = [
        F.P(p[0], low[0], 0.5),
        F.P(p[1], low[0], 0.5),
        F.P(p[1], low[1], 0.5),
        F.P(p[0], low[0] + 0.2, 0.5),
      ];
      const rear = [
        F.P(p[0], low[0], 0),
        F.P(p[1], low[0], 0),
        F.P(p[1], low[1], 0),
        F.P(p[0], low[0] + 0.2, 0),
      ];
      quad4(out, 'trim', ...face, C.trim);
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4;
        quad4(out, 'trim', rear[i], rear[j], face[j], face[i], C.trim);
      }
    }
  }
  if (level > 1) {
    fbox(out, 'trim', W, u(-3.75), u(3.75), 5.1, 5.6, 0, 0.45, C.trim, { bottom: true });
    arms(out, W, u(0), 6.95, 1.14, C.bronze);
  }
  steps(out, level, front);
}
/** Low gable with figures in relief under a red roof. */
function pediment(out, level) {
  const [e, y0, y1] = [10.3, 9.8, 13.25];
  const [za, zb] = [27, 34.5];
  tri(out, 'trim', [-e, y0, 34], [e, y0, 34], [0, y1, 34], C.wall);
  tri(out, 'wall', [-e, y0, za], [e, y0, za], [0, y1, za], C.wall);
  for (const s of [-1, 1]) {
    // Points are listed for the west half; the east half is its mirror image.
    const face = (slot, points, color) =>
      quad4(out, slot, ...(s < 0 ? points : points.slice().reverse()), color);
    const eave = (y, z) => [s * e, y, z];
    const ridge = (y, z) => [0, y, z];
    const top = [eave(y0 + 0.08, za), eave(y0 + 0.08, zb), ridge(y1, zb), ridge(y1, za)];
    const low = top.map(([x, y, z]) => [x, y - 0.16, z]);
    face('tile', top, C.tile);
    if (level > 1) {
      quad4(out, 'tile', ...low.slice().reverse(), C.tile);
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4;
        quad4(out, 'tile', low[i], low[j], top[j], top[i], C.tile);
      }
    }
    if (!level) continue;
    // Raking cornice.
    const t = 0.42;
    face(
      'trim',
      [eave(y0, zb), [s * (e - 1.25), y0, zb], ridge(y1 - t, zb), ridge(y1, zb)],
      C.trim,
    );
    face(
      'trim',
      [[s * (e - 1.25), y0, zb], [s * (e - 1.25), y0, 34], ridge(y1 - t, 34), ridge(y1 - t, zb)],
      C.trim,
    );
  }
  if (level < 2) return;
  const fine = level > 2;
  const H = [0.55, 0.8, 1.05, 1.4, 1.35, 1.7, 1.5, 2.15, 1.55, 1.75, 1.4, 1.45, 1.1, 0.8, 0.5];
  H.forEach((h, i) => {
    const x = (i - 7) * 0.76;
    const r = 0.42 + (i % 3) * 0.07;
    lathe(
      out,
      'trim',
      [x, 34.08],
      fine
        ? [
            [y0, r, 0.24],
            [y0 + h * 0.5, r * 0.8, 0.26],
            [y0 + h * 0.72, r * 0.7, 0.24],
            [y0 + h * 0.8, 0.12, 0.12],
            [y0 + h * 0.88, 0.17, 0.18],
            [y0 + h, 0.08, 0.1],
          ]
        : [
            [y0, r, 0.24],
            [y0 + h * 0.74, r * 0.85, 0.24],
            [y0 + h, 0.1, 0.12],
          ],
      fine ? 7 : 5,
      C.trim,
    );
  });
}
/** Marble steps to the garden between sloping cheeks, with a bronze lion on each side. */
function steps(out, level, front) {
  const [bottom, run] = [-3.3, 6.4];
  const n = level > 2 ? 20 : level > 1 ? 13 : level ? 6 : 2;
  const half = 9.4;
  for (let i = 1; i <= n; i++) {
    const [z0, z1] = [front + ((i - 1) * run) / n, front + (i * run) / n];
    const y = (bottom * i) / n;
    quad4(out, 'marble', [-half, y, z0], [half, y, z0], [half, y, z1], [-half, y, z1], C.marble);
    const foot = i === n ? FOOT : (bottom * (i + 1)) / n;
    quad4(
      out,
      'marble',
      [-half, foot, z1],
      [half, foot, z1],
      [half, y, z1],
      [-half, y, z1],
      C.marble,
    );
  }
  for (const s of [-1, 1]) {
    const [x0, x1] = [s * half, s * (half + 1.3)];
    const a = [front, 0.25];
    const b = [front + run, bottom + 0.35];
    const end = front + run + 0.9;
    for (const x of [x0, x1]) {
      quad4(
        out,
        'base',
        [x, FOOT, a[0]],
        [x, FOOT, b[0]],
        [x, b[1], b[0]],
        [x, a[1], a[0]],
        C.base,
      );
      quad4(out, 'base', [x, FOOT, b[0]], [x, FOOT, end], [x, b[1], end], [x, b[1], b[0]], C.base);
    }
    quad4(
      out,
      'base',
      [x0, a[1], a[0]],
      [x1, a[1], a[0]],
      [x1, b[1], b[0]],
      [x0, b[1], b[0]],
      C.base,
    );
    quad4(
      out,
      'base',
      [x0, b[1], b[0]],
      [x1, b[1], b[0]],
      [x1, b[1], end],
      [x0, b[1], end],
      C.base,
    );
    quad4(out, 'base', [x0, FOOT, end], [x1, FOOT, end], [x1, b[1], end], [x0, b[1], end], C.base);
    quad4(
      out,
      'base',
      [x0, 0, front],
      [x1, 0, front],
      [x1, a[1], front],
      [x0, a[1], front],
      C.base,
    );
    if (level > 2) lion(out, s * (half + 2.4), front + run + 0.4, bottom);
  }
}
function lion(out, x, z, ground) {
  extrude(out, 'base', rect(x - 0.7, x + 0.7, z - 1.7, z + 1.7), FOOT, ground + 0.95, C.base);
  const y = ground + 0.95;
  const box = (x0, x1, z0, z1, a, b) =>
    extrude(out, 'glass', rect(x + x0, x + x1, z + z0, z + z1), a, b, C.bronze);
  box(-0.4, 0.4, -1.4, 0.5, y, y + 0.55);
  box(-0.48, 0.48, -1.35, -0.7, y, y + 0.68);
  for (const e of [-0.32, 0.32]) box(e - 0.11, e + 0.11, 0.4, 1.35, y, y + 0.2);
  lathe(
    out,
    'glass',
    [x, z + 0.55],
    [
      [y + 0.1, 0.38, 0.3],
      [y + 0.8, 0.46, 0.42],
      [y + 1.25, 0.42, 0.4],
      [y + 1.5, 0.15, 0.15],
    ],
    8,
    C.bronze,
  );
  box(-0.17, 0.17, 0.85, 1.18, y + 0.85, y + 1.15);
}

const PROFILE = [
  [19.3, 5.74],
  [20.2, 5.62],
  [21.1, 5.35],
  [21.8, 5.07],
  [22.47, 4.7],
  [23.3, 4.13],
  [24.1, 3.38],
  [24.75, 2.5],
  [25.2, 1.62],
  [25.47, 1.1],
];
function dome(out, level) {
  const [cx, cz] = DOME;
  const sides = level > 1 ? 32 : level ? 16 : 10;
  const rot = Math.PI / sides;
  const ring = (y, r) => [y, r, r];
  const turn = (slot, layers, color, o = {}) =>
    lathe(
      out,
      slot,
      DOME,
      layers.map(([y, r]) => ring(y, r)),
      sides,
      color,
      { rotation: rot, ...o },
    );
  const at = (a, r, y) => [cx + r * Math.sin(a), y, cz + r * Math.cos(a)];
  if (!level) {
    turn(
      'wall',
      [
        [ROOF - 0.1, 6.3],
        [18.5, 6.3],
      ],
      C.wall,
    );
    turn(
      'dome',
      PROFILE.filter((_, i) => i % 3 === 0),
      C.dome,
    );
    turn(
      'trim',
      [
        [25.3, 1],
        [27.5, 1],
        [28.7, 0.3],
      ],
      C.trim,
    );
    return;
  }
  turn(
    'trim',
    [
      [ROOF - 0.1, 6.75],
      [13, 6.75],
    ],
    C.wall,
  );
  turn(
    'trim',
    [
      [13, 6.5],
      [13.7, 6.5],
    ],
    C.trim,
  );
  turn(
    'wall',
    [
      [13.7, 5.85],
      [17.5, 5.85],
    ],
    C.wall,
    { capTop: false },
  );
  turn(
    'trim',
    [
      [17.35, 6.02],
      [18.1, 6.02],
    ],
    C.trim,
    { capBottom: true },
  );
  turn(
    'trim',
    [
      [18.1, 6.45],
      [18.5, 6.62],
    ],
    C.trim,
    { capBottom: true },
  );
  turn(
    'trim',
    [
      [18.5, 5.95],
      [19.35, 5.95],
    ],
    C.trim,
  );
  turn('dome', PROFILE, C.dome);
  for (let k = 0; k < RIBS; k++) {
    const a = (k / RIBS) * Math.PI * 2;
    const m = a + Math.PI / RIBS;
    // Window between two half columns.
    const F = facade(
      [cx + 5.83 * Math.sin(m) - 1.15 * Math.cos(m), cz + 5.83 * Math.cos(m) + 1.15 * Math.sin(m)],
      [Math.cos(m), -Math.sin(m)],
    );
    flat(out, 'glass', F, 0.58, 1.72, 14.1, 16.75, 0.06, C.pane);
    if (level > 2) {
      for (const [p, q] of [
        [0.4, 0.58],
        [1.72, 1.9],
      ])
        fbox(out, 'trim', F, p, q, 13.9, 16.95, -0.1, 0.16, C.trim);
      fbox(out, 'trim', F, 0.58, 1.72, 16.75, 16.95, -0.1, 0.16, C.trim, { bottom: true });
      flat(out, 'trim', F, 1.11, 1.19, 14.1, 16.75, 0.1, C.shade);
      flat(out, 'trim', F, 0.58, 1.72, 15.85, 15.93, 0.1, C.shade);
    }
    const c = at(a, 6.18, 0);
    lathe(
      out,
      'trim',
      [c[0], c[2]],
      [
        [13.7, 0.3, 0.3],
        [17.35, 0.26, 0.26],
      ],
      level > 2 ? 8 : level > 1 ? 6 : 4,
      C.trim,
      { capTop: false },
    );
    if (level < 2) continue;
    const G = facade([cx + 5.9 * Math.sin(a), cz + 5.9 * Math.cos(a)], [Math.cos(a), -Math.sin(a)]);
    fbox(out, 'trim', G, -0.38, 0.38, 17, 17.35, 0, 0.68, C.trim, { bottom: true });
    fbox(out, 'trim', G, -0.36, 0.36, 17.35, 18.1, 0, 0.62, C.trim, { bottom: true });
    fbox(out, 'trim', G, -0.46, 0.46, 18.1, 18.54, 0, 0.92, C.trim, { bottom: true });
    const t = at(a, 6.25, 0);
    lathe(
      out,
      'trim',
      [t[0], t[2]],
      level > 2
        ? [
            [18.54, 0.2, 0.2],
            [18.95, 0.2, 0.2],
            [19.02, 0.1, 0.1],
            [19.25, 0.18, 0.18],
            [19.7, 0.02, 0.02],
          ]
        : [
            [18.54, 0.22, 0.22],
            [19.65, 0.05, 0.05],
          ],
      level > 2 ? 6 : 4,
      C.trim,
    );
    // Rib of the dome.
    for (let i = 0; i + 1 < PROFILE.length; i++) {
      const [p, q] = [PROFILE[i], PROFILE[i + 1]];
      const w = (r) => 0.05 + 0.022 * r;
      const e = (l, side, up) => {
        const r = l[1] + up;
        const b = at(a, r, l[0] + (up ? 0.03 : 0));
        return [b[0] + side * w(l[1]) * Math.cos(a), b[1], b[2] - side * w(l[1]) * Math.sin(a)];
      };
      quad4(out, 'dome', e(p, -1, 0.09), e(p, 1, 0.09), e(q, 1, 0.09), e(q, -1, 0.09), C.rib);
      if (level < 3) continue;
      quad4(out, 'dome', e(p, 1, -0.05), e(q, 1, -0.05), e(q, 1, 0.09), e(p, 1, 0.09), C.rib);
      quad4(out, 'dome', e(q, -1, -0.05), e(p, -1, -0.05), e(p, -1, 0.09), e(q, -1, 0.09), C.rib);
    }
  }
  // Eight round windows, a pair on each side of the building.
  for (let k = 0; k < 4; k++)
    for (const e of [-1, 1]) {
      const a = (k * Math.PI) / 2 + (e * Math.PI) / RIBS;
      const [y, r, tilt] = [20.4, 5.58, 0.24];
      const disc = (size, d, n) =>
        Array.from({ length: n }, (_, i) => {
          const b = (i / n) * Math.PI * 2;
          const [p, q] = [size * Math.cos(b), size * Math.sin(b)];
          const o = r + d - q * Math.sin(tilt);
          const c = at(a, o, y + d * Math.sin(tilt) + q * Math.cos(tilt));
          return [c[0] + p * Math.cos(a), c[1], c[2] - p * Math.sin(a)];
        });
      const n = level > 1 ? 12 : 8;
      if (level > 1) {
        const [p, q] = [disc(0.72, -0.05, n), disc(0.72, 0.16, n)];
        for (let i = 0; i < n; i++)
          quad4(out, 'trim', p[i], p[(i + 1) % n], q[(i + 1) % n], q[i], C.trim);
        fan(out, 'trim', q, C.trim);
      }
      fan(out, 'glass', disc(0.5, level > 1 ? 0.2 : 0.12, n), C.pane);
    }
  // Lantern.
  turn(
    'trim',
    [
      [25.3, 1.3],
      [25.75, 1.3],
    ],
    C.trim,
  );
  const s = level > 1 ? 16 : 8;
  lathe(out, 'glass', DOME, [ring(25.75, 0.72), ring(27.1, 0.72)], s, C.pane);
  for (let k = 0; k < 8; k++) {
    const c = at((k / 8) * Math.PI * 2, 0.95, 0);
    lathe(
      out,
      'trim',
      [c[0], c[2]],
      [
        [25.75, 0.15, 0.15],
        [27.1, 0.13, 0.13],
      ],
      level > 1 ? 6 : 3,
      C.trim,
      { capTop: false },
    );
  }
  lathe(out, 'trim', DOME, [ring(27.05, 1.02), ring(27.3, 1.18), ring(27.48, 1.18)], s, C.trim, {
    capBottom: true,
  });
  lathe(
    out,
    'dome',
    DOME,
    [ring(27.48, 1), ring(27.95, 0.94), ring(28.35, 0.72), ring(28.65, 0.36), ring(28.75, 0.1)],
    s,
    C.dome,
  );
  const F = facade([cx, cz], [1, 0]);
  fbox(out, 'glass', F, -0.05, 0.05, 28.7, 29.9, -0.05, 0.05, C.bronze);
  fbox(out, 'glass', F, -0.3, 0.3, 29.35, 29.45, -0.05, 0.05, C.bronze, { bottom: true });
}

function build(out, level) {
  body(out, level);
  walls(out, level);
  porch(out, level);
  dome(out, level);
}
const level = (n, maxTriangles) =>
  layered(
    outward((out) => build(out, n), { grade: 0, maxTriangles }),
    { over: ['roof', 'base', 'marble', 'wall', 'trim', 'glass'], grade: 0 },
  );
export const buildSkyline = level(0, 1000);
export const buildDistrict = level(1, 4000);
export const buildStreet = level(2, 16000);
export const buildMaster = level(3, 40000);
