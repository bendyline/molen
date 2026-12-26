/** Ironstone cathedral: fan-shaped nave with a prow, tall red-screened transept, hall and winged bell tower. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_drywall', roughness: 0.93, metallic: 0 },
  white: { slot: 'trim', graph: 'stucco', roughness: 0.86, metallic: 0 },
  red: { slot: 'trim', graph: 'concrete_plain', roughness: 0.82, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.66, metallic: 0.12 },
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93, metallic: 0 },
  dark: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Shaded openings and glass',
    roughness: 0.55,
    metallic: 0,
  },
};
const tint = (hex) =>
  [0, 2, 4]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
const stone = tint('6c5548');
const stoneDark = tint('51413a');
const stoneLit = tint('7d6452');
const white = tint('ecebe7');
const pale = tint('d6d5d2');
const coral = tint('cd6654');
const screen = tint('4a2c2c');
const back = tint('776a6e');
const coffer = tint('c3c2c0');
const sheet = tint('80544d');
const fascia = tint('5e4541');
const paving = tint('a59a8c');
const brick = tint('9a5f4c');
const shadow = tint('26262a');
const blue = tint('2f6fa3');
const green = tint('1f6b4c');
const black = tint('38373b');

const FOOT = -6; // the walls go down to here, below the lowest ground
const C1 = [-26.2, 16.7]; // widest corner of the nave
const C2 = [-34.3, 7]; // corner between the end wall and the chamfer
const TIP = [-38.3, 0.4]; // where the chamfered walls meet the thin prow
const TAIL = -43.9;
const EAVE = 17.4;

const sub = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const mid = (points) => [0, 1, 2].map((k) => points.reduce((s, p) => s + p[k], 0) / points.length);
/** One flat face with three or more corners, turned toward `hint`. */
function face(out, slot, points, color, hint) {
  const n = normalFor(points[0], points[1], points[2]);
  const p = dot(n, hint) < 0 ? points.toReversed() : points;
  const facing = normalFor(p[0], p[1], p[2]);
  if (p.length === 4) quad(out, slot, p, facing, color);
  else out.addConvexPolygon(slot, 'palette:#ffffff', p, facing, (w) => [w[0] + w[2], w[1]], color);
}
let undersides = true; // the farthest level leaves the hidden undersides out
function block(out, slot, low, high, color, topColor = color, floor = undersides) {
  const c = mid([...low, ...high]);
  low.forEach((p, i) => {
    const j = (i + 1) % low.length;
    const side = [p, low[j], high[j], high[i]];
    face(out, slot, side, color, sub(mid(side), c));
  });
  if (floor) face(out, slot, low, color, [0, -1, 0]);
  face(out, slot, high, topColor, [0, 1, 0]);
}
const level = (ring, y) => ring.map(([x, z]) => [x, y, z]);
const prism = (out, slot, ring, y0, y1, color, topColor, floor) =>
  block(out, slot, level(ring, y0), level(ring, y1), color, topColor, floor);
const box = (out, slot, x0, x1, y0, y1, z0, z1, color, topColor, floor) =>
  prism(
    out,
    slot,
    [
      [x0, z0],
      [x1, z0],
      [x1, z1],
      [x0, z1],
    ],
    y0,
    y1,
    color,
    topColor,
    floor,
  );

/** Local axes of a wall from a to b: u runs along it, d points out, away from `heart`. */
function plane(a, b, heart) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ux, uz] = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  const away = [(a[0] + b[0]) / 2 - heart[0], (a[1] + b[1]) / 2 - heart[1]];
  const k = -uz * away[0] + ux * away[1] < 0 ? -1 : 1;
  const n = [-uz * k, 0, ux * k];
  const at = (u, y, d = 0) => [a[0] + ux * u + n[0] * d, y, a[1] + uz * u + n[2] * d];
  return { at, n, length, along: [ux, 0, uz] };
}
const slab = (out, wall, slot, u0, u1, y0, y1, d0, d1, color, topColor) =>
  block(
    out,
    slot,
    [wall.at(u0, y0, d0), wall.at(u1, y0, d0), wall.at(u1, y0, d1), wall.at(u0, y0, d1)],
    [wall.at(u0, y1, d0), wall.at(u1, y1, d0), wall.at(u1, y1, d1), wall.at(u0, y1, d1)],
    color,
    topColor,
  );
const sheetOn = (out, wall, slot, points, d, color) =>
  face(
    out,
    slot,
    points.map(([u, y]) => wall.at(u, y, d)),
    color,
    wall.n,
  );
const panel = (out, wall, slot, u0, u1, y0, y1, d, color) =>
  sheetOn(
    out,
    wall,
    slot,
    [
      [u0, y0],
      [u1, y0],
      [u1, y1],
      [u0, y1],
    ],
    d,
    color,
  );
/** Small upright slots in a white screen, shifted in every second row. */
function slots(out, wall, u0, u1, y0, y1, d, detail) {
  if (detail < 2) return;
  const [du, dy] = detail > 2 ? [0.42, 0.66] : [0.84, 1.3];
  const cols = Math.max(2, Math.round((u1 - u0 - 0.2) / du));
  const rows = Math.max(2, Math.round((y1 - y0 - 0.2) / dy));
  const [pu, py] = [(u1 - u0 - 0.2) / cols, (y1 - y0 - 0.2) / rows];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols - (r % 2); c++) {
      const u = u0 + 0.1 + (c + 0.5 + (r % 2) / 2) * pu;
      const y = y0 + 0.1 + (r + 0.5) * py;
      panel(out, wall, 'dark', u - pu * 0.2, u + pu * 0.2, y - py * 0.33, y + py * 0.33, d, shadow);
    }
}
/** Small square hollows in a plain white field. */
function coffers(out, wall, u0, u1, y0, y1, d, detail) {
  if (detail < 3) return;
  const cols = Math.round((u1 - u0) / 0.32);
  const rows = Math.round((y1 - y0) / 0.32);
  const [pu, py] = [(u1 - u0) / cols, (y1 - y0) / rows];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const [u, y] = [u0 + (c + 0.5) * pu, y0 + (r + 0.5) * py];
      panel(out, wall, 'white', u - 0.09, u + 0.09, y - 0.09, y + 0.09, d, coffer);
    }
}
/** White posts and rails over a dark opening. */
function grid(out, wall, u0, u1, y0, y1, d, posts, rails) {
  for (let i = 0; i <= posts; i++) {
    const u = u0 + 0.11 + ((u1 - u0 - 0.22) * i) / Math.max(1, posts);
    slab(out, wall, 'white', u - 0.11, u + 0.11, y0, y1, d, d + 0.34, white);
  }
  for (let i = 0; i <= rails; i++) {
    const y = y0 + 0.1 + ((y1 - y0 - 0.2) * i) / Math.max(1, rails);
    slab(out, wall, 'white', u0, u1, y - 0.1, y + 0.1, d + 0.04, d + 0.28, white);
  }
}

const strokes = {
  A: '0002 0212 1210 0111',
  C: '1202 0200 0010',
  D: '0002 0211 1100',
  E: '0002 0212 0111 0010',
  H: '0002 1012 0111',
  I: '5250',
  L: '0200 0010',
  N: '0002 0210 1012',
  O: '0002 0212 1210 1000',
  R: '0002 0212 1211 1101 0110',
  S: '1202 0201 0111 1110 1000',
  T: '0212 5250',
};
/** Raised capitals on a wall, read from its outer side. */
function words(out, wall, text, u, y, size, d, color) {
  // the reader's right is up x normal; it may run against the wall's own direction
  const right = [wall.n[2], 0, -wall.n[0]];
  const sign = dot(right, wall.along) > 0 ? 1 : -1;
  const pitch = size * 0.78;
  const w = size * 0.075;
  [...text].forEach((letter, i) => {
    if (letter === ' ') return;
    const start = (i - text.length / 2) * pitch + pitch * 0.12;
    for (const stroke of strokes[letter].split(' ')) {
      const [a, b, c, e] = [...stroke].map(Number);
      const gx = (v) => start + (v === 5 ? 0.5 : v) * pitch * 0.72;
      const [p, q] = [
        [gx(a), (b * size) / 2],
        [gx(c), (e * size) / 2],
      ];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const n = [((p[1] - q[1]) / l) * w, ((q[0] - p[0]) / l) * w];
      sheetOn(
        out,
        wall,
        'white',
        [
          [p[0] - n[0], p[1] - n[1]],
          [q[0] - n[0], q[1] - n[1]],
          [q[0] + n[0], q[1] + n[1]],
          [p[0] + n[0], p[1] + n[1]],
        ].map(([g, h]) => [u + sign * g, y + h]),
        d,
        color,
      );
    }
  });
}

/** Side of the fan: tall piers with a different white screen in each bay. s = 1 is the side of the red front. */
function flank(out, s, detail) {
  const a = [C1[0], C1[1] * s];
  const b = [-5.8, 11.1 * s];
  const wall = plane(a, b, [-18, 0]);
  const u = (x) => ((x - a[0]) / (b[0] - a[0])) * wall.length;
  const edges = [C1[0], -22.2, -18.7, -13.9, -8.7, -5.8].map(u);
  const low = 16.2;
  panel(out, wall, 'dark', 0, edges[4], FOOT, EAVE - 0.6, -0.6, shadow);
  panel(out, wall, 'dark', edges[4], edges[5], FOOT, low - 0.2, -0.6, shadow);
  slab(out, wall, 'stone', 0, edges[5], FOOT, 1.6, -0.7, 0.1, stoneDark);
  // eaves: red-brown sheet over the whole side, one step lower beside the transept
  slab(out, wall, 'roof', -0.4, edges[4] + 0.3, EAVE - 0.95, EAVE, -0.8, 0.75, fascia);
  if (detail > 0)
    slab(out, wall, 'roof', edges[4] + 0.3, edges[5], low - 0.5, low, -0.8, 0.5, fascia);
  const tops = [EAVE - 0.95, 18.1, 18.9, EAVE - 0.95, EAVE - 0.95];
  tops.forEach((top, i) => {
    const w = i === 0 ? 0.65 : 0.5;
    const e = edges[i] + (i === 0 ? w : 0);
    slab(out, wall, 'stone', e - w, e + w, FOOT, top, -0.75, 1.15, stone, stoneLit);
  });
  edges.slice(0, 5).forEach((start, i) => {
    const u0 = start + (i === 0 ? 1.3 : 0.5);
    const u1 = edges[i + 1] - (i === 4 ? 0 : 0.5);
    const top = i === 4 ? low - 0.5 : EAVE - 0.95;
    if (detail === 0) {
      if (i > 0)
        panel(out, wall, 'white', u0, u1, i > 2 ? 4.6 : 9, top, -0.1, i > 2 ? white : pale);
      return;
    }
    if (i === 0) {
      grid(out, wall, u0, u1, 1.6, top, -0.4, detail > 1 ? 3 : 1, detail > 1 ? 12 : 5);
      return;
    }
    // a plain white field closes the top of the other bays
    slab(out, wall, 'white', u0, u1, i === 4 ? 13.4 : 14.6, top, -0.5, 0.05, white);
    if (i < 3) {
      const fins = detail > 1 ? 4 : 2;
      for (let k = 0; k <= fins; k++) {
        const c = u0 + 0.15 + ((u1 - u0 - 0.3) * k) / fins;
        slab(out, wall, 'white', c - 0.15, c + 0.15, 1.6, 14.6, -0.45, 0.2, white);
      }
      const rails = detail > 1 ? 5 : 2;
      for (let k = 0; k < rails; k++) {
        const y = 2.8 + (11 * k) / (rails - 1);
        slab(out, wall, 'white', u0, u1, y - 0.12, y + 0.12, -0.5, -0.16, pale);
      }
      return;
    }
    slab(out, wall, 'white', u0, u1, 4.6, i === 4 ? 13.4 : 14.6, -0.5, -0.06, white);
    slots(out, wall, u0, u1, 4.8, i === 4 ? 13.2 : 14.4, 0, detail);
    coffers(out, wall, u0 + 0.1, u1 - 0.1, i === 4 ? 13.5 : 14.7, top - 0.1, 0.09, detail);
    if (detail > 1) {
      slab(out, wall, 'white', u0, u1, 4.25, 4.75, -0.5, 0.35, white);
      for (const k of [0.25, 0.75]) {
        const c = u0 + (u1 - u0) * k;
        slab(out, wall, 'white', c - 0.14, c + 0.14, 1.6, 4.25, -0.5, -0.1, pale);
      }
    }
  });
}

/** Wide end wall between the flank and the prow, with two pierced screens. */
function shoulder(out, s, detail) {
  const wall = plane([C1[0], C1[1] * s], [C2[0], C2[1] * s], [-23, 0]);
  const L = wall.length;
  const c = L * 0.505;
  panel(out, wall, 'stone', 0, L, FOOT, EAVE - 0.6, 0, stone);
  slab(out, wall, 'roof', -0.45, L + 0.3, EAVE - 1.1, EAVE - 0.15, -0.8, 0.75, fascia);
  slab(out, wall, 'white', 0.3, L - 0.3, 15.35, EAVE - 1.1, -0.05, 0.16, white);
  coffers(out, wall, 0.95, L - 0.95, 15.42, EAVE - 1.18, 0.2, detail);
  for (const [u0, u1] of [
    [L * 0.125, L * 0.4],
    [L * 0.61, L * 0.875],
  ]) {
    slab(out, wall, 'white', u0, u1, 4.4, 15.1, -0.05, 0.12, white);
    for (const [y0, y1] of [
      [4.6, 8.1],
      [8.55, 11.05],
      [11.45, 14.95],
    ])
      slots(out, wall, u0, u1, y0, y1, 0.16, detail);
    if (detail > 1)
      for (const y of [8.32, 11.25])
        slab(out, wall, 'white', u0 - 0.08, u1 + 0.08, y - 0.13, y + 0.13, 0.05, 0.26, pale);
  }
  if (detail > 0)
    for (const u of [L * 0.03, L - L * 0.03])
      slab(out, wall, 'stone', u - 0.5, u + 0.5, FOOT, EAVE - 1.1, -0.05, 0.6, stoneLit);
  if (s > 0) return;
  // chapel porch, only on the plaza side: stone cheeks, dark doors, black roof with a glazed gable and a cross
  const [h, D] = [4.55, 2.1];
  if (detail === 0) {
    slab(out, wall, 'white', c - h, c + h, FOOT, 6.1, -0.05, D, pale, black);
    return;
  }
  slab(out, wall, 'base', c - h, c + h, FOOT, 0.35, -0.05, D + 0.5, paving);
  for (const k of [-1, 1]) {
    const e = c + k * (h - 0.6);
    slab(out, wall, 'stone', e - 0.6, e + 0.6, 0.35, 6.15, -0.05, D + 0.1, stone, stoneLit);
  }
  panel(out, wall, 'dark', c - h + 1.2, c + h - 1.2, 0.35, 5.9, D - 0.35, shadow);
  slab(out, wall, 'white', c - 1.15, c + 1.15, 0.35, 4.3, D - 0.4, D, white);
  slab(out, wall, 'white', c - h + 1.2, c + h - 1.2, 4.25, 5.1, D - 0.4, D + 0.05, white);
  slab(out, wall, 'white', c - h + 1.2, c + h - 1.2, 5.35, 6.05, D - 0.4, D + 0.05, white);
  if (detail > 1)
    for (const k of [-1, 1])
      for (const f of [1.75, 2.45])
        slab(
          out,
          wall,
          'base',
          c + k * f - 0.04,
          c + k * f + 0.04,
          0.4,
          4.25,
          D - 0.35,
          D - 0.24,
          black,
        );
  const eave = (u, d) => wall.at(c + u, 6.1, d);
  const w = h + 0.25;
  const [left, right] = [wall.at(c - 1.9, 7.45, 0), wall.at(c + 1.9, 7.45, 0)];
  const [fl, fr] = [wall.at(c - 1.9, 7.45, D * 0.55), wall.at(c + 1.9, 7.45, D * 0.55)];
  const up = [wall.n[0], 2, wall.n[2]];
  const [al, ah] = [wall.along.map((v) => -v), wall.along];
  face(out, 'roof', [eave(-w, D + 0.35), eave(w, D + 0.35), fr, fl], black, up);
  face(out, 'roof', [eave(-w, D + 0.35), fl, left, eave(-w, 0)], black, [al[0], 2, al[2]]);
  face(out, 'roof', [eave(w, D + 0.35), fr, right, eave(w, 0)], black, [ah[0], 2, ah[2]]);
  face(out, 'roof', [fl, fr, right, left], black, [0, 1, 0]);
  face(
    out,
    'roof',
    [eave(-w, D + 0.35), eave(w, D + 0.35), eave(w, 0), eave(-w, 0)],
    black,
    [0, -1, 0],
  );
  const gd = D * 0.55 + 0.35;
  const gable = (k, y0, y1, d) => [
    [c - k, y0],
    [c + k, y0],
    [c, y1],
  ];
  const front = gable(1.75, 6.9, 9.35).map(([u, y]) => wall.at(u, y, gd));
  const back = gable(1.75, 6.9, 9.35).map(([u, y]) => wall.at(u, y, 0.02));
  face(out, 'white', front, white, wall.n);
  face(out, 'roof', [front[0], front[2], back[2], back[0]], black, [al[0], 1, al[2]]);
  face(out, 'roof', [front[1], front[2], back[2], back[1]], black, [ah[0], 1, ah[2]]);
  if (detail > 1) {
    sheetOn(out, wall, 'dark', gable(1.35, 7.08, 9.0), gd + 0.04, green);
    sheetOn(
      out,
      wall,
      'dark',
      [
        [c - 0.62, 8.05],
        [c + 0.62, 8.05],
        [c, 8.95],
      ],
      gd + 0.08,
      blue,
    );
    for (const k of [-1, 1]) {
      const wing = [
        [c + k * 1.95, 6.95],
        [c + k * 2.5, 9.15],
        [c + k * 0.75, 8.2],
      ];
      const f = wing.map(([u, y]) => wall.at(u, y, gd - 0.1));
      const b = wing.map(([u, y]) => wall.at(u, y, gd - 0.35));
      face(out, 'white', f, white, wall.n);
      face(
        out,
        'white',
        b,
        pale,
        wall.n.map((v) => -v),
      );
      const m = mid([...f, ...b]);
      f.forEach((p, i) => {
        const j = (i + 1) % 3;
        const side = [p, f[j], b[j], b[i]];
        face(out, 'white', side, white, sub(mid(side), m));
      });
    }
    slab(out, wall, 'white', c - 0.07, c + 0.07, 9.2, 12.15, gd - 0.2, gd - 0.06, white);
    slab(out, wall, 'white', c - 0.85, c + 0.85, 11.25, 11.4, gd - 0.2, gd - 0.06, white);
  }
}

/** Chamfered wall and the thin stone blade in front of it, each with a white triangle. */
function prow(out, s, detail) {
  const wall = plane([C2[0], C2[1] * s], [TIP[0], TIP[1] * s], [-28, 0]);
  const L = wall.length;
  panel(out, wall, 'stone', 0, L, FOOT, 16.6, 0, stone);
  slab(out, wall, 'roof', -0.3, L, 16.1, 16.9, -0.8, 0.6, fascia);
  sheetOn(
    out,
    wall,
    'white',
    [
      [L * 0.26, 14.15],
      [L * 0.96, 12.8],
      [L * 0.96, 16.05],
      [L * 0.26, 16.05],
    ],
    0.06,
    white,
  );
  if (detail > 0)
    sheetOn(
      out,
      wall,
      'white',
      [
        [L * 0.44, 9.2],
        [L * 0.44, 10.95],
        [L * 0.61, 10.08],
      ],
      0.06,
      white,
    );
  if (detail > 1) slab(out, wall, 'stone', 0.05, 0.75, FOOT, 16.1, -0.05, 0.45, stoneLit);
  const flat = plane([-39.15, TIP[1] * s], [TAIL, TIP[1] * s], [-41, 0]);
  if (detail > 0)
    sheetOn(
      out,
      flat,
      'white',
      [
        [0.75, 8.95],
        [0.75, 10.45],
        [1.98, 9.7],
      ],
      0.06,
      white,
    );
}
function blade(out) {
  const ring = [
    [-37.8, -TIP[1]],
    [TAIL, -TIP[1]],
    [TAIL, TIP[1]],
    [-37.8, TIP[1]],
  ];
  const top = (x) => 13.4 + ((x - TIP[0]) * 1.65) / 5.6;
  // narrow end wall of the nave above the blade
  box(out, 'stone', -38.85, TIP[0] + 0.5, FOOT, 16.6, -TIP[1] - 0.05, TIP[1] + 0.05, stoneDark);
  block(
    out,
    'stone',
    level(ring, FOOT),
    ring.map(([x, z]) => [x, top(x), z]),
    stoneDark,
  );
  block(
    out,
    'white',
    ring.map(([x, z]) => [x, top(x), z * 1.3]),
    ring.map(([x, z]) => [x, top(x) + 0.14, z * 1.3]),
    pale,
  );
}
function naveRoof(out) {
  const o = 0.75;
  for (const s of [-1, 1]) {
    const k = [-9, (11.98 + o) * s];
    const c1 = [C1[0] - 0.4, (C1[1] + 0.05 + o) * s];
    const c2 = [C2[0] - 0.7, (C2[1] + 0.15 + o * 0.35) * s];
    const t = [TIP[0] - 0.4, (TIP[1] + 0.4) * s];
    const y = EAVE + 0.02;
    const up = [0, 1, 0];
    const [r1, r2, r3] = [
      [-9, 19.3, 0],
      [-26.7, 18.6, 0],
      [t[0], 16.95, 0],
    ];
    const p = ([x, z], h) => [x, h, z];
    face(out, 'roof', [p(k, y), p(c1, y), r1], sheet, up);
    face(out, 'roof', [p(c1, y), r2, r1], sheet, up);
    face(out, 'roof', [p(c1, y), p(c2, 17.1), r2], sheet, up);
    face(out, 'roof', [p(c2, 17.1), p(t, 16.92), r2], sheet, up);
    face(out, 'roof', [p(t, 16.92), r3, r2], sheet, up);
    // end of the high roof above the low bay beside the transept
    face(out, 'roof', [p(k, y), r1, [-9, 15.6, 0], [-9, 15.6, k[1]]], fascia, [1, 0, 0]);
    const low = [
      [-9.1, 16.22, 0],
      [-5.7, 16.22, 0],
      [-5.7, 16.22, 11.6 * s],
      [-9.1, 16.22, 12.5 * s],
    ];
    face(out, 'roof', low, sheet, up);
  }
}

/** Transept: two stone cheeks with a red concrete screen between them on both ends. */
function transept(out, detail) {
  const [w, z] = [5.8, 14.2];
  box(out, 'stone', -w, w, FOOT, 21.7, 0.55 - z, z - 0.55, stone, paving);
  for (const s of [-1, 1]) {
    const x0 = s > 0 ? w - 0.9 : -w;
    box(out, 'stone', x0, x0 + 0.9, 21.6, 22.95, 0.55 - z, z - 0.55, stoneDark, stoneLit);
    const wall = plane([-w, z * s], [w, z * s], [0, 0]);
    for (const u of [0, 2 * w - 0.9])
      slab(out, wall, 'stone', u, u + 0.9, FOOT, 22.95, -0.6, 0.55, stone, stoneLit);
    // white parapet with a row of small openings
    const [u0, u1] = [0.9, 2 * w - 0.9];
    slab(out, wall, 'white', u0, u1, 21.25, detail > 1 ? 21.8 : 22.6, -0.6, 0.12, white);
    const c = w;
    panel(out, wall, 'dark', u0, u1, FOOT, 21.25, -0.5, screen);
    if (detail > 0) panel(out, wall, 'red', u0, u1, 6.2, 20.2, -0.47, back);
    if (detail > 1) {
      for (const y of [22.14, 22.53])
        slab(out, wall, 'white', u0, u1, y - 0.06, y + 0.06, -0.3, 0, white);
      for (let i = 0; i <= 22; i++) {
        const half = i % 2 ? 0.05 : 0.09;
        const u = u0 + 0.09 + ((u1 - u0 - 0.18) * i) / 22;
        slab(out, wall, 'white', u - half, u + half, 21.75, 22.56, -0.27, -0.03, white);
      }
    }
    // blue arch painted behind the screen
    if (detail > 0)
      for (const k of [-1, 1]) {
        const line = [
          [3.95, 2],
          [2.9, 7.3],
          [1.75, 11.2],
          [0.75, 12.35],
          [0, 12.5],
        ];
        for (let i = 0; i + 1 < line.length; i++) {
          const [p, q] = [line[i], line[i + 1]];
          const t = i > 2 ? [0, 0.5] : [0.5, 0];
          sheetOn(
            out,
            wall,
            'dark',
            [
              [c + k * p[0], p[1]],
              [c + k * q[0], q[1]],
              [c + k * Math.max(0, q[0] - (i > 1 ? 0 : t[0])), q[1] - (i > 1 ? 0.5 : 0)],
              [c + k * (p[0] - t[0]), p[1] - t[1]],
            ],
            -0.45,
            blue,
          );
        }
      }
    const [cols, rows] = [
      [4, 5],
      [6, 8],
      [12, 15],
      [12, 15],
    ][detail];
    const b = [0.24, 0.17, 0.1, 0.09][detail];
    const [y0, y1] = [6.2, 21.25];
    for (let i = 0; i <= cols; i++) {
      const u = u0 + b + ((u1 - u0 - 2 * b) * i) / cols;
      if (detail === 0) panel(out, wall, 'red', u - b, u + b, y0, y1, 0.02, coral);
      else slab(out, wall, 'red', u - b, u + b, y0, y1, -0.35, 0.08, coral);
    }
    for (let i = 0; i <= rows; i++) {
      const y = y0 + b + ((y1 - y0 - 2 * b) * i) / rows;
      if (detail === 0) panel(out, wall, 'red', u0, u1, y - b, y + b, 0.06, coral);
      else slab(out, wall, 'red', u0, u1, y - b, y + b, -0.31, 0.04, coral);
    }
    if (detail > 1)
      for (let i = 0; i < cols; i++)
        for (let j = 0; j < rows; j++) {
          const u = u0 + b + ((u1 - u0 - 2 * b) * (i + 0.5)) / cols;
          const y = y0 + b + ((y1 - y0 - 2 * b) * (j + 0.5)) / rows;
          // one small window in every field, in a pattern that mirrors about the middle
          const m = i < cols / 2 ? i : cols - 1 - i;
          const gu = (i < cols / 2 ? 1 : -1) * 0.17 * (((m + 2 * j) % 3) - 1);
          const gy = 0.24 * (((2 * m + j) % 3) - 1);
          const [hu, hy] = [u + gu, y + gy];
          if (j < rows - 1)
            panel(out, wall, 'dark', hu - 0.1, hu + 0.1, hy - 0.1, hy + 0.1, -0.36, shadow);
        }
    // name portal with splayed white legs above brick-red steps
    slab(out, wall, 'base', 0.3, 2 * w - 0.3, FOOT, 2.05, -0.55, 2.3, brick);
    if (detail > 0) {
      slab(out, wall, 'base', 0, 2 * w, FOOT, 1.75, -0.55, 2.75, brick);
      slab(out, wall, 'base', -0.3, 2 * w + 0.3, FOOT, 1.45, -0.55, 3.2, brick);
    }
    slab(out, wall, 'white', c - 3.35, c + 3.35, 5.45, 6.3, -0.5, 1.15, white);
    if (detail === 0) continue;
    slab(out, wall, 'white', u0, c - 3.1, 2.05, 6.2, -0.45, -0.25, pale);
    slab(out, wall, 'white', c + 3.1, u1, 2.05, 6.2, -0.45, -0.25, pale);
    for (const k of [-1, 1]) {
      const leg = [
        [2.4, 2.05],
        [2.98, 2.05],
        [3.15, 5.45],
        [2.12, 5.45],
      ];
      const f = leg.map(([u, y]) => wall.at(c + k * u, y, 1.05));
      const g = leg.map(([u, y]) => wall.at(c + k * u, y, -0.2));
      const m = mid([...f, ...g]);
      face(out, 'white', f, white, wall.n);
      f.forEach((p, i) => {
        const j = (i + 1) % 4;
        const side = [p, f[j], g[j], g[i]];
        face(out, 'white', side, white, sub(mid(side), m));
      });
    }
    if (detail > 1) {
      for (let i = 0; i <= 4; i++) {
        const u = c - 2.2 + 1.1 * i;
        slab(out, wall, 'white', u - 0.07, u + 0.07, 2.05, 4.95, -0.45, -0.18, white);
      }
      for (const y of [4.1, 4.95])
        slab(out, wall, 'white', c - 2.3, c + 2.3, y - 0.07, y + 0.07, -0.45, -0.14, white);
      if (detail > 2) words(out, wall, 'ALL SAINTS CATHEDRAL ONITSHA', c, 5.72, 0.27, 1.19, blue);
    }
  }
}

/** White figure with a raised wing on the west side of each stone cheek. */
function angel(out, s, detail) {
  if (detail === 0) return;
  const at = (x, y, z) => [x, y, z * s];
  const solid = (low, high, color) => block(out, 'white', low, high, color);
  const ring = (x0, x1, y, z0, z1) => [at(x0, y, z0), at(x1, y, z0), at(x1, y, z1), at(x0, y, z1)];
  solid(ring(-6.3, -5.75, 18.2, 12.4, 12.95), ring(-6.35, -5.75, 20.3, 12.2, 13.05), white);
  const plate = (points) => {
    const [f, g] = [-6.12, -5.95].map((x) => points.map(([z, y]) => at(x, y, z)));
    face(out, 'white', f, white, [-1, 0, 0]);
    face(out, 'white', g, pale, [1, 0, 0]);
    const m = mid([...f, ...g]);
    f.forEach((p, i) => {
      const j = (i + 1) % f.length;
      const side = [p, f[j], g[j], g[i]];
      face(out, 'white', side, white, sub(mid(side), m));
    });
  };
  plate([
    [12.9, 20.25],
    [13.55, 21.25],
    [14.3, 21.9],
    [13.95, 20],
    [12.95, 19.4],
  ]);
  if (detail < 2) return;
  plate([
    [12.95, 19.4],
    [13.95, 20],
    [13.85, 18.2],
    [13.3, 18.7],
  ]);
  solid(ring(-6.28, -5.95, 20.3, 12.22, 12.55), ring(-6.24, -6, 20.9, 12.26, 12.5), white);
  solid(ring(-6.45, -6.05, 19.5, 12.12, 12.75), ring(-6.42, -6.05, 19.72, 12.06, 12.7), pale);
}

/** Lower hall with a red-brown gabled roof, and the stone block at its far end. */
function hall(out, detail) {
  const [x0, x1, z] = [5.8, 23.3, 8.5];
  box(out, 'base', x0, x1, FOOT, 3.1, -z, z, paving);
  for (const s of [-1, 1]) {
    const wall = plane([x0, z * s], [x1, z * s], [14, 0]);
    const L = wall.length;
    panel(out, wall, 'dark', 0, L, 3.1, 13.2, -0.45, shadow);
    slab(out, wall, 'roof', 0, L, 13, 13.9, -0.6, 0.7, fascia);
    slab(out, wall, 'white', 0, L, 5.4, 6.05, -0.5, 0.12, white);
    const piers = [6.1, 12.1];
    for (const u of detail > 0 ? piers : [])
      slab(out, wall, 'stone', u - 0.45, u + 0.45, 3.1, 13, -0.5, 0.75, stone, stoneLit);
    const bays = [0, ...piers, L];
    for (let i = 0; i < 3; i++) {
      const [a, b] = [bays[i] + (i ? 0.45 : 0), bays[i + 1] - (i < 2 ? 0.45 : 0)];
      if (detail === 0) {
        panel(out, wall, 'white', a, b, 6.05, 13, -0.1, pale);
        continue;
      }
      const rows = 6;
      const h = 6.95 / rows;
      const n = detail > 1 ? 4 : 1;
      for (let r = 0; r <= rows; r += detail > 1 ? 1 : 2)
        slab(out, wall, 'white', a, b, 5.98 + r * h, 6.16 + r * h, -0.42, 0.05, white);
      for (let k = 0; k <= n; k++) {
        const u = a + 0.08 + ((b - a - 0.16) * k) / n;
        slab(out, wall, 'white', u - 0.08, u + 0.08, 6.05, 13, -0.42, 0, white);
        if (k > 0 && k < n && detail > 1)
          slab(out, wall, 'white', u - 0.17, u + 0.17, 3.1, 5.4, -0.42, 0, pale);
      }
      if (detail < 2) continue;
      for (let r = 0; r < rows; r++)
        for (let k = 0; k < n; k++) {
          const u = a + 0.08 + ((b - a - 0.16) * (k + 0.5)) / n;
          const y = 6.16 + r * h;
          const half = (b - a) / n / 2 - 0.1;
          if ((r + k) % 2 === 0)
            panel(out, wall, 'white', u - half, u + half, y, y + h, -0.3, pale);
          else if (detail > 2)
            for (let q = 0; q < 4; q++)
              slab(
                out,
                wall,
                'white',
                u - half,
                u + half,
                y + 0.1 + q * 0.25,
                y + 0.2 + q * 0.25,
                -0.4,
                -0.12,
                white,
              );
        }
    }
    const eave = (x) => [x, 13.88, (z + 0.72) * s];
    face(out, 'roof', [eave(x0), eave(x1), [x1, 17.9, 0], [x0, 17.9, 0]], sheet, [0, 1, 0]);
  }
  // gable that closes the hall roof above the flat stone block
  face(
    out,
    'roof',
    [
      [x1, 13.88, -z - 0.72],
      [x1, 13.88, z + 0.72],
      [x1, 17.9, 0],
    ],
    fascia,
    [1, 0, 0],
  );
  // stone block at the far end
  const [e0, e1, ez, top] = [23.3, 33.5, 9.4, 16.8];
  box(out, 'stone', e0, e1, FOOT, top, -ez, ez, stone, sheet);
  for (const s of [-1, 1]) {
    const wall = plane([e0, ez * s], [e1, ez * s], [28, 0]);
    slab(out, wall, 'stone', -0.05, 1.35, FOOT, top + 0.25, -1.4, 0.8, stone, stoneLit);
    slab(
      out,
      wall,
      'stone',
      6.4,
      e1 - e0 + 0.2,
      FOOT - 0.1,
      top + 0.45,
      -0.6,
      0.3,
      stoneLit,
      stoneLit,
    );
    panel(out, wall, 'dark', 1.35, 6.4, 6, 16.2, 0.05, shadow);
    if (detail === 0) panel(out, wall, 'white', 1.35, 6.4, 6, 16.2, 0.1, pale);
    else grid(out, wall, 1.35, 6.4, 6, 16.2, 0.08, detail > 1 ? 4 : 2, detail > 1 ? 9 : 4);
  }
}

/** Low white entrance hall that wraps around the prow. */
function entrance(out, detail) {
  const ring = [
    [-34.2, -6.9],
    [-35.4, -10.1],
    [-43.2, -8.4],
    [-46.2, -2.2],
    [-46.2, 2.2],
    [-43.2, 8.4],
    [-35.4, 10.1],
    [-34.2, 6.9],
  ];
  prism(out, 'base', ring, FOOT, 0, paving, paving, false);
  prism(out, 'white', ring, 4.16, 4.8, white, pale);
  // broad steps in front of the three western sides
  if (detail > 0)
    for (let k = 1; k <= 4; k++) {
      const o = 0.45 * k;
      prism(
        out,
        'base',
        [
          [-40.2, -7.5],
          [-43.2 - 0.62 * o, -8.4 - 0.9 * o],
          [-46.2 - o, -2.2 - 0.2 * o],
          [-46.2 - o, 2.2 + 0.2 * o],
          [-43.2 - 0.62 * o, 8.4 + 0.9 * o],
          [-40.2, 7.5],
        ],
        FOOT,
        -0.3 * k,
        paving,
        paving,
        false,
      );
    }
  const inner = ring.slice(1, 7).map(([x, z]) => [-36.2 + (x + 36.2) * 0.8, z * 0.8]);
  for (let i = 0; i < 5; i++) {
    const wall = plane(inner[i], inner[i + 1], [-38.2, 0]);
    panel(out, wall, 'dark', 0, wall.length, 0, 4.16, 0, shadow);
  }
  for (const s of [-1, 1]) {
    const heart = [-39.2, 0];
    // closed side with a window band
    const side = plane([-35.4, 10.1 * s], [-43.2, 8.4 * s], heart);
    slab(out, side, 'white', 0, side.length, 0, 4.2, -0.5, -0.12, white);
    slab(out, side, 'white', 0, 0.35, 0, 4.2, -3.2, -0.12, white);
    if (detail > 0) panel(out, side, 'dark', 0.9, 4.3, 1.35, 2.5, -0.07, shadow);
    if (detail > 1) {
      slab(out, side, 'white', 5.2, side.length - 0.3, 1.45, 3.95, -0.2, -0.05, pale);
      slots(out, side, 5.3, side.length - 0.4, 1.55, 3.85, 0, detail);
    }
    if (detail > 1)
      for (let i = 0; i < 6; i++) {
        const u = 0.8 + i * 1.3;
        slab(out, side, 'white', u - 0.46, u + 0.46, 4.8, 5.4, -0.75, -0.25, white);
        panel(out, side, 'dark', u - 0.27, u + 0.27, 4.83, 5.2, -0.21, shadow);
      }
    // open side with columns over a low wall, and the canopy with the name
    const open = plane([-43.2, 8.4 * s], [-46.2, 2.2 * s], heart);
    slab(out, open, 'white', 0, open.length * 0.5, 0, 1.4, -0.5, -0.2, white);
    const posts = detail > 1 ? 7 : 3;
    if (detail > 0)
      for (let i = 0; i <= posts; i++) {
        const u = 0.2 + ((open.length - 0.4) * i) / posts;
        slab(out, open, 'white', u - 0.15, u + 0.15, 0, 4.2, -0.65, -0.2, white);
      }
    const [c0, c1] = [open.length * 0.5, open.length * 1.02];
    slab(out, open, 'white', c0, c1, 3.1, 3.7, -0.1, 2.2, white);
    if (detail > 0)
      for (const u of [c0 + 0.25, c1 - 0.25])
        slab(out, open, 'white', u - 0.18, u + 0.18, FOOT, 3.12, 1.7, 2.05, white);
    if (detail > 2)
      words(out, open, 'ALL SAINTS CATHEDRAL ONITSHA', (c0 + c1) / 2, 3.3, 0.155, 2.24, blue);
  }
  // white box with a dark gable on the plaza side of the blade
  box(out, 'white', -43.8, -37.6, 4.7, 6.75, -1.5, -0.35, white);
  box(out, 'white', -43.95, -37.4, 6.75, 7.5, -1.7, -0.35, white, pale);
  if (detail > 0) {
    const wall = plane([-43.8, -1.5], [-37.6, -1.5], [-41, 0]);
    sheetOn(
      out,
      wall,
      'dark',
      [
        [1.4, 4.82],
        [4.6, 4.82],
        [3, 6.4],
      ],
      0.05,
      shadow,
    );
  }
}

/** Bell tower: a white shaft of open storeys held by four curved stone wings, with a cap and a spire. */
function belfry(out, detail) {
  const [cx, cz, down] = [-50.1, 22.2, -1.55];
  const K = 0.957; // the shapes below were drawn at the first scale of the photographs
  const at = (x, y, z) => [cx + x * K, y * K + down, cz + z * K];
  const level4 = (h, y) => [at(-h, y, -h), at(h, y, -h), at(h, y, h), at(-h, y, h)];
  const cube = (slot, h, y0, y1, color, topColor) =>
    block(out, slot, level4(h, y0), level4(h, y1), color, topColor);
  cube('base', 4.5, FOOT - 1, -1.25, paving);
  const h = 1.87;
  const floors = [-1.3, 2.36, 6.9, 11.45, 15.9, 20.4, 24.8];
  const top = 28.56;
  if (detail < 2) cube('white', h, -1.3, top, white);
  floors.forEach((y0, i) => {
    const y1 = floors[i + 1] ?? top;
    if (i > 0) cube('stone', h + 0.42, y0 - 0.22, y0 + 0.22, stoneDark);
    for (let k = 0; k < 4; k++) {
      const [nx, nz] = [
        [0, 1],
        [1, 0],
        [0, -1],
        [-1, 0],
      ][k];
      const p = (u, y, d = 0) => at(nx * (h + d) + nz * u, y, nz * (h + d) - nx * u);
      const n = [nx, 0, nz];
      if (i === 0) {
        if (detail > 1) face(out, 'white', [p(-h, y0), p(h, y0), p(h, y1), p(-h, y1)], white, n);
        if (detail > 0 && nz !== 0)
          face(
            out,
            'dark',
            [p(-0.5, -1.2, 0.05), p(0.5, -1.2, 0.05), p(0.5, 0.95, 0.05), p(-0.5, 0.95, 0.05)],
            shadow,
            n,
          );
        continue;
      }
      // tall window with cut corners, open right through the tower
      const [a, b] = [y0 + 1.05, y1 - 0.85];
      const hole = [
        [-0.62, a + 0.3],
        [0, a],
        [0.62, a + 0.3],
        [0.62, b - 0.3],
        [0, b],
        [-0.62, b - 0.3],
      ];
      if (detail < 2) {
        if (detail === 1)
          face(
            out,
            'dark',
            [
              [-0.62, a + 0.15],
              [0.62, a + 0.15],
              [0.62, b - 0.15],
              [-0.62, b - 0.15],
            ].map(([u, y]) => p(u, y, 0.05)),
            shadow,
            n,
          );
        continue;
      }
      const rim = [
        [-h, y0],
        [0, y0],
        [h, y0],
        [h, y1],
        [0, y1],
        [-h, y1],
      ];
      for (const [d, dir, color] of [
        [0, n, white],
        [-0.3, n.map((v) => -v), pale],
      ])
        for (let e = 0; e < 6; e++) {
          const f = (e + 1) % 6;
          face(
            out,
            'white',
            [p(...rim[e], d), p(...rim[f], d), p(...hole[f], d), p(...hole[e], d)],
            color,
            dir,
          );
        }
      const heart = p(0, (a + b) / 2, -0.15);
      for (let e = 0; e < 6; e++) {
        const f = (e + 1) % 6;
        const side = [p(...hole[e]), p(...hole[f]), p(...hole[f], -0.3), p(...hole[e], -0.3)];
        face(out, 'white', side, pale, sub(heart, mid(side)));
      }
    }
    if (detail > 1 && i > 0) {
      const inside = level4(h, y1 - 0.3);
      face(out, 'white', inside, pale, [0, -1, 0]);
    }
  });
  // four curved wings on the corners
  const profile =
    detail > 1
      ? [
          [-7, 5.35],
          [-1.3, 5.28],
          [3, 4.95],
          [7, 4.74],
          [11.6, 4.68],
          [16, 4.8],
          [20, 5.05],
          [24, 5.42],
          [27, 5.74],
          [29.35, 6.02],
        ]
      : detail > 0
        ? [
            [-7, 5.35],
            [3, 4.95],
            [11.6, 4.68],
            [20, 5.05],
            [29.35, 6.02],
          ]
        : [
            [-7, 5.35],
            [11.6, 4.68],
            [29.35, 6.02],
          ];
  const inner = 2.35;
  for (let k = 0; k < 4; k++) {
    const g = Math.PI / 4 + (k * Math.PI) / 2;
    const [c, s] = [Math.cos(g), Math.sin(g)];
    const w = 0.48;
    const p = (r, y, t) => at(c * r - s * t, y, s * r + c * t);
    const inTop = 28.1;
    for (let i = 0; i + 1 < profile.length; i++) {
      const [[y0, r0], [y1, r1]] = [profile[i], profile[i + 1]];
      const last = i + 2 === profile.length;
      const m = last ? inTop : y1;
      for (const t of [-w, w]) {
        const n = [-s * t, 0, c * t];
        const outer = last
          ? [p(r0, y0, t), p(r1, y1, t), p(r1 - 0.85, 28.6, t), p(inner, m, t), p(inner, y0, t)]
          : [p(r0, y0, t), p(r1, y1, t), p(inner, m, t), p(inner, y0, t)];
        if (last) {
          face(out, 'stone', [outer[0], outer[1], outer[2]], stone, n);
          face(out, 'stone', [outer[0], outer[2], outer[3], outer[4]], stone, n);
        } else face(out, 'stone', outer, stone, n);
      }
      face(out, 'stone', [p(r0, y0, -w), p(r0, y0, w), p(r1, y1, w), p(r1, y1, -w)], stoneLit, [
        c,
        0,
        s,
      ]);
    }
    const r1 = profile.at(-1)[1];
    const line = [
      [r1, 29.35],
      [r1 - 0.85, 28.6],
      [inner, inTop],
    ];
    for (let i = 0; i < 2; i++) {
      const [a, b] = [line[i], line[i + 1]];
      face(out, 'stone', [p(...a, -w), p(...a, w), p(...b, w), p(...b, -w)], stoneDark, [0, 1, 0]);
    }
    face(
      out,
      'stone',
      [p(inner, -7, -w), p(inner, -7, w), p(inner, inTop, w), p(inner, inTop, -w)],
      stoneDark,
      [-c, 0, -s],
    );
  }
  cube('white', 2.36, top, 29.91, white, pale);
  if (detail > 0) cube('white', 1.3, 29.9, 30.95, white);
  if (detail > 1)
    for (const [nx, nz] of [
      [0, 1],
      [1, 0],
      [0, -1],
      [-1, 0],
    ]) {
      const p = (u, y) => at(nx * 1.35 + nz * u, y, nz * 1.35 - nx * u);
      face(out, 'dark', [p(-0.5, 30.25), p(0.5, 30.25), p(0.5, 30.75), p(-0.5, 30.75)], shadow, [
        nx,
        0,
        nz,
      ]);
    }
  const q = (r, y) => [at(-r, y, -r), at(r, y, -r), at(r, y, r), at(-r, y, r)];
  block(out, 'white', q(1.58, detail > 0 ? 30.9 : 29.9), q(0.2, 37.35), white);
  const cross = (x, y0, y1, z) =>
    block(
      out,
      'white',
      [at(-x, y0, -z), at(x, y0, -z), at(x, y0, z), at(-x, y0, z)],
      [at(-x, y1, -z), at(x, y1, -z), at(x, y1, z), at(-x, y1, z)],
      pale,
    );
  cross(0.09, 37.3, 40.1, 0.09);
  cross(0.08, 38.95, 39.15, 1.15);
}

function build(out, detail) {
  undersides = detail > 0;
  for (const s of [-1, 1]) {
    flank(out, s, detail);
    shoulder(out, s, detail);
    prow(out, s, detail);
  }
  blade(out);
  naveRoof(out);
  transept(out, detail);
  for (const s of [-1, 1]) angel(out, s, detail);
  hall(out, detail);
  entrance(out, detail);
  belfry(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
