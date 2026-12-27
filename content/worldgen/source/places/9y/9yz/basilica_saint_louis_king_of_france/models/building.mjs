/**
 * Basilica of Saint Louis, King of France, St. Louis (1834, Morton and Laveille): the Old Cathedral, a Greek Revival church of buff freestone
 * and rough limestone beside the Gateway Arch.
 *
 * Frame (footprint.json): origin inside the nave, +Z the portico on Walnut Street (south), +X toward the Arch grounds (east). Y = 0 is the
 * pavement before the portico (136.4 m). Axis of the church: x = `AX`. Plan from the map, heights scaled over photographs from its mapped width.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { beam, sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { extrude, facade, fan, fbox, lathe, opening, quad4, rgb, roundArch, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const range = (n) => Array.from({ length: n }, (_, i) => i);

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.9 },
  rubble: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.75 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};
const STONE = rgb('cfc0a2'),
  STONE2 = rgb('bfb092'),
  CAP = rgb('d9ccb1'),
  RUBBLE = rgb('aaa292'),
  LEAD = rgb('b4b8b9'),
  SPIRE = rgb('54443e'),
  GREEN = rgb('4f7462'),
  GOLD = rgb('cda94e'),
  GLASS = rgb('3d4a54'),
  DOOR = rgb('5a4738'),
  PANEL = rgb('c8bda4'),
  DARK = rgb('2e2f31'),
  FLAT = rgb('8b857b');
const G = -5,
  AX = 1.25;
const N = (z) => ({ F: facade([0, z], [-1, 0]), s: -1 }),
  S = (z) => ({ F: facade([0, z], [1, 0]), s: 1 }),
  E = (x) => ({ F: facade([x, 0], [0, -1]), s: -1 }),
  W = (x) => ({ F: facade([x, 0], [0, 1]), s: 1 });
const box = (out, slot, [a, b, c, d], y, Y, color, opt) => extrude(out, slot, [[a, c], [b, c], [b, d], [a, d]], y, Y, color, opt);
/** Strip on a wall between coordinates a and b. */
const strip = (out, slot, w, a, b, y, Y, d0, d1, color) => { const [u, v] = [w.s * a, w.s * b].sort((p, q) => p - q); fbox(out, slot, w.F, u, v, y, Y, d0, d1, color, { bottom: true }); };
const pane = (out, slot, w, a, b, y, Y, d, color) => { const [u, v] = [w.s * a, w.s * b].sort((p, q) => p - q); quad4(out, slot, w.F.P(u, y, d), w.F.P(v, y, d), w.F.P(v, Y, d), w.F.P(u, Y, d), color); };

/** Four points turned to face `dir`. */
const face = (out, slot, P, dir, color) => {
  const [a, b, c] = P, u = b.map((v, i) => v - a[i]), v = c.map((q, i) => q - a[i]);
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  quad4(out, slot, ...(n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? P.slice().reverse() : P), color);
};
/** Letters as strokes on a 4 by 6 grid. */
const GLYPH = {
  A: '0026 2640 1232', B: '0006 0636 3645 4544 4433 3303 3342 4241 4130 3000', C: '4536 3616 1605 0501 0110 1030 3041', D: '0006 0626 2644 4442 4220 2000',
  E: '4000 0006 0646 0333', F: '0006 0646 0333', G: '4536 3616 1605 0501 0110 1030 3041 4143 4323', H: '0006 4046 0343', I: '2026', J: '4641 4130 3010 1001', K: '0006 0246 1340',
  L: '0600 0040', M: '0006 0623 2346 4640', N: '0006 0640 4046', O: '1030 3041 4145 4536 3616 1605 0501 0110', P: '0006 0636 3645 4544 4433 3303', Q: '1030 3041 4145 4536 3616 1605 0501 0110 2240',
  R: '0006 0636 3645 4544 4433 3303 2340', S: '4536 3616 1605 0504 0413 1333 3342 4241 4130 3010 1001', T: '2026 0646', U: '0601 0110 1030 3041 4146', V: '0620 2046', W: '0610 1023 2330 3046', X: '0046 0640', Y: '0623 2346 2320', Z: '0646 4600 0040',
  '1': '2026 2615', '8': '1030 3041 4142 4233 3313 1304 0405 0516 1636 3645 4544 4433 1302 0201 0110', '.': '2021', '-': '1333',
};
/** Writes `text` through map(u, v) → point, u centered, v up from 0; `size` the letters' height. */
function write(out, slot, map, text, size, color, dir, { weight = 0.17, gap = 1.1 + weight * 6, narrow = 1 } = {}) {
  const k = (size / 6) * narrow,
    r = size / 6,
    adv = 4 * k + gap * r,
    w = (size * weight) / 2,
    width = (c) => (c === ' ' ? 0.55 : c === 'I' || c === '.' || c === '1' ? 0.62 : 1) * adv;
  let u = -([...text].reduce((s, c) => s + width(c), 0) - gap * r) / 2;
  for (const c of text) {
    const thin = c === 'I' || c === '.' || c === '1' ? 1 : 0;
    for (const s of (GLYPH[c] ?? '').split(' ').filter(Boolean)) {
      const [a, b, e, f] = [...s].map(Number),
        [x0, y0, x1, y1] = [u + (a - thin) * k, b * r, u + (e - thin) * k, f * r],
        l = Math.hypot(x1 - x0, y1 - y0),
        [tx, ty] = [((x1 - x0) / l) * w, ((y1 - y0) / l) * w];
      const q = [[x0 - tx - ty, y0 - ty + tx], [x0 - tx + ty, y0 - ty - tx], [x1 + tx + ty, y1 + ty - tx], [x1 + tx - ty, y1 + ty + tx]];
      face(out, slot, q.map(([x, y]) => map(x, y + w)), dir, color);
    }
    u += width(c);
  }
}
/** Writes on a wall. */
const sign = (out, slot, F, text, u, y, size, d, color, o) => write(out, slot, (x, v) => F.P(u + x, y + v, d), text, size, color, [F.normal[0], 0, F.normal[1]], o);

function win(out, detail, w, c, y, width, height, { head = 'round', mull = 0, trans = 0, frame = CAP, glass = GLASS, bars = rgb('d9d6cc') } = {}) {
  if (detail < 2) { pane(out, 'glass', w, c - width / 2, c + width / 2, y, y + height * (head === 'round' ? 0.95 : 1), 0.12, glass); return; }
  opening(out, w.F, w.s * c, y, width, height, { head, frameSlot: 'stone', glass, frame, frameWidth: detail > 2 ? 0.26 : 0, frameDepth: 0.15, sill: detail > 2, mullions: detail > 2 ? mull : 0, transoms: detail > 2 ? trans : 0, mullionColor: bars, d: 0.06 });
}
/** Half-round fan window with a stone ring. */
function lunette(out, detail, w, c, y, r) {
  const n = detail > 2 ? 14 : 6, u = w.s * c, A = roundArch(r, n), B = roundArch(r + 0.4, n);
  fan(out, 'glass', A.slice().reverse().map(([x, v]) => w.F.P(u + x, y + v, 0.05)), GLASS);
  for (const i of range(n)) quad4(out, 'stone', w.F.P(u + A[i][0], y + A[i][1], 0.14), w.F.P(u + A[i + 1][0], y + A[i + 1][1], 0.14), w.F.P(u + B[i + 1][0], y + B[i + 1][1], 0.14), w.F.P(u + B[i][0], y + B[i][1], 0.14), CAP);
  strip(out, 'stone', w, c - r - 0.4, c + r + 0.4, y - 0.3, y, 0, 0.2, CAP);
  if (detail > 2) for (const a of [0.25, 0.5, 0.75]) { const t = Math.PI * a, [k, s] = [Math.cos(t), Math.sin(t)], h = 0.035; quad4(out, 'paint', w.F.P(u + s * h, y - k * h, 0.1), w.F.P(u + k * r + s * h, y + s * r - k * h, 0.1), w.F.P(u + k * r - s * h, y + s * r + k * h, 0.1), w.F.P(u - s * h, y + k * h, 0.1), rgb('d9d6cc')); }
}

const EAVE = 11,
  RIDGE = 15.2,
  CORNICE = 12.1;
/** The nave of rough stone under one lead-colored roof, and the shouldered block at its back. */
function nave(out, detail) {
  const [a, b, c, d] = [-10.6, 13.4, -16.7, 11];
  box(out, 'rubble', [a, b, c, d], G, EAVE, RUBBLE);
  box(out, 'rubble', [-11.3, 14.2, -23.65, c + 0.05], G, EAVE + 0.9, RUBBLE);
  const [p, q] = [a - 0.45, b + 0.45], y = EAVE - 0.05, z0 = -23.2, z1 = 11.5;
  quad4(out, 'roof', [AX, RIDGE, z1], [q, y, z1], [q, y, z0], [AX, RIDGE, z0], LEAD);
  quad4(out, 'roof', [p, y, z1], [AX, RIDGE, z1], [AX, RIDGE, z0], [p, y, z0], LEAD);
  // The back gable stands a little over the roof.
  const L = -11.3, R = 14.2, H = EAVE + 0.85, K = RIDGE + 0.35, t = 0.55, zb = -23.65;
  const A = [[L, H], [L + 1.8, H], [AX, K], [R - 1.8, H], [R, H]];
  tri(out, 'rubble', [A[3][0], H, zb], [A[1][0], H, zb], [AX, K, zb], RUBBLE);
  tri(out, 'rubble', [A[1][0], H, zb + t], [A[3][0], H, zb + t], [AX, K, zb + t], RUBBLE);
  quad4(out, 'stone', [A[1][0], H, zb + t], [AX, K, zb + t], [AX, K, zb], [A[1][0], H, zb], CAP);
  quad4(out, 'stone', [AX, K, zb + t], [A[3][0], H, zb + t], [A[3][0], H, zb], [AX, K, zb], CAP);
  if (!detail) return;
  if (detail > 1) for (const [w, x] of [[W(a), a], [E(b), b]]) strip(out, 'stone', w, c + 0.1, 10.2, EAVE - 0.75, EAVE - 0.08, -0.1, 0.38, CAP);
  for (const w of [W(a), E(b)]) for (const i of range(5)) win(out, detail, w, -13.8 + i * 5.1, 3.4, 2.1, 5.3, { mull: 2, trans: 4 });
  for (const w of [W(L), E(R)]) win(out, detail, w, -20.2, 3.4, 2.1, 5.3, { mull: 2, trans: 4 });
  const back = N(zb);
  if (detail > 1) { lathe2(out, back, AX, 10.4, 0.9, detail); for (const x of [-7, 9.5]) win(out, detail, back, x, 7.2, 0.9, 1.3, { head: 'flat' }); }
}
/** A round window on a wall. */
function lathe2(out, w, c, y, r, detail) {
  const n = detail > 2 ? 16 : 10, disc = (q, d, slot, color) => fan(out, slot, range(n).map((i) => w.F.P(w.s * c + q * Math.cos((i / n) * 2 * Math.PI), y + q * Math.sin((i / n) * 2 * Math.PI), d)), color);
  disc(r + 0.28, 0.08, 'stone', CAP);
  disc(r, 0.14, 'glass', GLASS);
}

/** The front block with its cornice, attic and side windows. */
const FRONT = [-11.4, 13.9, 10.2, 17.5];
const REC = [-4.9, 7.4];
function front(out, detail) {
  const [a, b, c, d] = FRONT, back = 14.6;
  // Two solid sides and the recess behind the columns.
  box(out, 'stone', [a, REC[0], c, d], G, CORNICE, STONE);
  box(out, 'stone', [REC[1], b, c, d], G, CORNICE, STONE);
  box(out, 'stone', [REC[0] - 0.05, REC[1] + 0.05, c, back], G, CORNICE, STONE2);
  box(out, 'stone', [a + 0.1, b - 0.1, c + 0.1, d - 0.35], CORNICE - 0.05, 14.1, STONE, { topSlot: 'paint', topColor: FLAT });
  box(out, 'stone', [AX - 5.8, AX + 5.8, c + 0.4, d - 0.75], 14, 14.9, STONE, { topSlot: 'stone', topColor: CAP });
  if (!detail) return;
  const sides = [[S(d), a, REC[0] - 1.3], [S(d), REC[1] + 1.3, b], [W(a), c, d], [E(b), c, d]];
  for (const [w, p, q] of sides) {
    const [e, f] = [w.s > 0 && p === a ? p - 0.45 : p, q === b ? q + 0.45 : q];
    strip(out, 'stone', w, e, f, CORNICE - 0.35, CORNICE + 0.05, -0.1, 0.5, CAP);
    if (detail > 1) { strip(out, 'stone', w, p, q, CORNICE - 0.65, CORNICE - 0.35, -0.1, 0.25, CAP); strip(out, 'stone', w, p, q, 10.35, 10.55, -0.1, 0.12, CAP); strip(out, 'stone', w, p, q, G, 0.9, -0.1, 0.14, STONE2); }
  }
  for (const w of [W(a), E(b)]) win(out, detail, w, 13.9, 1.9, 2.4, 7.4, { mull: 3, trans: 6 });
  for (const x of [(a + REC[0] - 1.2) / 2, (b + REC[1] + 1.2) / 2]) {
    lunette(out, detail, S(d), x, 7.7, 1.15);
    if (detail > 1) { pane(out, 'stone', S(d), x - 1.15, x + 1.15, 4.6, 6.4, 0.05, STONE2); pane(out, 'paint', S(d), x - 0.42, x + 0.42, 2.1, 3.3, 0.06, rgb('5d6660')); }
  }
  // Doors and windows behind the columns.
  const w = S(back);
  for (const [x, wd, h, big] of [[AX - 4.1, 1.7, 3.1], [AX, 2.3, 3.3, 1], [AX + 4.1, 1.7, 3.1]]) {
    pane(out, 'paint', w, x - wd / 2, x + wd / 2, 0.9, 0.9 + h, 0.12, DOOR);
    win(out, detail, w, x, 6.6, big ? 2.5 : 1.8, 2.5, { head: 'flat', mull: big ? 5 : 3, trans: 4 });
    if (detail < 2) continue;
    if (big) lunette(out, detail, w, x, 0.9 + h + 0.35, 1.15);
    if (detail > 2) for (const s of [-1, 1]) for (const k of range(4)) pane(out, 'paint', w, x + s * wd * 0.25 - wd * 0.17, x + s * wd * 0.25 + wd * 0.17, 1.15 + k * 0.75, 1.65 + k * 0.75, 0.18, PANEL);
  }
}

/** Four Doric columns, the lettered entablature and the pediment. */
function portico(out, detail) {
  const zc = 18.7, xs = range(4).map((i) => AX + (i - 1.5) * 4.1), [a, b] = [AX - 7, AX + 7], n = detail > 2 ? 18 : detail > 1 ? 10 : 6;
  const [y0, y1] = [0.9, 10];
  // Platform and steps.
  box(out, 'stone', [a - 0.2, b + 0.2, 14.5, 19.6], G, y0, CAP);
  if (detail > 1) for (const i of range(4)) box(out, 'stone', [AX - 2.1, AX + 2.1, 19.55 + i * 0.35, 19.92 + i * 0.35], G, y0 - 0.2 - i * 0.2, i % 2 ? CAP : STONE);
  if (detail > 1) for (const s of [-1, 1]) box(out, 'stone', [AX + s * 2.85 - 0.75, AX + s * 2.85 + 0.75, 19.55, 21.2], G, 0.7, CAP);
  for (const x of xs) {
    const P = detail > 1 ? [[y0, 0.7, 0.7], [y0 + 3, 0.67, 0.67], [y1 - 0.75, 0.55, 0.55], [y1 - 0.7, 0.62, 0.62], [y1 - 0.32, 0.84, 0.84]] : [[y0, 0.7, 0.7], [y1 - 0.3, 0.58, 0.58]];
    lathe(out, 'stone', [x, zc], P, n, STONE, { capTop: false });
    box(out, 'stone', [x - 0.88, x + 0.88, zc - 0.88, zc + 0.88], y1 - 0.33, y1 + 0.02, CAP, { bottom: true });
  }
  if (detail > 1) for (const x of [xs[0], xs[3]]) box(out, 'stone', [x - 0.7, x + 0.7, 16.9, 17.75], G, y1, STONE);
  // Entablature and ceiling.
  box(out, 'stone', [a, b, 14.4, 19.35], y1, CORNICE - 0.35, STONE, { bottom: true });
  const [e, f, zf, base, apex] = [a - 0.5, b + 0.5, 19.9, CORNICE - 0.35, 14.7];
  box(out, 'stone', [e, f, 17.2, zf], base, CORNICE + 0.05, CAP, { bottom: true });
  const tilt = (z, slot, color, inset = 0) => tri(out, slot, [e + inset * 3, CORNICE + 0.05 + inset * 0.2, z], [f - inset * 3, CORNICE + 0.05 + inset * 0.2, z], [AX, apex - inset, z], color);
  tilt(19.3, 'stone', STONE);
  for (const s of [-1, 1]) {
    const x = s < 0 ? e : f, y = CORNICE + 0.05, t = 0.45, zb = 15.5;
    const q = (P, color, slot = 'stone') => quad4(out, slot, ...(s > 0 ? P : P.slice().reverse()), color);
    q([[AX, apex, zf], [x, y + 0.03, zf], [x, y + 0.03, zb], [AX, apex, zb]], LEAD, 'roof');
    q([[AX, apex - t, zf], [x - s * 1.6, y, zf], [x, y + 0.03, zf], [AX, apex, zf]], CAP);
    q([[AX, apex - t, 19.25], [x - s * 1.6, y, 19.25], [x - s * 1.6, y, zf], [AX, apex - t, zf]], STONE2);
  }
  if (detail < 2) return;
  strip(out, 'stone', S(19.35), a, b, y1 + 0.75, y1 + 0.95, -0.05, 0.14, CAP);
  // The inscription, and the Name in the pediment (four Hebrew letters, read from the right).
  if (detail > 2) {
    sign(out, 'paint', S(19.35).F, 'DEO UNI ET TRINO', AX, y1 + 1.02, 0.52, 0.1, GOLD, {});
    const w = S(19.3), bar = (u, v, y, Y) => pane(out, 'paint', w, AX + u, AX + v, y, Y, 0.08, GOLD);
    bar(0.72, 0.83, 13.02, 13.3); bar(0.6, 0.83, 13.2, 13.3); // yod
    bar(-0.02, 0.44, 13.2, 13.3); bar(0.34, 0.45, 12.72, 13.21); bar(0, 0.1, 12.72, 13.06); // he
    bar(-0.3, -0.19, 12.72, 13.21); bar(-0.36, -0.19, 13.2, 13.3); // vav
    bar(-0.98, -0.52, 13.2, 13.3); bar(-0.62, -0.51, 12.72, 13.21); bar(-0.96, -0.86, 12.72, 13.06); // he
    // Railings beside the steps.
    for (const [x0, x1] of [[a - 1.6, AX - 3.7], [AX + 3.7, b + 1.6]]) { const m = Math.round((x1 - x0) / 0.45); for (const i of range(m + 1)) box(out, 'paint', [x0 + ((x1 - x0) * i) / m - 0.025, x0 + ((x1 - x0) * i) / m + 0.025, 20.02, 20.07], G, 1.75, DARK); box(out, 'paint', [x0, x1, 20, 20.09], 1.7, 1.78, DARK, { bottom: true }); }
  }
}

/** The tower: clock stage, belfry stage, eight-sided spire with ball and cross. */
function steeple(out, detail) {
  const zc = 12.9, ring = (h) => [AX - h, AX + h, zc - h, zc + h], faces = (h) => [[N(zc - h), AX], [S(zc + h), AX], [E(AX + h), zc], [W(AX - h), zc]];
  const [h1, h2] = [2.75, 2.45];
  box(out, 'stone', ring(h1), 10.5, 18.6, STONE);
  box(out, 'stone', ring(h2), 18.5, 24.2, STONE);
  box(out, 'stone', ring(h1 + 0.16), 18.4, 18.85, CAP, { bottom: true });
  box(out, 'paint', ring(h2 + 0.4), 24.1, 24.55, SPIRE, { bottom: true });
  const n = 8;
  lathe(out, 'paint', [AX, zc], [[24.5, 2.1, 2.1], [25.7, 1.75, 1.75], [32, 0.22, 0.22]], n, SPIRE, { capTop: true, rotation: Math.PI / 8 });
  if (detail) { sphere(out, 'paint', [AX, 32.5, zc], [0.55, 0.55, 0.55], GOLD, detail > 2 ? 14 : 8, detail > 2 ? 9 : 5); beam(out, 'paint', [AX, 32.9, zc], [AX, 34.9, zc], 0.16, 0.16, GOLD); beam(out, 'paint', [AX - 0.6, 34.2, zc], [AX + 0.6, 34.2, zc], 0.16, 0.16, GOLD); }
  else box(out, 'paint', [AX - 0.4, AX + 0.4, zc - 0.4, zc + 0.4], 31.9, 33, GOLD);
  if (!detail) return;
  for (const [w, c] of faces(h1)) {
    const u = w.s * c, k = detail > 2 ? 20 : 8, disc = (q, d, slot, color) => fan(out, slot, range(k).map((i) => w.F.P(u + q * Math.cos((i / k) * 2 * Math.PI), 16.7 + q * Math.sin((i / k) * 2 * Math.PI), d)), color);
    if (detail > 1) { pane(out, 'stone', w, c - 1.15, c + 1.15, 15.55, 17.85, 0.05, CAP); disc(0.78, 0.1, 'paint', DARK); if (detail > 2) { for (const i of range(12)) { const t = (i / 12) * 2 * Math.PI, [q, s] = [Math.cos(t), Math.sin(t)]; quad4(out, 'paint', w.F.P(u + q * 0.55 + s * 0.04, 16.7 + s * 0.55 - q * 0.04, 0.15), w.F.P(u + q * 0.72 + s * 0.04, 16.7 + s * 0.72 - q * 0.04, 0.15), w.F.P(u + q * 0.72 - s * 0.04, 16.7 + s * 0.72 + q * 0.04, 0.15), w.F.P(u + q * 0.55 - s * 0.04, 16.7 + s * 0.55 + q * 0.04, 0.15), GOLD); } for (const [t, l] of [[0.5, 0.62], [2.4, 0.42]]) { const [s, q] = [Math.sin(t), Math.cos(t)]; quad4(out, 'paint', w.F.P(u - q * 0.035, 16.7 + s * 0.035, 0.18), w.F.P(u + q * 0.035, 16.7 - s * 0.035, 0.18), w.F.P(u + s * l + q * 0.035, 16.7 + q * l - s * 0.035, 0.18), w.F.P(u + s * l - q * 0.035, 16.7 + q * l + s * 0.035, 0.18), GOLD); } } }
    else pane(out, 'paint', w, c - 0.75, c + 0.75, 15.95, 17.45, 0.12, DARK);
  }
  for (const [w, c] of faces(h2)) {
    win(out, detail, w, c, 19.6, 1.35, 3.1, { glass: GREEN, frame: CAP });
    if (detail > 2) { for (const i of range(8)) pane(out, 'paint', w, c - 0.62, c + 0.62, 19.75 + i * 0.32, 19.88 + i * 0.32, 0.13, rgb('375546')); pane(out, 'paint', w, c - 0.05, c + 0.05, 19.6, 22.6, 0.16, GREEN); }
    if (detail > 1) { for (const s of [-1, 1]) strip(out, 'stone', w, c + s * (h2 - 0.3) - 0.3, c + s * (h2 - 0.3) + 0.3, 18.85, 23.5, -0.05, 0.12, CAP); strip(out, 'stone', w, c - h2 - 0.12, c + h2 + 0.12, 23.45, 24.12, -0.1, 0.18, CAP); }
  }
  // Louvred lucarnes at the spire's foot.
  if (detail > 1) for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const [x, z] = [AX + dx * 1.75, zc + dz * 1.75], q = 0.38; box(out, 'paint', [x - q, x + q, z - q, z + q], 24.5, 25.9, SPIRE); lathe(out, 'paint', [x, z], [[25.88, q * 1.6, q * 1.6], [26.5, 0.03, 0.03]], 4, SPIRE, { rotation: Math.PI / 4, capBottom: true }); }
}

/** The low museum wing round a court on the east and north. */
function wing(out, detail) {
  const ring = [[-14.4, -32.6], [28.2, -32.4], [27.5, 14], [22.4, 13.9], [22.4, 10.2], [14, 10.2], [14, -16.6], [14.3, -16.6], [14.3, -23.7], [-11.3, -23.7], [-11.3, -21.8], [-14.4, -21.9]];
  const court = [[14.6, -14.5], [19.6, -14.5], [19.6, 5.5], [14.6, 5.5]];
  extrude(out, 'rubble', ring, G, 3.6, rgb('a59c8b'), { holes: detail > 1 ? [court] : [], topSlot: 'paint', topColor: FLAT });
  if (detail < 2) return;
  strip(out, 'stone', E(28), -32.3, 13.9, 3.2, 3.85, -0.5, 0.2, CAP);
  strip(out, 'stone', N(-32.6), -14.4, 28.2, 3.2, 3.85, -0.5, 0.2, CAP);
  strip(out, 'stone', S(14), 22.4, 27.6, 3.2, 3.85, -0.4, 0.15, CAP);
}

const parts = { nave, front, portico, steeple, wing };
export { parts };
const build = (out, detail) => { for (const f of Object.values(parts)) f(out, detail); };
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['paint', 'roof', 'stone', 'glass'] });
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
