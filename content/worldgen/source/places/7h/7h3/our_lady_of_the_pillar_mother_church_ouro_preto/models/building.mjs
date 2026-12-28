/**
 * The Mother Church of Our Lady of the Pillar in Ouro Preto (1711-1733, front rebuilt about 1848-1852): a long white church of two
 * blocks under clay tiles, with a front of ochre quartzite and salmon mouldings that swells forward between two bell towers with
 * bulbous stone caps.
 *
 * Frame (footprint.json, heading 243.97 degrees): +Z is the front (west-north-west, the square), +X the side towards the street
 * below (south), the origin is the middle of the mapped building; Y = 0 is the levelled ground at the front. The walls run on into
 * the slope behind. Levels: 0 skyline … 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tower,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch({ u = 0, half, low, spring, rise, round }, steps) {
  const head = round ? roundArch(half, steps * 2) : pointedArch(half, rise ?? half * 1.4, steps);
  const top = head.map(([a, y]) => [u + a, spring + y]);
  return spring - low < 1e-3 ? top : [[u - half, low], ...top, [u + half, low]];
}

/** The outline filled in: glass, or a door's darkness. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);

/** A flat strip from a to b ([u, y]) on a wall. */
function strip(out, slot, F, a, b, d, width, color) {
  const n = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = (-(b[1] - a[1]) / n) * (width / 2),
    y = ((b[0] - a[0]) / n) * (width / 2);
  quad4(out, slot, F.P(a[0] - u, a[1] - y, d), F.P(b[0] - u, b[1] - y, d), F.P(b[0] + u, b[1] + y, d), F.P(a[0] + u, a[1] + y, d), color);
}

/** The band between two outlines of one arch, in a plane d out from the wall. */
function band(out, slot, F, inner, outer, d, color) {
  for (let i = 0; i + 1 < inner.length; i++)
    quad4(out, slot, F.P(...outer[i], d), F.P(...inner[i], d), F.P(...inner[i + 1], d), F.P(...outer[i + 1], d), color);
}

/** The faces joining two outlines of one arch at depths dA and dB. */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}

function ring(out, F, u, y, r, d, n, width, color = PALE, slot = 'trim') {
  const at = (i, rad) => {
    const a = (i / n) * 2 * Math.PI;
    return F.P(u + rad * Math.cos(a), y + rad * Math.sin(a), d);
  };
  for (let i = 0; i < n; i++)
    quad4(out, slot, at(i, r - width / 2), at(i, r + width / 2), at(i + 1, r + width / 2), at(i + 1, r - width / 2), color);
}

/** A mouldings run along a wall: a box standing out from it, open where it meets the wall. */
const course = (out, F, a, b, y, Y, d, color = PALE, slot = 'trim') => fbox(out, slot, F, a, b, y, Y, -0.05, d, color, { bottom: true });

/** A roof (or any hipped block) from one rectangle at y to a smaller one at Y; either may shrink to a ridge line. */
function hip(out, slot, [x0, z0, x1, z1], y, [a0, b0, a1, b1], Y, color, { top = true, topColor = color, sides = 'nesw' } = {}) {
  const lo = [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]],
    hi = [[a0, Y, b0], [a1, Y, b0], [a1, Y, b1], [a0, Y, b1]];
  'nesw'.split('').forEach((s, i) => {
    if (!sides.includes(s)) return;
    const j = (i + 1) % 4,
      p = [lo[j], lo[i], hi[i]];
    if (Math.hypot(hi[i][0] - hi[j][0], hi[i][2] - hi[j][2]) > 1e-3) p.push(hi[j]);
    fan(out, slot, p, color);
  });
  if (top && a1 - a0 > 1e-3 && b1 - b0 > 1e-3) quad4(out, slot, hi[3], hi[2], hi[1], hi[0], topColor);
}

/** A bar h high laid from a to b ([u, y] of its lower edge) on a wall, between depths d0 and d1: a raking cornice. */
function rake(out, slot, F, a, b, h, d0, d1, color) {
  const [p, q] = a[0] < b[0] ? [a, b] : [b, a];
  const v = (c, up, d) => F.P(c[0], c[1] + up, d);
  quad4(out, slot, v(p, 0, d1), v(q, 0, d1), v(q, h, d1), v(p, h, d1), color);
  quad4(out, slot, v(p, h, d1), v(q, h, d1), v(q, h, d0), v(p, h, d0), color);
  quad4(out, slot, v(p, 0, d0), v(q, 0, d0), v(q, 0, d1), v(p, 0, d1), color);
  quad4(out, slot, v(p, 0, d0), v(p, 0, d1), v(p, h, d1), v(p, h, d0), color);
  quad4(out, slot, v(q, 0, d1), v(q, 0, d0), v(q, h, d0), v(q, h, d1), color);
}

/** A flight of steps in front of a wall: from depth d0 (height y1) out to d1 (height y0). */
function flight(out, slot, F, u0, u1, y0, y1, d0, d1, n, color, foot = y0) {
  for (let i = 0; i < n; i++) {
    const y = y1 - ((y1 - y0) * (i + 1)) / (n + 1),
      a = d0 + ((d1 - d0) * i) / n,
      b = d0 + ((d1 - d0) * (i + 1)) / n;
    fbox(out, slot, F, u0, u1, foot, y, a, b, color);
  }
}

const range = (n) => Array.from({ length: n }, (_, i) => i);

/** A wall under a skyline given as [u, y] points from left to right: front, back, top and both ends. */
function plate(out, slot, F, pts, y0, d0, d1, color, { back = true } = {}) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, y] = pts[i],
      [b, Y] = pts[i + 1];
    if (b - a < 1e-4) continue;
    quad4(out, slot, F.P(a, y0, d1), F.P(b, y0, d1), F.P(b, Y, d1), F.P(a, y, d1), color);
    if (back) quad4(out, slot, F.P(b, y0, d0), F.P(a, y0, d0), F.P(a, y, d0), F.P(b, Y, d0), color);
    quad4(out, slot, F.P(a, y, d1), F.P(b, Y, d1), F.P(b, Y, d0), F.P(a, y, d0), color);
  }
  const [a, y] = pts[0],
    [b, Y] = pts.at(-1);
  if (y > y0 + 1e-4) quad4(out, slot, F.P(a, y0, d0), F.P(a, y0, d1), F.P(a, y, d1), F.P(a, y, d0), color);
  if (Y > y0 + 1e-4) quad4(out, slot, F.P(b, y0, d1), F.P(b, y0, d0), F.P(b, Y, d0), F.P(b, Y, d1), color);
}

/** A moulding h high laid along such a skyline. */
function mould(out, slot, F, pts, h, d0, d1, color) {
  for (let i = 0; i + 1 < pts.length; i++) if (pts[i + 1][0] - pts[i][0] > 1e-4) rake(out, slot, F, pts[i], pts[i + 1], h, d0, d1, color);
}

/** The right half of a skyline mirrored to both sides of u. */
const mirror = (u, half) => [...half.slice().reverse().map(([a, y]) => [u - a, y]), ...half.filter(([a]) => a > 1e-6).map(([a, y]) => [u + a, y])];
/** Points of an elliptic arc from angle a to b (degrees, 0 = right, 90 = up). */
const arc = (cu, cy, ru, ry, a, b, n) => range(n + 1).map((i) => { const t = ((a + ((b - a) * i) / n) * Math.PI) / 180; return [cu + ru * Math.cos(t), cy + ry * Math.sin(t)]; });

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  stone: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.92 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
};
const OVER = ['glass'];

const WHITE = rgb('eeece6'),
  PINK = rgb('dfb294'),
  PALE = PINK,
  ROCK = rgb('b0977a'),
  DARK = rgb('74695a'),
  BASE = rgb('a08a6e'),
  WALL = rgb('77705f'),
  APRON = rgb('dcc0a4'),
  TILE = rgb('b27e62'),
  EAVE = rgb('d9c3ae'),
  CAP = rgb('c6c0b2'),
  TEAL = rgb('3f6c68'),
  PANEL = rgb('2f5450'),
  GLASS = rgb('3c4a4c'),
  SASH = rgb('e3e2dc'),
  WINE = rgb('6a3f38'),
  IRON = rgb('2b2c2b'),
  BELL = rgb('4d4a3a'),
  NIGHT = rgb('23211e');

const ZF = 27.3, // front of the towers
  SWELL = 1, // how far the middle of the front stands forward
  JOIN = -3.4, // where nave and chancel block meet
  ZB = -28.1;
const W = 7.2, // half the front
  N = 6.65, // half the nave
  C = 7.65; // half the chancel block
const TOP = 9.7; // main cornice

/** The outline of a quatrefoil opening. */
const quatre = (u, y, r, steps) =>
  range(steps * 4 + 1).map((i) => {
    const a = (i / (steps * 4)) * 2 * Math.PI,
      k = r * (0.74 + 0.26 * Math.abs(Math.cos(2 * a)));
    return [u - k * Math.cos(a), y + k * Math.sin(a)];
  });
function foil(out, F, u, y, r, detail, { frame = 0.2, color = ROCK, d = 0.05, bars = false } = {}) {
  const n = [1, 2, 3, 5][detail],
    o = quatre(u, y, r, n);
  pane(out, 'glass', F, o.slice(1), d, GLASS);
  if (detail < 2) return;
  const w = quatre(u, y, r + frame, n);
  band(out, 'trim', F, o, w, d + 0.14, color);
  if (detail === 3) reveal(out, 'trim', F, w, w, 0, d + 0.14, color);
  if (bars && detail === 3) for (const k of [-0.5, -0.17, 0.17, 0.5]) {
    flat(out, 'trim', F, u + r * k * 1.1 - 0.03, u + r * k * 1.1 + 0.03, y - r * 0.72, y + r * 0.72, d + 0.05, SASH);
    flat(out, 'trim', F, u - r * 0.72, u + r * 0.72, y + r * k * 1.1 - 0.03, y + r * k * 1.1 + 0.03, d + 0.07, SASH);
  }
}

/** A tall window with a low arched head, stone frame, small-paned upper sash, teal shutters and an iron balcony. */
function casement(out, F, u, low, half, top, detail, { color = ROCK, rail = true, shutter = 0.42, hood = true } = {}) {
  const n = [1, 1, 3, 6][detail];
  const head = (h, y, rise) => [[u - h, low - (h > half ? 0.1 : 0)], ...range(n + 1).map((i) => { const t = -1 + (2 * i) / n; return [u + h * t, y + rise * (1 - t * t)]; }), [u + h, low - (h > half ? 0.1 : 0)]];
  const o = head(half, top - 0.18, detail ? 0.18 : 0),
    w = head(half + 0.24, top + 0.1, 0.22);
  pane(out, 'glass', F, o, 0.05, GLASS);
  const s = low + (top - low) * shutter;
  if (detail) flat(out, 'trim', F, u - half + 0.03, u + half - 0.03, low + 0.02, s, 0.11, TEAL);
  if (detail < 2) return;
  band(out, 'trim', F, o, w, 0.18, color);
  if (detail === 3) reveal(out, 'trim', F, w, w, 0, 0.18, color);
  if (hood && detail === 3) for (const i of range(n)) rake(out, 'trim', F, [w[i + 1][0] * 1.0, w[i + 1][1] + 0.02], [w[i + 2][0], w[i + 2][1] + 0.02], 0.14, 0, 0.36, color);
  flat(out, 'trim', F, u - 0.045, u + 0.045, low, top - 0.05, 0.16, SASH);
  if (detail === 3) {
    for (const k of [-0.5, 0.5]) flat(out, 'trim', F, u + k * half - 0.03, u + k * half + 0.03, s, top - 0.12, 0.1, SASH);
    for (const k of [0, 0.36, 0.7]) flat(out, 'trim', F, u - half + 0.02, u + half - 0.02, s + (top - s) * k - 0.03, s + (top - s) * k + 0.03, 0.12, SASH);
    course(out, F, u - half - 0.32, u + half + 0.32, low - 0.3, low - 0.1, 0.42, color);
  }
  if (rail) {
    const e = half + 0.24;
    flat(out, 'trim', F, u - e, u + e, low + 0.88, low + 0.96, 0.4, IRON);
    if (detail === 3) for (const k of range(9)) flat(out, 'trim', F, u - e + (2 * e * k) / 8 - 0.02, u - e + (2 * e * k) / 8 + 0.02, low - 0.08, low + 0.9, 0.38, IRON);
    else flat(out, 'trim', F, u - e, u + e, low + 0.4, low + 0.46, 0.38, IRON);
  }
}

/** A stone pilaster of the lower front, its plinth and capital breaking forward through the cornice. */
function pier(out, F, u, w, detail, { d = 0.22, y = -1.4 } = {}) {
  fbox(out, 'stone', F, u - w / 2, u + w / 2, y, 7.5, -0.05, d, ROCK);
  if (detail < 2) return;
  fbox(out, 'stone', F, u - w / 2 - 0.1, u + w / 2 + 0.1, y, 1.95, -0.05, d + 0.12, BASE);
  course(out, F, u - w / 2 - 0.08, u + w / 2 + 0.08, 1.95, 2.2, d + 0.1, ROCK);
  course(out, F, u - w / 2 - 0.08, u + w / 2 + 0.08, 7.15, 7.35, d + 0.1, ROCK);
  course(out, F, u - w / 2 - 0.16, u + w / 2 + 0.16, 7.5, 7.8, d + 0.2, ROCK);
}

/** The entablature round the lower storey: salmon architrave, white frieze, dark weathered cornice. */
function entablature(out, F, a, b, detail, { ends = 1, color = DARK } = {}) {
  course(out, F, a - ends * 0.12, b + ends * 0.12, 7.85, 8.25, 0.14, PINK);
  if (detail > 1) course(out, F, a - ends * 0.2, b + ends * 0.2, 8.95, 9.2, 0.24, color);
  if (detail) course(out, F, a - ends * 0.42, b + ends * 0.42, 9.18, TOP - 0.15, 0.46, color);
  course(out, F, a - ends * 0.55, b + ends * 0.55, TOP - 0.17, TOP, 0.6, color);
}

/** One bell tower: s = -1 on the left of the front, 1 on its right. */
function bellTower(out, s, detail) {
  const [x0, x1] = s < 0 ? [-W, -3.35] : [3.35, W],
    z1 = ZF,
    z0 = ZF - 3.9;
  // The stem down to the ground.
  const ring4 = (e = 0) => [[x0 + e, z0 + e], [x1 - e, z0 + e], [x1 - e, z1 - e], [x0 + e, z1 - e]];
  extrude(out, 'plaster', ring4(), 0, TOP, WHITE, { top: false });
  extrude(out, 'stone', [[x0 - 0.06, z0], [x1 + 0.06, z0], [x1 + 0.06, z1 + 0.06], [x0 - 0.06, z1 + 0.06]], -4.5, 1.9, BASE);
  const F = facade([x0, z1], [1, 0]),
    w = x1 - x0,
    S = s < 0 ? facade([x0, z0], [0, 1]) : facade([x1, z1], [0, -1]);
  const e = s < 0 ? [0.42, w - 0.36] : [0.36, w - 0.42];
  if (detail) for (const u of e) pier(out, F, u, 0.8, detail);
  else for (const u of e) flat(out, 'stone', F, u - 0.4, u + 0.4, 1.9, 7.8, 0.15, ROCK);
  if (detail) for (const u of [0.4, 3.5]) pier(out, S, u, 0.8, detail);
  entablature(out, F, 0, w, detail);
  entablature(out, S, 0, 3.9, detail);
  if (detail) entablature(out, facade([s < 0 ? x1 : x0, s < 0 ? z1 : z0], [0, s < 0 ? -1 : 1]), 0, 3.9, 1);
  const mid = w / 2 + s * -0.03;
  casement(out, F, mid, 4.35, 0.62, 6.75, detail);
  if (detail) foil(out, F, mid, 3.15, 0.5, detail);
  if (detail) foil(out, S, 1.95, 6.3, 0.42, detail);
  // The bell storey.
  const [a0, a1, b0, b1] = [x0 + 0.2, x1 - 0.2, z0 + 0.2, z1 - 0.2],
    y1 = 16.1;
  extrude(out, 'plaster', [[a0, b0], [a1, b0], [a1, b1], [a0, b1]], TOP - 0.05, y1, WHITE, { top: false });
  for (const G of [facade([a0, b1], [1, 0]), facade([a1, b1], [0, -1]), facade([a1, b0], [-1, 0]), facade([a0, b0], [0, 1])]) {
    const L = G.length ?? (a1 - a0);
    const len = Math.abs(G.along?.[0] ?? 0) > 0.5 ? a1 - a0 : b1 - b0;
    if (detail) {
      course(out, G, -0.1, len + 0.1, TOP - 0.02, 10.25, 0.12, PINK);
      for (const k of [0, 1]) {
        const [p, q] = k ? [len - 0.55, len + 0.12] : [-0.12, 0.55];
        fbox(out, 'trim', G, p, q, 10.2, 15, -0.05, 0.13, PINK);
        if (detail > 1) fbox(out, 'trim', G, p - 0.06, q + 0.06, 10.2, 11.1, -0.05, 0.24, PINK);
        if (detail > 1) course(out, G, p - 0.06, q + 0.06, 14.7, 15, 0.24, PINK);
      }
      course(out, G, -0.12, len + 0.12, 15, 15.35, 0.16, PINK);
    }
    course(out, G, -0.3, len + 0.3, 15.75, 16.1, 0.32, PINK);
    course(out, G, -0.52, len + 0.52, 16.08, 16.5, 0.54, PINK);
    const o = arch({ u: len / 2, half: 0.58, low: 12.1, spring: 13.95, round: true }, [1, 2, 3, 6][detail]);
    pane(out, 'glass', G, o, 0.05, NIGHT);
    if (detail > 1) {
      const f = arch({ u: len / 2, half: 0.82, low: 11.9, spring: 13.95, round: true }, [1, 2, 3, 6][detail]);
      band(out, 'trim', G, o, f, 0.17, ROCK);
      if (detail === 3) reveal(out, 'trim', G, f, f, 0, 0.17, ROCK);
      if (detail === 3) course(out, G, len / 2 - 0.9, len / 2 + 0.9, 11.75, 11.95, 0.26, ROCK);
      // A bell hangs in the opening.
      flat(out, 'trim', G, len / 2 - 0.34, len / 2 + 0.34, 12.65, 12.8, 0.1, BELL);
      quad4(out, 'trim', G.P(len / 2 - 0.3, 12.8, 0.1), G.P(len / 2 + 0.3, 12.8, 0.1), G.P(len / 2 + 0.19, 13.45, 0.1), G.P(len / 2 - 0.19, 13.45, 0.1), BELL);
    }
    void L;
  }
  // The bulbous cap: eight-sided, with scrolls on its faces, and a finial.
  const c = [(a0 + a1) / 2, (b0 + b1) / 2],
    n = [4, 8, 8, 16][detail];
  quad4(out, 'trim', [a0 - 0.5, 16.48, b1 + 0.5], [a1 + 0.5, 16.48, b1 + 0.5], [a1 + 0.5, 16.48, b0 - 0.5], [a0 - 0.5, 16.48, b0 - 0.5], CAP);
  const layers = detail < 1 ? [[16.4, 1.7], [17.7, 1.95], [18.8, 0.5]] : [[16.45, 1.6], [16.8, 1.72], [17.3, 1.98], [17.75, 1.95], [18.15, 1.6], [18.4, 1.05], [18.62, 0.62], [18.95, 0.5]];
  lathe(out, 'trim', c, layers.map(([y, r]) => [y, r, r]), n, CAP, { rotation: Math.PI / n });
  lathe(out, 'trim', c, [[18.95, 0.56, 0.56], [19.1, 0.56, 0.56], [19.12, 0.2, 0.2], [19.5, 0.3, 0.3], [20, 0.1, 0.1], [20.25, 0.14, 0.14], [20.6, 0, 0]].slice(detail ? 0 : 2), detail > 1 ? 8 : 4, DARK, { capTop: false });
  if (detail === 3) for (const G of [facade([c[0], c[1] + 1.82], [1, 0]), facade([c[0] + 1.82, c[1]], [0, -1]), facade([c[0], c[1] - 1.82], [-1, 0]), facade([c[0] - 1.82, c[1]], [0, 1])])
    for (const k of [-1, 1]) ring(out, G, k * 0.62, 17.35, 0.24, 0.12, 10, 0.16, PINK);
}

/** The middle of the front: slanting side strips with a window each, the door bay, the giant columns and the gable over them. */
function centre(out, detail) {
  const zc = ZF + SWELL,
    F = facade([0, zc], [1, 0]);
  const E = 2.05; // half the flat middle
  const L = wallFace([-3.35, ZF], [-E, zc]),
    R = wallFace([E, zc], [3.35, ZF]);
  for (const G of [L, R]) {
    flat(out, 'plaster', G, 0, G.length, 1.9, TOP, 0, WHITE);
    fbox(out, 'stone', G, 0, G.length, -1.6, 1.9, -0.05, 0.06, BASE);
    entablature(out, G, 0, G.length, detail, { ends: 0 });
    const u = G === L ? G.length / 2 - 0.06 : G.length / 2 + 0.06;
    casement(out, G, u, 4.35, 0.5, 6.75, detail);
    // The roof of the swelling, behind the cornice.
    const [p, q] = [G.P(0, TOP - 0.02, 0.5), G.P(G.length, TOP - 0.02, 0.5)];
    quad4(out, 'trim', p, q, [q[0], q[1], ZF - 0.6], [p[0], p[1], ZF - 0.6], DARK);
  }
  flat(out, 'plaster', F, -E, E, 0, TOP + 0.9, 0, WHITE);
  fbox(out, 'stone', F, -E, E, -1.6, 0.35, -0.05, 0.07, BASE);
  // The door.
  const n = [1, 2, 4, 8][detail];
  const segment = (h, y, rise, foot) => [[-h, foot], ...range(n + 1).map((i) => { const t = -1 + (2 * i) / n; return [h * t, y + rise * (1 - t * t)]; }), [h, foot]];
  const o = segment(1, 3.75, 0.35, 0.4),
    f = segment(1.5, 4.2, 0.42, 0.35);
  pane(out, 'trim', F, o, 0.06, TEAL);
  if (detail < 2) band(out, 'trim', F, o, f, 0.12, ROCK);
  else {
    band(out, 'trim', F, o, f, 0.26, ROCK);
    reveal(out, 'trim', F, f, f, 0, 0.26, ROCK);
    reveal(out, 'trim', F, o, o, 0.26, 0.06, ROCK);
    const top = segment(1.72, 4.42, 0.5, 4.3).slice(1, -1);
    mould(out, 'trim', F, top, 0.26, 0, 0.5, ROCK);
    flat(out, 'glass', F, -0.03, 0.03, 0.4, 3.9, 0.1, NIGHT);
    // Panels of the two leaves.
    for (const s of [-1, 1]) for (const [y, Y] of [[0.65, 1.25], [1.4, 1.9], [2.05, 3.2], [3.35, 3.8]]) {
      const [p, q] = s < 0 ? [-0.88, -0.12] : [0.12, 0.88];
      flat(out, 'trim', F, p, q, y, Y, 0.11, PANEL);
      if (detail === 3) flat(out, 'trim', F, p + 0.16, q - 0.16, y + 0.12, Y - 0.12, 0.16, TEAL);
    }
    // The salmon moulding over the door: an ogee ending in a small cross.
    const ogee = mirror(0, [[0, 6.35], [0.18, 6.1], [0.32, 5.75], [0.7, 5.5], [1, 5.3], [1.15, 5.02]]);
    for (let i = 0; i + 1 < ogee.length; i++) strip(out, 'trim', F, ogee[i], ogee[i + 1], 0.12, 0.13, PINK);
    flat(out, 'trim', F, -0.05, 0.05, 6.35, 7.05, 0.12, PINK);
    flat(out, 'trim', F, -0.2, 0.2, 6.72, 6.82, 0.14, PINK);
    flight(out, 'stone', F, -2.2, 2.2, -0.35, 0.4, 0.05, 1.9, 4, ROCK, -1.6);
  }
  // The large quatrefoil in its salmon frame, under the cornice that arches over it.
  const oy = 8.15;
  foil(out, F, 0, oy, 0.92, detail, { color: PINK, frame: 0.24, bars: true });
  if (detail > 1) {
    const [p, q] = [arc(0, oy, 1.28, 1.28, 180, 360, n), arc(0, oy, 1.48, 1.48, 180, 360, n)];
    band(out, 'trim', F, q, p, 0.1, PINK);
  }
  for (const s of [-1, 1]) flat(out, 'trim', F, s < 0 ? -E : 1.42, s < 0 ? -1.42 : E, 7.85, 8.25, 0.12, PINK);
  const line = mirror(0, [[0, 10.55], [0.45, 10.42], [0.85, 10], [1.25, 9.55], [1.7, 9.35], [E, 9.3]]);
  mould(out, 'trim', F, detail ? line : [line[0], line[5], line[10]], 0.4, 0, 0.5, PINK);
  // Giant columns on tall pedestals, each carrying a piece of the entablature.
  for (const s of [-1, 1]) {
    const c = [s * 2.12, zc + 0.42];
    if (!detail) {
      abox(out, 'stone', [c[0] - 0.4, -1.6, zc - 0.1], [c[0] + 0.4, TOP, c[1] + 0.42], ROCK, { bottom: false });
      continue;
    }
    abox(out, 'stone', [c[0] - 0.52, -1.6, zc - 0.5], [c[0] + 0.52, 1.75, c[1] + 0.5], BASE, { bottom: false });
    abox(out, 'stone', [c[0] - 0.62, 1.75, zc - 0.5], [c[0] + 0.62, 2.05, c[1] + 0.6], ROCK);
    if (detail === 1) tower(out, 'stone', c, 0.4, 6, 2.05, 7.6, ROCK, { top: false });
    else lathe(out, 'stone', c, [[2.05, 0.5, 0.5], [2.3, 0.5, 0.5], [2.35, 0.4, 0.4], [4.6, 0.39, 0.39], [4.62, 0.44, 0.44], [4.8, 0.44, 0.44], [4.82, 0.38, 0.38], [6.9, 0.34, 0.34], [6.92, 0.4, 0.4], [7.05, 0.4, 0.4], [7.45, 0.52, 0.52], [7.6, 0.54, 0.54]].slice(0, detail === 3 ? 12 : 12), detail === 3 ? 14 : 8, ROCK, { capTop: false });
    const B = facade([c[0], c[1] + 0.42], [1, 0]);
    abox(out, 'stone', [c[0] - 0.5, 7.6, zc - 0.5], [c[0] + 0.5, 9.2, c[1] + 0.42], ROCK);
    abox(out, 'stone', [c[0] - 0.72, 9.2, zc - 0.6], [c[0] + 0.72, TOP + 0.05, c[1] + 0.66], DARK);
    if (detail > 1) course(out, B, -0.56, 0.56, 7.85, 8.25, 0.08, PINK);
  }
  gableTop(out, detail);
}

/** The scrolled gable between the towers, its cross on top. */
function gableTop(out, detail) {
  const z = ZF + 0.75,
    F = facade([0, z], [1, 0]);
  const crown = mirror(0, [[0, 14.45], [0.5, 14.35], [0.95, 13.85], [1.3, 13.45], [1.75, 13.3], [2.02, 12.95], [2.12, 12.5]]);
  const wing = [[2.12, 12.2], [2.4, 11.95], [2.55, 11.35], [2.95, 10.95], [3.3, 10.75], [3.5, 10.2], [3.6, TOP]];
  const some = detail ? crown : crown.filter((_, i) => i % 3 === 0);
  plate(out, 'plaster', F, some, TOP - 0.1, -0.8, 0, WHITE);
  for (const s of [-1, 1]) plate(out, 'plaster', F, (s < 0 ? wing.map(([u, y]) => [-u, y]).reverse() : wing).filter((_, i) => detail || i % 3 === 0), TOP - 0.1, -0.75, -0.12, WHITE);
  mould(out, 'trim', F, some, 0.26, -0.85, 0.34, PINK);
  if (detail < 1) return;
  for (const s of [-1, 1]) {
    // Pilasters of the gable with their caps, and the scrolls outside them.
    fbox(out, 'trim', F, s * 1.82 - 0.29, s * 1.82 + 0.29, TOP + 0.55, 12.75, -0.05, 0.14, PINK);
    course(out, F, s * 1.82 - 0.42, s * 1.82 + 0.42, 12.55, 12.95, 0.3, PINK);
    if (detail < 2) continue;
    course(out, F, s * 1.82 - 0.36, s * 1.82 + 0.36, 10.9, 11.1, 0.22, PINK);
    const w = s < 0 ? wing.map(([u, y]) => [-u, y - 0.02]).reverse() : wing.map(([u, y]) => [u, y - 0.02]);
    mould(out, 'trim', F, w, 0.16, -0.78, 0.02, PINK);
    ring(out, F, s * 2.78, 10.32, 0.36, 0.0, detail === 3 ? 14 : 8, 0.16, PINK);
    ring(out, F, s * 2.62, 11.5, 0.17, 0.0, detail === 3 ? 10 : 6, 0.12, PINK);
    if (detail === 3) {
      ring(out, F, s * 2.78, 10.32, 0.13, 0.0, 8, 0.12, PINK);
      ring(out, F, s * 1.18, 12.35, 0.2, 0.12, 10, 0.11, PINK);
      ring(out, F, s * 1.02, 12.95, 0.13, 0.12, 8, 0.1, PINK);
      strip(out, 'trim', F, [s * 1.36, 12.3], [s * 1.12, 13.02], 0.1, 0.1, PINK);
      // The lyre between the two quatrefoils.
      ring(out, F, s * 0.3, 11.62, 0.13, 0.12, 8, 0.09, PINK);
      const curve = [[0.22, 11.5], [0.12, 11.1], [0.3, 10.95], [0.6, 10.8], [0.95, 10.45]];
      for (let i = 0; i + 1 < curve.length; i++) strip(out, 'trim', F, ...(s < 0 ? [curve[i], curve[i + 1]].map(([u, y]) => [-u, y]) : [curve[i], curve[i + 1]]), 0.1, 0.1, PINK);
    }
  }
  foil(out, F, 0, 12.4, 0.42, detail, { color: ROCK, frame: 0.18 });
  if (detail === 3) for (const [u, y, r] of [[0, 13.5, 0.16], [-0.18, 13.3, 0.12], [0.18, 13.3, 0.12], [0, 13.15, 0.1]]) pane(out, 'trim', F, arc(u, y, r, r * 1.3, 180, -150, 7), 0.12 + u * u, PINK);
  // Pedestal and cross.
  abox(out, 'stone', [-0.42, 14.5, z - 0.6], [0.42, 14.95, z + 0.1], DARK, { bottom: false });
  const X = facade([0, z - 0.18], [1, 0]);
  fbox(out, 'stone', X, -0.09, 0.09, 14.95, 17, -0.09, 0.09, DARK);
  fbox(out, 'stone', X, -0.52, 0.52, 16.2, 16.38, -0.09, 0.09, DARK, { bottom: true });
}

/** The nave: windows above, ovals below on the garden side, a stone wall under it towards the street. */
function nave(out, detail) {
  const z1 = ZF - 3.9,
    eave = 9.1,
    ridge = 12.1;
  for (const s of [-1, 1]) {
    const F = s < 0 ? facade([-N, JOIN], [0, 1]) : facade([N, z1], [0, -1]),
      len = z1 - JOIN;
    flat(out, 'plaster', F, 0, len, 0, eave, 0, WHITE);
    flat(out, 'stone', F, 0, len, -5, 0.05, 0.1, s < 0 ? BASE : WALL);
    quad4(out, 'stone', F.P(0, 0.05, 0.1), F.P(len, 0.05, 0.1), F.P(len, 0.05, 0), F.P(0, 0.05, 0), ROCK);
    course(out, F, 0, len, 7.75, 8.1, 0.12, PINK);
    course(out, F, 0, len, 8.55, eave, 0.42, PINK);
    if (detail) for (const i of range(4)) {
      const u = 4.4 + i * 5.6;
      casement(out, F, u, 4.4, 0.62, 6.6, detail, { rail: false, shutter: 0.36, hood: false });
      if (s < 0) foil(out, F, u, 2.5, 0.42, detail);
    }
    if (detail) fbox(out, 'trim', F, s < 0 ? 0 : len - 0.7, s < 0 ? 0.7 : len, 0, 7.8, -0.05, 0.16, PINK);
    const e = N + 0.62;
    // One slope of the roof with its eaves board.
    const A = [s * e, eave - 0.02, JOIN - 0.1],
      B = [s * e, eave - 0.02, z1],
      D = [0, ridge, z1],
      G = [0, ridge, JOIN - 0.1];
    s > 0 ? quad4(out, 'roof', B, A, G, D, TILE) : quad4(out, 'roof', A, B, D, G, TILE);
    const O = s < 0 ? facade([-e, JOIN - 0.1], [0, 1]) : facade([e, z1], [0, -1]);
    flat(out, 'trim', O, 0, z1 - JOIN + 0.1, eave - 0.16, eave - 0.02, 0, EAVE);
    quad4(out, 'trim', O.P(0, eave - 0.16, -0.7), O.P(z1 - JOIN + 0.1, eave - 0.16, -0.7), O.P(z1 - JOIN + 0.1, eave - 0.16, 0), O.P(0, eave - 0.16, 0), EAVE);
  }
  if (detail > 1) abox(out, 'roof', [-0.16, ridge - 0.12, JOIN - 0.1], [0.16, ridge + 0.1, z1], TILE, { bottom: false });
  // The gable standing over the lower roof behind.
  const B = facade([N, JOIN - 0.1], [-1, 0]);
  tri(out, 'plaster', B.P(-0.62, eave - 0.1, 0), B.P(2 * N + 0.62, eave - 0.1, 0), B.P(N, ridge - 0.02, 0), WHITE);
  flat(out, 'plaster', B, -0.62, 2 * N + 0.62, eave - 0.6, eave - 0.1, 0, WHITE);
  // Between the towers, behind the gable.
  const P = facade([-3.35, z1], [1, 0]);
  fan(out, 'plaster', [P.P(0, TOP - 0.6, 0), P.P(6.7, TOP - 0.6, 0), P.P(6.7, ridge - 1.3, 0), P.P(3.35, ridge, 0), P.P(0, ridge - 1.3, 0)], WHITE);
  quad4(out, 'trim', [-3.35, TOP - 0.05, ZF + 0.4], [3.35, TOP - 0.05, ZF + 0.4], [3.35, TOP - 0.05, z1], [-3.35, TOP - 0.05, z1], CAP);
}

/** Chancel, sacristy and rooms behind: two rows of windows under a hipped roof. */
function chancel(out, detail) {
  const eave = 8.5,
    ridge = 11.7;
  const faces = [
    [facade([C, JOIN], [0, -1]), JOIN - ZB, [2.4, 7, 12, 16.6, 21.6]],
    [facade([C, ZB], [-1, 0]), 2 * C, [3, 7.65, 12.3]],
    [facade([-C, ZB], [0, 1]), JOIN - ZB, [3, 8, 12.6, 17.6, 22.2]],
  ];
  extrude(out, 'plaster', [[-C, ZB], [C, ZB], [C, JOIN], [-C, JOIN]], 0, eave, WHITE, { top: false });
  extrude(out, 'plaster', [[-C - 0.14, ZB - 0.14], [C + 0.14, ZB - 0.14], [C + 0.14, JOIN], [-C - 0.14, JOIN]], -5, 0.7, APRON);
  faces.forEach(([F, len, us], side) => {
    course(out, F, -0.14, len + 0.14, 7.65, 7.95, 0.12, PINK);
    course(out, F, -0.36, len + (side === 1 ? 0.36 : 0), 8.1, eave, 0.36, PINK);
    if (!detail) return;
    for (const u of [0.42, len - 0.42]) fbox(out, 'trim', F, u - 0.42 - (u < 1 ? 0.12 : 0), u + 0.42 + (u > 1 ? 0.12 : 0), 0.65, 7.7, -0.05, 0.14, PINK);
    for (const [i, u] of us.entries()) {
      casement(out, F, u, 4.85, 0.58, 6.95, detail, { color: WINE, rail: false, shutter: 0.36, hood: false });
      if (side !== 1 || i !== 1) casement(out, F, u, 1.5, 0.55, side === 1 ? 3.7 : 3.2, detail, { color: WINE, rail: false, shutter: 0.3, hood: false });
    }
  });
  const o = 0.7;
  hip(out, 'roof', [-C - o, ZB - o, C + o, JOIN], eave, [0, ZB + 7.4, 0, JOIN], ridge, TILE, { top: false, sides: 'nwe' });
  for (const [F, len] of faces.map(([F, l]) => [F, l])) {
    const a = -o,
      b = len + (len < 2 * C + 1e-6 && len > 2 * C - 1e-6 ? o : 0) + (len > 16 ? (F.P(1, 0, 0)[2] > F.P(0, 0, 0)[2] ? 0 : o) : 0);
    const from = len > 16 && F.P(1, 0, 0)[2] < F.P(0, 0, 0)[2] ? 0 : a;
    flat(out, 'trim', F, from, b, eave - 0.14, eave, o, EAVE);
    quad4(out, 'trim', F.P(from, eave - 0.14, 0.2), F.P(b, eave - 0.14, 0.2), F.P(b, eave - 0.14, o), F.P(from, eave - 0.14, o), EAVE);
  }
  // Wall and roof edge where the wider block meets the nave.
  const J = facade([-C, JOIN], [1, 0]);
  for (const [a, b] of [[-o, 2 * C / 2 - N], [C + N, 2 * C + o]]) flat(out, 'plaster', J, Math.max(0, a), Math.min(2 * C, b), 0, eave, 0, WHITE);
  for (const s of [-1, 1]) {
    const G = [[s * (C + o), eave - 0.14, JOIN], [s * N, eave - 0.14, JOIN], [s * N, eave + ((C + o - N) / (C + o)) * (ridge - eave), JOIN], [s * (C + o), eave, JOIN]];
    s < 0 ? quad4(out, 'plaster', G[0], G[1], G[2], G[3], WHITE) : quad4(out, 'plaster', G[1], G[0], G[3], G[2], WHITE);
  }
}

function build(out, detail) {
  nave(out, detail);
  chancel(out, detail);
  bellTower(out, -1, detail);
  bellTower(out, 1, detail);
  centre(out, detail);
}
const skyline = (out) => build(out, 0);

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: OVER });
const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);

