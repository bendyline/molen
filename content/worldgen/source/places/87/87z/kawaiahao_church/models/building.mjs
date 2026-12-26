/**
 * Kawaiaha'o Church, Honolulu, 1842: a New England meeting house of 14,000 coral blocks, with four round
 * white columns before the doors, a square crenellated tower with clocks and louvred bells, a plain long nave
 * with two rows of windows, and a broad flight of steps.
 *
 * Frame (footprint.json): origin in the middle of the mapped church, the front with the tower on +Z towards
 * Punchbowl Street (north-west), +X towards the yard on the south-west; Y = 0 is the forecourt. Plan and
 * heights follow the Historic American Buildings Survey's measured drawings of 1966 (HABS HI-14): walls
 * 77 ft 10 in by 142 ft 8 in, ten windows a side, the eaves 8.4 and the battlements 22.7 metres above the floor.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, fan, fbox, lathe, quad4, rgb, roundArch, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  coral: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stucco', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'shingle_asphalt', roughness: 0.9 },
  steps: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
  paint: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.65 },
};

const CORAL = rgb('ab9f8c'),
  BAND = rgb('9a8f7d'),
  PLASTER = rgb('cdc4b0'),
  SURROUND = rgb('c3b49f'),
  WHITE = rgb('e6e4dc'),
  CREAM = rgb('d5cebd'),
  ROOF = rgb('5d5049'),
  EDGE = rgb('453a35'),
  SLATE = rgb('6d6460'),
  GLASS = rgb('3a4349'),
  DARK = rgb('26272a'),
  BLACK = rgb('17191c'),
  WOOD = rgb('a5652f'),
  STEP = rgb('a39e92'),
  SASH = rgb('7a6a5c');

const pick = (detail, ...values) => values[detail];
const pane = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
const box = (out, slot, x0, x1, z0, z1, y0, y1, color, options) =>
  abox(out, slot, [x0, y0, z0], [x1, y1, z1], color, options);
const walls = (x0, x1, z0, z1) => ({
  s: wallFace([x0, z1], [x1, z1]),
  e: wallFace([x1, z1], [x1, z0]),
  n: wallFace([x1, z0], [x0, z0]),
  w: wallFace([x0, z0], [x0, z1]),
});

const HW = 11.86, // half width of the nave
  Z0 = -21.72,
  Z1 = 21.76, // the front wall
  EAVE = 9.51, // walls; the roof is 0.57 thicker
  RIDGE = 15.23,
  FLOOR = 1.55,
  LOW = 2.5, // sills of the two rows of windows
  HIGH = 6.2,
  DOOR = 6, // the bay with the side doors, counted from the front
  SHOULDER = FLOOR + 10.04; // where the tower comes free of the porch

/** A round-headed or flat window: glass behind a plaster surround with real depth, sashes in the closeup. */
function sash(out, F, u, y, w, h, round, detail, { glass = GLASS, bars = 3, rows = 5, surround = 0.17 } = {}) {
  const r = w / 2,
    spring = round ? y + h - r : y + h;
  if (detail < 2) {
    if (detail === 1 && round) return fan(out, 'glass', [[-r, y], [r, y], ...roundArch(r, 4).reverse().map(([a, b]) => [a, spring + b])].map(([a, b]) => F.P(u + a, b, 0.05)), glass);
    return pane(out, 'glass', F, u - r, u + r, y, y + h, 0.05, glass);
  }
  const n = detail === 3 ? 12 : 6,
    head = round ? roundArch(r, n) : [[-r, 0], [r, 0]],
    outer = round ? roundArch(r + surround, n) : [[-r - surround, 0], [r + surround, 0]];
  fan(out, 'glass', [[-r, y], [r, y], ...head.slice().reverse().map(([a, b]) => [a, spring + b])].map(([a, b]) => F.P(u + a, b, 0.04)), glass);
  const D = 0.1,
    P = (a, b, d) => F.P(u + a, spring + b, d);
  if (round) {
    for (let i = 0; i < n; i++) {
      const a = head[i], b = head[i + 1], c = outer[i + 1], e = outer[i];
      quad4(out, 'trim', P(...a, D), P(...b, D), P(...c, D), P(...e, D), SURROUND);
      quad4(out, 'trim', P(...e, D), P(...c, D), P(...c, 0), P(...e, 0), SURROUND);
      quad4(out, 'trim', P(...b, D), P(...a, D), P(...a, 0), P(...b, 0), SURROUND);
    }
  } else fbox(out, 'trim', F, u - r - 0.2, u + r + 0.2, spring, spring + 0.31, 0, D, SURROUND, { bottom: true });
  for (const s of [-1, 1]) fbox(out, 'trim', F, u + (s < 0 ? -r - surround : r), u + (s < 0 ? -r : r + surround), y, spring, 0, D, SURROUND);
  fbox(out, 'trim', F, u - r - surround, u + r + surround, y - 0.14, y, 0, D + 0.05, SURROUND, { bottom: true });
  if (detail < 3) return;
  const bar = (u0, u1, y0, y1) => pane(out, 'paint', F, u + u0, u + u1, y0, y1, 0.08, SASH),
    top = (a) => (round ? spring + Math.sqrt(Math.max(0, r * r - a * a)) : spring);
  for (let i = 1; i <= bars; i++) {
    const a = -r + (w * i) / (bars + 1);
    bar(a - 0.025, a + 0.025, y, top(a));
  }
  for (let i = 1; i <= rows; i++) {
    const b = y + ((spring - y) * i) / rows;
    bar(-r, r, b - (i === Math.ceil(rows / 2) ? 0.06 : 0.025), b + (i === Math.ceil(rows / 2) ? 0.06 : 0.025));
  }
  for (const s of [-1, 1]) bar(s < 0 ? -r : r - 0.07, s < 0 ? -r + 0.07 : r, y, spring);
}
/** A louvred opening with a round head and a Y in the bell stage. */
function louvres(out, F, u, y, w, h, detail, color, bell) {
  sash(out, F, u, y, w, h, true, Math.min(detail, 2), { glass: bell ? DARK : color });
  if (detail < 2) return;
  const r = w / 2,
    spring = y + h - r,
    n = pick(detail, 0, 0, 6, bell ? 13 : 20);
  for (let i = 0; i < n; i++) {
    const b = y + 0.06 + ((h - 0.2) * i) / n,
      a = b > spring ? Math.sqrt(Math.max(0, r * r - (b - spring) * (b - spring))) - 0.05 : r;
    if (a < 0.15) continue;
    quad4(out, 'paint', F.P(u - a, b, 0.13), F.P(u + a, b, 0.13), F.P(u + a, b + ((h - 0.2) / n) * 0.6, 0.05), F.P(u - a, b + ((h - 0.2) / n) * 0.6, 0.05), bell ? rgb('8d897f') : color);
  }
  fbox(out, 'paint', F, u - 0.07, u + 0.07, y, bell ? spring + 0.25 : y + h - 0.02, 0.04, 0.2, bell ? CREAM : WHITE);
  if (bell)
    for (const s of [-1, 1]) {
      const p = [[0, spring + 0.1], [s * r * 0.35, spring + r * 0.5], [s * r * 0.72, spring + r * 0.72]];
      for (let i = 0; i < 2; i++) {
        const l = [F.P(u + p[i][0], p[i][1] - 0.07, 0.19), F.P(u + p[i + 1][0], p[i + 1][1] - 0.07, 0.19), F.P(u + p[i + 1][0], p[i + 1][1] + 0.07, 0.19), F.P(u + p[i][0], p[i][1] + 0.07, 0.19)];
        quad4(out, 'paint', ...(s > 0 ? l : l.reverse()), CREAM);
      }
    }
}

/** Strokes of the Roman numerals; each letter is [width, lines from (x, y) to (x, y)] in a cell one high. */
const ROMAN = {
  I: [0.26, [[0.13, 0, 0.13, 1]]],
  V: [0.56, [[0.06, 1, 0.28, 0], [0.28, 0, 0.5, 1]]],
  X: [0.58, [[0.06, 0, 0.52, 1], [0.06, 1, 0.52, 0]]],
};
const HOURS = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
function clock(out, F, u, y, detail, R = 1.67, dial = true) {
  const n = pick(detail, 8, 12, 20, 40),
    disc = (r, d, slot, color) => fan(out, slot, Array.from({ length: n }, (_, i) => F.P(u + r * Math.cos((i / n) * 2 * Math.PI), y + r * Math.sin((i / n) * 2 * Math.PI), d)), color);
  disc(R + 0.09, 0.07, 'trim', WHITE);
  disc(R, 0.12, 'paint', BLACK);
  if (detail < 1 || !dial) return;
  // Point at angle a (clockwise from twelve), radius r, o to the side.
  const at = (a, r, o, d) => F.P(u + r * Math.sin(a) + o * Math.cos(a), y + r * Math.cos(a) - o * Math.sin(a), d),
    stroke = (a, o0, r0, o1, r1, w, d) => {
      const l = Math.hypot(o1 - o0, r1 - r0), no = ((r1 - r0) / l) * w, nr = (-(o1 - o0) / l) * w;
      quad4(out, 'paint', at(a, r0 - nr, o0 - no, d), at(a, r0 + nr, o0 + no, d), at(a, r1 + nr, o1 + no, d), at(a, r1 - nr, o1 - no, d), WHITE);
    };
  if (detail === 3)
    HOURS.forEach((text, i) => {
      const k = 0.37, letters = [...text], total = letters.reduce((s, c) => s + ROMAN[c][0], 0) * k;
      let o = -total / 2;
      for (const c of letters) {
        const [w, lines] = ROMAN[c];
        lines.forEach(([x0, y0, x1, y1], j) => stroke((i * Math.PI) / 6, o + x0 * k, 1.1 + y0 * k, o + x1 * k, 1.1 + y1 * k, c === 'I' || (c === 'V' && j === 0) || (c === 'X' && j === 1) ? 0.034 : 0.018, 0.15));
        o += w * k;
      }
    });
  else for (let i = 0; i < 12; i++) stroke((i * Math.PI) / 6, 0, 1.12, 0, 1.48, 0.06, 0.16);
  stroke(-0.95, 0, -0.25, 0, 0.95, 0.06, 0.19);
  stroke(1.55, 0, -0.35, 0, 1.22, 0.045, 0.22);
}

function nave(out, detail) {
  // Walls: a plastered basement under coral blocks.
  box(out, 'coral', -HW, HW, Z0, Z1, -1, EAVE, CORAL, { bottom: false });
  const W = walls(-HW, HW, Z0, Z1),
    slope = (RIDGE - EAVE) / HW;
  for (const F of [W.s, W.n]) tri(out, 'coral', F.P(0, EAVE, 0), F.P(2 * HW, EAVE, 0), F.P(HW, RIDGE, 0), CORAL);
  if (detail > 0) for (const F of Object.values(W)) fbox(out, 'trim', F, -0.1, F.length + 0.1, -1, 1.4, 0, 0.1, PLASTER);
  // Roof slabs with thickness, a cream cornice under the eaves and along the gables.
  const o = 0.28, g = 0.42, t = 0.22, za = Z0 - g, zb = Z1 + g;
  for (const s of [-1, 1]) {
    const e = [s * (HW + o), EAVE + 0.35 - slope * o], r = [0, RIDGE + 0.35],
      q = (p, z, k = 0) => [p[0], p[1] + k, z],
      turn = s > 0 ? (l) => l : (l) => l.slice().reverse();
    quad4(out, 'roof', ...turn([q(e, zb, t), q(e, za, t), q(r, za, t), q(r, zb, t)]), ROOF);
    quad4(out, 'trim', ...turn([q(e, za), q(e, zb), q(r, zb), q(r, za)]), CREAM);
    quad4(out, 'roof', ...turn([q(e, zb), q(e, za), q(e, za, t), q(e, zb, t)]), EDGE);
    for (const [z, k] of [[zb, 1], [za, -1]]) {
      const l = [q(e, z), q(e, z, t), q(r, z, t), q(r, z)];
      quad4(out, 'roof', ...(s * k > 0 ? l : l.reverse()), EDGE);
    }
    if (detail > 0) {
      // Raking cornice and eaves cornice.
      for (const F of [W.s, W.n]) {
        const side = s * (F.along[0] > 0 ? 1 : -1), a = side > 0 ? 2 * HW + 0.2 : -0.2, h = 0.4,
          p = [a, EAVE + 0.33 - slope * 0.2], c = [HW, RIDGE + 0.33],
          l = [F.P(p[0], p[1] - h, 0.3), F.P(c[0], c[1] - h, 0.3), F.P(c[0], c[1], 0.3), F.P(p[0], p[1], 0.3)],
          b = [F.P(p[0], p[1] - h, 0.3), F.P(p[0], p[1] - h, 0), F.P(c[0], c[1] - h, 0), F.P(c[0], c[1] - h, 0.3)];
        quad4(out, 'trim', ...(side < 0 ? l : l.reverse()), CREAM);
        quad4(out, 'trim', ...(side < 0 ? b : b.reverse()), CREAM);
      }
      const F = s > 0 ? W.e : W.w;
      fbox(out, 'trim', F, 0, F.length, EAVE - 0.1, EAVE + 0.24, 0, 0.22, CREAM, { bottom: true });
    }
  }
  if (detail > 0) for (const F of [W.s, W.n]) fbox(out, 'coral', F, 0, F.length, EAVE - 0.3, EAVE - 0.08, 0, 0.1, BAND, { bottom: true });
  // Two rows of ten windows along the sides; the seventh from the front is a door on both.
  for (const F of [W.e, W.w])
    for (let i = 0; i < 10; i++) {
      const a = 2.72 + 4.19 * i,
        u = F === W.e ? a : F.length - a;
      sash(out, F, u, HIGH, 1.3, 2.55, true, detail);
      if (i === DOOR) sash(out, F, u, FLOOR, 1.4, 2.85, false, detail, { rows: 5 });
      else {
        sash(out, F, u, LOW, 1.3, 1.9, false, detail, { rows: 4 });
        if (detail > 1) pane(out, 'glass', F, u - 0.6, u + 0.6, 0.08, 0.92, 0.13, DARK);
      }
    }
  for (const F of [W.e, W.w]) {
    // Rain pipes.
    if (detail > 1) for (const u of [0.35, F.length / 2, F.length - 0.35]) fbox(out, 'paint', F, u - 0.08, u + 0.08, 0, EAVE - 0.1, 0.1, 0.23, SASH);
  }
  // Front windows beside the porch.
  for (const s of [-1, 1]) {
    sash(out, W.s, HW + s * 8.25, HIGH, 1.3, 2.55, true, detail);
    sash(out, W.s, HW + s * 8.25, LOW, 1.3, 1.9, false, detail, { rows: 4 });
  }
  // The back: two tall windows, a door between them at the head of a double stair.
  for (const s of [-1, 1]) {
    sash(out, W.n, HW + s * 8.13, HIGH, 1.3, 2.55, true, detail);
    sash(out, W.n, HW + s * 8.13, LOW, 1.3, 1.9, false, detail, { rows: 4 });
    sash(out, W.n, HW + s * 3.83, 2.77, 1.9, 4.05, true, detail, { bars: 5, rows: 7 });
    if (detail > 1) pane(out, 'glass', W.n, HW + s * 8.13 - 0.6, HW + s * 8.13 + 0.6, 0.08, 0.92, 0.13, DARK);
  }
  louvres(out, W.n, HW, 5.85, 1.4, 2.85, detail, WHITE, false);
  if (detail > 1) fan(out, 'glass', roundArch(0.66, 8).reverse().map(([a, b]) => W.n.P(HW + a, 12.4 + b * 0.6, 0.05)), DARK);
  sash(out, W.n, HW, FLOOR, 1.2, 2.5, true, Math.min(detail, 2), { glass: PLASTER });
  if (detail > 0) {
    fbox(out, 'steps', W.n, HW - 0.75, HW + 0.75, -0.6, FLOOR, 0, 2.1, PLASTER);
    const steps = pick(detail, 0, 3, 9, 9), k = FLOOR / steps;
    for (const s of [-1, 1])
      for (let i = 0; i < steps; i++) {
        const a = HW + s * (0.75 + (3.15 * i) / steps), b = HW + s * (0.75 + (3.15 * (i + 1)) / steps);
        fbox(out, 'steps', W.n, Math.min(a, b), Math.max(a, b), -0.6, FLOOR - k * (i + 1) + 0.02, 0, 1.95, STEP);
      }
    if (detail > 1) for (const s of [-1, 1]) {
      const a = HW + s * 0.75, b = HW + s * 3.9, d0 = 1.95, d1 = 2.1,
        f = [W.n.P(a, -0.6, d1), W.n.P(b, -0.6, d1), W.n.P(b, 0.15, d1), W.n.P(a, FLOOR + 0.12, d1)],
        bk = [W.n.P(a, -0.6, d0), W.n.P(b, -0.6, d0), W.n.P(b, 0.15, d0), W.n.P(a, FLOOR + 0.12, d0)];
      quad4(out, 'trim', ...(s > 0 ? f : f.slice().reverse()), PLASTER);
      quad4(out, 'trim', ...(s > 0 ? bk.slice().reverse() : bk), PLASTER);
      quad4(out, 'trim', ...(s > 0 ? [f[3], f[2], bk[2], bk[3]] : [bk[3], bk[2], f[2], f[3]]), PLASTER);
      quad4(out, 'trim', ...(s > 0 ? [f[1], bk[1], bk[2], f[2]] : [bk[1], f[1], f[2], bk[2]]), PLASTER);
      if (detail === 3) {
        // Iron railing.
        for (let i = 0; i <= 8; i++) {
          const u = a + ((b - a) * i) / 8, y = FLOOR + 0.12 - ((FLOOR - 0.03) * i) / 8;
          fbox(out, 'paint', W.n, u - 0.02, u + 0.02, y, y + 0.9, 2, 2.04, BLACK);
        }
        const rail = (d) => [W.n.P(a, FLOOR + 1, d), W.n.P(b, 1.03, d), W.n.P(b, 1.08, d), W.n.P(a, FLOOR + 1.05, d)];
        quad4(out, 'paint', ...(s > 0 ? rail(2.05) : rail(2.05).reverse()), BLACK);
        quad4(out, 'paint', ...(s > 0 ? rail(1.99).reverse() : rail(1.99)), BLACK);
      }
    }
  }
}

const PZ = Z1 + 0.57, // wall behind the columns, in one plane with the tower
  CZ = PZ + 0.06, // the columns are half engaged in it
  BZ = Z1 + 1.25, // front of the block they carry
  TOP = FLOOR + 8.2, // of the columns
  CORNICE = FLOOR + 9.05;
function porch(out, detail) {
  box(out, 'coral', -5.3, 5.3, Z1 - 0.5, PZ, -1, TOP, CORAL, { bottom: false });
  box(out, 'coral', -5.3, 5.3, Z1 - 0.5, BZ, TOP, CORNICE, CORAL);
  box(out, 'trim', -5.56, 5.56, Z1 - 0.5, BZ + 0.23, CORNICE - 0.03, CORNICE + 0.22, WHITE);
  if (detail > 1) box(out, 'trim', -5.2, 5.2, PZ - 0.1, BZ - 0.06, TOP - 0.05, TOP + 0.06, WHITE);
  // Two low steps of stone from the porch up to the tower.
  if (detail > 0) box(out, 'coral', -4.6, 4.6, Z1 - 0.5, PZ, CORNICE + 0.2, CORNICE + 0.52, CORAL);
  box(out, 'coral', -3.58, 3.58, Z1 - 0.5, PZ, CORNICE + (detail > 0 ? 0.52 : 0.2), SHOULDER, CORAL);
  const n = pick(detail, 5, 8, 14, 28);
  for (const x of [-4.76, -2.14, 2.14, 4.76]) {
    lathe(out, 'trim', [x, CZ], pick(detail,
      [[FLOOR, 0.54, 0.54], [TOP, 0.43, 0.43]],
      [[FLOOR, 0.55, 0.55], [TOP - 0.3, 0.43, 0.43]],
      [[FLOOR + 0.36, 0.53, 0.53], [5, 0.5, 0.5], [TOP - 0.62, 0.42, 0.42], [TOP - 0.55, 0.49, 0.49], [TOP - 0.28, 0.54, 0.54]],
      [[FLOOR + 0.36, 0.53, 0.53], [4, 0.51, 0.51], [7, 0.46, 0.46], [TOP - 0.62, 0.42, 0.42], [TOP - 0.58, 0.48, 0.48], [TOP - 0.52, 0.48, 0.48], [TOP - 0.44, 0.49, 0.49], [TOP - 0.3, 0.55, 0.55], [TOP - 0.27, 0.55, 0.55]]), n, WHITE);
    if (detail > 0) box(out, 'trim', x - 0.56, x + 0.56, CZ - 0.56, CZ + 0.56, TOP - 0.28, TOP, WHITE);
    if (detail > 1) lathe(out, 'trim', [x, CZ], [[FLOOR - 0.02, 0.61, 0.61], [FLOOR + 0.34, 0.61, 0.61], [FLOOR + 0.38, 0.54, 0.54]], n, WHITE);
  }
  const F = wallFace([-5.3, PZ], [5.3, PZ]), m = 5.3;
  // Doors in white reveals; the middle one stands open under a fanlight.
  const door = (u, w, h, open) => {
    const r = w / 2, spring = FLOOR + h - r, k = pick(detail, 0, 6, 10, 16);
    if (detail === 0) return pane(out, 'glass', F, u - r, u + r, FLOOR, FLOOR + h, 0.05, open ? DARK : WOOD);
    fan(out, 'trim', [[-r - 0.22, FLOOR], [r + 0.22, FLOOR], ...roundArch(r + 0.22, k).reverse().map(([a, b]) => [a, spring + b])].map(([a, b]) => F.P(u + a, b, 0.05)), WHITE);
    fan(out, 'glass', [[-r, FLOOR], [r, FLOOR], ...roundArch(r, k).reverse().map(([a, b]) => [a, spring + b])].map(([a, b]) => F.P(u + a, b, 0.09)), open ? DARK : GLASS);
    const top = spring - (open ? 0.1 : 0.15);
    fbox(out, 'trim', F, u - r, u + r, top - 0.12, top + 0.06, 0.05, 0.16, WHITE, { bottom: true });
    if (!open) {
      pane(out, 'paint', F, u - r + 0.06, u + r - 0.06, FLOOR + 0.03, top - 0.12, 0.13, WOOD);
      if (detail === 3) for (const [y0, y1] of [[0.2, 0.65], [0.78, 1.15], [1.28, top - 0.3 - FLOOR]]) fbox(out, 'paint', F, u - r + 0.17, u + r - 0.17, FLOOR + y0, FLOOR + y1, 0.13, 0.16, rgb('8d5226'), { bottom: true });
    } else if (detail > 1) {
      // The leaves folded back, and the panes of the fanlight.
      for (const s of [-1, 1]) fbox(out, 'paint', F, u + s * r * 0.96 - (s > 0 ? 0.42 : 0), u + s * r * 0.96 + (s > 0 ? 0 : 0.42), FLOOR + 0.03, top - 0.12, 0.09, 0.13, rgb('6b3420'));
      pane(out, 'glass', F, u - r + 0.05, u + r - 0.05, top + 0.06, spring + 0.1, 0.12, GLASS);
      if (detail === 3) for (let i = 1; i < 6; i++) {
        const a = -r + (w * i) / 6;
        pane(out, 'paint', F, u + a - 0.02, u + a + 0.02, top + 0.06, spring + Math.sqrt(Math.max(0, r * r - a * a)) - 0.02, 0.15, WHITE);
      }
    }
  };
  door(m, 2, 3.82, true);
  door(m - 3.47, 0.94, 2.94, false);
  door(m + 3.47, 0.94, 2.94, false);
  louvres(out, F, m, HIGH, 1.25, 2.55, detail, WHITE, false);
  if (detail === 3) for (const u of [m - 3.47, m, m + 3.47]) {
    const c = F.P(u, 0, 0.45), y = u === m ? 5.95 : 5.05;
    lathe(out, 'paint', [c[0], c[2]], [[y - 0.45, 0.12, 0.12], [y - 0.05, 0.19, 0.19], [y + 0.12, 0.05, 0.05]], 6, rgb('4d5a55'), { capBottom: true });
    fbox(out, 'paint', F, u - 0.02, u + 0.02, y + 0.08, y + 0.14, 0, 0.47, rgb('4d5a55'), { bottom: true });
  }
  // A broad landing and eleven steps on three sides, with iron rails down the corners.
  const steps = pick(detail, 2, 4, 11, 11), run = 3.7, rise = FLOOR / steps, LZ = Z1 + 4.5;
  box(out, 'steps', -5.4, 5.4, Z1, LZ, -0.7, FLOOR, STEP, { bottom: false });
  for (let i = 1; i < steps; i++) {
    const k = (run * i) / (steps - 1), y = FLOOR - rise * i;
    box(out, 'steps', -5.4 - k, 5.4 + k, Z1 + 1.4, LZ + k, i === steps - 1 ? -0.7 : y - rise - 0.02, y, STEP, { bottom: false });
  }
  if (detail > 1) for (const s of [-1, 1]) {
    // Planters against the wall beside the steps.
    for (const [x0, x1, y] of [[5.35, 7.6, 1.25], [7.6, 9, 0.73]]) box(out, 'trim', s > 0 ? x0 : -x1, s > 0 ? x1 : -x0, Z1, Z1 + 1.4, -0.7, y, PLASTER);
    const a = [s * 5.3, LZ - 0.1], b = [s * 9, LZ + 3.6], line = (k, y) => [a[0] + (b[0] - a[0]) * k, FLOOR * (1 - k) + y, a[1] + (b[1] - a[1]) * k];
    for (const k of [0, 0.33, 0.66, 1]) {
      const p = line(k, 0);
      box(out, 'paint', p[0] - 0.03, p[0] + 0.03, p[2] - 0.03, p[2] + 0.03, p[1] - 0.3, p[1] + 0.92, BLACK);
    }
    for (const [w, h] of [[0.03, 0], [0, 0.03]]) {
      const p = line(0, 0.88), q = line(1, 0.88), l = [[p[0] - w * s, p[1] - h, p[2] + w], [q[0] - w * s, q[1] - h, q[2] + w], [q[0] + w * s, q[1] + h, q[2] - w], [p[0] + w * s, p[1] + h, p[2] - w]];
      quad4(out, 'paint', ...l, BLACK);
      quad4(out, 'paint', ...l.slice().reverse(), BLACK);
    }
  }
}

const TW = 2.6, // half width of the tower
  TD = 3.02, // half its depth
  TZ = PZ - TD, // its middle; the front stands before the gable
  SILL = FLOOR + 17.1,
  HEAD = FLOOR + 21.36;
function tower(out, detail) {
  const at = (h) => walls(-TW - h, TW + h, TZ - TD - h, TZ + TD + h),
    ring = (h, y0, y1) => box(out, 'coral', -TW - h, TW + h, TZ - TD - h, TZ + TD + h, y0, y1, BAND);
  box(out, 'coral', -TW, TW, TZ - TD, TZ + TD, SHOULDER, HEAD + 0.1, CORAL, { bottom: false });
  if (detail > 0) {
    ring(0.12, SILL - 0.45, SILL - 0.22);
    ring(0.29, SILL - 0.22, SILL);
    ring(0.1, HEAD - 0.24, HEAD);
    ring(0.17, HEAD, HEAD + 0.29);
  }
  Object.entries(at(0)).forEach(([side, F]) => {
    const u = F.length / 2;
    if (side === 'n') clock(out, F, u, FLOOR + 15.5, detail, 1.04, false);
    else clock(out, F, u, FLOOR + 14.68, detail);
    if (side === 's' && detail > 1) fan(out, 'glass', roundArch(0.62, 8).reverse().map(([a, b]) => F.P(u + a, FLOOR + 11.47 + b * 0.62, 0.05)), DARK);
    louvres(out, F, u, FLOOR + 17.69, 1.6, 2.6, detail, DARK, true);
  });
  // Battlements: broad ones at the corners, lower ones between, five on the front and back and six on the sides.
  if (detail === 0) return box(out, 'coral', -TW, TW, TZ - TD, TZ + TD, HEAD, HEAD + 1.1, CORAL);
  const w = 0.35;
  for (const [side, F] of Object.entries(at(0))) {
    fbox(out, 'coral', F, 0, F.length, HEAD + 0.29, HEAD + 0.75, -w, 0, CORAL);
    const front = side === 's' || side === 'n', n = detail === 1 ? 3 : front ? 5 : 6, pitch = detail === 1 ? 1.2 : front ? 0.714 : 0.78, half = detail === 1 ? 0.35 : 0.21;
    for (let i = 0; i < n; i++) {
      const u = F.length / 2 + (i - (n - 1) / 2) * pitch;
      fbox(out, 'coral', F, u - half, u + half, HEAD + 0.75, HEAD + 1.19, -w, 0.03, BAND);
    }
    fbox(out, 'coral', F, 0, 0.68, HEAD + 0.75, HEAD + 1.14, -0.68, 0, CORAL);
    fbox(out, 'coral', F, -0.05, 0.73, HEAD + 1.14, HEAD + 1.37, -0.73, 0.05, BAND, { bottom: true });
  }
  box(out, 'steps', -TW + 0.1, TW - 0.1, TZ - TD + 0.1, TZ + TD - 0.1, HEAD + 0.2, HEAD + 0.36, STEP);
}
/** A sloping wall between u0 and u1: its top falls from ya at depth d0 to yb at depth d1. */
function slopeWall(out, F, u0, u1, d0, d1, ya, yb, color) {
  const P = F.P, B = -0.6;
  quad4(out, 'trim', P(u0, ya, d0), P(u0, yb, d1), P(u1, yb, d1), P(u1, ya, d0), color);
  quad4(out, 'trim', P(u0, B, d1), P(u1, B, d1), P(u1, yb, d1), P(u0, yb, d1), color);
  quad4(out, 'trim', P(u0, B, d0), P(u0, B, d1), P(u0, yb, d1), P(u0, ya, d0), color);
  quad4(out, 'trim', P(u1, B, d1), P(u1, B, d0), P(u1, ya, d0), P(u1, yb, d1), color);
}
/** A gable roof on a frame F, its ridge running out from the wall to depth d. */
function gable(out, F, u, half, y, rise, d, detail) {
  for (const s of [-1, 1]) {
    const q = [F.P(u + s * half, y, d), F.P(u + s * half, y, 0), F.P(u, y + rise, 0), F.P(u, y + rise, d)], b = q.map(([a, h, c]) => [a, h - 0.12, c]);
    quad4(out, 'roof', ...(s > 0 ? q : q.slice().reverse()), SLATE);
    quad4(out, 'trim', ...(s > 0 ? b.slice().reverse() : b), CREAM);
    if (detail > 1) quad4(out, 'trim', ...(s > 0 ? [b[0], q[0], q[3], b[3]] : [b[3], q[3], q[0], b[0]]), CREAM);
    if (detail > 1) quad4(out, 'trim', ...(s > 0 ? [b[1], q[1], q[0], b[0]] : [b[0], q[0], q[1], b[1]]), CREAM);
  }
  tri(out, 'trim', F.P(u - half + 0.15, y - 0.02, d - 0.12), F.P(u + half - 0.15, y - 0.02, d - 0.12), F.P(u, y + rise - 0.12, d - 0.12), CREAM);
}
/** Stairs to the side doors, the slated shelter over the basement entry on the King Street side, and the
 * covered stair near the back corner on the other. */
function sides(out, detail) {
  if (detail < 1) return;
  const W = walls(-HW, HW, Z0, Z1), k = Z1 - Z0, door = 2.72 + 4.19 * DOOR, n = pick(detail, 0, 3, 9, 9), rise = FLOOR / n;
  // King Street: straight out from the wall between two sloping walls.
  let F = W.w, u = k - door;
  for (let i = 0; i < n; i++) fbox(out, 'steps', F, u - 0.8, u + 0.8, -0.6, FLOOR - rise * i, 0, 0.9 + (2.7 * i) / (n - 1), STEP);
  for (const s of [-1, 1]) slopeWall(out, F, u + (s > 0 ? 0.8 : -0.96), u + (s > 0 ? 0.96 : -0.8), 0, 3.6, FLOOR + 0.45, 0.2, PLASTER);
  u = k - 32.1;
  fbox(out, 'steps', F, u - 1.15, u + 1.15, -0.6, 0.12, 0.1, 4.1, STEP);
  gable(out, F, u, 1.45, 2.1, 0.62, 4.2, detail);
  if (detail > 1) for (const s of [-1, 1]) for (const d of [0.4, 2.2, 3.85]) fbox(out, 'trim', F, u + s * 1.08 - 0.07, u + s * 1.08 + 0.07, 0.1, 2.16, d - 0.07, d + 0.07, CREAM);
  // The yard: along the wall, down towards the front.
  F = W.e;
  fbox(out, 'steps', F, door - 0.9, door + 0.9, -0.6, FLOOR, 0, 1.5, PLASTER);
  for (let i = 1; i < n; i++) fbox(out, 'steps', F, door - 0.9 - (2.7 * i) / (n - 1), door - 0.9, -0.6, FLOOR - rise * i, 0, 1.5, STEP);
  if (detail === 3) {
    for (let i = 0; i <= 6; i++) {
      const a = door - 0.95 - (2.6 * i) / 6, y = FLOOR * (1 - i / 6.6);
      fbox(out, 'paint', F, a - 0.02, a + 0.02, y - 0.1, y + 0.9, 1.42, 1.46, BLACK);
    }
    for (const a of [door + 0.85, door, door - 0.9]) fbox(out, 'paint', F, a - 0.02, a + 0.02, FLOOR, FLOOR + 0.92, 1.42, 1.46, BLACK);
    fbox(out, 'paint', F, door - 0.95, door + 0.87, FLOOR + 0.9, FLOOR + 0.95, 1.41, 1.47, BLACK, { bottom: true });
    const a = door - 0.95, b = door - 3.55, y = FLOOR * (1 - 6 / 6.6), l = [F.P(b, y + 0.88, 1.47), F.P(a, FLOOR + 0.88, 1.47), F.P(a, FLOOR + 0.95, 1.47), F.P(b, y + 0.95, 1.47)], g = l.map((p) => [p[0] - 0.06, p[1], p[2]]);
    quad4(out, 'paint', ...l, BLACK);
    quad4(out, 'paint', ...g.slice().reverse(), BLACK);
    quad4(out, 'paint', l[3], l[2], g[2], g[3], BLACK);
  }
  u = 40.55;
  for (const s of [-1, 1]) fbox(out, 'trim', F, u + (s > 0 ? 1.27 : -1.47), u + (s > 0 ? 1.47 : -1.27), -0.6, 5, 0, 3.6, PLASTER);
  fbox(out, 'steps', F, u - 1.27, u + 1.27, -0.6, FLOOR, 0, 1.4, STEP);
  for (let i = 1; i < n; i++) fbox(out, 'steps', F, u - 1.27, u + 1.27, -0.6, FLOOR - rise * i, 0, 1.4 + (2.1 * i) / (n - 1), STEP);
  gable(out, F, u, 2.1, 4.85, 0.95, 3.75, detail);
}

function build(out, detail) {
  nave(out, detail);
  porch(out, detail);
  tower(out, detail);
  sides(out, detail);
}
const wrap = (detail, maxTriangles) => layered(outward((out) => build(out, detail), { maxTriangles }), { over: ['coral', 'steps', 'trim', 'roof', 'glass', 'paint'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
