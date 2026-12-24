/**
 * Parc des Princes, Paris (Roger Taillibert, 1972): an oval bowl under a ring roof that fifty concrete portal frames
 * carry from outside. Each frame runs over the grey roof as a rib and drops to the ground as a curved fin with a sharp
 * tip; pale concrete shells close the bays between them. The floodlights sit in the inner edge of the roof. The white
 * shell of the club's building on the northwest side belongs to the model.
 *
 * Frame (footprint.json): origin in the middle of the pitch, +X along it to the northeast, -Z to the club building. Y = 0 is
 * the street at 38.5 m in the national LiDAR; the pitch lies at -3.5 m, inside a ground cutout. The roof's two edges, its
 * heights and the lines of all fifty ribs are read from that survey. Everything round the ring is addressed as
 * `at(k, d)`: k counts the ribs (fractions fall between them), d is metres outward from the roof's outer edge.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  outwardRing,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// ------------------------------------------------------------------------------------- vocabulary

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
const DOWN = [0, -1, 0];
/** A flat patch on a wall. */
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
/** A planar convex polygon turned to look the way `dir` points. */
function face(out, slot, points, dir, color) {
  const [a, b, c] = points;
  const u = b.map((v, i) => v - a[i]),
    w = c.map((v, i) => v - a[i]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const p = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? points.slice().reverse() : points;
  if (p.length === 3) tri(out, slot, ...p, color);
  else if (p.length === 4) quad4(out, slot, ...p, color);
  else fan(out, slot, p, color);
}
/** A box growing out of a wall: front, ends and top, an underside when asked, no back. */
function stud(out, slot, F, a, b, y, Y, d0, d1, color, { bottom = false, top = true, ends = true } = {}) {
  const P = F.P;
  quad4(out, slot, P(a, y, d1), P(b, y, d1), P(b, Y, d1), P(a, Y, d1), color);
  if (ends) {
    quad4(out, slot, P(a, y, d0), P(a, y, d1), P(a, Y, d1), P(a, Y, d0), color);
    quad4(out, slot, P(b, y, d1), P(b, y, d0), P(b, Y, d0), P(b, Y, d1), color);
  }
  if (top) quad4(out, slot, P(a, Y, d1), P(b, Y, d1), P(b, Y, d0), P(a, Y, d0), color);
  if (bottom) quad4(out, slot, P(a, y, d0), P(b, y, d0), P(b, y, d1), P(a, y, d1), color);
}
/** A free-standing box; its underside only when it hangs over something. */
function block(out, slot, x0, z0, x1, z1, y, Y, color, { bottom = false, top = true, topSlot = slot, topColor = color } = {}) {
  const F = facade([x0, z1], [1, 0]);
  stud(out, slot, F, 0, x1 - x0, y, Y, z0 - z1, 0, color, { bottom, top: false });
  quad4(out, slot, [x1, y, z0], [x0, y, z0], [x0, Y, z0], [x1, Y, z0], color);
  if (top) quad4(out, topSlot, [x0, Y, z1], [x1, Y, z1], [x1, Y, z0], [x0, Y, z0], topColor);
}
/** The corners of a rectangle, in the order `sweep` and `extrude` want them. */
const rect = (x0, z0, x1, z1) => [[x0, z0], [x0, z1], [x1, z1], [x1, z0]];
/** A horizontal cap over a closed plan ring, with courtyards. */
function cap(out, slot, outer, y, color, { holes = [], down = false } = {}) {
  const inner = holes.map((h) => outwardRing(h).reverse());
  if (!out.addCap(slot, 'palette:#ffffff', outwardRing(outer), inner, () => y, [0, down ? -1 : 1, 0], (p) => p, color))
    throw new Error('cap: triangulation failed');
}
export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92 },
  seat: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.75 },
  roof: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.8 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
  ground: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.95 },
  line: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.8 },
};
const FIN = rgb('bdb8ab'),
  LIP = rgb('d2cdbf'),
  BAND = rgb('d6d3ca'),
  RIB = rgb('d8d6cf'),
  SHEET = rgb('83878c'),
  SHEET_B = rgb('7b8085'),
  CEIL = rgb('6f6b65'),
  BEAM = rgb('8c867c'),
  SHADE = rgb('55534f'),
  VOID = rgb('34363a'),
  PANE = rgb('5d6a75'),
  BLUE = rgb('2551a3'),
  LED = rgb('2f5fd0'),
  TARP = rgb('2c4a94'),
  RED = rgb('b5402f'),
  NAVY = rgb('2c4272'),
  AISLE = rgb('b2a99c'),
  GRASS = rgb('4a8a34'),
  GRASS_B = rgb('58993d'),
  LINE = rgb('f3f4ef'),
  LAMP = rgb('fff3d2'),
  SHELL = rgb('e4e4df');

const PITCH = -3.5;
/** Angles of the ribs (degrees, measured like an azimuth from +X toward +Z) at the outer and at the inner edge; the other half repeats them. */
const OUTER = [0.3, 6.8, 13.5, 20, 26.5, 32.8, 39.2, 46, 53.5, 61.5, 69.5, 77.8, 86.2, 94.8, 103.2, 111.5, 119.5, 127.2, 134.8, 141.8, 148, 154.2, 160.5, 167.2, 174];
const INNER = [0.6, 9, 16.8, 20.6, 24.6, 27.8, 31, 34.2, 41.6, 50, 60.4, 71.8, 84.4, 97.6, 109.6, 121.2, 130.8, 139.6, 146.6, 149.8, 153.2, 157, 160.6, 164.4, 172.2];
/** Per 6 degrees from the long axis to the short one: radii of the outer edge and the opening, crest, roof 10 m in, tips. */
const EDGE = [121, 120.5, 119, 117, 114.5, 111.3, 108, 104.5, 101.5, 98.5, 96, 94, 92.3, 91.6, 90.7, 90.5];
const OPEN = [80.7, 81, 82, 83.4, 83, 79.4, 72.3, 66.2, 61.3, 57.6, 54.6, 52.4, 50.5, 49.4, 48.8, 48.5];
const CREST = [27.9, 27.8, 26.3, 24.4, 23.1, 22.8, 22.8, 23, 24.6, 26.2, 26.9, 28, 28.8, 29, 29.1, 29.1];
const PANEL = [26.3, 26.2, 24.9, 23.5, 22.7, 22.5, 22.6, 23, 24.2, 25.2, 25.7, 26.6, 27.3, 27.5, 27.7, 27.8];
const TIP = [30.4, 30.7, 28.4, 26, 24.5, 24, 23.9, 24.2, 26, 28.7, 30.2, 31.4, 31.8, 32.7, 33.4, 33.4];
const from = (table, angle) => {
  const a = Math.abs(((angle + 90) % 180) - 90) / 6,
    i = Math.min(14, Math.floor(a));
  return table[i] + (table[i + 1] - table[i]) * (a - i);
};
const turn = (list, k) => {
  const n = ((k % 50) + 50) % 50,
    i = Math.floor(n),
    v = (j) => list[j % 25] + 180 * Math.floor(j / 25);
  return v(i) + (v(i + 1) - v(i)) * (n - i);
};
const cache = new Map();
/** Everything known about one station of the ring. */
function station(k) {
  if (cache.has(k)) return cache.get(k);
  const [a, b] = [turn(OUTER, k), turn(INNER, k)];
  const polar = (angle, r) => [r * Math.cos((angle * Math.PI) / 180), r * Math.sin((angle * Math.PI) / 180)];
  const B = polar(a, from(EDGE, a)),
    A = polar(b, from(OPEN, b));
  const W = Math.hypot(B[0] - A[0], B[1] - A[1]);
  const s = { A, B, W, dir: [(B[0] - A[0]) / W, (B[1] - A[1]) / W], crest: from(CREST, a), panel: from(PANEL, a), tip: from(TIP, a) };
  cache.set(k, s);
  return s;
}
const at = (k, d, y, side = 0) => {
  const { B, dir } = station(k);
  return [B[0] + dir[0] * d - dir[1] * side, y, B[1] + dir[1] * d + dir[0] * side];
};
/** Height of the roof panels, d metres from the edge. */
const roofY = (s, d) => (d < -10 ? 22.4 + ((s.panel - 22.4) * (s.W - 5 + d)) / Math.max(1, s.W - 15) : s.panel + ((s.crest - 0.5 - s.panel) * (d + 10)) / 6);

/** A strip round the whole ring between two lines given as station -> [d, y]; it looks `out` along the radius and `up`. */
function hoopStrip(o, slot, ks, f, g, [away, up], color) {
  for (let i = 0; i < ks.length; i++) {
    const k = ks[i],
      l = i + 1 < ks.length ? ks[i + 1] : 50;
    const [a, b] = [station(k), station(l)];
    const [p, q, r, t] = [f(a), f(b), g(b), g(a)];
    face(o, slot, [at(k, ...p), at(l, ...q), at(l, ...r), at(k, ...t)], [a.dir[0] * away, up, a.dir[1] * away], typeof color === 'function' ? color(k) : color);
  }
}

// The two tiers, as [d, y] lines.
const LOW0 = (s) => [-s.W - 3, -2.3];
const LOW1 = (s) => [-s.W + 12, 5];
const UP0 = (s) => [-s.W + 11, 8];
const UP1 = (s) => [-3.4, s.crest - 7.5];
const mix = (f, g, t, lift = 0) => (s) => {
  const [a, b] = [f(s), g(s)];
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + lift];
};
const middle = (k) => { const a = turn(OUTER, k + 0.25) % 180; return Math.abs(a - 90) < 13; };
const lowSeat = (k) => (middle(k) ? NAVY : RED);

function stands(o, detail, ks) {
  if (!detail) {
    hoopStrip(o, 'seat', ks, (s) => [-s.W - 3, PITCH], (s) => [-s.W + 11, 7.4], [-1, 1.5], RED.map((c, i) => c * 0.75 + NAVY[i] * 0.25));
    return hoopStrip(o, 'seat', ks, (s) => [-s.W + 11, 7.4], UP1, [-1, 1.5], NAVY);
  }
  hoopStrip(o, 'ground', ks, (s) => [-s.W - 3, PITCH], LOW0, [-1, 0], BLUE);
  const tier = (f, g, rows, color) => {
    if (rows < 2) return hoopStrip(o, 'seat', ks, f, g, [-1, 1.5], color);
    for (const r of range(rows)) {
      const [a, b] = [mix(f, g, r / rows), mix(f, g, (r + 1) / rows)];
      const step = (s) => [a(s)[0], b(s)[1]];
      hoopStrip(o, 'seat', ks, a, step, [-1, 0], color);
      hoopStrip(o, 'seat', ks, step, b, [0, 1], color);
    }
  };
  tier(LOW0, LOW1, pick(detail, 1, 1, 1, 9), lowSeat);
  tier(UP0, UP1, pick(detail, 1, 1, 1, 13), NAVY);
  hoopStrip(o, 'concrete', ks, LOW1, (s) => [-s.W + 12, 6.2], [-1, 0], SHADE);
  hoopStrip(o, 'concrete', ks, (s) => [-s.W + 12, 6.2], (s) => [-s.W + 11, 6.2], [0, -1], SHADE);
  hoopStrip(o, 'glass', ks, (s) => [-s.W + 11, 6.2], (s) => [-s.W + 11, 7.2], [-1, 0], LED);
  hoopStrip(o, 'concrete', ks, (s) => [-s.W + 11, 7.2], UP0, [-1, 0], BAND);
  hoopStrip(o, 'concrete', ks, UP1, (s) => [-1.2, s.crest - 7.5], [0, 1], AISLE);
  if (detail < 2) return;
  // Gangways up through the seats, one at every rib and at closeup one between.
  for (const j of ks) for (const [f, g, rows] of [[LOW0, LOW1, 9], [UP0, UP1, 13]]) {
    const s = station(j),
      lift = detail > 2 ? (g(s)[1] - f(s)[1]) / rows + 0.04 : 0.05,
      [a, b] = [f(s), g(s)],
      end = b[0] - (detail > 2 ? 1.2 : 0),
      w = 0.6;
    face(o, 'line', [at(j, a[0], a[1] + lift, -w), at(j, a[0], a[1] + lift, w), at(j, end, b[1] + 0.05, w), at(j, end, b[1] + 0.05, -w)], [0, 1, 0], AISLE);
  }
}

function roof(o, detail, ks) {
  const rim = (y) => (s) => [-s.W, y];
  const panel = (d) => (s) => [d, roofY(s, d)];
  if (!detail) {
    hoopStrip(o, 'line', ks, rim(19.6), rim(22.8), [-1, 0], BLUE);
    hoopStrip(o, 'roof', ks, rim(22.8), (s) => [-4, s.crest - 0.3], [0, 1], SHEET.map((c, i) => c * 0.8 + RIB[i] * 0.2));
    hoopStrip(o, 'concrete', ks, (s) => [-4, s.crest - 0.3], (s) => [0.2, s.crest - 2.6], [0.4, 1], LIP);
    hoopStrip(o, 'concrete', ks, (s) => [0.2, s.crest - 2.6], (s) => [0, s.crest - 10], [1, 0], LIP);
    hoopStrip(o, 'concrete', ks, rim(19.6), (s) => [0, s.crest - 5], [0, -1], CEIL);
    hoopStrip(o, 'concrete', ks, (s) => [0, s.crest - 10], () => [-8, 9.2], [1, -0.6], SHADE);
    return hoopStrip(o, 'concrete', ks, () => [-8, 9.2], () => [-6.5, -1.2], [1, 0.2], BAND.map((c) => c * 0.84));
  }
  // Fascia with its blue band, the edge beam and the clear strip behind it.
  hoopStrip(o, 'concrete', ks, rim(19.4), rim(20), [-1, 0], BAND);
  hoopStrip(o, 'line', ks, rim(20), rim(22.7), [-1, 0], BLUE);
  const lead = (s) => [-s.W + 1.6, 22.8];
  hoopStrip(o, 'concrete', ks, rim(22.7), lead, [-0.2, 1], RIB);
  const clear = (s) => [-s.W + 5, 22.4];
  hoopStrip(o, 'glass', ks, lead, clear, [0, 1], PANE);
  const joint = (s) => [-s.W * 0.64, roofY(s, -s.W * 0.64)];
  const tone = (k) => (Math.floor(k) % 2 ? SHEET : SHEET_B);
  if (detail < 2) hoopStrip(o, 'roof', ks, clear, (s) => [-4, s.crest], [0, 1], SHEET);
  else {
    hoopStrip(o, 'roof', ks, clear, joint, [0, 1], tone);
    hoopStrip(o, 'roof', ks, joint, panel(-10), [0, 1], tone);
    hoopStrip(o, 'roof', ks, panel(-10), panel(-4), [0, 1], tone);
  }
  // The pale shell that rolls over the outer edge and hangs down between the fins.
  const roll = pick(detail,
    [],
    [[-4, 0], [-1.2, -1], [0.1, -4], [0, -10]],
    [[-4, 0], [-2.4, 0], [-1, -0.9], [-0.2, -2.6], [0.2, -5.2], [0, -10]],
    [[-4, 0], [-2.8, 0.1], [-1.8, -0.3], [-0.9, -1.1], [-0.3, -2.3], [0.1, -4], [0.25, -6.4], [0, -10]]);
  const node = ([d, y]) => (s) => [d, s.crest + y];
  if (detail > 1) hoopStrip(o, 'concrete', ks, panel(-4), node(roll[0]), [-1, 0], LIP);
  roll.slice(1).forEach((p, i) => hoopStrip(o, 'concrete', ks, node(roll[i]), node(p), i < 1 ? [0.4, 1] : [1, 0.3], LIP));
  // Below: the ceiling, the shell's inside and its lower edge.
  hoopStrip(o, 'concrete', ks, rim(19.4), (s) => [-s.W + 4, 20.2], [0, -1], BEAM);
  if (detail < 2) hoopStrip(o, 'concrete', ks, (s) => [-s.W + 4, 20.2], (s) => [-1.2, s.crest - 2.6], [0, -1], CEIL);
  else {
    hoopStrip(o, 'concrete', ks, (s) => [-s.W + 4, 20.2], (s) => [-s.W + 5, 21.2], [1, -1], BEAM);
    hoopStrip(o, 'concrete', ks, (s) => [-s.W + 5, 21.2], (s) => [-10, s.panel - 1.2], [0, -1], CEIL);
    hoopStrip(o, 'concrete', ks, (s) => [-10, s.panel - 1.2], (s) => [-1.2, s.crest - 2.2], [0, -1], CEIL);
  }
  hoopStrip(o, 'concrete', ks, (s) => [-1.2, s.crest - 7.5], (s) => [-1.2, s.crest - (detail < 2 ? 2.6 : 2.2)], [-1, 0], LIP);
  // The raked underside of the upper tier, seen from the street through the open bays, and the ring of rooms below it.
  const under = (s) => { const [f, g] = [UP0(s), UP1(s)], m = (g[1] - f[1]) / (g[0] - f[0]); return [-3.4 - (g[1] - 1.4 - 9.2) / m, 9.2]; };
  hoopStrip(o, 'concrete', ks, (s) => [0, s.crest - 10], (s) => [-1.2, s.crest - 10], [0, -1], LIP);
  hoopStrip(o, 'concrete', ks, (s) => [-1.2, s.crest - 10], (s) => [-3.4, s.crest - 8.9], [1, -0.3], SHADE);
  hoopStrip(o, 'concrete', ks, (s) => [-3.4, s.crest - 8.9], under, [0.6, -1], SHADE);
  hoopStrip(o, 'concrete', ks, under, () => [-6, 9.2], [0, 1], BAND);
  if (detail < 2) {
    hoopStrip(o, 'concrete', ks, () => [-6, 9.2], () => [-6, 4.4], [1, 0], BAND.map((c, i) => c * 0.7 + PANE[i] * 0.3));
    hoopStrip(o, 'concrete', ks, () => [-6, 4.4], () => [-8.5, 4.4], [0, -1], SHADE);
    return hoopStrip(o, 'concrete', ks, () => [-8.5, 4.4], () => [-8.5, -1.2], [1, 0], BAND.map((c, i) => c * 0.72 + VOID[i] * 0.28));
  }
  hoopStrip(o, 'concrete', ks, () => [-6, 9.2], () => [-6, 7.4], [1, 0], BAND);
  hoopStrip(o, 'glass', ks, () => [-6.8, 7.4], () => [-6.8, 5.8], [1, 0], PANE);
  hoopStrip(o, 'concrete', ks, () => [-6, 7.4], () => [-6.8, 7.4], [0, -1], BAND);
  hoopStrip(o, 'concrete', ks, () => [-6.8, 5.8], () => [-6, 5.8], [0, 1], BAND);
  hoopStrip(o, 'concrete', ks, () => [-6, 5.8], () => [-6, 4.4], [1, 0], BAND);
  hoopStrip(o, 'concrete', ks, () => [-6, 4.4], () => [-8.5, 4.4], [0, -1], SHADE);
  hoopStrip(o, 'concrete', ks, () => [-8.5, 4.4], () => [-8.5, -1.2], [1, 0], BAND);
  // Gates in the ground floor: one wide dark opening to a bay.
  for (const k of range(50)) face(o, 'glass', [at(k + 0.25, -8.4, -1.2), at(k + 0.75, -8.4, -1.2), at(k + 0.75, -8.4, 3.2), at(k + 0.25, -8.4, 3.2)], [station(k).dir[0], 0, station(k).dir[1]], VOID);
}

/** One portal frame: the rib over the roof, the fin outside, and below the roof its beam and the raking leg. */
function frame(o, detail, k) {
  const s = station(k),
    lift = s.tip - s.crest;
  const w = 0.6;
  const quad = (a, b, c, d, dir, slot = 'concrete', color = FIN) => face(o, slot, [a, b, c, d], dir, color);
  const across = (sign) => [-s.dir[1] * sign, 0, s.dir[0] * sign];
  const away = (m, up) => [s.dir[0] * m, up, s.dir[1] * m];
  if (!detail) {
    const blade = [[-4.5, -1.2], [-0.4, -1.2], [5.6, s.crest - 4], [5.2, s.tip], [-4.5, s.crest + 0.5]];
    for (const e of [-1, 1]) face(o, 'concrete', blade.map(([d, y]) => at(k, d, y, e * (d < 0 ? 0.6 : 0.1))), across(e), FIN);
    return;
  }
  const pairs = pick(detail,
    [],
    [[-1.2, -5, -0.7], [12, -2, 3.6], [s.crest - 2, -1, 5.7]],
    [[-1.2, -5.3, -0.7], [5, -3.9, 1.1], [11, -2.3, 3.2], [17, -1.2, 4.9], [s.crest - 2, -1, 5.7]],
    [[-1.2, -5.3, -0.7], [3, -4.4, 0.5], [7, -3.4, 1.8], [11, -2.3, 3.2], [15, -1.5, 4.4], [19, -1.1, 5.3], [s.crest - 2, -1, 5.75]]).filter((p, i, all) => i === all.length - 1 || p[0] < s.crest - 3);
  for (let i = 0; i + 1 < pairs.length; i++) {
    const [y, a, b] = pairs[i],
      [Y, A, B] = pairs[i + 1];
    for (const e of [-1, 1]) quad(at(k, a, y, w * e), at(k, b, y, w * e), at(k, B, Y, w * e), at(k, A, Y, w * e), across(e));
    quad(at(k, b, y, -w), at(k, b, y, w), at(k, B, Y, w), at(k, B, Y, -w), away(1, 0));
    if (detail > 1 && y < s.crest - 10) quad(at(k, a, y, -w), at(k, a, y, w), at(k, A, Y, w), at(k, A, Y, -w), away(-1, 0));
  }
  // The tip: a sail between the shell's crest and the point.
  const [Y, A, B] = pairs.at(-1);
  const sail = [[A, Y], [B, Y], [5.2, s.tip], [1.6, s.crest + 0.62 * lift], [-1.6, s.crest + 0.4 * lift], [-4.5, s.crest + 0.25 * lift + 0.2]];
  if (detail < 2) sail.splice(3, 2);
  for (const e of [-1, 1]) face(o, 'concrete', sail.map(([d, y]) => at(k, d, y, w * e * (d > 5 && y === s.tip ? 0.7 : 1))), across(e), FIN);
  quad(at(k, B, Y, -w), at(k, B, Y, w), at(k, 5.2, s.tip, w * 0.7), at(k, 5.2, s.tip, -w * 0.7), away(1, 0));
  for (let i = 2; i + 1 < sail.length; i++) {
    const [a, b] = [sail[i], sail[i + 1]];
    quad(at(k, a[0], a[1], -w), at(k, a[0], a[1], w), at(k, b[0], b[1], w), at(k, b[0], b[1], -w), away(-0.5, 1), 'concrete', LIP);
  }
  // The rib on the roof.
  const v = 0.85;
  const nodes = [[-4.5, s.crest + 0.25 * lift + 0.2], [-10, s.panel + 0.9], ...(detail > 1 ? [[-s.W * 0.64, roofY(s, -s.W * 0.64) + 0.8]] : []), [-s.W, 23.6]];
  for (let i = 0; i + 1 < nodes.length; i++) {
    const [d, y] = nodes[i],
      [D, H] = nodes[i + 1];
    quad(at(k, d, y, -v), at(k, d, y, v), at(k, D, H, v), at(k, D, H, -v), [0, 1, 0], 'concrete', RIB);
    if (detail > 1 || i) for (const e of [-1, 1]) quad(at(k, d, y, v * e), at(k, D, H, v * e), at(k, D, H - 1.4, v * e), at(k, d, y - 1.4, v * e), across(e), 'concrete', RIB);
  }
  quad(at(k, -s.W, 23.6, -v), at(k, -s.W, 23.6, v), at(k, -s.W, 22.6, v), at(k, -s.W, 22.6, -v), away(-1, 0), 'concrete', RIB);
  if (detail < 2) return;
  // Joint: a short crossbar over the rib.
  const j = -s.W * 0.64,
    jy = roofY(s, j);
  for (const e of [-1, 1]) {
    quad(at(k, j + 0.25 * e, jy, -1.9), at(k, j + 0.25 * e, jy, 1.9), at(k, j + 0.25 * e, jy + 1, 1.9), at(k, j + 0.25 * e, jy + 1, -1.9), away(e, 0), 'concrete', RIB);
    quad(at(k, j - 0.25, jy, 1.9 * e), at(k, j + 0.25, jy, 1.9 * e), at(k, j + 0.25, jy + 1, 1.9 * e), at(k, j - 0.25, jy + 1, 1.9 * e), across(e), 'concrete', RIB);
  }
  quad(at(k, j - 0.25, jy + 1, -1.9), at(k, j + 0.25, jy + 1, -1.9), at(k, j + 0.25, jy + 1, 1.9), at(k, j - 0.25, jy + 1, 1.9), [0, 1, 0], 'concrete', RIB);
  // The beam under the ceiling.
  const beam = (a, b, y0, y1, h, color) => {
    for (const e of [-1, 1]) quad(at(k, a, y0, 0.55 * e), at(k, b, y1, 0.55 * e), at(k, b, y1 - h, 0.55 * e), at(k, a, y0 - h, 0.55 * e), across(e), 'concrete', color);
    quad(at(k, a, y0 - h, -0.55), at(k, a, y0 - h, 0.55), at(k, b, y1 - h, 0.55), at(k, b, y1 - h, -0.55), [0, -1, 0], 'concrete', color);
  };
  beam(-s.W + 5, -10, 21.2, s.panel - 1.2, 1.3, BEAM);
  beam(-10, -1.2, s.panel - 1.2, s.crest - 2.2, 1.3, BEAM);
  // The raking beam under the upper tier, down to the roof of the rooms.
  const [f, g] = [UP0(s), UP1(s)],
    m = (g[1] - f[1]) / (g[0] - f[0]),
    foot = -3.4 - (g[1] - 1.4 - 10.4) / m;
  beam(-3.4, foot, s.crest - 8.9, 10.4, 1.3, BEAM);
}

function pitch(o, detail, ks) {
  const front = ks.map((k) => { const s = station(k), p = at(k, -s.W - 3, 0); return [p[0], p[2]]; });
  const [x0, z0, x1, z1] = [-57, -39.5, 57.4, 37];
  cap(o, 'ground', front, PITCH, TARP, { holes: [rect(x0, z0, x1, z1)] });
  const n = pick(detail, 1, 1, 21, 21);
  for (const i of range(n)) {
    const [a, b] = [x0 + ((x1 - x0) * i) / n, x0 + ((x1 - x0) * (i + 1)) / n];
    face(o, 'ground', [[a, PITCH, z0], [b, PITCH, z0], [b, PITCH, z1], [a, PITCH, z1]], UP, n < 2 ? GRASS_B.map((c, j) => (c + GRASS[j]) / 2) : i % 2 ? GRASS : GRASS_B);
  }
  if (!detail) return;
  const Y = PITCH + 0.05,
    t = detail > 2 ? 0.08 : 0.16;
  const put = (a, b, c, d) => face(o, 'line', [[a, Y, b], [c, Y, b], [c, Y, d], [a, Y, d]], UP, LINE);
  const box = (a, b, c, d) => { put(a - t, b - t, c + t, b + t); put(a - t, d - t, c + t, d + t); put(a - t, b + t, a + t, d - t); put(c - t, b + t, c + t, d - t); };
  box(-52.5, -34, 52.5, 34);
  put(-t, -34 + t, t, 34 - t);
  if (detail < 2) return;
  const arc = (cx, r, a, b, m) => {
    for (const i of range(m)) {
      const [p, q] = [a + ((b - a) * i) / m, a + ((b - a) * (i + 1)) / m];
      const v = (g, e) => [cx + Math.cos(g) * (r + e), Y, Math.sin(g) * (r + e)];
      face(o, 'line', [v(p, -t), v(q, -t), v(q, t), v(p, t)], UP, LINE);
    }
  };
  arc(0, 9.15, 0, 2 * Math.PI, detail > 2 ? 40 : 20);
  for (const e of [-1, 1]) {
    for (const [deep, half] of [[16.5, 20.16], [5.5, 9.16]]) {
      const [a, b] = [e * 52.5, e * (52.5 - deep)].sort((p, q) => p - q);
      for (const z of [-half, half]) put(a + t, z - t, b - t, z + t);
      put(e * (52.5 - deep) - t, -half - t, e * (52.5 - deep) + t, half + t);
    }
    const side = e > 0 ? Math.PI : 0;
    arc(e * 41.5, 9.15, side - 0.926, side + 0.926, detail > 2 ? 14 : 8);
    if (detail < 3) continue;
    // Goals.
    const g = e * 52.5;
    for (const z of [-3.72, 3.72]) block(o, 'line', g - 0.06, z - 0.06, g + 0.06, z + 0.06, PITCH, PITCH + 2.5, LINE);
    block(o, 'line', g - 0.06, -3.66, g + 0.06, 3.66, PITCH + 2.38, PITCH + 2.5, LINE, { bottom: true });
  }
}

/** Floodlights in the roof's inner edge. */
function lamps(o, detail) {
  const n = detail > 2 ? 3 : 1;
  for (const i of range(50 * n)) {
    const k = (i + 0.5) / n,
      s = station(k),
      h = detail > 2 ? 0.7 : 2;
    face(o, 'line', [at(k, -s.W + 0.6, 19.42, -h), at(k, -s.W + 0.6, 19.42, h), at(k, -s.W + 1.5, 19.55, h), at(k, -s.W + 1.5, 19.55, -h)], [0, -1, 0], LAMP);
    if (detail > 2) face(o, 'line', [at(k, -s.W - 0.12, 19.5, -h), at(k, -s.W - 0.12, 19.5, h), at(k, -s.W - 0.12, 19.9, h), at(k, -s.W - 0.12, 19.9, -h)], [-s.dir[0], 0, -s.dir[1]], LAMP);
  }
}

// The club building's shell: heights over |x| (columns) and z (rows), from the LiDAR.
const SX = [0, 10, 20, 26, 30, 34, 38, 42],
  SZ = [-98.5, -106, -114, -120, -126];
const SH = [
  [16.6, 15.9, 14.3, 12.9, 12, 10.3, 7.8, 4.6],
  [18.3, 18, 16.1, 14.1, 12, 9.4, 6, 2.6],
  [19.4, 18.6, 15.9, 12.9, 9.7, 6.3, 3.2, 0.5],
  [18.7, 17.6, 14.2, 10.8, 7.5, 4.2, 1.5, 0.2],
  [17.4, 15.8, 11.5, 8, 5, 2.5, 0.6, 0],
];
const FRONT = [[0, -125.8], [10, -125], [20, -122], [26, -118.4], [32, -113.4], [36, -108.6], [40, -102.4], [42, -98.6]];
const seek = (list, v) => {
  let i = 0;
  while (i + 2 < list.length && (list[1] > list[0] ? v > list[i + 1] : v < list[i + 1])) i++;
  return [i, Math.min(1, Math.max(0, (v - list[i]) / (list[i + 1] - list[i])))];
};
function shellY(x, z) {
  const [i, u] = seek(SX, Math.abs(x)),
    [j, v] = seek(SZ, z);
  return (SH[j][i] * (1 - u) + SH[j][i + 1] * u) * (1 - v) + (SH[j + 1][i] * (1 - u) + SH[j + 1][i + 1] * u) * v;
}
const frontZ = (x) => { const [i, u] = seek(FRONT.map((p) => p[0]), Math.abs(x)); return FRONT[i][1] + (FRONT[i + 1][1] - FRONT[i][1]) * u; };

/** Floor of the plant deck sunk into the shell. */
const DECK = 13.6;

function club(o, detail) {
  const half = pick(detail, [0, 20, 42], [0, 10, 20, 32, 42], [0, 10, 20, 26, 32, 36, 42], [0, 5, 10, 15, 20, 26, 32, 36, 40, 42]);
  const xs = [...half.slice(1).reverse().map((x) => -x), ...half],
    n = pick(detail, 1, 2, 3, 6);
  const point = (x, v, drop = 0) => { const z = -98.6 + (frontZ(x) + 98.6) * v; return [x, shellY(x, z) - drop, z]; };
  for (let i = 0; i + 1 < xs.length; i++) {
    const [a, b] = [xs[i], xs[i + 1]],
      tip = Math.abs(a) === 42 || Math.abs(b) === 42;
    for (const r of range(n)) {
      const [v, w] = [r / n, (r + 1) / n];
      const p = [point(a, v), point(b, v), point(b, w), point(a, w)].filter((q, m, all) => all.findIndex((t) => Math.hypot(t[0] - q[0], t[2] - q[2]) < 0.02) === m);
      const [open, side] = [detail > 1 && Math.abs(a + b) < 20 && w < 0.7, detail > 1 && Math.abs(Math.abs(a + b) - 58) < 1 && v > 0.16 && w < 0.7];
      if (!open && p.length > 2) face(o, side ? 'glass' : 'roof', p, UP, side ? VOID : SHELL);
      if (!open) continue;
      const low = (q) => [q[0], DECK, q[2]];
      face(o, 'roof', [point(a, v), point(b, v), point(b, w), point(a, w)].map(low), UP, rgb('8f9294'));
      if (r === 0) face(o, 'roof', [point(a, 0), point(b, 0), low(point(b, 0)), low(point(a, 0))], [0, 0, -1], SHELL);
      if (w > 0.6) face(o, 'roof', [point(a, w), point(b, w), low(point(b, w)), low(point(a, w))], [0, 0, 1], SHELL);
      if (a === -10) face(o, 'roof', [point(a, v), point(a, w), low(point(a, w)), low(point(a, v))], [1, 0, 0], SHELL);
      if (b === 10) face(o, 'roof', [point(b, v), point(b, w), low(point(b, w)), low(point(b, v))], [-1, 0, 0], SHELL);
    }
    // The back wall toward the stadium.
    const [p, q] = [point(a, 0), point(b, 0)];
    face(o, 'roof', [[a, -1.2, -98.6], [b, -1.2, -98.6], q, p], [0, 0, 1], SHELL.map((c) => c * 0.9));
    // The edge over the street, and the glass set back below it.
    const [e, f] = [point(a, 1), point(b, 1)],
      [g, h] = [point(a, 1, 1.1), point(b, 1, 1.1)],
      m = (a + b) / 2,
      dir = [m * 0.06, 0, -1];
    if (detail && !tip) {
      face(o, 'roof', [e, f, h, g], dir, SHELL);
      const set = (q) => [q[0] * 0.95, q[1] - 0.02, q[2] + 1.6];
      face(o, 'roof', [g, h, set(h), set(g)], DOWN, SHELL.map((c) => c * 0.8));
      const [s, t] = [set(g), set(h)];
      face(o, 'glass', [s, t, [t[0], -1.2, t[2]], [s[0], -1.2, s[2]]], dir, PANE);
      if (detail > 1) for (const [y, Y, c] of [[4.2, 5.1, SHELL], [9.4, 9.9, BAND]]) if (Math.min(s[1], t[1]) > Y)
        face(o, 'roof', [[s[0], y, s[2] - 0.12], [t[0], y, t[2] - 0.12], [t[0], Y, t[2] - 0.12], [s[0], Y, s[2] - 0.12]], dir, c);
      if (detail > 2) for (const c of range(3)) {
        const u = c / 3,
          px = s[0] + (t[0] - s[0]) * u,
          pz = s[2] + (t[2] - s[2]) * u - 0.1,
          py = s[1] + (t[1] - s[1]) * u;
        face(o, 'roof', [[px - 0.1, -1.2, pz], [px + 0.1, -1.2, pz], [px + 0.1, py - 0.05, pz], [px - 0.1, py - 0.05, pz]], dir, BAND);
      }
    } else face(o, detail ? 'roof' : 'glass', [e, f, [b, -1.2, f[2]], [a, -1.2, e[2]]], dir, detail ? SHELL : PANE);
  }
  // Link to the stadium.
  block(o, 'concrete', -19.4, -98.6, 21.4, -86, -1.2, 16.2, BAND, { topSlot: 'roof', topColor: rgb('9da3a8') });
  if (detail < 2) return;
  for (const x of [-19.4, 21.4]) {
    const F = x < 0 ? facade([x, -97.6], [0, 1]) : facade([x, -91.4], [0, -1]);
    for (const y of [1, 6, 11]) flat(o, 'glass', F, 0, 6.2, y, y + 3, 0.06, PANE);
  }
  if (detail > 2) for (const [x, z, w, d] of [[-5.6, -109, 1.6, 6], [-2, -109, 2.2, 7], [2.2, -109, 2.2, 7], [6, -109, 1.8, 6]])
    block(o, 'roof', x - w / 2, z - d / 2, x + w / 2, z + d / 2, DECK, DECK + 2, rgb('b9bbbb'));
}

export const raw = {};
['skyline', 'district', 'street', 'closeup'].forEach((name, detail) => {
  raw[name] = (o) => {
    const ks = pick(detail, range(16).map((i) => i * 3.125), range(25).map((i) => i * 2), range(50), range(100).map((i) => i / 2));
    roof(o, detail, ks);
    stands(o, detail, ks);
    pitch(o, detail, ks);
    for (const k of range(50)) frame(o, detail, k);
    if (detail > 1) lamps(o, detail);
    club(o, detail);
  };
});
const level = (name, maxTriangles) => layered(outward(raw[name], { maxTriangles }), { over: ['ground', 'line', 'glass'] });
export const buildSkyline = level('skyline', 1000);
export const buildDistrict = level('district', 4000);
export const buildStreet = level('street', 16000);
export const buildCloseup = level('closeup', 64000);
