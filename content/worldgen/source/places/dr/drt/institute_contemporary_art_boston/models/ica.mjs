/**
 * Institute of Contemporary Art, Boston: a long gallery box of channel glass that reaches 23 m
 * over the harbor walk, with a hung media room under it, a timber-faced wing at the east side and
 * a broad timber stair that rises from the walk to the glass theater. +Z is the harbor front
 * (north-north-west), +X the west side with the outer stair, and Y = 0 is the walk, 3.5 m above
 * sea level (NAVD 88).
 * Plan and heights follow the public 2021 lidar survey and OpenStreetMap way 117888922.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.16, roughness: 0.3 },
  curtain: { slot: 'wall', localRef: 'palette:#ffffff', metallic: 0.05, roughness: 0.5 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.26, roughness: 0.55 },
  timber: { slot: 'trim', graph: 'wood_plain', metallic: 0, roughness: 0.8 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.85 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', metallic: 0, roughness: 0.84 },
};

const plank = rgb('c6cdc0');
const plankLow = rgb('bac2b5');
const joint = rgb('a3aca2');
const harbor = ['bccdd0', 'aabfc4', '9ab0b6'].map(rgb);
const line = rgb('7f9297');
const fascia = rgb('858e98');
const rail = rgb('a9b0b2');
const coping = rgb('bfc3c3');
const clear = rgb('55696d');
const clearLit = rgb('6b7f82');
const mullion = rgb('a4b1b0');
const hall = rgb('7e5d47');
const soffit = rgb('a0846c');
const seat = rgb('93887a');
const seatB = rgb('857a6d');
const panelDark = rgb('5b5f62');
const deck = rgb('a7a7a2');
const plinth = rgb('b3afa4');
const light = rgb('c8c4b9');
const pane = rgb('8b999d');
const screen = rgb('807f7b');
const screenB = rgb('72716e');
const door = rgb('d9dcda');
const letter = rgb('6a706c');

/** Foundations reach below the lowest ground around the building. */
const BASE = -4;
const A = [-18.95, 29.98];
const B = [21.25, 27.78];
const C = [25.25, -26.32];
const D = [-19.05, -26.32];
const BOX = [A, B, C, D];
/** Underside, foot of the glass, middle rail, roof and parapet of the gallery box. */
const [UNDER, FOOT, RAIL, ROOF, TOP] = [12, 13.15, 17.25, 20.85, 21.3];
/** The walls below the box: east, harbor glass, west, land side. */
const [EAST, GLASS, WEST, LAND] = [-18.7, 5.4, 22.1, -25.6];
const LANDING = 4.7;

const range = (n) => Array.from({ length: n }, (_, i) => i);

/** Corner points of the box moved inward by `d`. */
function inset(ring, d) {
  return ring.map((p, i) => {
    const [a, b] = [ring[(i + 3) % 4], ring[(i + 1) % 4]];
    const unit = (q) => {
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      return [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
    };
    const [u, v] = [unit(a), unit(b)];
    const sine = Math.abs(u[0] * v[1] - u[1] * v[0]);
    return [p[0] + ((u[0] + v[0]) * d) / sine, p[1] + ((u[1] + v[1]) * d) / sine];
  });
}

/** The gallery box: metal floor edge, glass walls, joints and parapet. */
function gallery(out, d) {
  extrude(out, 'metal', inset(BOX, -0.12), UNDER, FOOT, fascia);
  const under = inset(BOX, 0.3).map(([x, z]) => [x, UNDER - 0.04, z]);
  quad4(out, 'timber', under[0], under[3], under[2], under[1], soffit);
  BOX.forEach((a, i) => {
    const F = wallFace(a, BOX[(i + 1) % 4]);
    const L = F.length;
    const wall = (y0, y1, color) =>
      quad4(out, i ? 'curtain' : 'glass', F.P(0, y0), F.P(L, y0), F.P(L, y1), F.P(0, y1), color);
    if (i === 0) {
      const rows = [FOOT, 15.75, 18.4, TOP - 0.3];
      for (const r of [0, 1, 2]) wall(rows[r], rows[r + 1], harbor[2 - r]);
      if (d.panes) {
        for (const k of range(d.panes - 1)) {
          const u = (L * (k + 1)) / d.panes;
          fbox(out, 'metal', F, u - 0.05, u + 0.05, FOOT, TOP - 0.3, -0.1, 0.07, line);
        }
        for (const y of rows.slice(1, 3))
          fbox(out, 'metal', F, 0.2, L - 0.2, y - 0.05, y + 0.05, -0.1, 0.11, line);
      }
    } else {
      wall(FOOT, RAIL, plankLow);
      wall(RAIL, TOP - 0.3, plank);
      fbox(out, 'metal', F, 0.1, L - 0.1, RAIL - 0.13, RAIL + 0.13, -0.1, 0.2, coping);
      if (d.planks)
        for (const k of range(d.planks - 1)) {
          const u = (L * (k + 1)) / d.planks;
          fbox(out, 'metal', F, u - 0.05, u + 0.05, FOOT, TOP - 0.3, -0.1, 0.05, joint);
        }
    }
  });
  if (d.panes)
    for (const [x, z] of [A, B])
      abox(out, 'metal', [x - 0.2, FOOT, z - 0.2], [x + 0.2, TOP - 0.3, z + 0.2], coping);
  extrude(out, 'metal', inset(BOX, -0.09), TOP - 0.3, TOP, coping, { holes: [inset(BOX, 0.35)] });
  const [a, b, c, e] = inset(BOX, 0.3).map(([x, z]) => [x, ROOF, z]);
  quad4(out, 'roof', a, b, c, e, deck);
}

/** Letters at the land end of the west wall. */
function sign(out) {
  const F = wallFace(B, C);
  const L = F.length;
  const bar = (u0, u1, y0, y1) => fbox(out, 'metal', F, u0, u1, y0, y1, -0.05, 0.13, letter);
  const o = L - 8.4;
  bar(o, o + 0.75, 13.35, 17.05);
  bar(o + 1.4, o + 2, 14.45, 17.05);
  bar(o + 2, o + 3.7, 16.45, 17.05);
  bar(o + 2, o + 3.7, 14.45, 15.05);
  bar(o + 3.2, o + 3.7, 16, 16.45);
  bar(o + 3.2, o + 3.7, 15.05, 15.5);
  const slant = (u0, u1, w) =>
    quad4(
      out,
      'metal',
      F.P(u0, 13.35, 0.13),
      F.P(u0 + w, 13.35, 0.13),
      F.P(u1 + w, 17.05, 0.13),
      F.P(u1, 17.05, 0.13),
      letter,
    );
  slant(o + 3.9, o + 5.4, 0.8);
  slant(o + 7.1, o + 6, 0.8);
  quad4(
    out,
    'metal',
    F.P(o + 4.9, 14.3, 0.13),
    F.P(o + 6.85, 14.3, 0.13),
    F.P(o + 6.7, 14.9, 0.13),
    F.P(o + 5.15, 14.9, 0.13),
    letter,
  );
}

/** Roof: rows of skylights that face the harbor, and the screened plant between them. */
function roof(out, d) {
  const west = (z) => B[0] + ((C[0] - B[0]) * (B[1] - z)) / (B[1] - C[1]);
  const n = d.skylights;
  if (n)
    for (const k of range(n)) {
      const step = (3.7 * 13) / n;
      const z = 23 - step * k;
      const s = [
        [z, ROOF - 0.05],
        [z, 22.72],
        [z - 0.36 * step, 22.08],
        [z - 0.62 * step, ROOF - 0.05],
      ];
      for (const [x0, x1] of [
        [-16.4, -4.9],
        [8, west(z) - 2.6],
      ]) {
        const p = (x, i) => [x, s[i][1], s[i][0]];
        quad4(out, 'curtain', p(x0, 0), p(x1, 0), p(x1, 1), p(x0, 1), pane);
        quad4(out, 'roof', p(x0, 1), p(x1, 1), p(x1, 2), p(x0, 2), light);
        quad4(out, 'roof', p(x0, 2), p(x1, 2), p(x1, 3), p(x0, 3), light);
        tri(out, 'roof', p(x1, 0), p(x1, 3), p(x1, 2), light);
        tri(out, 'roof', p(x1, 0), p(x1, 2), p(x1, 1), light);
        tri(out, 'roof', p(x0, 0), p(x0, 1), p(x0, 2), light);
        tri(out, 'roof', p(x0, 0), p(x0, 2), p(x0, 3), light);
      }
    }
  const ring = (x0, x1, z0, z1) => [
    [x0, z1],
    [x1, z1],
    [x1, z0],
    [x0, z0],
  ];
  extrude(out, 'concrete', ring(-3.8, 7.3, -22.3, 24.6), ROOF - 0.05, 22.75, plinth);
  extrude(out, 'metal', ring(-3.5, 7, -22, 24.2), 22.75, 26.5, screen, {
    holes: d.panels ? [ring(-3.3, 6.8, 16.7, 24)] : [],
  });
  if (!d.panels) return;
  abox(out, 'metal', [-0.8, 22.7, 20.9], [5, 26.2, 22.9], screenB, { bottom: false });
  // Joints of the mesh panels.
  for (const F of [
    facade([-3.5, 24.2], [1, 0]),
    facade([7, 24.2], [0, -1]),
    facade([7, -22], [-1, 0]),
    facade([-3.5, -22], [0, 1]),
  ]) {
    const L = Math.abs(F.along[0]) > 0.5 ? 10.5 : 46.2;
    const m = Math.round(L / 2.31);
    for (const k of range(m + 1)) {
      const u = 0.06 + ((L - 0.12) * k) / m;
      fbox(out, 'metal', F, u - 0.06, u + 0.06, 22.8, 26.44, -0.05, 0.07, screenB);
    }
    for (const y of [24, 25.2])
      fbox(out, 'metal', F, 0.12, L - 0.12, y - 0.04, y + 0.04, -0.05, 0.05, screenB);
  }
}

/** A row of window and panel bays between two heights. `bays` lists [width share, color]. */
function bays(out, F, u0, u1, y0, y1, list, d, detail) {
  const total = list.reduce((s, [w]) => s + w, 0);
  let u = u0;
  for (const [w, color, slot = 'glass'] of list) {
    const next = u + ((u1 - u0) * w) / total;
    quad4(out, slot, F.P(u, y0, d), F.P(next, y0, d), F.P(next, y1, d), F.P(u, y1, d), color);
    if (detail && u > u0)
      fbox(out, 'metal', F, u - 0.05, u + 0.05, y0, y1, d - 0.1, d + 0.09, mullion);
    u = next;
  }
}

/** The storeys below the box. */
function base(out, d) {
  // Harbor side of the timber-faced wing, seen under the box.
  const H = facade([EAST, 6.3], [1, 0]);
  const W = 17.2;
  const g = (n) => range(n).map((i) => [1, i % 3 ? clearLit : clear]);
  bays(out, H, 0, W, BASE, 3.5, d.panels ? g(8) : [[1, clear]], -0.7, d.panels);
  bays(out, H, 0, W, 4.5, 5.95, d.panels ? g(10) : [[1, clearLit]], -0.25, d.panels);
  bays(out, H, 0, W, 9.25, UNDER, d.panels ? g(10) : [[1, clearLit]], -0.7, d.panels);
  const slab = (y0, y1, z, color, slot = 'timber') =>
    extrude(
      out,
      slot,
      [
        [EAST + 0.06, z],
        [EAST + W + 0.35, z],
        [EAST + W + 0.35, GLASS - 1],
        [EAST + 0.06, GLASS - 1],
      ],
      y0,
      y1,
      color,
      { bottom: true },
    );
  slab(3.5, 4.5, 6.3, hall);
  slab(5.95, 9, 6.3, hall);
  slab(9, 9.3, 6.36, fascia, 'metal');
  // End of the wing, next to the stair hall.
  const E = facade([EAST + W, 6.05], [0, -1]);
  for (const [y0, y1] of [
    [BASE, 3.5],
    [4.5, 5.95],
    [9.3, UNDER],
  ])
    quad4(out, 'glass', E.P(0, y0), E.P(1.6, y0), E.P(1.6, y1), E.P(0, y1), clear);
  if (d.boards)
    for (const y of [6.7, 7.45, 8.2])
      fbox(out, 'timber', H, 0.05, W + 0.3, y - 0.03, y + 0.03, -0.1, 0.05, seatB);

  // Tall glass of the theater and the stair hall, on the harbor and west sides.
  const T = facade([EAST + W, GLASS], [1, 0]);
  const t = WEST - EAST - W;
  const S = facade([WEST, GLASS], [0, -1]);
  const s = GLASS - LAND;
  for (const [F, L, n] of [
    [T, t, 15],
    [S, s, 20],
  ]) {
    quad4(out, 'glass', F.P(0, BASE), F.P(L, BASE), F.P(L, UNDER), F.P(0, UNDER), clear);
    if (d.panels) {
      for (const k of range(n - 1)) {
        const u = (L * (k + 1)) / n;
        fbox(out, 'metal', F, u - 0.06, u + 0.06, BASE, UNDER, -0.1, 0.12, mullion);
      }
      for (const y of [LANDING + 0.1, 7.6, 9.7])
        fbox(out, 'metal', F, 0.2, L - 0.2, y - 0.06, y + 0.06, -0.1, 0.17, mullion);
    }
  }
  abox(out, 'concrete', [WEST - 0.35, BASE, GLASS - 0.35], [WEST + 0.2, UNDER, GLASS + 0.2], light);
  if (d.panels) {
    fbox(out, 'metal', S, 7.6, 9.1, LANDING, 7.9, -0.1, 0.24, door);
    fbox(out, 'glass', S, 7.85, 8.85, LANDING + 0.1, 7, 0, 0.29, clearLit);
  }

  // East side: windows between metal and timber panels under two metal ledges.
  const glassBay = (w) => [w, clearLit];
  const dark = (w) => [w, panelDark, 'metal'];
  const wood = (w) => [w, hall, 'timber'];
  const row = [
    [
      glassBay(3),
      dark(1),
      glassBay(1.6),
      wood(1.2),
      glassBay(2),
      dark(1.4),
      glassBay(2.4),
      wood(1.2),
      dark(1),
      glassBay(3),
    ],
    [
      dark(1.2),
      glassBay(2),
      wood(1),
      glassBay(1.6),
      dark(1.4),
      wood(1.4),
      glassBay(2.6),
      dark(1),
      glassBay(1.6),
      wood(1),
      glassBay(2.6),
    ],
    [
      glassBay(2),
      dark(1.4),
      glassBay(2),
      dark(1),
      glassBay(1.4),
      dark(1.4),
      glassBay(2.4),
      dark(1),
      glassBay(4),
    ],
  ];
  const sides = [
    [facade([EAST, LAND], [0, 1]), 6.05 - LAND],
    [facade([WEST, LAND], [-1, 0]), WEST - EAST],
  ];
  for (const [F, L] of sides) {
    [
      [BASE, 4.4],
      [4.7, 9],
      [9.3, UNDER],
    ].forEach(([y0, y1], i) => {
      bays(out, F, 0, L, y0, y1, d.panels ? row[i] : [[1, clear]], 0, d.panels);
    });
    for (const [y0, y1] of [
      [4.4, 4.7],
      [9, 9.3],
    ])
      fbox(out, 'metal', F, -0.03, L - 0.05, y0, y1, -0.3, 0.33, fascia, { bottom: true });
  }
}

/** The media room: a wedge that hangs from the underside and looks down at the water. */
function mediaRoom(out, d) {
  const [x0, x1] = [-2.1, 5.6];
  const s = [
    [10.4, UNDER - 0.02],
    [18.75, 8.4],
    [20.25, UNDER - 0.02],
  ];
  const p = (x, i) => [x, s[i][1], s[i][0]];
  quad4(out, 'metal', p(x0, 0), p(x1, 0), p(x1, 1), p(x0, 1), fascia);
  quad4(out, 'metal', p(x0, 1), p(x1, 1), p(x1, 2), p(x0, 2), rail);
  tri(out, 'metal', p(x0, 0), p(x0, 1), p(x0, 2), rail);
  tri(out, 'metal', p(x1, 0), p(x1, 2), p(x1, 1), rail);
  const at = (x, t, o) => [
    x,
    s[1][1] + (s[2][1] - s[1][1]) * t - 0.385 * o,
    s[1][0] + (s[2][0] - s[1][0]) * t + 0.92 * o,
  ];
  const n = d.panels ? 4 : 1;
  for (const k of range(n)) {
    const w = (x1 - x0 - 1.2) / n;
    const gap = d.panels ? 0.05 : 0;
    const [a, b] = [x0 + 0.6 + w * k + gap, x0 + 0.6 + w * (k + 1) - gap];
    quad4(
      out,
      'glass',
      at(a, 0.3, 0.05),
      at(b, 0.3, 0.05),
      at(b, 0.95, 0.05),
      at(a, 0.95, 0.05),
      clear,
    );
  }
}

/** One flight between two z values, as steps or as a slope, closed at both sides. */
function flight(out, [x0, x1], [z0, y0], [z1, y1], n, color, { thick = 0.5, solid = false } = {}) {
  const low = (z) => y0 + ((y1 - y0) * (z - z0)) / (z1 - z0) - thick;
  for (const k of range(n)) {
    const [za, zb] = [z0 + ((z1 - z0) * k) / n, z0 + ((z1 - z0) * (k + 1)) / n];
    const [ya, yb] = [y0 + ((y1 - y0) * k) / n, y0 + ((y1 - y0) * (k + 1)) / n];
    quad4(out, 'timber', [x0, ya, za], [x1, ya, za], [x1, yb, za], [x0, yb, za], seatB);
    quad4(out, 'timber', [x0, yb, za], [x1, yb, za], [x1, yb, zb], [x0, yb, zb], color);
  }
  for (const [x, side] of [
    [x0, -1],
    [x1, 1],
  ]) {
    // Metal cheek along the steps.
    const [t, w] = [0.22, 0.12];
    const cheek = (z, y) => [x + side * w, y, z];
    const inner = (z, y) => [x, y, z];
    const foot = solid ? () => BASE : low;
    const face = [
      cheek(z0, foot(z0)),
      cheek(z1, foot(z1)),
      cheek(z1, y1 + t),
      cheek(z0, y0 + t + 0.15),
    ];
    quad4(out, 'metal', ...(side > 0 ? face : face.reverse()), fascia);
    const back = [
      inner(z0, foot(z0)),
      inner(z1, foot(z1)),
      inner(z1, y1 + t),
      inner(z0, y0 + t + 0.15),
    ];
    quad4(out, 'metal', ...(side > 0 ? back.reverse() : back), fascia);
    const cap = [
      cheek(z0, y0 + t + 0.15),
      cheek(z1, y1 + t),
      inner(z1, y1 + t),
      inner(z0, y0 + t + 0.15),
    ];
    quad4(out, 'metal', ...(side > 0 ? cap : cap.reverse()), fascia);
  }
  if (!solid) {
    const u = [
      [x0, low(z0), z0],
      [x1, low(z0), z0],
      [x1, low(z1), z1],
      [x0, low(z1), z1],
    ];
    quad4(out, 'metal', ...u.reverse(), fascia);
  }
}

/** Hand rail through points on the walking line. */
function handrail(out, points, every) {
  points.slice(1).forEach((b, i) => {
    const a = points[i];
    const up = ([x, y, z], h) => [x, y + h, z];
    beam(out, 'metal', up(a, 1.1), up(b, 1.1), 0.09, 0.09, rail);
    if (every > 1) beam(out, 'metal', up(a, 0.6), up(b, 0.6), 0.05, 0.05, rail);
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2.2));
    if (every)
      for (const k of range(n + (i === points.length - 2 ? 1 : 0))) {
        const q = a.map((v, j) => v + ((b[j] - v) * k) / n);
        beam(out, 'metal', up(q, -0.1), up(q, 1.08), 0.07, 0.07, rail);
      }
  });
}

/** Broad timber steps, the flight beside them, and the outer stair along the west side. */
function stairs(out, d) {
  const [zTop, zFoot] = [7.3, 20];
  // Landing in front of the glass.
  extrude(
    out,
    'timber',
    [
      [-1.5, zTop],
      [25.5, zTop],
      [25.5, -9.3],
      [22.3, -9.3],
      [22.3, GLASS + 0.25],
      [-1.5, GLASS + 0.25],
    ],
    LANDING - 0.45,
    LANDING,
    seat,
    { bottom: true },
  );
  // Seats: the west edge runs slantwise.
  const n = d.steps;
  const west = (z) => 16.8 - ((z - zTop) * 4.4) / (zFoot - zTop);
  for (const k of range(n)) {
    const [za, zb] = [zFoot + ((zTop - zFoot) * k) / n, zFoot + ((zTop - zFoot) * (k + 1)) / n];
    const [ya, yb] = [(LANDING * k) / n, (LANDING * (k + 1)) / n];
    const y0 = k ? ya : BASE;
    quad4(
      out,
      'timber',
      [-1.5, y0, za],
      [west(za), y0, za],
      [west(za), yb, za],
      [-1.5, yb, za],
      seatB,
    );
    if (k < n - 1)
      quad4(
        out,
        'timber',
        [-1.5, yb, za],
        [west(za), yb, za],
        [west(zb), yb, zb],
        [-1.5, yb, zb],
        seat,
      );
    else
      quad4(
        out,
        'timber',
        [-1.5, yb - 0.03, za],
        [west(za), yb - 0.03, za],
        [west(zb), yb - 0.03, zb],
        [-1.5, yb - 0.03, zb],
        seat,
      );
  }
  for (const side of [-1, 1]) {
    const x = (z, o) => (side < 0 ? -1.5 : west(z)) + side * o;
    const p = (z, y, o) => [x(z, o), y, z];
    const ring = (o) => [
      p(zFoot, BASE, o),
      p(zTop, BASE, o),
      p(zTop, LANDING + 0.2, o),
      p(zFoot, 0.55, o),
    ];
    const [f, b] = [ring(0.14), ring(0)];
    quad4(out, 'metal', ...(side > 0 ? f : [...f].reverse()), fascia);
    quad4(out, 'metal', ...(side > 0 ? [...b].reverse() : b), fascia);
    const cap = [f[3], f[2], b[2], b[3]];
    quad4(out, 'metal', ...(side > 0 ? cap : cap.reverse()), fascia);
    const end = [b[0], f[0], f[3], b[3]];
    quad4(out, 'metal', ...(side > 0 ? end : end.reverse()), fascia);
  }
  flight(out, [17.7, 21.4], [zFoot, 0], [zTop, LANDING], d.steps, seat, { solid: true });
  // Outer stair, gallery and upper flight.
  flight(out, [22.35, 25.4], [zFoot, 0], [zTop, LANDING], d.steps, seat);
  flight(out, [22.35, 25.4], [-9.3, LANDING], [-24.3, 10.9], d.steps, seat);
  abox(out, 'metal', [22.2, 10.45, -26.1], [25.5, 10.9, -24.3], fascia);
  // Metal edge of the floor above, folded down round the top landing.
  abox(out, 'metal', [25.15, 10.2, -26.45], [25.75, FOOT, -25.95], fascia);
  if (!d.rails) return;
  const r = d.rails;
  handrail(
    out,
    [
      [25.45, 0.1, zFoot],
      [25.45, LANDING, zTop],
      [25.45, LANDING, -9.3],
      [25.45, 10.9, -24.3],
      [25.45, 10.9, -25.9],
    ],
    r,
  );
  handrail(
    out,
    [
      [22.3, 0.1, zFoot],
      [22.3, LANDING, zTop],
    ],
    r,
  );
  handrail(
    out,
    [
      [17.65, 0.1, zFoot],
      [17.65, LANDING, zTop],
      [west(zTop), LANDING, zTop - 0.1],
    ],
    r,
  );
  handrail(
    out,
    [
      [west(zFoot) + 0.07, 0.1, zFoot],
      [west(zTop) + 0.07, LANDING, zTop],
    ],
    r,
  );
  handrail(
    out,
    [
      [-1.57, 0.1, zFoot],
      [-1.57, LANDING, zTop],
    ],
    r,
  );
}

function build(out, d) {
  gallery(out, d);
  roof(out, d);
  base(out, d);
  mediaRoom(out, d);
  stairs(out, d);
  if (d.panels) sign(out);
}

export const buildSkyline = outward((out) => build(out, { skylights: 5, steps: 2 }), {
  maxTriangles: 1000,
});
export const buildDistrict = outward(
  (out) => build(out, { skylights: 13, steps: 6, panes: 8, rails: 0 }),
  { maxTriangles: 4000 },
);
export const buildStreet = outward(
  (out) =>
    build(out, {
      skylights: 13,
      steps: 12,
      panes: 20,
      planks: 14,
      panels: true,
      boards: true,
      rails: 1,
    }),
  { maxTriangles: 16000 },
);
export const buildCloseup = outward(
  (out) =>
    build(out, {
      skylights: 13,
      steps: 14,
      panes: 20,
      planks: 42,
      panels: true,
      boards: true,
      rails: 2,
    }),
  { maxTriangles: 64000 },
);
