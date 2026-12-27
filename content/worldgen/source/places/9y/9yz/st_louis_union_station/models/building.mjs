/**
 * St. Louis Union Station (1894, Theodore Link): the limestone head house on Market Street with its 70 m clock tower and red tile roofs,
 * the midway behind it and George Pegram's 185 m wide train shed.
 *
 * Frame (footprint.json): origin on the head house's middle line, +X along Market Street (east), +Z toward the shed (south). Y = 0 is 140.4 m,
 * the pavement before the west wing; Market Street rises 3 m toward the tower and the shed's floor lies 2 m lower.
 * Plan from the map, roofs and shed bays from the orthoimage, heights from the tower's published 70 m scaled over photographs.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  gableRoof,
  lathe,
  opening,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const range = (n) => Array.from({ length: n }, (_, i) => i);

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.92 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.85 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.8 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};
const STONE = rgb('beb098'),
  BASE = rgb('aa9d87'),
  CAP = rgb('cbbfa8'),
  TILE = rgb('925244'),
  TILE2 = rgb('85493c'),
  GLASS = rgb('39434b'),
  DARK = rgb('2c2d30'),
  COPPER = rgb('5f7d6c'),
  FLAT = rgb('77706a'),
  SHED = rgb('77757c'),
  SHED2 = rgb('5e5b63'),
  VAULT = rgb('8d8b93'),
  LATTICE = rgb('6f6a66'),
  BARS = rgb('c3c0b8'),
  IRON = rgb('74332b'),
  BRICK = rgb('8d6a55');
const G = -4.5;
/** Walls read by world x or z: north faces at z, south faces at z, east and west faces at x. */
const N = (z) => ({ F: facade([0, z], [-1, 0]), s: -1 }),
  S = (z) => ({ F: facade([0, z], [1, 0]), s: 1 }),
  E = (x) => ({ F: facade([x, 0], [0, -1]), s: -1 }),
  W = (x) => ({ F: facade([x, 0], [0, 1]), s: 1 });

/** One window on a wall at coordinate `c`, sill `y`. Near: framed; far: a dark pane. */
function win(out, detail, w, c, y, width, height, { head = 'flat', mull = 0, trans = 0, frame = CAP, fw = 0.22 } = {}) {
  const u = w.s * c;
  if (detail < 2) {
    const h = head === 'round' ? height - width * 0.12 : height;
    quad4(out, 'glass', w.F.P(u - width / 2, y, 0.14), w.F.P(u + width / 2, y, 0.14), w.F.P(u + width / 2, y + h, 0.14), w.F.P(u - width / 2, y + h, 0.14), GLASS);
    return;
  }
  opening(out, w.F, u, y, width, height, { head, frameSlot: 'stone', glass: GLASS, frame, frameWidth: detail > 2 ? fw : 0, frameDepth: 0.16, sill: detail > 2, mullions: detail > 2 ? mull : 0, transoms: detail > 2 ? trans : 0, mullionColor: rgb('8d877b'), d: detail > 2 ? 0.05 : 0.1 });
}
/** A run of balusters between two rails, or a plain parapet from afar. */
function balustrade(out, detail, w, a, b, y, { h = 1.1, step = 0.75, d = 0 } = {}) {
  const [u, v] = [w.s * a, w.s * b].sort((p, q) => p - q);
  if (detail < 3) { fbox(out, 'stone', w.F, u, v, y, y + h, d - 0.35, d + 0.05, CAP, { bottom: true }); return; }
  fbox(out, 'stone', w.F, u, v, y, y + 0.22, d - 0.4, d + 0.1, CAP, { bottom: true });
  fbox(out, 'stone', w.F, u, v, y + h - 0.2, y + h, d - 0.4, d + 0.1, CAP, { bottom: true });
  const n = Math.max(1, Math.round((v - u) / step));
  for (const i of range(n)) { const x = u + ((v - u) * (i + 0.5)) / n, t = i % 8 === 0 ? 0.3 : 0.14; fbox(out, 'stone', w.F, x - t, x + t, y + 0.2, y + h - 0.18, d - 0.3, d - 0.02, i % 8 === 0 ? CAP : STONE); }
}
/** Four slopes over a rectangle up to a ridge between two points (equal points: a pyramid). */
function hip(out, [a, b, c, d], y, r0, r1, Y, color = TILE, o = 0.6) {
  const [A, B, C, D] = [[a - o, y, d + o], [b + o, y, d + o], [b + o, y, c - o], [a - o, y, c - o]], P = [r0[0], Y, r0[1]], Q = [r1[0], Y, r1[1]];
  const same = Math.hypot(r0[0] - r1[0], r0[1] - r1[1]) < 0.01;
  const slope = (p, q, r, s) => (s ? quad4(out, 'tile', p, q, r, s, color) : tri(out, 'tile', p, q, r, color));
  if (same) for (const [p, q] of [[A, B], [B, C], [C, D], [D, A]]) slope(p, q, P);
  else if (Math.abs(r0[0] - r1[0]) > 0.01) { slope(A, B, Q, P); slope(C, D, P, Q); slope(B, C, Q); slope(D, A, P); }
  else { slope(B, C, P, Q); slope(D, A, Q, P); slope(A, B, Q); slope(C, D, P); }
  quad4(out, 'tile', D, C, B, A, TILE2);
}
/** Slim stone shaft with a cone: corner turrets, dormer pinnacles. */
function pinnacle(out, detail, [x, z], y, Y, r, cone) {
  const n = detail > 2 ? 8 : 5;
  lathe(out, 'stone', [x, z], [[y, r, r], [Y, r, r], [Y + 0.01, r * 1.35, r * 1.35], [Y + 0.4, r * 1.35, r * 1.35], [Y + 0.4 + cone, 0.03, 0.03]], n, CAP, { capBottom: true });
}
/** A stone gable standing on the eave: three windows, a niche, pinnacles and a finial. */
function dormer(out, detail, x, z, y, { half = 2.8, wall = 3.4, rise = 4.1, back = 5 } = {}) {
  const w = N(z), Y = y + wall, u = -x;
  if (!detail) { extrude(out, 'stone', [[x - half, z], [x + half, z], [x + half, z + 2], [x - half, z + 2]], y, Y + 1, STONE); return; }
  fbox(out, 'stone', w.F, u - half, u + half, y - 0.1, Y, -1.2, 0.35, STONE, { bottom: true });
  const pts = (d) => [w.F.P(u - half, Y, d), w.F.P(u + half, Y, d), w.F.P(u, Y + rise, d)];
  const [f, b] = [pts(0.35), pts(-0.4)];
  tri(out, 'stone', f[0], f[1], f[2], STONE);
  tri(out, 'stone', b[1], b[0], b[2], STONE);
  quad4(out, 'stone', f[1], b[1], b[2], f[2], CAP);
  quad4(out, 'stone', b[0], f[0], f[2], b[2], CAP);
  // Its little roof runs back into the slope.
  const e = w.F.P(u - half + 0.3, Y - 0.4, -1.1), g = w.F.P(u + half - 0.3, Y - 0.4, -1.1), m = w.F.P(u, Y + rise - 0.7, -0.4), k = w.F.P(u, Y + rise - 0.7, -back - 1.6), e2 = w.F.P(u - half + 0.3, Y - 0.4, -back + 1.6), g2 = w.F.P(u + half - 0.3, Y - 0.4, -back + 1.6);
  quad4(out, 'tile', g, g2, k, m, TILE2);
  quad4(out, 'tile', e2, e, m, k, TILE2);
  for (const s of detail > 1 ? [-1, 0, 1] : [0]) win(out, detail, { F: facade([0, z - 0.35], [-1, 0]), s: -1 }, x + s * 1.65, y + 0.7, detail > 1 ? 1 : 4, 1.9);
  if (detail < 2) return;
  win(out, detail, { F: facade([0, z - 0.35], [-1, 0]), s: -1 }, x, Y + 0.4, 1.1, 1.9, { head: 'round' });
  for (const s of [-1, 1]) pinnacle(out, detail, [x + s * half, z - 0.3], y - 1.2, Y + 1, 0.3, 1.3);
  pinnacle(out, detail, [x, z], Y + rise - 0.5, Y + rise + 0.5, 0.22, 0.8);
}
const box = (out, slot, [a, b, c, d], y, Y, color, opt) => extrude(out, slot, [[a, c], [b, c], [b, d], [a, d]], y, Y, color, opt);

/** West of the tower: the two-storey block, the gabled pavilion with the great arch, the long wing. */
function west(out, detail) {
  const near = detail > 1;
  const ring = [[-140.1, -11.2], [-86.3, -11.2], [-86.3, 13.6], [-126.4, 13.6], [-126.4, 8.2], [-131.7, 8.2], [-131.7, 2.5], [-136.4, 2.5], [-136.4, -5], [-140.1, -5]];
  extrude(out, 'stone', ring, G, 10.4, STONE, { topSlot: 'paint', topColor: rgb('8a7f70') });
  if (detail) {
    fbox(out, 'stone', N(-11.2).F, 86.3, 140.1, 5.2, 5.6, -0.1, 0.2, CAP, { bottom: true });
    balustrade(out, detail, N(-11.2), -140.1, -86.4, 10.4, { d: 0.15 });
    balustrade(out, detail, W(-140.1), -11.2, -5, 10.4, { d: 0.1 });
    for (const i of range(12)) { const x = -89 - i * 4.35; win(out, detail, N(-11.2), x, 1, 1.9, 3.2, { trans: 1, mull: 1 }); win(out, detail, N(-11.2), x, 6.1, 1.8, 3.4, { head: 'round', trans: 1 }); }
    for (const y of [1, 6.1]) win(out, detail, W(-140.1), -8.1, y, 2.6, 3.2, { head: y > 2 ? 'round' : 'flat', mull: 1, trans: 1 });
    for (const [x, z0, z1] of [[-136.4, -4, 1.5], [-131.7, 3.5, 7.4], [-126.4, 9, 12.8]]) for (const y of [1, 6.1]) win(out, detail, W(x), (z0 + z1) / 2, y, 2, 3, { mull: 1 });
    if (near) for (const i of range(5)) { box(out, 'paint', [-134 + i * 8, -131.6 + i * 8, -2, 0], 10.3, 11.8, CAP); box(out, 'glass', [-124 + i * 6, -120.5 + i * 6, 3, 12], 10.3, 10.9, rgb('5d5a55')); }
  }
  // The gabled pavilion: ridge along Z, hipped at the back.
  const [a, b, c, d, eave, top] = [-86.3, -68, -13.3, 13.5, 21, 32.5], m = (a + b) / 2;
  box(out, 'stone', [a, b, c, d], G, eave, STONE);
  tri(out, 'stone', [b, eave - 0.1, c], [a, eave - 0.1, c], [m, top, c], STONE);
  tri(out, 'stone', [a, eave - 0.1, c + 0.6], [b, eave - 0.1, c + 0.6], [m, top, c + 0.6], STONE);
  for (const s of [-1, 1]) { const x = s < 0 ? a : b, q = [[x + s * 0.3, eave - 0.3, c - 0.15], [m, top + 0.35, c - 0.15], [m, top + 0.35, c + 0.7], [x + s * 0.3, eave - 0.3, c + 0.7]]; quad4(out, 'stone', ...(s > 0 ? q : q.reverse()), CAP); }
  const back = [m, top - 0.4, 8];
  quad4(out, 'tile', [b + 0.6, eave - 0.4, d + 0.5], [b + 0.6, eave - 0.4, c + 0.6], [m, top - 0.4, c + 0.6], back, TILE);
  quad4(out, 'tile', [a - 0.6, eave - 0.4, c + 0.6], [a - 0.6, eave - 0.4, d + 0.5], back, [m, top - 0.4, c + 0.6], TILE);
  tri(out, 'tile', [a - 0.6, eave - 0.4, d + 0.5], [b + 0.6, eave - 0.4, d + 0.5], back, TILE);
  if (detail) {
    const w = N(c);
    // The great arch of the old hotel entrance.
    arch(out, detail, w, m, 0.4, 4.3, 1, 1.5);
    for (const s of [-1, 0, 1]) {
      for (const t of near ? [-0.85, 0.85] : [0]) {
        const W1 = near ? 1.15 : 3;
        win(out, detail, w, m + s * 4.6 + t, 8.4, W1, 1.9);
        win(out, detail, w, m + s * 4.6 + t, 12.4, W1, 2, { trans: 1 });
        win(out, detail, w, m + s * 4.6 + t, 15.2, W1, 2.8, { head: 'round', trans: 1 });
      }
      if (detail > 2) hood(out, w, m + s * 4.6, 16.9, 2.05, 0.3, 7);
    }
    if (near) {
      fbox(out, 'stone', w.F, -m - 7, -m + 7, 10.9, 11.3, -0.1, 0.7, CAP, { bottom: true });
      balustrade(out, detail, w, m - 7, m + 7, 11.2, { d: 0.6, h: 0.9 });
      for (const s of [-1.5, -0.5, 0.5, 1.5]) win(out, detail, w, m + s * 1.15, 22, 0.7, 2.5 - Math.abs(s) * 0.2, { head: 'round' });
      for (const s of [-1, 1]) win(out, detail, w, m + s * 4.6, 22.4, 0.7, 1.4);
      win(out, detail, w, m, 27.6, 0.9, 1.3, { head: 'round' });
    }
    for (const k of range(4)) {
      const z = -9.5 + k * 6.4;
      for (const y of [12.4, 16.6]) win(out, detail, W(a), z, y, 1.4, 2.2, { trans: 1 });
      if (near && k) { const x = a + 2.2; box(out, 'paint', [x, x + 3, z - 4.6, z - 2.2], 21, 23.7, STONE); gableRoof(out, 'tile', [x - 0.4, z - 3.4], [x + 5.2, z - 3.4], 3, 23.6, 25.6, TILE2, { overhang: 0.2, endSlot: 'stone', endColor: STONE }); win(out, detail, W(x), z - 3.4, 21.9, 1.8, 1.4, { mull: 1 }); }
    }
    for (const x of [-82, -77.2, -72.4]) win(out, detail, S(d), x, 15, 1.6, 2.4);
  }
  // The wing: arcaded lower storeys with a terrace, two set-back storeys, four gables.
  box(out, 'stone', [b - 0.2, 0.5, -11.6, 13.4], G, 10.4, STONE, { topSlot: 'paint', topColor: rgb('8d8069') });
  box(out, 'stone', [b - 0.2, 0.5, -4.8, 13.4], 10.3, 17.5, STONE);
  hip(out, [b - 6, 6, -4.8, 13.4], 17.4, [b - 6, 4.3], [6, 4.3], 27.6, TILE);
  if (!detail) return;
  const lo = N(-11.6), up = N(-4.8), at = range(4).map((i) => -11 - i * 14.6);
  fbox(out, 'stone', lo.F, -0.5, 67.9, 9.9, 10.4, -0.1, 0.35, CAP, { bottom: true });
  balustrade(out, detail, lo, -67.8, -0.6, 10.4, { d: 0.3 });
  if (near) fbox(out, 'stone', lo.F, -0.5, 67.9, 4.5, 4.75, -0.1, 0.15, CAP, { bottom: true });
  for (const x of [-64.7, -59.6, -52.5, -42.8, -34.2]) arch(out, detail, lo, x, 0.3, 2, 1.6, 0.6, 0.5);
  for (const x of at) {
    dormer(out, detail, x, -4.8, 17.5);
    for (const [p, w] of near ? [[-1.75, 2.1], [1.75, 2.1], [-8.4, 2.1], [-5.9, 2.1]] : [[0, 5.2], [-7.2, 4.4]]) if (x + p > -66.5) win(out, detail, lo, x + p, 5.3, w, 3.6, { head: near ? 'round' : 'flat', mull: 1, trans: 1, fw: 0.4 });
    for (const g of [0, -7.2]) for (const t of near ? [-1.75, 0, 1.75] : [0]) if (x + g + t > -67) for (const [y, h] of [[11.9, 1.7], [14.4, 2.1]]) win(out, detail, up, x + g + t, y, near ? 1.25 : 4.7, h, { trans: 1 });
  }
  if (detail > 2) for (const x of at) for (const t of [-3, 3]) { fbox(out, 'paint', up.F, -x + t - 0.1, -x + t + 0.1, 10.5, 17.3, 0, 0.2, COPPER); fbox(out, 'paint', lo.F, -x + t * 1.35 - 0.1, -x + t * 1.35 + 0.1, 0.5, 9.8, 0, 0.2, COPPER); }
  // Toward the midway: windows above its roof and a row of small dormers.
  const so = S(13.4);
  for (const i of range(9)) {
    const x = -62 + i * 7.2;
    win(out, detail, so, x, 14, near ? 1.3 : 4, 2.2, { trans: 1 });
    if (!near) continue;
    win(out, detail, so, x + 2.4, 14, 1.3, 2.2, { trans: 1 });
    box(out, 'stone', [x - 1, x + 1, 10, 12.4], 17.5, 20.6, STONE);
    gableRoof(out, 'tile', [x, 12.6], [x, 7], 2.2, 20.5, 22, TILE2, { overhang: 0.2, endSlot: 'stone', endColor: STONE });
    win(out, detail, S(12.4), x, 18.8, 1.2, 1.5);
  }
  if (near) for (const x of [-1.6, -66]) box(out, 'stone', [x - 0.8, x + 0.8, -3.6, -2], 18, 23.4, BASE);
}
/** Ring of voussoirs over an arch: center `u`, springing `y`. */
function hood(out, w, c, y, r, d, n = 8, t = 0.35) {
  const A = roundArch(1, n).map(([x, v]) => [w.s * c + x, v]);
  for (const i of range(n)) {
    const p = (k, q, dd) => { const X = roundArch(q, n)[k]; return w.F.P(w.s * c + X[0], y + X[1], dd); };
    quad4(out, 'stone', p(i, r, d), p(i + 1, r, d), p(i + 1, r + t, d), p(i, r + t, d), CAP);
    quad4(out, 'stone', p(i, r + t, d), p(i + 1, r + t, d), p(i + 1, r + t, -0.05), p(i, r + t, -0.05), CAP);
    quad4(out, 'stone', p(i + 1, r, d), p(i, r, d), p(i, r, -0.05), p(i + 1, r, -0.05), BASE);
  }
  return A;
}
/** A wide arched opening laid on the wall: dark recess, glazed doors, a ring of stones. `squash` flattens the head. */
function arch(out, detail, w, c, y, r, spring, ring, squash = 1) {
  const n = detail > 2 ? 12 : detail > 1 ? 6 : 4, u = w.s * c, A = roundArch(r, n).map(([x, v]) => [u + x, y + spring + v * squash]);
  fan(out, 'glass', [w.F.P(u - r, y, 0.1), w.F.P(u + r, y, 0.1), ...A.slice().reverse().map(([x, v]) => w.F.P(x, v, 0.1))], rgb('2f3438'));
  if (detail < 2) return;
  const B = roundArch(r + ring, n).map(([x, v]) => [u + x, y + spring + v * (squash + (1 - squash) * 0.25)]), D = detail > 2 ? 0.45 : 0.25;
  const f = [[u - r, y], ...A, [u + r, y]], g = [[u - r - ring, y], ...B, [u + r + ring, y]];
  for (const i of range(f.length - 1)) {
    const [p, q, s, t] = [f[i], f[i + 1], g[i + 1], g[i]];
    quad4(out, 'stone', w.F.P(p[0], p[1], D), w.F.P(q[0], q[1], D), w.F.P(s[0], s[1], D), w.F.P(t[0], t[1], D), i % 2 ? CAP : STONE);
    if (detail < 3) continue;
    quad4(out, 'stone', w.F.P(t[0], t[1], D), w.F.P(s[0], s[1], D), w.F.P(s[0], s[1], -0.05), w.F.P(t[0], t[1], -0.05), CAP);
    quad4(out, 'stone', w.F.P(q[0], q[1], D), w.F.P(p[0], p[1], D), w.F.P(p[0], p[1], 0), w.F.P(q[0], q[1], 0), BASE);
  }
  if (detail > 2) { for (const k of [-0.5, 0, 0.5]) fbox(out, 'paint', w.F, u + k * r - 0.09, u + k * r + 0.09, y, y + spring + r * squash * Math.sqrt(1 - k * k) * 0.97, 0.05, 0.22, DARK); fbox(out, 'paint', w.F, u - r, u + r, y + spring - 0.1, y + spring + 0.15, 0.05, 0.25, DARK); }
}

/** The Grand Hall's block between two round turrets, with the porch, the canopy and three tall gabled niches. */
function hall(out, detail) {
  const near = detail > 1, front = -16.1, eave = 18.6;
  box(out, 'stone', [0, 59.4, front + 4, 13.3], G, eave, STONE);
  box(out, 'stone', [4, 48, front, front + 4.4], G, eave, STONE);
  hip(out, [-0.2, 52, front + 0.5, 13.3], eave - 0.1, [14, -1.2], [40, -1.2], 31.4, TILE);
  hip(out, [38, 66, front + 4.6, 13.3], eave - 0.15, [40, 0.8], [66, 0.8], 27.4, TILE2);
  for (const x of [3.9, 47.5]) {
    const n = detail > 2 ? 20 : detail > 1 ? 14 : detail ? 8 : 6, z = -13.9;
    lathe(out, 'stone', [x, z], [[G, 4.35, 4.35], [6.2, 4.3, 4.3], [6.21, 4.5, 4.5], [6.6, 4.5, 4.5], [6.61, 4.15, 4.15], [eave - 1.2, 4.15, 4.15], [eave - 0.8, 4.55, 4.55], [eave + 0.2, 4.55, 4.55]].filter((_, i) => near || i === 0 || i === 7), n, STONE, { capTop: true });
    lathe(out, 'tile', [x, z], [[eave + 0.1, 4.85, 4.85], [eave + 3.6, 2.9, 2.9], [27.6, 0.05, 0.05]], n, TILE, { capBottom: true });
    if (near) for (const [y, h] of [[2.4, 1.6], [8.4, 2], [12.6, 2.2]]) for (const a of range(5)) {
      const t = (-Math.PI * (a + 0.5)) / 5 + (x > 20 ? 0.18 : -0.18), r = y < 6 ? 4.4 : 4.22, [cx, sx] = [Math.cos(t), Math.sin(t)];
      const F = facade([x + cx * r - sx * 0.3, z + sx * r + cx * 0.3], [sx, -cx]);
      quad4(out, 'glass', F.P(0, y, 0.12), F.P(0.62, y, 0.12), F.P(0.62, y + h, 0.12), F.P(0, y + h, 0.12), GLASS);
    }
  }
  if (!detail) return;
  const w = N(front), c = 26;
  fbox(out, 'stone', w.F, -43.6, -8.2, eave - 1, eave + 0.1, -0.1, 0.35, CAP, { bottom: true });
  if (near) fbox(out, 'stone', w.F, -43.6, -8.2, 7.4, 7.75, -0.1, 0.25, CAP, { bottom: true });
  for (const x of [c - 11.6, c, c + 11.6]) arch(out, detail, w, x, 1.6, 3.6, 1.7, 0.9, 0.55);
  for (const i of range(7)) {
    const x = c + (i - 3) * 4.75;
    for (const t of detail > 2 ? [-0.75, 0.75] : [0]) win(out, detail, w, x + t, 8.8, detail > 2 ? 1.15 : 2.7, detail > 2 ? 3.6 : 4.2, { head: near ? 'round' : 'flat', trans: 1 });
    if (detail > 2) { hood(out, w, x, 11.7, 1.75, 0.28, 8); win(out, detail, w, x, 12.45, 0.7, 0.7, { head: 'round' }); }
  }
  for (const s of [-1, 0, 1]) dormer(out, detail, c + s * 5.4, front, eave - 2, { half: 1.45, wall: 4.6, rise: 3.6, back: 9 });
  // The link beside the tower and the back toward the midway.
  for (const x of [53.4, 56.6]) for (const y of [4, 9, 13.4]) win(out, detail, N(front + 4), x, y, 1.5, 2.6, { trans: 1 });
  for (const i of range(7)) win(out, detail, S(13.3), 6 + i * 7.6, 13.8, near ? 2 : 4, 3, { head: near ? 'round' : 'flat', mull: 1 });
  // Terraces before the wing and beside the tower, with steps.
  for (const [a, b] of [[-13, 0.6], [51, 58.6]]) {
    box(out, 'stone', [a, b, -19.8, -11.6], G, 3.7, BASE, { topSlot: 'paint', topColor: rgb('a39b8b') });
    if (near) balustrade(out, detail, N(-19.8), a, b, 3.7);
  }
  if (near) for (const i of range(8)) box(out, 'stone', [-17 + i * 0.5, i === 7 ? -13 : -16.48 + i * 0.5, -18.6, -14], G, 0.2 + i * 0.45, i % 2 ? BASE : CAP);
  // The iron canopy over the hotel's door.
  if (near) {
    box(out, 'paint', [20, 30.4, -22.2, -16], 5.6, 6.4, rgb('2f3240'));
    for (const x of [20.4, 30]) for (const z of [-21.8, -19]) box(out, 'paint', [x - 0.13, x + 0.13, z - 0.13, z + 0.13], G, 5.7, DARK);
    if (detail > 2) for (const i of range(12)) { const x = 20.9 + i * 0.78; quad4(out, 'paint', [x + 0.5, 5.75, -22.25], [x, 5.75, -22.25], [x, 6.2, -22.25], [x + 0.5, 6.2, -22.25], rgb('b9bcc6')); }
  }
}

/** The clock tower with its stair turret. */
function clock(out, detail) {
  const [a, b, c, d] = [59.3, 69.2, -14, -3.4], [mx, mz] = [(a + b) / 2, (c + d) / 2], near = detail > 1, base = G;
  const ring = (o) => [[a - o, c - o], [b + o, c - o], [b + o, d + o], [a - o, d + o]];
  extrude(out, 'stone', ring(0), base, 48, STONE);
  // It widens on corbels, first at the clocks, then under the gallery.
  const step = (y, Y, p, q, color = STONE) => { const [A, B] = [ring(p), ring(q)]; for (const i of range(4)) { const j = (i + 1) % 4; quad4(out, 'stone', [A[j][0], y, A[j][1]], [A[i][0], y, A[i][1]], [B[i][0], Y, B[i][1]], [B[j][0], Y, B[j][1]], color); } };
  if (near) step(46, 48.2, 0.02, 0.45);
  extrude(out, 'stone', ring(0.45), 48, 57.6, STONE, { bottom: true });
  extrude(out, 'stone', ring(0.85), 57.6, 60.4, CAP, { bottom: true });
  extrude(out, 'stone', ring(-0.1), 60.3, 64.2, STONE);
  const o = 1.7;
  hip(out, [a, b, c, d], 64, [mx, mz], [mx, mz], 72.6, TILE, o);
  extrude(out, 'paint', ring(o - 0.1), 63.6, 64.1, COPPER, { bottom: true });
  // The stair turret at the corner toward Market Street and the hall.
  const T = [a + 0.2, c + 0.2], n = detail > 2 ? 12 : detail > 1 ? 8 : 6;
  lathe(out, 'stone', T, [[base, 1.75, 1.75], [62.4, 1.75, 1.75]], n, STONE, { capTop: true });
  if (near) for (const i of range(detail > 2 ? 8 : 6)) { const t = (i / (detail > 2 ? 8 : 6)) * 2 * Math.PI; lathe(out, 'stone', [T[0] + Math.cos(t) * 1.35, T[1] + Math.sin(t) * 1.35], [[62.3, 0.24, 0.24], [66.5, 0.24, 0.24]], 5, CAP); }
  else lathe(out, 'stone', T, [[62.3, 1.2, 1.2], [66.5, 1.2, 1.2]], n, BASE);
  lathe(out, 'stone', T, [[66.4, 1.9, 1.9], [67.4, 1.9, 1.9], [73.4, 0.05, 0.05]], n, CAP, { capBottom: true });
  if (!detail) return;
  for (const [w, m] of [[N(c), mx], [S(d), mx], [E(b), mz], [W(a), mz]]) {
    const off = (q) => ({ F: { P: (u, y, k) => w.F.P(u, y, k + q), along: w.F.along, normal: w.F.normal }, s: w.s });
    for (const [y, h] of [[24.5, 3], [29.5, 3], [34.5, 3], [39.5, 3.2]]) win(out, detail, w, m, y, 0.8, h, { head: y > 39 ? 'round' : 'flat' });
    const k = off(0.45), u = k.s * m, r = 1.75, sides = detail > 2 ? 24 : detail > 1 ? 12 : 8;
    const disc = (rr, q, slot, color) => fan(out, slot, range(sides).map((i) => k.F.P(u + rr * Math.cos((i / sides) * 2 * Math.PI), 53.4 + rr * Math.sin((i / sides) * 2 * Math.PI), q)), color);
    disc(r + 0.25, 0.12, 'stone', BASE);
    disc(r, 0.2, 'paint', rgb('d8d2c0'));
    if (near) {
      disc(r * 0.62, 0.26, 'paint', rgb('8b9187'));
      for (const [t, l] of [[0.9, 1.35], [2.6, 0.95]]) { const [s, q] = [Math.sin(t), Math.cos(t)]; quad4(out, 'paint', k.F.P(u - q * 0.08, 53.4 + s * 0.08, 0.32), k.F.P(u + q * 0.08, 53.4 - s * 0.08, 0.32), k.F.P(u + s * l + q * 0.08, 53.4 + q * l - s * 0.08, 0.32), k.F.P(u + s * l - q * 0.08, 53.4 + q * l + s * 0.08, 0.32), DARK); }
      const g = off(0.85);
      for (const i of range(9)) { const x = m + (i - 4) * 1.02; if (detail > 2) fbox(out, 'stone', k.F, k.s * x - 0.24, k.s * x + 0.24, 56.4, 57.7, -0.05, 0.42, CAP, { bottom: true }); quad4(out, 'glass', g.F.P(g.s * x - 0.2, 57.8, 0.06), g.F.P(g.s * x + 0.2, 57.8, 0.06), g.F.P(g.s * x + 0.2, 58.7, 0.06), g.F.P(g.s * x - 0.2, 58.7, 0.06), BASE); }
      fbox(out, 'stone', g.F, g.s * m - 6.2, g.s * m + 6.2, 60, 60.5, -0.4, 0.15, CAP, { bottom: true });
    }
    win(out, detail, off(-0.1), m, 60.8, 3, 2.5, { head: near ? 'round' : 'flat' });
  }
}

/** The square pavilion under the great pyramid roof: canted corners with roofs of their own, corner shafts, the arcaded porch. */
function pavilion(out, detail) {
  const [a, b, c, d] = [59.6, 85.8, -12, 12.6], eave = 22.4, near = detail > 1, top = 42.6, m = [73, 0.4];
  box(out, 'stone', [a, b, c, d], G, eave, STONE);
  hip(out, [a, b, c, d], eave - 0.1, m, m, top, TILE);
  const bays = [[79.8, 86.9, -13.1, -6.7], [79.8, 86.9, 7, 13.2], [60, 67.2, 8, 14.7]];
  for (const [p, q, r, s] of bays) {
    box(out, 'stone', [p, q, r, s], G, eave + 0.5, STONE);
    const t = [(p + q) / 2 + (m[0] - (p + q) / 2) * 0.08, (r + s) / 2 + (m[1] - (r + s) / 2) * 0.08];
    hip(out, [p, q, r, s], eave + 0.4, t, t, 33, TILE, 0.4);
    if (near) for (const [x, z] of [[p, r], [q, r], [q, s], [p, s]]) if (Math.hypot(x - m[0], z - m[1]) > 13) pinnacle(out, detail, [x, z], G, eave + 1.6, 0.62, 2.2);
  }
  if (!detail) return;
  for (const [w, x0, x1] of [[N(c), 69.4, 79.8], [E(b), -6.7, 7], [S(d), 67.2, 79.8]]) {
    const u = (x0 + x1) / 2, W0 = x1 - x0, inner = w.s < 0 ? [-x1, -x0] : [x0, x1];
    fbox(out, 'stone', w.F, inner[0], inner[1], eave - 1, eave + 0.05, -0.1, 0.4, CAP, { bottom: true });
    if (near) for (const y of [8.4, 16.4]) fbox(out, 'stone', w.F, inner[0], inner[1], y, y + 0.35, -0.1, 0.2, CAP, { bottom: true });
    win(out, detail, w, u, 3.6, 4, 4, { head: near ? 'round' : 'flat', mull: 2, trans: 1, fw: 0.6 });
    for (const i of near ? [-1.5, -0.5, 0.5, 1.5] : [0]) {
      win(out, detail, w, u + i * 1.4, 9.4, near ? 1 : W0 * 0.55, 2.8, { trans: 1 });
      win(out, detail, w, u + i * 1.4, 12.9, near ? 1 : W0 * 0.55, 2.6, { trans: 1 });
      win(out, detail, w, u + i * 1.4, 18, near ? 0.95 : W0 * 0.5, 1.9);
    }
    if (near) { for (const s of [-1, 1]) win(out, detail, w, u + s * W0 * 0.4, 10, 0.9, 2.4); fbox(out, 'stone', w.F, w.s * u - 3.4, w.s * u + 3.4, 16.5, 17, -0.1, 0.8, CAP, { bottom: true }); }
  }
  for (const [w, x, lo] of [[N(-13.1), 83.3, 4], [E(86.9), -9.9, 4], [E(86.9), 10.1, 4.5], [S(13.2), 83.3, 14], [S(14.7), 63.6, 14], [W(60), 11.4, 14]]) for (const [y, h, hd] of [[4.4, 2.6, 'round'], [9.6, 2.6, 'flat'], [14, 2.4, 'round'], [18.4, 1.5, 'flat']]) if (y >= lo) win(out, detail, w, x, y, 1.4, h, { head: near ? hd : 'flat', trans: 1 });
  // Cab stand porch on 18th Street.
  const [p, q, r, s] = [86.8, 91.2, 12.4, 31.9], ev = 9;
  box(out, 'stone', [p, q, r, s], G, ev, STONE);
  gableRoof(out, 'tile', [(p + q) / 2, r], [(p + q) / 2, s], q - p, ev - 0.1, 11.4, TILE, { overhang: 0.3, endSlot: 'stone', endColor: STONE });
  for (const [z, h, rr] of [[28, 3.2, 2.1], [15.2, 2.5, 1.5]]) {
    gableRoof(out, 'tile', [q + 0.7, z], [p, z], h * 2, ev - 0.6, ev + h * 1.15, TILE2, { overhang: 0.1, endSlot: 'stone', endColor: STONE });
    box(out, 'stone', [q - 0.4, q + 0.6, z - h, z + h], G, ev - 0.5, STONE);
    arch(out, detail, E(q + 0.6), z, 2.2, rr, 2.6, 0.5);
  }
  for (const z of [20, 22.9]) arch(out, detail, E(q), z, 2, 1.15, 3, 0.4);
}

/** The midway: a low flat roof with long skylights between the head house and the shed. */
function midway(out, detail) {
  box(out, 'paint', [-97.7, 87, 13.3, 34.4], G, 12.2, BRICK, { topSlot: 'paint', topColor: rgb('7b767a') });
  if (detail < 1) return;
  box(out, 'glass', [-96, 58, 14, 19.4], 12.1, 13, rgb('5b6268'));
  if (detail < 2) return;
  for (const [a, b] of [[-62, -48], [-42, -28], [-20, 9], [16, 29], [37, 51], [58, 69]]) box(out, 'glass', [a, b, a === -20 || a === 37 ? 21 : 28.6, 31.4], 12.1, 12.8, rgb('66706f'));
  for (const x of [-86, -65, -46, -26, 11, 31, 55, 75]) box(out, 'paint', [x - 3, x + 3, 21, 24.4], 12.1, 14, rgb('b3aeae'));
  for (const i of range(8)) win(out, detail, W(-97.7), 16.5 + i * 2.4, 6, 1.4, 3.6);
}

/** Height of the shed's roof across its five spans, and its bays of solid and open roof. */
const X0 = -97.6,
  X1 = 86.9,
  XM = (X0 + X1) / 2;
const R = (x) => 6.2 + 13.8 * (1 - ((x - XM) / 92.3) ** 2);
const COLS = [X0, -70, -26.9, 16.2, 59.3, X1];
const BAYS = range(13).map((i) => 43.2 + i * 18.42);
function shed(out, detail) {
  const near = detail > 1, n = detail > 2 ? 24 : detail > 1 ? 14 : detail ? 10 : 5;
  /** A piece of roof from x0 to x1 (two-sided: the shed is open below). */
  const roof = (x0, x1, z0, z1, color, lift = 0, t = 0.35) => {
    const k = Math.max(1, Math.round(((x1 - x0) / (X1 - X0)) * n));
    for (const i of range(k)) {
      const [p, q] = [x0 + ((x1 - x0) * i) / k, x0 + ((x1 - x0) * (i + 1)) / k], [y, Y] = [R(p) + lift, R(q) + lift];
      quad4(out, 'paint', [p, y, z1], [q, Y, z1], [q, Y, z0], [p, y, z0], color);
      if (!near) continue;
      quad4(out, 'paint', [p, y - t, z0], [q, Y - t, z0], [q, Y - t, z1], [p, y - t, z1], SHED2);
      if (near) { quad4(out, 'paint', [p, y - t, z1], [q, Y - t, z1], [q, Y, z1], [p, y, z1], SHED2); quad4(out, 'paint', [q, Y - t, z0], [p, y - t, z0], [p, y, z0], [q, Y, z0], SHED2); }
    }
  };
  /** The raised vault over one bay. */
  const vault = (z) => {
    const [e0, e1] = [-72, 58.5], k = Math.round(n * 0.7), h = detail > 2 ? 5 : 3, sec = (x) => range(h + 1).map((j) => { const t = Math.PI * (1 - j / h); return [x, R(x) + 0.2 + 3 * Math.pow(Math.max(0, Math.sin(t)), 0.8), z + 5 - 5 * Math.cos(t)]; });
    for (const s of range(k)) {
      const [A, B] = [sec(e0 + ((e1 - e0) * s) / k), sec(e0 + ((e1 - e0) * (s + 1)) / k)];
      for (const j of range(h)) { quad4(out, 'paint', A[j], A[j + 1], B[j + 1], B[j], VAULT); if (near) quad4(out, 'paint', B[j], B[j + 1], A[j + 1], A[j], SHED2); }
    }
    for (const [x, s] of [[e0, -1], [e1, 1]]) { const P = sec(x); fan(out, 'paint', s < 0 ? P : P.reverse(), SHED2); }
  };
  if (!near) {
    // From afar the open lattice reads as darker bands between the vaults, and the sides are closed.
    roof(X0, X1, 34, BAYS[0], SHED);
    BAYS.forEach((z, i) => {
      if (detail) { roof(X0, -72, z, z + 10, i === 12 ? SHED : LATTICE); roof(58.5, X1, z, z + 10, i > 7 && i < 12 ? LATTICE : SHED); vault(z); }
      else roof(X0, X1, z, z + 10, VAULT);
      if (i < 12) roof(X0, X1, z + 10, BAYS[i + 1], detail ? LATTICE : SHED2);
    });
    roof(X0, X1, BAYS[12] + 10, 283.4, SHED);
    for (const [w, a, b, H] of [[S(283.4), X0, X1, 6.2], [W(X0), 34, 283.4, 6.2], [E(X1), 34, 283.4, 6.2]]) { const [u, v] = [w.s * a, w.s * b].sort((p, q) => p - q); quad4(out, 'paint', w.F.P(u, G, 0), w.F.P(v, G, 0), w.F.P(v, H, 0), w.F.P(u, H, 0), rgb('4a4340')); }
    fan(out, 'paint', range(n + 1).map((i) => { const x = X1 - ((X1 - X0) * i) / n; return [x, R(x), 283.4]; }), rgb('5c3530'));
    if (detail) for (const x of COLS) box(out, 'paint', [x - 0.6, x + 0.6, 283, 284], G, R(x), IRON);
    return;
  }
  roof(X0, X1, 34.2, BAYS[0], SHED);
  roof(X0, X1, BAYS[12] + 10, 283.4, SHED);
  BAYS.forEach((z, i) => {
    const [e0, e1] = [-72, 58.5];
    vault(z);
    if (i === 12) { roof(X0, e0, z, z + 10, SHED); roof(e1, X1, z, z + 10, SHED); }
    else if (z < 178) roof(e1, X1, z, z + 10, SHED);
  });
  // Infilled bays over the shops, toward 18th Street.
  range(8).forEach((i) => { const z = BAYS[i] + 10; roof(10, X1, z, BAYS[i + 1], SHED2); });
  // The open lattice elsewhere: bars along and across the arch.
  const bar = detail > 2 ? 0.16 : 0.3;
  const along = (x0, x1, z) => {
    const k = Math.max(1, Math.round(((x1 - x0) / (X1 - X0)) * 14));
    for (const i of range(k)) {
      const [p, q] = [x0 + ((x1 - x0) * i) / k, x0 + ((x1 - x0) * (i + 1)) / k], [y, Y] = [R(p), R(q)];
      quad4(out, 'paint', [p, y, z + bar], [q, Y, z + bar], [q, Y, z - bar], [p, y, z - bar], BARS);
      quad4(out, 'paint', [p, y - 0.25, z - bar], [q, Y - 0.25, z - bar], [q, Y - 0.25, z + bar], [p, y - 0.25, z + bar], SHED2);
      if (detail > 2) { quad4(out, 'paint', [p, y - 0.25, z + bar], [q, Y - 0.25, z + bar], [q, Y, z + bar], [p, y, z + bar], BARS); quad4(out, 'paint', [q, Y - 0.25, z - bar], [p, y - 0.25, z - bar], [p, y, z - bar], [q, Y, z - bar], BARS); }
    }
  };
  const across = (x, z0, z1) => { quad4(out, 'paint', [x - bar, R(x) - 0.03, z1], [x + bar, R(x) - 0.03, z1], [x + bar, R(x) - 0.03, z0], [x - bar, R(x) - 0.03, z0], BARS); quad4(out, 'paint', [x + bar, R(x) - 0.28, z1], [x - bar, R(x) - 0.28, z1], [x - bar, R(x) - 0.28, z0], [x + bar, R(x) - 0.28, z0], SHED2); };
  const step = detail > 2 ? 3.4 : 8;
  range(12).forEach((i) => {
    const [z0, z1] = [BAYS[i] + 10, BAYS[i + 1]], e = i < 8 ? 10 : X1;
    for (const k of near ? [1, 2] : [1]) along(X0, e, z0 + ((z1 - z0) * k) / (near ? 3 : 2));
    for (let x = X0 + step; x < e - 0.5; x += step) if (Math.abs(x + 6.5) > 6) across(x, z0, z1);
    // Lattice beside the vaults' ends.
    for (const [a, b] of i < 8 ? [[X0, -72]] : [[X0, -72], [58.5, X1]]) { for (const k of near ? [1, 3] : []) along(a, b, BAYS[i] + k * 2.5); for (let x = a + step; x < b - 0.5; x += step) across(x, BAYS[i], BAYS[i] + 10); }
  });
  // The glazed walk down the middle.
  range(12).forEach((i) => { const [a, b, z0, z1] = [-12.6, -0.4, BAYS[i] + 10.2, BAYS[i + 1] - 0.2]; quad4(out, 'glass', [a, R(a) + 0.6, z1], [b, R(b) + 0.6, z1], [b, R(b) + 0.6, z0], [a, R(a) + 0.6, z0], rgb('aeb4b8')); quad4(out, 'glass', [a, R(a) + 0.5, z0], [b, R(b) + 0.5, z0], [b, R(b) + 0.5, z1], [a, R(a) + 0.5, z1], rgb('7d858a')); });
  // Gutters down both sides.
  for (const x of [X0, X1]) box(out, 'paint', [x - 0.5, x + 0.5, 34.4, 283.4], R(x) - 1.1, R(x) + 0.25, SHED2);
  // Arched trusses on six rows of columns.
  const frames = detail > 2 ? range(14).map((i) => 47 + i * 18.42 - (i === 13 ? 4 : 0)) : near ? range(7).map((i) => 65.5 + i * 36.2) : [283];
  const low = (x, s) => { const [a, b] = [COLS[s], COLS[s + 1]], t = (x - a) / (b - a), e = R(x) - 0.4; return e - 1.9 - 2.6 * (2 * t - 1) ** 2; };
  for (const z of frames) {
    for (const s of range(5)) {
      const [a, b] = [COLS[s], COLS[s + 1]], k = s === 0 || s === 4 ? 4 : 6, P = range(k + 1).map((i) => a + ((b - a) * i) / k), r = detail > 2 ? 0.17 : 0.25, bm = (p, q) => beam(out, 'paint', p, q, r, r, IRON);
      for (const i of range(k)) {
        bm([P[i], low(P[i], s), z], [P[i + 1], low(P[i + 1], s), z]);
        if (detail > 2) { const [p, q] = i % 2 ? [P[i], P[i + 1]] : [P[i + 1], P[i]]; bm([p, low(p, s), z], [q, R(q) - 0.4, z]); }
      }
    }
    for (const [i, x] of COLS.entries()) if (!(z < 181 && i > 0 && i < 4) || !near) box(out, 'paint', [x - 0.4, x + 0.4, z - 0.4, z + 0.4], G, R(x) - 0.4, IRON, { bottom: true });
  }
  // The end toward the yards: a sheet-iron apron under the roof.
  for (const i of range(n)) { const [p, q] = [X0 + ((X1 - X0) * i) / n, X0 + ((X1 - X0) * (i + 1)) / n]; quad4(out, 'paint', [p, R(p) - 2.4, 283.5], [q, R(q) - 2.4, 283.5], [q, R(q) + 0.1, 283.5], [p, R(p) + 0.1, 283.5], IRON); quad4(out, 'paint', [q, R(q) - 2.4, 283.3], [p, R(p) - 2.4, 283.3], [p, R(p) + 0.1, 283.3], [q, R(q) + 0.1, 283.3], SHED2); }
  // Aquarium and shops under the northern half.
  box(out, 'paint', [-68, 57, 34.4, 178], G, 5, BRICK, { topSlot: 'paint', topColor: rgb('7a6a58') });
  if (near) {
    for (const [w, a, b] of [[S(178), -64, 54], [W(-68), 40, 174], [E(57), 40, 174]]) { const m = Math.round((b - a) / 7.4); for (const i of range(m)) win(out, 2, w, a + ((b - a) * (i + 0.5)) / m, -0.9, 4.6, 3.4); const [u, v] = [w.s * a, w.s * b].sort((p, q) => p - q); fbox(out, 'paint', w.F, u - 4, v + 4, 3.8, 5.1, -0.2, 0.25, CAP, { bottom: true }); }
  }
}
/** The brick wing on 20th Street. */
function annex(out, detail) {
  const ring = [[-136.2, 40.5], [-131.9, 40.5], [-131.9, 39.1], [-128.2, 39.1], [-128.2, 34.2], [-98.2, 34.2], [-98.2, 130.1], [-127.1, 130.1], [-127.1, 123.7], [-131.6, 123.7], [-131.6, 122.2], [-136.2, 122.2]];
  extrude(out, 'paint', ring, G, 10.2, BRICK, { topSlot: 'paint', topColor: rgb('8b7356') });
  if (!detail) return;
  fbox(out, 'paint', W(-136.2).F, 40.5, 122.2, 9.4, 10.7, -0.3, 0.2, CAP, { bottom: true });
  for (const i of range(16)) for (const y of [0.8, 5.6]) win(out, detail, W(-136.2), 43 + i * 5.1, y, 2.2, 2.6, { mull: 1 });
  for (const i of range(5)) for (const y of [0.8, 5.6]) win(out, detail, S(130.1), -123 + i * 5.2, y, 2.2, 2.6, { mull: 1 });
  if (detail > 1) for (const [x, z, h] of [[-107, 45, 1.8], [-110, 56, 1.4], [-110, 89, 1.8], [-108, 106, 1.8]]) box(out, 'paint', [x - 4, x + 3, z - 2, z + 2], 10.1, 10.2 + h, rgb('b8b2a8'));
}

const parts = { west, hall, clock, pavilion, midway, shed, annex };
export { parts };
const build = (out, detail) => { for (const f of Object.values(parts)) f(out, detail); };
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['paint', 'tile', 'stone', 'glass'] });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
