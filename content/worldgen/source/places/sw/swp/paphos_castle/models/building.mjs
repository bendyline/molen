/**
 * Paphos Castle: the squat fort at the end of the harbour of Paphos. One storey of sandstone blocks round a closed court,
 * a roll moulding at the level of the roof, broken merlons of an artillery parapet above it, and a smaller tower on the
 * roof. The wall foot spreads into a batter at the back half of both ends; a corner toward the harbour is breached, and
 * a bridge of stone and timber leads to the door.
 *
 * Frame (footprint.json): +Z is the door side (north-east), +X north-west. Y = 0 is the paving of the quay. The plan is
 * the mapped outline (31 m along the front); heights and openings come from cameras fitted together to five photographs.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, course, facade, fan, fbox, flat, lattice, mix, pick, quad4, rgb, sidesOf, surround, wall, wallFace } from './masonry.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.92 },
  floor: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.93 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.82 },
  paint: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.7 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.8 },
};

const STONE = rgb('c5aa7d'),
  BATTER = rgb('c8ae80'),
  TOWER = rgb('cab084'),
  ROLL = rgb('b59a70'),
  TOP = rgb('b3a283'),
  RUBBLE = rgb('8f7c5f'),
  PALE = rgb('c9b48c'),
  MARBLE = rgb('dcdad3'),
  PAVE = rgb('bda880'),
  DARK = rgb('2a2520'),
  SHADE = rgb('8a7450'),
  WOOD = rgb('664c3a'),
  IRON = rgb('6d6a66');

const BASE = -2.6,
  ROOF = 8.1;
// Corners of the wall at the level of the roof: front left, front right, back right, bend of the back, back left.
const A = [-16.4, 9.6],
  B = [14.62, 9.6],
  C = [16.85, -9.62],
  E = [-0.6, -10.6],
  D = [-18.6, -7.98],
  PATH = [A, B, C, E, D];
const [FRONT, RIGHT, BACK1, BACK2, LEFT] = sidesOf(PATH);
/** Along the front, from an x of the plan; along the right end and the left end, from a z. */
const fx = (x) => x + 16.4,
  rz = (z) => (9.6 - z) * 1.0067,
  lz = (z) => (z + 7.98) * 1.0078;
const BREACH = [0.95, 5.3];

/** Ground plan point `t` inside corner u of a facade, on the line of the neighbouring wall that runs along g. */
const inside = (F, u, t, g) => { const p = F.P(u, 0, 0), q = F.P(u, 0, -1), n = [q[0] - p[0], q[2] - p[2]], k = t / (g[0] * n[0] + g[1] * n[1]); return [p[0] + g[0] * k, p[2] + g[1] * k]; };
const toward = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };

/** A merlon flush with a wall: its top follows [[u, y], …], t thick; `from` and `to` give the direction of the end faces. */
function merlon(out, detail, F, line, t, { from, to, foot = ROOF - 0.02, color = STONE, top = TOP } = {}) {
  const n0 = (() => { const p = F.P(0, 0, 0), q = F.P(0, 0, -1); return [q[0] - p[0], q[2] - p[2]]; })(), rows = detail > 0 ? line : [line[0], line.reduce((a, b) => (b[1] > a[1] ? b : a)), line.at(-1)].filter((p, i, all) => all.findIndex((q) => q[0] === p[0]) === i);
  const u0 = rows[0][0], u1 = rows.at(-1)[0], a = inside(F, u0, t, from ?? n0), b = inside(F, u1, t, to ?? n0);
  const at = (u, y, k) => { if (!k) return F.P(u, y, 0); const s = (u - u0) / (u1 - u0); return [a[0] + (b[0] - a[0]) * s, y, a[1] + (b[1] - a[1]) * s]; };
  for (let i = 0; i + 1 < rows.length; i++) {
    const [[u, y], [v, z]] = [rows[i], rows[i + 1]];
    if (v - u < 1e-6) continue;
    quad4(out, 'stone', at(u, foot, 0), at(v, foot, 0), at(v, z, 0), at(u, y, 0), color);
    quad4(out, 'stone', at(v, foot, 1), at(u, foot, 1), at(u, y, 1), at(v, z, 1), color);
    quad4(out, 'trim', at(u, y, 0), at(v, z, 0), at(v, z, 1), at(u, y, 1), top);
  }
  quad4(out, 'stone', at(u0, foot, 1), at(u0, foot, 0), at(u0, rows[0][1], 0), at(u0, rows[0][1], 1), color);
  quad4(out, 'stone', at(u1, foot, 0), at(u1, foot, 1), at(u1, rows.at(-1)[1], 1), at(u1, rows.at(-1)[1], 0), color);
}
/** An uneven line of broken masonry over the given points: small fixed steps between them. */
function broken(detail, line, size = 0.12) {
  if (detail < 2) return line;
  const r = [], step = pick(detail, 9, 9, 1.1, 0.5);
  line.forEach(([u, y], i) => {
    r.push([u, y]);
    const q = line[i + 1];
    if (!q) return;
    const n = Math.max(1, Math.round((q[0] - u) / step));
    for (let k = 1; k < n; k++) { const v = u + ((q[0] - u) * k) / n; r.push([v, y + ((q[1] - y) * k) / n + size * Math.sin(v * 5.3 + i * 1.7) * Math.cos(v * 2.1 + 0.6)]); }
  });
  return r;
}
/** Iron railing between two merlons. */
function railing(out, detail, F, u0, u1, d = -0.5, y = ROOF) {
  if (detail < 2) return;
  const t = pick(detail, 0, 0, 0.04, 0.022);
  for (const h of pick(detail, [], [], [1.1], [0.15, 1.02])) fbox(out, 'paint', F, u0, u1, y + h - t, y + h + t, d - t, d + t, IRON, { bottom: true });
  const n = Math.max(1, Math.round((u1 - u0) / pick(detail, 1, 1, 0.8, 0.24)));
  for (let i = 0; i <= n; i++) { const u = u0 + ((u1 - u0) * i) / n; fbox(out, 'paint', F, u - t * 0.7, u + t * 0.7, y, y + 1.18, d - t * 0.7, d + t * 0.7, IRON); }
}

function walls(out, detail) {
  const box = (u, y, w, h, depth = 0.5, more = {}) => ({ u, y, w, h, depth, back: DARK, cheek: SHADE, ...more });
  const opt = { depth: 0.6, back: DARK, cheek: SHADE, n: pick(detail, 0, 0, 2, 5) };
  // Front: door, two arched windows, two small square openings.
  wall(out, detail, 'stone', FRONT, [0, FRONT.length], BASE, ROOF, [
    box(fx(-1), 0.92, 2.1, 2.5, 1.1), box(fx(-8.6), 1.3, 1.15, 1.25, 0.6, { head: 'seg' }), box(fx(6.7), 1.85, 1.35, 1.35, 0.7, { head: 'seg' }),
    ...(detail > 1 ? [box(fx(11.85), 5.65, 0.45, 0.45), box(fx(10.98), 1.33, 0.45, 0.48)] : []),
  ], STONE, opt);
  // Right end: the breach behind the corner is a notch with its core showing.
  const [b0, b1] = BREACH, sill = 6.25;
  const top = detail > 0 ? [[0, ROOF + 0.15], [b0 - 0.02, ROOF], [b0, 6.7], [b0 + 1.2, sill], [b1, sill], [b1 + 0.02, ROOF], [RIGHT.length, ROOF]] : ROOF;
  wall(out, detail, 'stone', RIGHT, [0, RIGHT.length], BASE, top, [
    box(rz(0.55), 1.45, 1.65, 0.85, 0.8, { head: 'seg' }), box(rz(-0.03), 6.12, 0.86, 0.86),
    ...(detail > 1 ? [box(rz(2.16), 4.15, 0.32, 0.66), box(rz(7.07), 1.62, 0.55, 0.85, 0.12, { back: rgb('6f6c69') })] : []),
  ], STONE, opt);
  if (detail > 0) {
    const d = -0.6;
    quad4(out, 'stone', RIGHT.P(b0, sill, d), RIGHT.P(b1, sill, d), RIGHT.P(b1, ROOF, d), RIGHT.P(b0, ROOF - 0.1, d), RUBBLE);
    quad4(out, 'stone', RIGHT.P(b0, 6.7, 0), RIGHT.P(b0 + 1.2, sill, 0), RIGHT.P(b0 + 1.2, sill, d), RIGHT.P(b0, 6.7, d), RUBBLE);
    quad4(out, 'stone', RIGHT.P(b0 + 1.2, sill, 0), RIGHT.P(b1, sill, 0), RIGHT.P(b1, sill, d), RIGHT.P(b0 + 1.2, sill, d), RUBBLE);
    quad4(out, 'stone', RIGHT.P(b0, 6.7, d), RIGHT.P(b0, ROOF, d), RIGHT.P(b0, ROOF, 0), RIGHT.P(b0, 6.7, 0), RUBBLE);
    quad4(out, 'stone', RIGHT.P(b1, sill, 0), RIGHT.P(b1, ROOF, 0), RIGHT.P(b1, ROOF, d), RIGHT.P(b1, sill, d), RUBBLE);
  }
  if (detail > 1) {
    // Loose courses of the core, and the seam of dark stones that runs down from it.
    const [nu, ny] = pick(detail, [], [], [5, 3], [10, 5]), w = (b1 - b0) / nu, h = (ROOF - sill) / ny;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nu; i++) {
      const s = (i * 7 + j * 5) % 6, u = b0 + w * i + (j % 2) * w * 0.3, y = sill + h * j, o = -0.58 + 0.07 * s + (j ? 0 : 0.12);
      if (u + w * 0.85 < b1) fbox(out, 'stone', RIGHT, u, u + w * (0.7 + 0.05 * (s % 4)), y, y + h * 0.88, -0.6, o, mix(RUBBLE, PALE, 0.12 * ((s * 5 + i) % 5)));
    }
    const m = pick(detail, 0, 0, 7, 20);
    for (let i = 0; i < m; i++) { const y = -0.4 + ((sill + 0.4) * i) / m, e = ((i * 5) % 4) * 0.12; flat(out, 'trim', RIGHT, 1.35 + e, 2.05 + e * 0.8 + (i % 2) * 0.2, y, y + ((sill + 0.4) / m) * 0.92, 0.012, mix(rgb('7e6f58'), PALE, 0.22 * (i % 4))); }
  }
  // Back in two stretches, one opening near its left end.
  wall(out, detail, 'stone', BACK1, [0, BACK1.length], BASE, ROOF, [], STONE, opt);
  wall(out, detail, 'stone', BACK2, [0, BACK2.length], BASE, ROOF, detail > 0 ? [box(12.2, 4.9, 0.6, 0.75)] : [], STONE, opt);
  // Left end: a low arched gun port.
  wall(out, detail, 'stone', LEFT, [0, LEFT.length], BASE, ROOF, [box(lz(3.9), 1.45, 2, 1.05, 0.9, { head: 'seg' })], STONE, opt);
  // Batters: [out, y] from the wall down to the foot.
  batter(out, LEFT, 0, lz(-0.4), [[0, 5], [1.35, 2.85], [1.4, BASE]]);
  batter(out, RIGHT, rz(4.2), RIGHT.length, [[0, 1.35], [1.45, BASE]]);
  // Door frame, inscribed slab and the two slots of the drawbridge.
  const F = FRONT, at = fx(-1);
  if (detail > 0) for (const x of [-2.1, 0.12]) flat(out, 'glass', F, fx(x) - 0.15, fx(x) + 0.15, 4.55, 7.6, 0.03, DARK);
  if (detail > 1) {
    surround(out, F, { u: at, y: 0.92, w: 2.1, h: 2.5 }, 0, { w: 0.42, d: 0.05, color: PALE });
    fbox(out, 'trim', F, at - 1.55, at + 1.55, 3.95, 4.3, 0, 0.16, PALE, { bottom: true });
    fbox(out, 'trim', F, at - 0.86, at + 0.86, 4.6, 5.45, 0, 0.07, PALE);
    flat(out, 'trim', F, at - 0.64, at + 0.64, 4.82, 5.24, 0.075, MARBLE);
    if (detail > 2) {
      fbox(out, 'trim', F, at - 0.86, at + 0.86, 5.33, 5.45, 0.07, 0.13, PALE, { bottom: true });
      fbox(out, 'trim', F, at - 0.86, at + 0.86, 4.6, 4.7, 0.07, 0.12, PALE, { bottom: true });
      fbox(out, 'trim', F, at - 0.98, at + 0.98, 3.42, 3.6, 0.05, 0.12, PALE, { bottom: true });
      for (const x of [-2.1, 0.12]) lattice(out, 'paint', F, fx(x) - 0.15, fx(x) + 0.15, 4.55, 7.6, 0.036, 2, 20, rgb('4b443b'), 0.3);
      // Old repairs show as paler stripes in the front.
      for (const [x, y0, y1] of [[-6.1, 1.2, 7.4], [6.5, 3.6, 7.6]]) for (let y = y0, i = 0; y < y1; y += 0.42, i++) flat(out, 'stone', F, fx(x) - 0.2 - 0.12 * (i % 3), fx(x) + 0.25 + 0.1 * ((i * 2) % 3), y, y + 0.36, 0.01, mix(STONE, rgb('c9bda4'), 0.3));
    }
  }
}
/** The spreading foot of a wall between u0 and u1: profile [[out, y], …] from the top down. */
function batter(out, F, u0, u1, line) {
  for (let i = 0; i + 1 < line.length; i++) { const [[d, y], [e, z]] = [line[i], line[i + 1]]; quad4(out, 'stone', F.P(u0, z, e), F.P(u1, z, e), F.P(u1, y, d), F.P(u0, y, d), BATTER); }
  const side = (u) => [[-0.05, line.at(-1)[1]], ...line.slice().reverse()].map(([d, y]) => F.P(u, y, d));
  fan(out, 'stone', side(u1), BATTER);
  fan(out, 'stone', side(u0).reverse(), BATTER);
}

function parapet(out, detail) {
  // The roll moulding stops at the breach and where the back was rebuilt round a spout.
  const roll = pick(detail, [[0, 7.72], [0.2, 7.9], [0, 8.12]], [[0, 7.7], [0.2, 7.9], [0, 8.14]], [[0, 7.7], [0.16, 7.76], [0.22, 7.92], [0.16, 8.08], [0, 8.14]], [[0, 7.7], [0.1, 7.7], [0.19, 7.78], [0.23, 7.92], [0.19, 8.06], [0.1, 8.14], [0, 8.14]]);
  const P = (F, u) => { const p = F.P(u, 0, 0); return [p[0], p[2]]; }, breach = P(RIGHT, detail > 0 ? BREACH[1] : 0.01);
  course(out, 'trim', [breach, C, P(BACK1, 9.2)], roll, ROLL, { closed: false, ends: detail > 0 });
  course(out, 'trim', [P(BACK1, 11.2), E, D, A, P(FRONT, FRONT.length - 0.05)], roll, ROLL, { closed: false, ends: detail > 0 });
  fan(out, 'floor', PATH.map(([x, z]) => [x, ROOF, z]), PAVE);
  const m = (F, line, t, o) => merlon(out, detail, F, broken(detail, line), t, o);
  // Front: the solid corner, a long low merlon, a middle one, and rubble at the right end.
  m(FRONT, [[0, 10.05], [1.3, 10.1], [2.35, 10]], 2.3, { from: toward(A, D) });
  m(FRONT, [[fx(-12.8), 8.8], [fx(-12.3), 9.45], [fx(-6), 9.5], [fx(-1.7), 9.55], [fx(-0.4), 8.7]], 1.5);
  m(FRONT, [[fx(1.5), 8.95], [fx(2.4), 9.5], [fx(9.4), 9.4], [fx(10.6), 8.75]], 1.5);
  if (detail > 0) m(FRONT, [[fx(12.6), 8.25], [fx(13.7), 8.75], [FRONT.length, 8.6]], 0.9, { to: toward(B, C), color: RUBBLE });
  // Right end: three merlons, the last one solid round the back corner.
  m(RIGHT, [[rz(4.35), 10.05], [rz(2), 10.1], [rz(-0.45), 9.85]], 1.5);
  m(RIGHT, [[rz(-2.3), 9.3], [rz(-2.8), 10], [rz(-6.15), 9.95]], 1.5);
  m(BACK1, [[0, 9.9], [2.4, 9.75], [3.7, 9.3]], 1.85, { from: toward(C, B) });
  // Back: a long merlon over the bend, a shorter one, and rubble before the left corner.
  m(BACK1, [[5.2, 8.7], [8, 9.5], [12, 9.55], [BACK1.length, 9.4]], 1.4);
  m(BACK2, [[0, 9.4], [3.6, 9.3]], 1.4);
  m(BACK2, [[4.6, 9.2], [8, 9.35], [11.8, 9.1]], 1.4);
  m(BACK2, [[14.4, 8.8], [16.2, 9.3], [BACK2.length, 10]], 1.5, { to: toward(D, A) });
  // Left end: broken from the back corner down, then one in the middle.
  m(LEFT, [[0, 10], [2.4, 9.4], [5, 8.8]], 1.5, { from: toward(D, E) });
  m(LEFT, [[7.1, 9.2], [8.2, 9.85], [12.2, 9.8], [13.6, 9.25]], 1.5);
  for (const [F, a, b] of [[FRONT, 2.4, 3.6], [FRONT, 16.1, 17.9], [FRONT, 27.1, 30.2], [RIGHT, rz(-0.5), rz(-2.3)], [RIGHT, rz(-6.2), RIGHT.length - 1.9], [BACK1, 3.75, 5.2], [BACK2, 3.7, 4.6], [BACK2, 11.9, 14.4], [LEFT, 5.1, 7.1], [LEFT, 13.7, LEFT.length - 2.4]]) railing(out, detail, F, a, b);
  if (detail > 1) railing(out, detail, RIGHT, 0.4, rz(4.5), -1.2);
}

function roofTower(out, detail) {
  const path = [[-7.5, 3.67], [5.35, 3.67], [5.35, -3.45], [-7.5, -3.45]], top = 12.85, sides = sidesOf(path);
  const small = (x, y, w, h) => ({ u: x + 7.5, y, w, h, depth: 0.5, back: DARK, cheek: SHADE });
  sides.forEach((F, i) => wall(out, detail, 'stone', F, [0, F.length], ROOF - 0.02, top, i || detail < 1 ? [] : [small(-2.9, ROOF + 0.05, 0.95, 2.1), ...(detail > 1 ? [small(-3.05, 11.2, 0.4, 0.32), small(-0.75, 9.85, 0.32, 0.4), small(2.8, 10.2, 0.32, 0.4)] : [])], TOWER, {}));
  course(out, 'trim', path, pick(detail, [[0, 12], [0.2, 12.18], [0, 12.36]], [[0, 12], [0.2, 12.18], [0, 12.36]], [[0, 11.98], [0.16, 12.04], [0.21, 12.18], [0.16, 12.32], [0, 12.38]], [[0, 11.98], [0.1, 11.98], [0.18, 12.06], [0.22, 12.18], [0.18, 12.3], [0.1, 12.38], [0, 12.38]]), ROLL);
  fan(out, 'trim', path.map(([x, z]) => [x, top, z]), TOP);
  if (detail > 1) { fbox(out, 'stone', sides[1], 6, 7.12, top - 0.02, 13.3, -1, 0, RUBBLE); fbox(out, 'stone', sides[1], 4.7, 6, top - 0.02, 13.1, -0.9, -0.15, RUBBLE); }
}

/** The way in: a ramp of masonry from the quay, then a timber deck to the door. */
function bridge(out, detail) {
  const [x0, x1] = [-2.3, 0.3], z1 = 12.6, z2 = 24.6, y = 0.98, L = facade([x0, 0], [0, 1]), R = facade([x1, 0], [0, -1]);
  // Masonry from z1 out to the quay.
  quad4(out, 'floor', [x0, 0.02, z2], [x1, 0.02, z2], [x1, y, z1], [x0, y, z1], PAVE);
  quad4(out, 'stone', L.P(z1, BASE, 0), L.P(z2, BASE, 0), L.P(z2, 0.02, 0), L.P(z1, y, 0), BATTER);
  quad4(out, 'stone', R.P(-z2, BASE, 0), R.P(-z1, BASE, 0), R.P(-z1, y, 0), R.P(-z2, 0.02, 0), BATTER);
  quad4(out, 'stone', [x1, BASE, z1], [x0, BASE, z1], [x0, y, z1], [x1, y, z1], BATTER);
  // Timber deck on two beams.
  abox(out, 'wood', [x0 + 0.05, y - 0.16, 9.62], [x1 - 0.05, y, z1 + 0.1], WOOD);
  if (detail > 1) for (const x of [x0 + 0.3, x1 - 0.5]) abox(out, 'wood', [x, y - 0.45, 9.62], [x + 0.2, y - 0.16, z1 + 0.05], WOOD);
  // Railings: posts, top and bottom rail, crossed braces.
  const yAt = (z) => (z < z1 ? y : y - ((y - 0.02) * (z - z1)) / (z2 - z1)), n = pick(detail, 1, 1, 8, 10), t = pick(detail, 0.08, 0.08, 0.07, 0.055);
  for (const [F, s] of [[L, 1], [R, -1]]) {
    const bar = (za, ya, zb, yb, w, d) => { const [a, b] = s > 0 ? [[za, ya], [zb, yb]] : [[-zb, yb], [-za, ya]]; for (const [e, G] of [[0, 1], [d, -1]]) { const q = [F.P(a[0], a[1] - w, -e), F.P(b[0], b[1] - w, -e), F.P(b[0], b[1] + w, -e), F.P(a[0], a[1] + w, -e)]; quad4(out, 'wood', ...(G > 0 ? q : q.reverse()), WOOD); } quad4(out, 'wood', F.P(a[0], a[1] + w, 0), F.P(b[0], b[1] + w, 0), F.P(b[0], b[1] + w, -d), F.P(a[0], a[1] + w, -d), WOOD); };
    const marks = detail > 1 ? [9.75, ...Array.from({ length: n }, (_, i) => z1 + ((z2 - z1) * i) / (n - 1))] : [9.75, z1, z2];
    for (let i = 0; i + 1 < marks.length; i++) {
      const [a, b] = [marks[i], marks[i + 1]], [ya, yb] = [yAt(a), yAt(b)];
      bar(a, ya + 1.05, b, yb + 1.05, t, 0.12);
      if (detail > 0) bar(a, ya + 0.2, b, yb + 0.2, t * 0.8, 0.1);
      if (detail > 1) { const m = (a + b) / 2, k = b - a > 1.8 ? 2 : 1; for (let j = 0; j < k; j++) { const p = a + ((b - a) * j) / k, q = a + ((b - a) * (j + 1)) / k; bar(p, yAt(p) + 0.25, q, yAt(q) + 0.98, t * 0.6, 0.07); bar(p, yAt(p) + 0.98, q, yAt(q) + 0.25, t * 0.6, 0.05); } if (k > 1) bar(m, yAt(m) + 0.6, m + 0.1, yAt(m) + 0.6, 0.42, 0.1); }
    }
    for (const z of marks) { const y0 = yAt(z); fbox(out, 'wood', F, s * z - 0.07, s * z + 0.07, y0 - 0.02, y0 + 1.16, -0.14, 0.0, WOOD); }
  }
}

function build(out, detail) {
  walls(out, detail);
  parapet(out, detail);
  roofTower(out, detail);
  bridge(out, detail);
}
const over = ['floor', 'stone', 'trim', 'wood', 'paint', 'glass'];
export const buildSkyline = layered(outward((out) => build(out, 0), { maxTriangles: 1000 }), { over });
export const buildDistrict = layered(outward((out) => build(out, 1), { maxTriangles: 4000 }), { over });
export const buildStreet = layered(outward((out) => build(out, 2), { maxTriangles: 16000 }), { over });
export const buildCloseup = layered(outward((out) => build(out, 3), { maxTriangles: 64000 }), { over });
