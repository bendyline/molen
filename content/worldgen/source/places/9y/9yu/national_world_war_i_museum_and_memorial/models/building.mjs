/**
 * National World War I Museum and Memorial, Kansas City (Liberty Memorial, 1926, H. Van Buren Magonigle; museum 2006): the ribbed limestone
 * tower with its four Guardian Spirits, two halls, two sphinxes hiding their faces, the paved deck on its high north wall, and the entrance
 * court with its stairs, bronze doors and oval pool on the south.
 *
 * Frame (footprint.json): origin under the tower, +Z south to the entrance, +X toward the eastern hall. Y = 0 is the entrance court (280.5 m);
 * the deck is at 7.5 m and the ground north of the wall at about -7. Plan from the map, levels from the national elevation survey, heights of the
 * tower as published, the rest scaled over photographs.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { beam, sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { extrude, facade, fan, fbox, lathe, opening, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const range = (n) => Array.from({ length: n }, (_, i) => i);

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.9 },
  pave: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.85 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.2 },
};
const STONE = rgb('cbc0a9'),
  SHADE = rgb('b3a890'),
  CAP = rgb('d6cdb9'),
  PAVE = rgb('cbc4b5'),
  STEP = rgb('bdb6a7'),
  COURT = rgb('5d5e61'),
  POOL = rgb('2f3f42'),
  GLASS = rgb('2d383d'),
  SKY = rgb('46666c'),
  STEEL = rgb('8fa09c'),
  BRONZE = rgb('4b3a2f'),
  ROOF = rgb('6f8a83'),
  SOIL = rgb('6b5c4b'),
  HEDGE = rgb('46552f'),
  LAWN = rgb('626d42');
const AX = -0.2,
  G = -10,
  DECK = 7.5,
  LOW = 6.65,
  FORE = 8.1;
const N = (z) => ({ F: facade([0, z], [-1, 0]), s: -1 }),
  S = (z) => ({ F: facade([0, z], [1, 0]), s: 1 }),
  E = (x) => ({ F: facade([x, 0], [0, -1]), s: -1 }),
  W = (x) => ({ F: facade([x, 0], [0, 1]), s: 1 });
const box = (out, slot, [a, b, c, d], y, Y, color, opt) => extrude(out, slot, [[Math.min(a, b), Math.min(c, d)], [Math.max(a, b), Math.min(c, d)], [Math.max(a, b), Math.max(c, d)], [Math.min(a, b), Math.max(c, d)]], y, Y, color, opt);
const strip = (out, slot, w, a, b, y, Y, d0, d1, color) => { const [u, v] = [w.s * a, w.s * b].sort((p, q) => p - q); fbox(out, slot, w.F, u, v, y, Y, d0, d1, color, { bottom: true }); };
const pane = (out, slot, w, a, b, y, Y, d, color) => { const [u, v] = [w.s * a, w.s * b].sort((p, q) => p - q); quad4(out, slot, w.F.P(u, y, d), w.F.P(v, y, d), w.F.P(v, Y, d), w.F.P(u, Y, d), color); };
/** Counter-clockwise or not, a flat ring facing up. */
const flat = (out, slot, pts, color) => { let a = 0; pts.forEach(([x, , z], i) => { const q = pts[(i + 1) % pts.length]; a += x * q[2] - q[0] * z; }); fan(out, slot, a > 0 ? [...pts].reverse() : pts, color); };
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

/** A tapering stack of rings with the same number of points, sides only. */
function stack(out, slot, rings, color) {
  const turn = rings[1].reduce((sum, p, i) => { const q = rings[1][(i + 1) % rings[1].length]; return sum + p[0] * q[2] - q[0] * p[2]; }, 0) > 0;
  for (const i of range(rings.length - 1)) {
    const [A, B] = [rings[i], rings[i + 1]], c = typeof color === 'function' ? color(i) : color;
    A.forEach((p, k) => { const j = (k + 1) % A.length, [a, b, d, e] = [A[k], A[j], B[j], B[k]]; quad4(out, slot, ...(turn ? [b, a, e, d] : [a, b, d, e]), c); });
  }
}

/** The tower: a round base, four broad piers with a round shaft in each recess between them, a drum on top. */
function tower(out, detail) {
  const C = [AX, 0.1], Y = (y) => DECK + y, R = (y) => 5.25 - (1.0 * (y - 4)) / 58, at = (r, a, y) => [C[0] + r * Math.sin(a), Y(y), C[1] + r * Math.cos(a)], deg = Math.PI / 180;
  if (detail < 1) {
    lathe(out, 'stone', C, [[LOW, 5.6, 5.6], [Y(4), 5.6, 5.6], [Y(4.1), 5.2, 5.2], [Y(61.6), 4.3, 4.3], [Y(61.7), 4, 4], [Y(66), 4, 4]], 12, STONE, { capTop: true });
    return;
  }
  // One quarter of the plan as [angle from the pier's middle, share of the radius]; `deep` 0 is a full circle.
  const arc = detail > 2 ? 6 : detail > 1 ? 4 : 2, col = detail > 2 ? 7 : detail > 1 ? 5 : 3;
  const quarter = (deep) => {
    const p = range(arc + 1).map((i) => [-23 + (46 * i) / arc, 1]);
    p.push([27, 1 - 0.27 * deep]);
    for (const i of range(col)) { const t = ((-105 + (210 * i) / (col - 1)) * Math.PI) / 180, x = 0.17 * Math.sin(t), r = 0.79 + 0.17 * Math.cos(t), a = 45 + Math.atan2(x, r) / deg, q = Math.hypot(x, r); p.push([deep ? a : 31 + (28 * i) / (col - 1), 1 + (q - 1) * deep]); }
    p.push([63, 1 - 0.27 * deep]);
    return p;
  };
  const ring = (y, r, deep) => range(4).flatMap((k) => quarter(deep).map(([a, q]) => at(r * q, (a + k * 90) * deg, y)));
  const n = ring(0, 1, 1).length;
  stack(out, 'stone', [ring(-1, 5.6, 0), ring(0, 5.6, 0), ring(3.4, 5.6, 0)], STONE);
  stack(out, 'stone', [ring(3.4, 5.6, 0), ring(3.8, R(3.8), 0), ring(5.4, R(5.4), 1)], CAP);
  stack(out, 'stone', (detail > 1 ? [5.4, 24, 43, 60.4] : [5.4, 60.4]).map((y) => ring(y, R(y), 1)), STONE);
  { const T = ring(60.4, R(60.4), 1), m = at(0, 0, 60.4); T.forEach((p, k) => tri(out, 'stone', m, p, T[(k + 1) % n], CAP)); }
  // Drum behind the piers' heads, its mouldings.
  const D = [[Y(52), 3.95, 3.95], [Y(62.8), 3.95, 3.95]];
  if (detail > 1) D.push([Y(62.9), 4.2, 4.2], [Y(63.5), 4.2, 4.2], [Y(63.6), 4.0, 4.0], [Y(64.5), 4.0, 4.0], [Y(64.6), 4.1, 4.1], [Y(65.1), 4.1, 4.1], [Y(65.2), 3.7, 3.7], [Y(66), 3.6, 3.6]);
  else D.push([Y(66), 3.9, 3.9]);
  lathe(out, 'stone', C, D, detail > 2 ? 32 : detail > 1 ? 20 : 12, STONE);
  lathe(out, 'paint', C, [[Y(66), 3.6, 3.6], [Y(65.2), 3.1, 3.1]], detail > 2 ? 32 : 12, SHADE, { capTop: true });
  if (detail < 2) return;
  // Heads of the four piers: a stepped cap and, on the round shafts, the Guardian Spirits.
  for (const k of range(4)) {
    const a = k * 90 * deg, dir = (t) => [Math.sin(t), Math.cos(t)], P = (t, r, u, y) => { const [x, z] = dir(t); return [C[0] + x * r + z * u, Y(y), C[1] + z * r - x * u]; };
    const block = (t, r0, r1, w0, w1, y0, y1, color) => { const q = [[r0, -w0], [r1, -w1], [r1, w1], [r0, w0]].map(([r, u]) => { const p = P(t, r, u, 0); return [p[0], p[2]]; }); extrude(out, 'stone', q, Y(y0), Y(y1), color, { bottom: true }); };
    block(a, 3.6, 4.12, 1.5, 1.6, 60.3, 61.7, CAP);
    const t = a + 45 * deg, rs = 0.96 * R(55);
    const oct = (r, w, d, y) => range(8).map((i) => { const b = (i / 8) * 2 * Math.PI + Math.PI / 8; return P(t, r + d * Math.cos(b), w * Math.sin(b), y); });
    const c = rs - 0.55;
    fan(out, 'stone', oct(c - 0.15, 0.5, 0.5, 48.6).reverse(), SHADE);
    // Robe with chevrons, folded arms, shoulders, head and crown, the sword's hilt.
    stack(out, 'stone', [oct(c - 0.15, 0.5, 0.5, 48.6), oct(c, 0.72, 0.72, 49.4), oct(c, 0.8, 0.8, 54.6), oct(c, 1.0, 0.85, 56.4), oct(c, 1.3, 0.9, 57.8), oct(c - 0.05, 1.28, 0.85, 58.7), oct(c - 0.1, 0.85, 0.65, 59.05), oct(c - 0.1, 0.42, 0.42, 59.2)], (i) => (i === 1 ? STONE : CAP));
    sphere(out, 'stone', P(t, c + 0.05, 0, 60.0), [0.74, 0.98, 0.74], CAP, detail > 2 ? 12 : 6, detail > 2 ? 9 : 5);
        block(t, c - 0.75, c + 0.6, 0.62, 0.55, 60.35, 60.7, SHADE); block(t, c - 0.75, c + 0.45, 0.6, 0.45, 60.7, 61.5, CAP);
    beam(out, 'stone', P(t, c + 0.85, -1.05, 57.1), P(t, c + 0.95, 0.7, 57.75), 0.5, 0.5, CAP); beam(out, 'stone', P(t, c + 0.85, 1.05, 56.7), P(t, c + 0.95, -0.7, 57.2), 0.5, 0.5, SHADE);
    beam(out, 'stone', P(t, c + 0.98, 0, 49.6), P(t, c + 1.02, 0, 56.4), 0.22, 0.16, CAP); beam(out, 'stone', P(t, c + 1, -0.6, 55.9), P(t, c + 1, 0.6, 55.9), 0.2, 0.2, CAP);
    if (detail > 2) for (const i of range(5)) for (const s of [-1, 1]) beam(out, 'stone', P(t, c + 0.62, s * 0.62, 50.3 + i * 0.95), P(t, c + 0.86, s * 0.12, 49.9 + i * 0.95), 0.12, 0.14, SHADE);
  }
  // Letters round the base; the door on the north.
  const put = (text, y, size) => { const step = (size * 0.87) / 5.62, n0 = (text.length - 1) / 2; [...text].forEach((ch, i) => { if (ch === ' ') return; const a = (i - n0) * step, x = C[0] + 5.6 * Math.sin(a), z = C[1] + 5.6 * Math.cos(a); sign(out, 'stone', facade([x, z], [Math.cos(a), -Math.sin(a)]), ch, 0, Y(y), size, 0.06, SHADE, {}); }); };
  if (detail > 2) { put('IN HONOR OF THOSE WHO SERVED IN THE WORLD WAR', 2.55, 0.38); put('IN DEFENSE OF LIBERTY AND OUR COUNTRY', 2.0, 0.38); }
  strip(out, 'stone', N(-5.42), AX - 1.3, AX + 1.3, DECK, Y(3), -0.6, 0.2, CAP); pane(out, 'paint', N(-5.42), AX - 0.95, AX + 0.95, DECK, Y(2.6), 0.26, BRONZE);
}

/** One hall; `s` is -1 for Memory Hall in the west, 1 for Exhibition Hall in the east. The front with its three openings faces the tower. */
function hall(out, detail, s) {
  const X = (d) => s * d, [x0, x1] = [X(41.9), X(69.8)], [z0, z1] = [-6.8, 7.4], top = 20.7, front = s < 0 ? E(x0) : W(x0), zc = 0.3;
  const group = 4.1, y0 = FORE + 0.8, y1 = FORE + 9;
  if (detail < 2) {
    box(out, 'stone', [x0, x1, z0, z1], -3, top, STONE, { topSlot: 'paint', topColor: rgb('9d9788') });
    if (detail) { for (const c of [-2.9, 0, 2.9]) pane(out, 'glass', front, zc + c - 0.85, zc + c + 0.85, y0, y1, 0.12, GLASS); for (const w of [N(z0), S(z1)]) for (const i of range(6)) pane(out, 'glass', w, X(47.3 + i * 3 - 0.75), X(47.3 + i * 3 + 0.75), 10.6, 17.2, 0.12, GLASS); }
  } else {
    // Walls behind, the front in pieces so that the three openings are deep.
    box(out, 'stone', [X(43.6), x1, z0, z1], -3, top, STONE, { topSlot: 'paint', topColor: rgb('9d9788') });
    for (const [a, b] of [[z0, zc - group], [zc + group, z1]]) box(out, 'stone', [x0, X(43.7), a, b], -3, top, STONE);
    box(out, 'stone', [x0, X(43.7), zc - group, zc + group], y1, top, STONE, { bottom: true });
    box(out, 'stone', [x0, X(43.7), zc - group, zc + group], -3, y0, STONE);
    for (const c of [-1.47, 1.47]) box(out, 'stone', [X(42.05), X(43.5), zc + c - 0.62, zc + c + 0.62], y0 - 0.02, y1 + 0.1, CAP);
    const back = s < 0 ? E(X(43.55)) : W(X(43.55));
    for (const c of [-2.95, 0, 2.95]) { pane(out, 'glass', back, zc + c - 0.95, zc + c + 0.95, y0, y1, 0.12, GLASS); pane(out, 'paint', back, zc + c - 0.7, zc + c + 0.7, y0, y0 + 3.4, 0.2, BRONZE); }
    pane(out, 'paint', back, zc - 0.55, zc + 0.55, y0 + 4.3, y1 - 0.8, 0.24, rgb('9a8a55'));
    strip(out, 'stone', front, zc - group - 0.35, zc + group + 0.35, y1, y1 + 0.3, -0.05, 0.14, CAP);
    for (const w of [N(z0), S(z1)]) {
      for (const i of range(6)) opening(out, w.F, w.s * X(47.3 + i * 3), 10.6, 1.55, 6.6, { head: 'flat', frameSlot: 'stone', glass: GLASS, frame: CAP, frameWidth: 0, frameDepth: 0.1, sill: false, mullions: 0, transoms: detail > 2 ? 3 : 0, mullionColor: rgb('59564d'), d: 0.07 });
      if (detail > 2) for (const i of range(7)) strip(out, 'stone', w, X(45.8 + i * 3) - 0.5, X(45.8 + i * 3) + 0.5, 10.5, 17.3, -0.05, 0.22, i % 6 ? CAP : STONE);
      strip(out, 'stone', w, X(45), X(64.9), 17.25, 17.6, -0.05, 0.26, CAP); strip(out, 'stone', w, X(45), X(64.9), 10.2, 10.55, -0.05, 0.26, CAP);
      pane(out, 'glass', w, X(43.9) - 0.25, X(43.9) + 0.25, 10.9, 12.1, 0.1, GLASS); pane(out, 'glass', w, X(67.6) - 0.25, X(67.6) + 0.25, 10.9, 12.1, 0.1, GLASS);
    }
    // Low slab before the door, steps and the two stone urns.
    for (const i of range(4)) box(out, 'pave', [X(41.95), X(41.2 - (3 - i) * 0.4), zc - 4.6, zc + 4.6], LOW, FORE + 0.8 - (3 - i) * 0.2, i % 2 ? PAVE : STEP);
    for (const c of [-6, 6]) { box(out, 'stone', [X(41.95), X(39.4), zc + c - 1.1, zc + c + 1.1], LOW, FORE + 0.5, CAP); const u = FORE + 0.45; lathe(out, 'stone', [X(40.6), zc + c], [[u, 0.5, 0.5], [u + 0.3, 0.42, 0.42], [u + 1.5, 0.95, 0.95], [u + 2.1, 0.98, 0.98], [u + 2.35, 0.66, 0.66], [u + 2.5, 0.8, 0.8], [u + 2.75, 0.45, 0.45], [u + 3.0, 0.14, 0.14], [u + 3.25, 0.16, 0.16]], detail > 2 ? 16 : 8, rgb('aaa394'), { capTop: true }); }
  }
  // Bronze roof light set back on the roof.
  box(out, 'paint', [X(44.4), X(67.4), z0 + 2, z1 - 2], top - 0.05, top + 0.75, ROOF);
  if (detail > 1) { box(out, 'paint', [X(43.9), X(67.9), z0 + 1.5, z1 - 1.5], top + 0.7, top + 0.95, rgb('5c746d'), { bottom: true, topSlot: 'paint', topColor: ROOF }); if (detail > 2) for (const i of range(12)) box(out, 'paint', [X(44.9 + i * 2), X(45.05 + i * 2), z0 + 1.7, z1 - 1.7], top + 0.9, top + 1.05, rgb('5c746d')); }
}

/** Sphinx on its plinth beside the south steps, wings folded over its face; the head end is toward the tower. */
function sphinx(out, detail, s) {
  const X = (d) => s * d, zc = 17.6, base = 8.9, hx = 24.2;
  box(out, 'stone', [X(21.4), X(31), zc - 2.3, zc + 2.6], LOW, base, STONE, { topSlot: 'stone', topColor: CAP });
  const n = detail > 2 ? 28 : detail > 1 ? 16 : detail ? 10 : 8, wave = (i) => (detail > 2 ? 1 + 0.035 * Math.cos((i / n) * 2 * Math.PI * 7) : 1);
  const ring = (y, rx, rz, off = 0) => range(n).map((i) => { const a = (i / n) * 2 * Math.PI, c = Math.cos(a), z = Math.sin(a), flare = c > 0 ? 1.12 : 0.92; return [X(hx + off - rx * c * flare * wave(i)), y - (rx > 3 ? 0.35 * c : 0), zc + 0.1 + rz * z * wave(i)]; });
  const rings = detail > 1 ? [[8.6, 2.3, 2], [9.0, 2.9, 2.6], [9.35, 4.1, 3.7], [9.7, 4.15, 3.75], [10.15, 3.45, 3.15], [10.8, 2.7, 2.5], [11.6, 2.05, 2.0], [12.5, 1.65, 1.68], [13.4, 1.45, 1.48], [14.05, 1.15, 1.18], [14.4, 0.6, 0.62]] : [[8.7, 2.9, 2.6], [9.5, 4, 3.6], [10.9, 2.6, 2.4], [14.3, 1.1, 1.15]];
  const L = rings.map(([y, a, b]) => ring(y, a, b));
  const paint = (i) => (i < 2 ? SHADE : i === 2 ? STONE : CAP);
  for (const i of range(L.length - 1)) L[i].forEach((_, k) => { const j = (k + 1) % n, q = [L[i][k], L[i][j], L[i + 1][j], L[i + 1][k]]; quad4(out, 'stone', ...(s > 0 ? q : [q[1], q[0], q[3], q[2]]), paint(i)); });
  const T = L[L.length - 1]; flat(out, 'stone', T, CAP);
  // Body and haunches behind the wings.
  const m = detail > 1 ? 12 : 6;
  sphere(out, 'stone', [X(27.2), base + 0.3, zc], [4, 2.5, 1.9], STONE, m, detail > 1 ? 7 : 4);
  for (const z of [-1.5, 1.5]) if (detail) sphere(out, 'stone', [X(29), base + 0.7, zc + z], [1.9, 1.9, 1.05], CAP, m, detail > 1 ? 7 : 4);
  if (detail < 2) return;
  // The fold of the two wings down the front, long feathers.
  const crest = [[14.2, 1.0], [12.6, 1.82], [11.2, 2.6], [10.25, 3.7], [9.6, 4.62]];
  for (const i of range(4)) beam(out, 'stone', [X(hx - crest[i][1]), crest[i][0], zc + 0.1], [X(hx - crest[i + 1][1]), crest[i + 1][0], zc + 0.1], 0.5, 0.42, STONE);
  if (detail > 2) for (const k of range(11)) { const a = ((-125 + k * 25) * Math.PI) / 180, p = (y, r, q) => [X(hx - r * Math.cos(a) * (Math.cos(a) > 0 ? 1.12 : 0.92)), y - (r > 3 ? 0.35 * Math.cos(a) : 0), zc + 0.1 + q * Math.sin(a)]; beam(out, 'stone', p(10.95, 2.62, 2.45), p(9.78, 4.08, 3.68), 0.13, 0.16, SHADE); }
}

/** Solid steps between two x positions, from the higher end to the lower. */
function stairs(out, detail, [xa, ya], [xb, yb], [z0, z1], base, flights) {
  const dir = Math.sign(xb - xa), land = 1.5, run = (Math.abs(xb - xa) - land * (flights - 1)) / flights, drop = (ya - yb) / flights;
  for (const f of range(flights)) {
    const x0 = xa + dir * f * (run + land), y0 = ya - f * drop, n = detail > 2 ? Math.max(4, Math.round(drop / 0.17)) : detail > 1 ? 5 : 1;
    if (n === 1) { const [a, b] = [x0, x0 + dir * run], q = [[a, y0, z1], [b, y0 - drop, z1], [b, y0 - drop, z0], [a, y0, z0]]; quad4(out, 'pave', ...(dir > 0 ? q : [q[1], q[0], q[3], q[2]]), STEP); }
    else for (const i of range(n)) box(out, 'pave', [x0 + (dir * run * i) / n, x0 + (dir * run * (i + 1)) / n, z0, z1], base, y0 - (drop * (i + 1)) / n, i % 2 ? STEP : PAVE);
    if (f < flights - 1) box(out, 'pave', [x0 + dir * run, x0 + dir * (run + land), z0, z1], base, y0 - drop, PAVE);
  }
}

/** Decks, walls, planters, skylights and the northern wall. */
function deck(out, detail) {
  const P = { topSlot: 'pave', topColor: PAVE };
  if (!detail) {
    box(out, 'stone', [-73.5, 73.5, -22.4, -16.6], G, DECK + 0.7, STONE, P);
    box(out, 'stone', [-42.1, 41.9, -16.7, 21], G, DECK, STONE, P);
    box(out, 'stone', [-41.98, 41.98, 20.9, 41.5], G, LOW, STONE, P);
    box(out, 'stone', [-25.5, 25.4, 41.4, 47.5], G, LOW, STONE, P);
    for (const s of [-1, 1]) {
      stairs(out, 0, [s * 41.9, FORE], [s * 74.4, -1.1], [-16.6, -6.8], G, 1);
      box(out, 'stone', [s * 41.8, s * 74.6, 7.3, 22.9], G, 5.4, STONE, P);
      box(out, 'stone', [s * 41.5, s * 57.6, 22.8, 41.4], G, 6.3, STONE, { topSlot: 'paint', topColor: LAWN });
      box(out, 'stone', [s * 25.4, s * 57.6, 41.4, 47.6], G, 6.7, STONE, { topSlot: 'paint', topColor: SOIL });
    }
    flat(out, 'glass', [[-5.3, 22.6], [5.3, 22.6], [8.4, 37.4], [-8.4, 37.4]].map(([x, z]) => [AX + x, 7.6, z]), SKY);
    return;
  }
  box(out, 'stone', [-73.5, 73.5, -22.4, -16.6], G, DECK - 0.3, STONE, P);
  box(out, 'stone', [-42.1, 41.9, -16.7, 21], G, DECK, STONE, P);
  // North wall: parapet and the panel of the frieze.
  box(out, 'stone', [-73.5, 73.5, -22.4, -21.7], DECK - 0.4, DECK + 1.05, CAP);
  if (detail) { const w = N(-22.4), y = 1.1; for (const [a, b, c, d] of [[-24, 24, y - 0.5, y], [-24, 24, y + 5.4, y + 5.9], [-24, -23.4, y, y + 5.4], [23.4, 24, y, y + 5.4]]) strip(out, 'stone', w, AX + a, AX + b, c, d, -0.05, 0.16, CAP); pane(out, 'stone', w, AX - 23.4, AX + 23.4, y, y + 5.4, 0.06, SHADE); strip(out, 'stone', w, -73.6, 73.6, G, -6.2, -0.05, 0.3, SHADE); }
  // Raised forecourts of the halls, four steps up.
  for (const s of [-1, 1]) {
    const X = (d) => s * d;
    for (const i of range(detail > 1 ? 4 : 1)) box(out, 'pave', [X(41.95), X(33.6 + i * 0.4), -15.9, 15.2], DECK - 0.1, detail > 1 ? DECK + 0.15 * (i + 1) : FORE, i % 2 ? PAVE : STEP);
    // Planters along the north wall and their hedge; a sunk light well at the end.
    box(out, 'paint', [X(33), X(65.4), -21.6, -17], DECK - 0.35, DECK + 0.15, SOIL); if (detail) box(out, 'paint', [X(34), X(64.6), -20.6, -17.8], DECK, DECK + 1.25, HEDGE);
    box(out, 'stone', [X(33), X(73.5), -17, -16.3], DECK - 0.4, DECK + 0.75, CAP);
    // Stairs down between that wall and the hall.
    stairs(out, detail, [X(45.5), FORE], [X(74.4), -1.1], [-16.3, -6.9], G, 4); box(out, 'pave', [X(41.95), X(45.5), -16.3, -6.8], LOW, FORE, PAVE);
    if (detail > 2) for (const z of [-11.6]) for (const i of range(4)) beam(out, 'paint', [X(46 + i * 7.35), FORE + 0.85 - i * 2.3, z], [X(51.6 + i * 7.35), FORE - 1.2 - i * 2.3, z], 0.07, 0.07, GLASS);
    // South of the hall: a sunk terrace, its planter wall and the light well at the end.
    box(out, 'stone', [X(41.9), X(75), 7.3, 17], G, 3.9, SHADE, P);
    box(out, 'stone', [X(41.9), X(66.4), 16.9, 22.9], G, 6.2, STONE, { topSlot: 'paint', topColor: SOIL }); if (detail) box(out, 'paint', [X(43), X(65.6), 18.2, 21.6], 6.1, 7.7, HEDGE);
    box(out, 'stone', [X(41.9), X(66.4), 16.9, 17.6], 6, 7.6, CAP); box(out, 'stone', [X(41.9), X(74.6), 22.2, 22.9], 4, 7.0, CAP);
    box(out, 'stone', [X(66.3), X(74.6), 16.9, 22.9], G, 4.6, STONE, { topSlot: 'paint', topColor: rgb('3c3a37') }); box(out, 'stone', [X(73.9), X(74.6), 16.9, 22.9], 4, 7, CAP); box(out, 'stone', [X(66.3), X(67), 16.9, 22.9], 4, 7, CAP);
    // Lawn with its concrete strips, the planter for the trees and its light well.
    box(out, 'stone', [X(41.7), X(57.6), 22.9, 41.4], G, 6.15, STONE, { topSlot: 'paint', topColor: LAWN });
    if (detail) for (const i of range(6)) box(out, 'pave', [X(43 + i * 2.6), X(43.75 + i * 2.6), 23, 41.3], 5.8, 6.4, PAVE);
    box(out, 'stone', [X(25.4), X(57.6), 41.4, 47.6], G, 6.3, STONE, { topSlot: 'paint', topColor: SOIL });
    for (const r of [[X(25.4), X(57.6), 47, 47.6], [X(25.4), X(57.6), 41.4, 42], [X(25.4), X(26), 42, 47], [X(57), X(57.6), 42, 47], [X(52.4), X(53), 42, 47]]) box(out, 'stone', r, 6.2, 6.95, CAP);
    box(out, 'paint', [X(53), X(57), 42, 47], 6.2, 6.42, rgb('3c3a37'));
    // Parapets of the upper deck's edge beside the sphinx.
    box(out, 'stone', [X(30.9), X(42), 20.3, 21.1], LOW, DECK + 1, CAP);
  }
  // Lower deck.
  box(out, 'stone', [-41.98, 41.98, 20.9, 41.5], G, LOW, STONE, P);
  box(out, 'stone', [-25.5, 25.4, 41.4, 46], G, LOW, STONE, P);
  if (detail < 2) box(out, 'stone', [-25.5, 25.4, 45.9, 47.5], G, LOW, STONE, P);
  else for (const s of [-1, 1]) box(out, 'stone', [AX + s * 7.2, s * 25.4, 45.9, 47.5], G, LOW, STONE, P);
  if (detail < 2) box(out, 'stone', [-17.5, 17.1, 20.9, 27], LOW - 0.1, DECK, STEP, P);
  else for (const s of [-1, 1]) for (const k of range(5)) {
    const n = 6, r = 23 + k * 2.35, a0 = 0.3, a1 = 0.69, y = DECK - 0.04 - k * 0.16, ring = [...range(n + 1).map((i) => a0 + ((a1 - a0) * i) / n).map((a) => [s * r * Math.sin(a), r * Math.cos(a)]), ...[a1, a0].map((a) => [(s * 20 * Math.sin(a)) / Math.cos(a) / 1.05, 20])];
    extrude(out, 'pave', ring, LOW - 0.1, y, k % 2 ? PAVE : STEP);
  }
  skylights(out, detail);
}

function skylights(out, detail) {
  // The large one: a trapezoid of glass in a stone frame, falling south.
  const q = [[-5.3, 22.6], [5.3, 22.6], [8.4, 37.4], [-8.4, 37.4]].map(([x, z]) => [AX + x, z]), y = (z) => 8.35 - ((z - 22.6) / 14.8) * 0.75, o = 0.55;
  const outer = [[-5.3 - o, 22.6 - o], [5.3 + o, 22.6 - o], [8.4 + o * 1.2, 37.4 + o], [-8.4 - o * 1.2, 37.4 + o]].map(([x, z]) => [AX + x, z]);
  for (const i of range(4)) {
    const j = (i + 1) % 4, [a, b, c, d] = [outer[i], outer[j], q[j], q[i]], Y = (p) => y(Math.max(22.6, Math.min(37.4, p[1]))) + 0.12;
    quad4(out, 'stone', [b[0], LOW, b[1]], [a[0], LOW, a[1]], [a[0], Y(a), a[1]], [b[0], Y(b), b[1]], STONE);
    quad4(out, 'stone', [b[0], Y(b), b[1]], [a[0], Y(a), a[1]], [d[0], Y(d), d[1]], [c[0], Y(c), c[1]], CAP);
  }
  flat(out, 'glass', q.map(([x, z]) => [x, y(z), z]), SKY);
  if (detail > 1) {
    const [n, m] = detail > 2 ? [6, 6] : [3, 3], w = (z) => 5.3 + ((z - 22.6) / 14.8) * 3.1, t = detail > 2 ? 0.14 : 0.2;
    for (const i of range(n - 1)) { const u = ((i + 1) / n) * 2 - 1; beam(out, 'paint', [AX + u * 5.3, y(22.6) + 0.04, 22.6], [AX + u * 8.4, y(37.4) + 0.04, 37.4], t, 0.08, STEEL); }
    for (const i of range(m - 1)) { const z = 22.6 + (14.8 * (i + 1)) / m; beam(out, 'paint', [AX - w(z), y(z) + 0.04, z], [AX + w(z), y(z) + 0.04, z], t, 0.08, STEEL); }
  }
  // Two small triangles beside the sphinxes.
  for (const s of [-1, 1]) {
    const T = [[21.2, 22.2], [32.4, 22.2], [25.4, 30.6]].map(([x, z]) => [s * x, z]), c = [s * 26.3, 25], I = T.map(([x, z]) => [c[0] + (x - c[0]) * 0.86, c[1] + (z - c[1]) * 0.86]), top = 8.15;
    extrude(out, 'stone', T, LOW - 0.05, top, STONE, { holes: [I], topSlot: 'stone', topColor: CAP });
    flat(out, 'glass', I.map(([x, z]) => [x, top - 0.1, z]), SKY);
    if (detail > 2) for (const k of [0.3, 0.55, 0.78]) { const L = (a, b, t) => [I[a][0] + (I[b][0] - I[a][0]) * t, top - 0.06, I[a][1] + (I[b][1] - I[a][1]) * t]; beam(out, 'paint', L(2, 0, k), L(2, 1, k), 0.12, 0.08, STEEL); beam(out, 'paint', L(0, 1, k), L(0, 2, k), 0.12, 0.08, STEEL); }
  }
}

/** The entrance: battered wall with doors and lettering, stairs at both sides, the sunk court with its pool and grass banks. */
function court(out, detail) {
  const w = S(47.5), H = LOW + 1.05, lip = 21.6;
  if (detail < 2) { box(out, 'stone', [-lip, lip, 46.8, 47.6], G, H, CAP); pane(out, 'paint', S(47.6), AX - 6.7, AX + 6.7, 0, 3.9, 0.1, BRONZE); }
  else {
    const z0 = 46.4, z1 = 48.1, d = 6.9, Q = (x, y, z) => [AX + x, y, z], zy = (y) => 47.9 - (y / H) * 0.5;
    for (const s of [-1, 1]) { const a = s * d, b = s * lip, f = [Q(a, 0, zy(0)), Q(b, 0, zy(0)), Q(b, H, zy(H)), Q(a, H, zy(H))]; quad4(out, 'stone', ...(s > 0 ? f : [f[1], f[0], f[3], f[2]]), STONE); }
    quad4(out, 'stone', Q(-d, 4, zy(4)), Q(d, 4, zy(4)), Q(d, H, zy(H)), Q(-d, H, zy(H)), STONE);
    box(out, 'stone', [AX - lip, AX + lip, z0, zy(H)], LOW, H, CAP); for (const s of [-1, 1]) { box(out, 'stone', [AX + s * lip, AX + s * (lip - 0.05), z0, zy(0)], G, H, STONE); box(out, 'stone', [AX + s * lip, AX + s * (lip - 0.8), 41.6, z0], LOW - 0.1, H, CAP); }
    // Door recess with raked sides.
    const bz = 46.1; quad4(out, 'stone', Q(-d, 4, bz), Q(d, 4, bz), Q(d, 4, zy(4)), Q(-d, 4, zy(4)), SHADE);
    for (const s of [-1, 1]) { const f = [Q(s * d, 0, bz), Q(s * d, 0, zy(0)), Q(s * d, 4, zy(4)), Q(s * d, 4, bz)]; quad4(out, 'stone', ...(s < 0 ? f.reverse() : f), SHADE); strip(out, 'stone', S(bz), AX + s * 6.55 - 0.35, AX + s * 6.55 + 0.35, 0, 4, 0, 0.5, CAP); }
    pane(out, 'paint', S(bz), AX - d, AX + d, 0, 4, 0, BRONZE); strip(out, 'paint', S(bz), AX - 6.2, AX + 6.2, 3.35, 3.95, -0.05, 0.3, rgb('3a3230'));
    if (detail > 2) { for (const i of range(8)) { const x = AX - 5.4 + i * 1.54; strip(out, 'paint', S(bz), x - 0.7, x + 0.7, 0.15, 3.3, 0, 0.1, rgb('5d4a3c')); } for (const x of [-2, 2]) pane(out, 'paint', S(bz), AX + x - 0.6, AX + x + 0.6, 0.6, 3.2, 0.16, rgb('9c2f2c')); }
    if (detail > 2) sign(out, 'paint', S(47.72).F, 'NATIONAL WORLD WAR I MUSEUM AND MEMORIAL', AX, 4.75, 0.62, 0.12, rgb('5b5348'), {});
  }
  // Floor, stairs, stepped parapets beside them.
  const e = 21.6, Z = 80, half = (z) => (z < 57 ? 10.2 : 10.2 + ((z - 57) / 23) * 2.9), rise = (z) => (z < 57 ? 0 : ((z - 57) / 23) * 2.3), F = (x, y, z) => [AX + x, y, z];
  flat(out, 'pave', [F(-10.2, 0, 46), F(10.2, 0, 46), F(10.2, 0, 57), F(-10.2, 0, 57)], COURT);
  for (const s of [-1, 1]) {
    // Walk rising along the court, the grass bank above it.
    const inner = (z) => half(z) - 2.5, k = [[inner(57), 57], [half(57), 57], [half(Z), Z], [inner(Z), Z]].map(([x, z]) => F(s * x, rise(z), z)); flat(out, 'pave', k, COURT);
    const bank = [F(s * half(55.2), 0, 55.2), F(s * half(57), 0, 57), F(s * half(Z), rise(Z), Z), F(s * e, 5.7, Z), F(s * e, 6.1, 55.2)];
    flat(out, 'paint', [bank[0], bank[1], bank[4]], LAWN); flat(out, 'paint', [bank[1], bank[2], bank[3], bank[4]], LAWN);
    // Path level at the head of the stairs, hedge along the bank.
    box(out, 'stone', [AX + s * 20.4, AX + s * (e + 3.8), 47.5, 54.6], G, 6.4, STONE, { topSlot: 'pave', topColor: PAVE });
    box(out, 'paint', [AX + s * (e - 0.9), AX + s * (e + 0.3), 55.4, Z], 3, 6.9, HEDGE);
    stairs(out, detail, [AX + s * 20.4, 6.4], [AX + s * 9.3, 0], [47.6, 53.9], -2, 2);
    const pa = [[21.8, 6.4], [20.2, 6.4], [15.6, 3.25], [14.1, 3.25], [9, 0]];
    for (const i of range(4)) { const [[xa, ya], [xb, yb]] = [pa[i], pa[i + 1]], c = [F(s * xa, -2, 53.9), F(s * xb, -2, 53.9), F(s * xb, yb + 0.85, 53.9), F(s * xa, ya + 0.85, 53.9)], g = c.map(([x, y]) => [x, y, 54.8]); const o = s < 0; quad4(out, 'stone', ...(o ? g : [g[1], g[0], g[3], g[2]]), STONE); quad4(out, 'stone', ...(o ? [c[1], c[0], c[3], c[2]] : c), STONE); flat(out, 'stone', [c[3], c[2], g[2], g[3]], CAP); if (i === 3) quad4(out, 'stone', ...(o ? [c[1], g[1], g[2], c[2]].reverse() : [c[1], g[1], g[2], c[2]]), CAP); }
    if (detail > 2) beam(out, 'paint', F(s * 20.2, 7.3, 50.6), F(s * 9.4, 0.9, 50.6), 0.08, 0.08, BRONZE);
  }
  // Pool: an oval of dark water in a low rim, curved seats and white wing walls behind, lawn up to the kerb.
  const n = detail > 2 ? 40 : detail > 1 ? 24 : detail ? 12 : 8, oval = (rx, rz, c = 62.6) => range(n).map((i) => { const a = (i / n) * 2 * Math.PI; return [AX + rx * Math.cos(a), c + rz * Math.sin(a)]; });
  const mid = [F(-7.7, 0, 57), F(7.7, 0, 57), F(7.7 + 2.0, 1.55, 72.5), F(-9.7, 1.55, 72.5)];
  flat(out, 'pave', mid.map(([x, , z]) => [x, 0.02, z]), COURT);
  flat(out, 'paint', [F(-9.7, 1.56, 72.5), F(9.7, 1.56, 72.5), F(10.6, 2.3, Z), F(-10.6, 2.3, Z)], LAWN);
  quad4(out, 'stone', F(-9.8, 0, 72.5), F(9.8, 0, 72.5), F(9.8, 1.56, 72.5), F(-9.8, 1.56, 72.5).map((v) => v), CAP);
  if (detail) extrude(out, 'pave', oval(5.7, 9.4), 0, 0.42, rgb('4a4b4e'), { holes: [oval(5.2, 8.9)] });
  flat(out, 'glass', oval(5.2, 8.9).map(([x, z]) => [x, 0.3, z]), POOL);
  if (detail > 1) {
    for (const k of range(3)) { const m = 10, r0 = 5.8 + k * 0.62, r1 = r0 + 0.62, R0 = 9.5 + k * 0.62, A = range(m + 1).map((i) => Math.PI * (0.16 + (0.68 * i) / m)), p = (r, q) => A.map((a) => [AX + r * Math.cos(a), 62.6 + q * Math.sin(a)]); extrude(out, 'pave', [...p(r0, R0), ...p(r1, R0 + 0.62).reverse()], 0, 0.5 + k * 0.38, k % 2 ? rgb('7b7a78') : COURT); }
    for (const s of [-1, 1]) extrude(out, 'stone', [[6.2, 61], [6.7, 60.8], [9.6, 72.4], [7.2, 72.4], [7.6, 69.5]].map(([x, z]) => [AX + s * x, z]), 0, 1.75, CAP);
  }
  // Kerbs that hold the surrounding ground.
  if (detail) {
  const top = [[-21.9, 6.1], [-16, 4.6], [-12.9, 2.9], [0, 2.75], [12.9, 3.9], [16, 5], [21.9, 6.1]];
  for (const i of range(6)) { const [[a, ya], [b, yb]] = [top[i], top[i + 1]], f = (z, x, y) => F(x, y, z); quad4(out, 'stone', f(Z + 0.5, a, -3), f(Z + 0.5, b, -3), f(Z + 0.5, b, yb), f(Z + 0.5, a, ya), CAP); quad4(out, 'stone', f(Z, b, -3), f(Z, a, -3), f(Z, a, ya), f(Z, b, yb), CAP); flat(out, 'stone', [f(Z, a, ya), f(Z, b, yb), f(Z + 0.5, b, yb), f(Z + 0.5, a, ya)], CAP); }
  }
  for (const s of [-1, 1]) if (detail) box(out, 'stone', [AX + s * e, AX + s * (e + 0.35), 54.6, Z + 0.5], -3, 6.1, STONE);
}

const parts = { tower, west: (o, d) => hall(o, d, -1), east: (o, d) => hall(o, d, 1), sphinxes: (o, d) => { sphinx(o, d, -1); sphinx(o, d, 1); }, deck, court };
export { parts };
const build = (out, detail) => { for (const f of Object.values(parts)) f(out, detail); };
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['paint', 'stone', 'pave', 'glass'] });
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
