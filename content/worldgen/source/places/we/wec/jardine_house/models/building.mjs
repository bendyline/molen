/**
 * Jardine House, Hong Kong (Palmer and Turner, 1973; recladded 1984): a plain shaft of pale metal panels with
 * 46 rows of round windows, twelve across the long sides and seven across the short ones, cut corners, tapering
 * legs round an open ground floor and a hipped roof that floats over a dark gap.
 *
 * Frame (footprint.json): origin in the middle of the mapped plan, +Z to the harbour, Y = 0 the plaza. Plan and
 * the heights of eaves and roof are the mapped ones; rows, columns and the legs were counted and scaled on photographs.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, extrude, facade, fan, fbox, quad4, rgb, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  panel: { slot: 'wall', graph: 'metal_painted', roughness: 0.55, metallic: 0.15 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.5, metallic: 0.15 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.2, metallic: 0.1 },
  paving: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9 },
};

const PANEL = rgb('c3c5c4'),
  PALE = rgb('d6d8d7'),
  JOINT = rgb('8f9291'),
  EDGE = rgb('dcdedd'),
  GLASS = rgb('34434d'),
  LIGHT = rgb('9fb8b4'),
  VENT = rgb('14181a'),
  LOBBY = rgb('3c5450'),
  FRAME = rgb('8c9290'),
  ROOF = rgb('cfd0ca'),
  SEAM = rgb('b7b9b4'),
  DARK = rgb('33383a'),
  PLANT = rgb('6d7272'),
  GREEN = rgb('47574f'),
  FLOOR = rgb('9a9d9b');

const range = (n) => Array.from({ length: n }, (_, i) => i);
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const scatter = (a, b, c) => {
  const v = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453;
  return v - Math.floor(v);
};

const HX = 27.4,
  HZ = 17.65, // half the plan
  CUT = 1.9, // cut corners
  EAVES = 168.5,
  BASE = 11.4, // ledge over the legs
  HEAD = 7.6, // head of the openings
  ROW = 3.39,
  ROWS = 46,
  COL = 4,
  FIRST = 13.45, // middle of the lowest windows
  R = 0.93,
  VENTS = 15; // the row of the machine floor
/** Rows whose lower edge carries a ledge, from below. */
const LEDGES = [7, 15, 26];
const rowY = (i) => FIRST + i * ROW;
const ring = (d = 0) => {
  // A ring set far back keeps a small cut: a negative one crosses over and turns the corners inside out.
  const [x, z, c] = [HX + d, HZ + d, Math.max(0.4, CUT + d * 0.6)];
  return [[-x + c, z], [x - c, z], [x, z - c], [x, -z + c], [x - c, -z], [-x + c, -z], [-x, -z + c], [-x, z - c]];
};
/** The four sides with windows; u runs from the middle. */
const SIDES = [
  { F: facade([0, HZ], [1, 0]), half: HX - CUT, cols: 12, bays: 3, k: 0 },
  { F: facade([HX, 0], [0, -1]), half: HZ - CUT, cols: 7, bays: 2, k: 1 },
  { F: facade([0, -HZ], [-1, 0]), half: HX - CUT, cols: 12, bays: 3, k: 2 },
  { F: facade([-HX, 0], [0, 1]), half: HZ - CUT, cols: 7, bays: 2, k: 3 },
];
const flat = (out, slot, F, u0, u1, y0, y1, d, color) => quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
const circle = (u, y, r, n, turn = 0) => range(n).map((i) => [u + r * Math.cos(turn + (i / n) * 2 * Math.PI), y + r * Math.sin(turn + (i / n) * 2 * Math.PI)]);
const disc = (out, slot, F, u, y, r, n, d, color, turn = Math.PI / n) => fan(out, slot, circle(u, y, r, n, turn).map(([a, b]) => F.P(a, b, d)), color);

/** What is behind a window: mostly dark glass, sometimes a blind. */
const tint = (k, i, j) => (i === VENTS ? VENT : scatter(i, j, k + 1) > 0.86 ? LIGHT : mix(GLASS, VENT, 0.5 * scatter(j, i, k + 9)));

/** A panel with a round window set deep into it. */
function porthole(out, F, u, y, k, i, j) {
  const n = 12,
    deep = 0.62,
    w = COL / 2,
    h = ROW / 2,
    hole = circle(u, y, R, n, Math.PI / 4),
    corners = [[u + w, y + h], [u - w, y + h], [u - w, y - h], [u + w, y - h]];
  // Three strips of panel fan out from each corner to a quarter of the hole.
  for (const q of range(4)) {
    const c = corners[q],
      a = q * 3 - 1;
    const at = (m) => hole[(m + n) % n];
    // A quarter of the circle from 45 degrees before to after the corner's direction.
    const pts = [at(a - 1 + 0), at(a), at(a + 1), at(a + 2)].map((p) => F.P(p[0], p[1], 0));
    const P = F.P(c[0], c[1], 0);
    for (const m of range(3)) fan(out, 'panel', [P, pts[m + 1], pts[m]], PANEL);
    const e = corners[(q + 1) % 4];
    fan(out, 'panel', [P, F.P(e[0], e[1], 0), pts[3]], PANEL);
  }
  for (const m of range(n)) {
    const [a, b] = [hole[m], hole[(m + 1) % n]];
    quad4(out, 'trim', F.P(b[0], b[1], 0), F.P(a[0], a[1], 0), F.P(a[0], a[1], -deep), F.P(b[0], b[1], -deep), PALE);
  }
  fan(out, 'glass', hole.map(([a, b]) => F.P(a, b, -deep)), tint(k, i, j));
}
/** Rows whose windows are cut into the wall on the closest level. */
const CUTS = 8;

function shaft(out, detail) {
  const outer = ring();
  if (detail < 3) extrude(out, 'panel', outer, BASE, EAVES, detail === 0 ? mix(PANEL, JOINT, 0.06) : PANEL, { topSlot: 'roof', topColor: DARK });
  else {
    const y = rowY(CUTS) - ROW / 2;
    extrude(out, 'panel', outer, y, EAVES, PANEL, { topSlot: 'roof', topColor: DARK });
    // The corners and the margins of the rows with cut windows.
    for (const k of range(4)) {
      const F = wallFace(outer[k * 2 + 1], outer[(k * 2 + 2) % 8]);
      flat(out, 'panel', F, 0, F.length, BASE, y, 0, PANEL);
    }
    for (const { F, half, cols, k } of SIDES) {
      const w = (cols * COL) / 2,
        low = FIRST - ROW / 2;
      flat(out, 'panel', F, -half, -w, BASE, y, 0, PANEL);
      flat(out, 'panel', F, w, half, BASE, y, 0, PANEL);
      flat(out, 'panel', F, -w, w, BASE, low, 0, PANEL);
      for (const i of range(CUTS)) for (const j of range(cols)) porthole(out, F, -w + (j + 0.5) * COL, rowY(i), k, i, j);
    }
  }
  for (const { F, half, cols, k } of SIDES) {
    const w = (cols * COL) / 2;
    if (detail === 0) {
      // Larger, softer dots stand for the grid from far away.
      const n = cols === 12 ? 6 : 3,
        m = 15;
      for (const i of range(m)) for (const j of range(n)) {
        const u = -w + ((j + 0.5) * 2 * w) / n,
          y = FIRST - ROW / 2 + ((i + 0.5) * ROWS * ROW) / m;
        flat(out, 'glass', F, u - 2.3, u + 2.3, y - 2.6, y + 2.6, 0.3, i === 5 ? mix(PANEL, GLASS, 0.72) : mix(PANEL, GLASS, 0.5));
      }
      continue;
    }
    const lift = [0, 0.25, 0.08, 0.05][detail];
    for (const i of range(ROWS)) {
      if (detail === 3 && i < CUTS) continue;
      for (const j of range(cols)) {
        const u = -w + (j + 0.5) * COL,
          y = rowY(i);
        if (detail === 1) flat(out, 'glass', F, u - 0.83, u + 0.83, y - 0.83, y + 0.83, lift, i === VENTS ? VENT : GLASS);
        else if (detail === 2) disc(out, 'glass', F, u, y, R + 0.03, 8, lift, tint(k, i, j));
        else {
          // The pale reveal shows below the glass.
          disc(out, 'trim', F, u, y, R + 0.06, 10, lift, PALE);
          disc(out, 'glass', F, u, y + 0.13, R - 0.14, 10, lift + 0.05, tint(k, i, j));
        }
      }
    }
    if (detail < 2) continue;
    // Joints between the panels.
    const t = detail === 3 ? 0.035 : 0.05,
      e = detail === 3 ? 0.02 : 0.04;
    if (detail === 3) {
      for (const i of range(ROWS + 1)) flat(out, 'panel', F, -half, half, FIRST + (i - 0.5) * ROW - t, FIRST + (i - 0.5) * ROW + t, e, JOINT);
      for (const j of range(cols + 1)) flat(out, 'panel', F, -w + j * COL - t, -w + j * COL + t, BASE, EAVES, e, JOINT);
    }
    for (const i of LEDGES) fbox(out, 'trim', F, -half, half, rowY(i) - ROW / 2 - 0.12, rowY(i) - ROW / 2 + 0.12, 0, 0.14, EDGE, { bottom: true });
  }
  if (detail > 1)
    for (const k of range(4)) {
      const F = wallFace(outer[k * 2 + 1], outer[(k * 2 + 2) % 8]);
      for (const i of LEDGES) fbox(out, 'trim', F, 0, F.length, rowY(i) - ROW / 2 - 0.12, rowY(i) - ROW / 2 + 0.12, 0, 0.14, EDGE, { bottom: true });
      if (detail === 3) for (const i of range(ROWS / 2)) flat(out, 'panel', F, 0, F.length, rowY(i * 2) - ROW / 2 - 0.035, rowY(i * 2) - ROW / 2 + 0.035, 0.02, JOINT);
    }
}

const DEEP = 3; // of the legs
/** The legs: trapezoid openings between them, wider at the foot, and a dark glass lobby set back. */
function legs(out, detail) {
  const foot = -1.5;
  if (detail === 0) {
    extrude(out, 'glass', ring(-4), foot, BASE, mix(LOBBY, DARK, 0.4), { top: false });
  } else {
    extrude(out, 'glass', ring(-6), foot, HEAD + 0.2, mix(LOBBY, DARK, 0.4), { top: false });
  }
  const outer = ring(detail > 1 ? 0.12 : 0);
  for (const { F, half: side, cols, bays } of SIDES) {
    const w = (cols * COL) / 2,
      bay = (2 * w) / bays,
      d = detail > 1 ? 0.12 : 0,
      half = side + d * 0.4; // to the cut corner of `outer`, without a slit
    // [left foot, left head, right head, right foot] of the openings.
    const open = range(bays).map((b) => {
      const c = -w + (b + 0.5) * bay,
        a = bay / 2 - 0.9,
        h = bay / 2 - 3.6;
      return [c - a, c - h, c + h, c + a];
    });
    const P = F.P;
    flat(out, 'panel', F, -half, half, HEAD, BASE, d, PANEL);
    const edges = [-half, ...open.flatMap((o) => o), half];
    for (const b of range(bays + 1)) {
      const [l0, l1] = b ? [edges[b * 4], edges[b * 4 - 1]] : [-half, -half],
        [r0, r1] = b < bays ? [edges[b * 4 + 1], edges[b * 4 + 2]] : [half, half];
      quad4(out, 'panel', P(l0, foot, d), P(r0, foot, d), P(r1, HEAD, d), P(l1, HEAD, d), PANEL);
      if (detail === 0) continue;
      // Splayed reveals of a leg.
      if (b < bays) quad4(out, 'panel', P(r0, foot, d), P(r0 - 0.5, foot, -DEEP), P(r1 - 0.5, HEAD, -DEEP), P(r1, HEAD, d), mix(PANEL, JOINT, 0.3));
      if (b) quad4(out, 'panel', P(l0 + 0.5, foot, -DEEP), P(l0, foot, d), P(l1, HEAD, d), P(l1 + 0.5, HEAD, -DEEP), mix(PANEL, JOINT, 0.3));
      const [bl0, bl1] = b ? [l0 + 0.5, l1 + 0.5] : [-half - CUT + DEEP, -half - CUT + DEEP],
        [br0, br1] = b < bays ? [r0 - 0.5, r1 - 0.5] : [half + CUT - DEEP, half + CUT - DEEP];
      if (detail > 1) quad4(out, 'panel', P(br0, foot, -DEEP), P(bl0, foot, -DEEP), P(bl1, HEAD, -DEEP), P(br1, HEAD, -DEEP), JOINT);
    }
    if (detail === 3) {
      for (const y of [2.5, 5]) for (const b of range(bays + 1)) {
        const t = Math.min(1, (y + 1.5) / (HEAD + 1.5)),
          at = (p, q) => edges[p] + (edges[q] - edges[p]) * t;
        const l = b ? at(b * 4, b * 4 - 1) : -half,
          r = b < bays ? at(b * 4 + 1, b * 4 + 2) : half;
        flat(out, 'panel', F, l, r, y - 0.03, y + 0.03, d + 0.02, JOINT);
      }
      flat(out, 'panel', F, -half, half, 9.47, 9.53, d + 0.02, JOINT);
      for (const j of range(cols + 1)) flat(out, 'panel', F, -w + j * COL - 0.03, -w + j * COL + 0.03, HEAD, BASE, d + 0.02, JOINT);
    }
  }
  for (const k of range(4)) {
    const F = wallFace(outer[k * 2 + 1], outer[(k * 2 + 2) % 8]);
    flat(out, 'panel', F, 0, F.length, foot, BASE, 0, PANEL);
  }
  if (detail === 0) return;
  // The ceiling over the open ground floor, the ledge above the legs and the lobby's frames.
  const slab = ring(detail > 1 ? 0.12 : -0.02),
    down = slab.slice().map(([x, z]) => [x, HEAD, z]);
  fan(out, 'panel', down.reverse(), JOINT);
  if (detail < 2) return;
  extrude(out, 'trim', ring(0.26), BASE - 0.15, BASE + 0.15, EDGE, { bottom: true });
  abox(out, 'paving', [-HX - 1, -1.5, -HZ - 1], [HX + 1, 0.05, HZ + 1], FLOOR, { bottom: false });
  const inner = ring(-6);
  for (const i of range(8)) {
    const F = wallFace(inner[i], inner[(i + 1) % 8]),
      n = Math.max(1, Math.round(F.length / (detail === 3 ? 2.1 : 5)));
    for (const j of range(n + 1)) fbox(out, 'trim', F, (j * F.length) / n - 0.06, (j * F.length) / n + 0.06, 0, HEAD, 0, 0.12, FRAME);
    if (detail === 3) for (const y of [2.55, 5.1]) fbox(out, 'trim', F, 0, F.length, y, y + 0.15, 0, 0.12, FRAME);
  }
  // The green marble cores of the lifts.
  for (const x of [-11, 0, 11]) abox(out, 'paving', [x - 3.6, 0, -4.5], [x + 3.6, HEAD, 4.5], GREEN, { bottom: false });
}

/** The hipped roof stands clear of the parapet on a dark, recessed storey; a sunk deck holds the plant. */
function roof(out, detail) {
  const [bx, bz, tx, tz] = [25, 15.4, 17.2, 7.6],
    [y0, y1, y2] = [169.9, 170.35, 178.2];
  abox(out, 'glass', [-HX + 3.6, EAVES, -HZ + 3.6], [HX - 3.6, y0 + 0.3, HZ - 3.6], DARK, { bottom: false });
  const lay = (x, z, y) => [[-x, y, z], [x, y, z], [x, y, -z], [-x, y, -z]];
  const [a, b, c] = [lay(bx, bz, y0), lay(bx, bz, y1), lay(tx, tz, y2)];
  for (const i of range(4)) {
    const j = (i + 1) % 4;
    quad4(out, 'roof', a[i], a[j], b[j], b[i], mix(ROOF, JOINT, 0.3));
    quad4(out, 'roof', b[i], b[j], c[j], c[i], ROOF);
    if (detail < 2) continue;
    const at = (p, q, t) => p.map((v, m) => v + (q[m] - v) * t);
    // Laps of the long metal sheets.
    const n = detail === 3 ? 7 : 3;
    for (const m of range(n)) {
      const t = (m + 1) / (n + 1),
        s = t + 0.012;
      const lift = (p, x) => [p[0] * (1 + 0.0022 * x), p[1] + 0.05 * x, p[2] * (1 + 0.0022 * x)];
      quad4(out, 'roof', lift(at(b[i], c[i], t), 1), lift(at(b[j], c[j], t), 1), lift(at(b[j], c[j], s), 1), lift(at(b[i], c[i], s), 1), SEAM);
    }
  }
  fan(out, 'roof', lay(bx, bz, y0).reverse(), DARK);
  if (detail < 2) {
    fan(out, 'roof', lay(tx, tz, y2), mix(DARK, PLANT, 0.4));
    return;
  }
  // Coping and sunk deck.
  const [cx, cz] = [tx - 0.5, tz - 0.5],
    d = lay(cx, cz, y2),
    e = lay(cx, cz, y2 - 1.4);
  for (const i of range(4)) {
    const j = (i + 1) % 4;
    quad4(out, 'roof', c[i], c[j], d[j], d[i], EDGE);
    quad4(out, 'roof', d[i], d[j], e[j], e[i], PLANT);
  }
  fan(out, 'roof', e, DARK);
  for (const [x0, x1, z0, z1, h] of [[-13, -4, -4.5, 3.5, 1.9], [-1.5, 5, -3, 4.8, 1.6], [7.5, 14, -4.8, 2, 2]]) abox(out, 'trim', [x0, y2 - 1.4, z0], [x1, y2 - 1.4 + h, z1], PLANT, { bottom: false });
  if (detail < 3) return;
  for (const [x, z] of [[-16, 6.4], [15.5, 6.6], [2, -6.8]]) abox(out, 'trim', [x - 0.05, y2 - 1.4, z - 0.05], [x + 0.05, y2 + 2.6, z + 0.05], FRAME, { bottom: false });
  // The rail of the window-cleaning cradle round the roof.
  for (const i of range(4)) {
    const S = [[[-26.4, 16.6], [26.4, 16.6]], [[26.4, 16.6], [26.4, -16.6]], [[26.4, -16.6], [-26.4, -16.6]], [[-26.4, -16.6], [-26.4, 16.6]]][i],
      F = wallFace(...S);
    fbox(out, 'trim', F, 0, F.length, EAVES + 0.35, EAVES + 0.47, -0.06, 0.06, FRAME, { bottom: true });
    for (const j of range(Math.round(F.length / 4))) fbox(out, 'trim', F, j * 4 + 0.4, j * 4 + 0.55, EAVES, EAVES + 0.35, -0.06, 0.06, FRAME);
  }
  abox(out, 'trim', [-26.6, EAVES + 0.5, 10], [-24.9, EAVES + 1.4, 16.9], PALE);
}

function build(out, detail) {
  legs(out, detail);
  shaft(out, detail);
  roof(out, detail);
}
const wrap = (detail, maxTriangles) => layered(outward((out) => build(out, detail), { maxTriangles }), { over: ['paving', 'panel', 'glass', 'roof', 'trim'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
