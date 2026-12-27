/**
 * Natural History Museum of Los Angeles County, Exposition Park: at the east end the brick and terracotta building of 1913 (Hudson and
 * Munsell), an octagon under a cream dome with three small domed corner pavilions, a triple arch toward the rose garden and tiled wings;
 * behind it the long cream block of the 1920s and 1930s with its tiled strips and the entrance on the south, the glass cube of the Otis Booth
 * Pavilion (2013) on the north and the white NHM Commons (2024) at the west end.
 *
 * Frame (footprint.json): +X looks east to the rose garden, +Z south to the Coliseum. The numbers are measured from a point near the south
 * entrance and moved by `MOVE`, so that the origin lies in the middle of the building. Heights are those of the public lidar survey of 2016 in
 * metres over 53.17 m (`L`); Y = 0 is L 2.1, just under the ground at the arches.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { extrude, facade, fan, fbox, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
const RAD = Math.PI / 180;
const lerp = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f);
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
/** A color taken down. */
const dim = (c, f) => c.map((v, i) => (i < 3 ? v * f : v));
/** An open-ended bar of `n` sides from a to b. */
function bar(out, slot, a, b, w, color, n = 4) {
  const v = b.map((x, i) => x - a[i]),
    l = Math.hypot(...v);
  if (l < 1e-6) return;
  const t = v.map((x) => x / l),
    r = Math.abs(t[1]) < 0.95 ? [t[2], 0, -t[0]] : [1, 0, 0],
    k = Math.hypot(...r),
    s = r.map((x) => x / k),
    q = [t[1] * s[2] - t[2] * s[1], t[2] * s[0] - t[0] * s[2], t[0] * s[1] - t[1] * s[0]];
  const h = w / 2 / Math.cos(Math.PI / n);
  const R = (c, i) => {
    const e = ((i + 0.5) / n) * 2 * Math.PI;
    return c.map((x, j) => x + (s[j] * Math.cos(e) + q[j] * Math.sin(e)) * h);
  };
  for (const i of range(n)) quad4(out, slot, R(a, i), R(a, i + 1), R(b, i + 1), R(b, i), color);
}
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

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.92 },
  stucco: { slot: 'wall', graph: 'stucco', roughness: 0.9 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.85 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.75 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
};
const PAINT = ['roof', 'mark', 'mark2', 'paving', 'shade', 'trim'];
const MOVE = [12, 0, 0];
const folded = (draw) => (out) => {
  const to = {},
    name = (slot) => (PAINT.includes(slot) ? 'paint' : slot),
    flat = (ring) => ring.map(([x, z]) => [x + MOVE[0], z + MOVE[2]]);
  for (const how of ['addQuad', 'addTriangle', 'addConvexPolygon']) to[how] = (slot, ref, points, ...rest) => out[how](name(slot), ref, points.map((p) => p.map((v, i) => v + MOVE[i])), ...rest);
  to.addCap = (slot, ref, outer, holes, ...rest) => out.addCap(name(slot), ref, flat(outer), holes.map(flat), ...rest);
  return draw(to);
};
const BRICK = rgb('8d4c3b'),
  BRICK2 = rgb('7c4234'),
  TERRA = rgb('dcc09a'),
  TERRA2 = rgb('cfb18a'),
  DOME = rgb('ead7a4'),
  RIB = rgb('d9b795'),
  WHITE = rgb('f3f0e6'),
  COPPER = rgb('5f8f78'),
  TILE = rgb('a4543c'),
  TILE2 = rgb('8c4a38'),
  CREAM = rgb('efe6d2'),
  CREAM2 = rgb('e2d7c0'),
  GRAY = rgb('9b9b96'),
  PALE = rgb('d9d8d2'),
  GLASS = rgb('4d5b60'),
  SKYGLASS = rgb('86a2a8'),
  CUBE = rgb('8fb2b8'),
  DARK = rgb('2c2a28'),
  BRONZE = rgb('4a3f33'),
  STONE = rgb('c3bfb6'),
  LETTER = rgb('6d6456'),
  HEDGE = rgb('5e7345');
const y = (L) => L - 2.1;
const FOOT = -2.2;
const box = (out, slot, [x0, x1, z0, z1], L0, L1, color, more = {}) => extrude(out, slot, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], L0 <= -9 ? FOOT : y(L0), y(L1), color, more);
const G = -9; // stands for the foot of the walls
const south = (x0, x1, z) => ({ F: facade([x0, z], [1, 0]), l: x1 - x0, u: (x) => x - x0 });
const north = (x0, x1, z) => ({ F: facade([x1, z], [-1, 0]), l: x1 - x0, u: (x) => x1 - x });
const east = (z0, z1, x) => ({ F: facade([x, z1], [0, -1]), l: z1 - z0, u: (z) => z1 - z });
const west = (z0, z1, x) => ({ F: facade([x, z0], [0, 1]), l: z1 - z0, u: (z) => z - z0 });
const flat = (out, slot, F, a, b, y0, y1, d, color) => face(out, slot, [F.P(a, y0, d), F.P(b, y0, d), F.P(b, y1, d), F.P(a, y1, d)], [F.normal[0], 0, F.normal[1]], color);
/** A round-headed shape on a wall; `n` pieces to the half circle. */
const arched = (c, half, low, spring, n) => [[c - half, low], ...range(n + 1).map((i) => { const t = Math.PI * (1 - i / n); return [c + half * Math.cos(t), spring + half * Math.sin(t)]; }), [c + half, low]];
const pane = (out, slot, F, shape, d, color) => face(out, slot, shape.map(([u, v]) => F.P(u, v, d)), [F.normal[0], 0, F.normal[1]], color);
function ringband(out, slot, F, c, r0, r1, v, d, color, n, from = 0, to = Math.PI) {
  for (const i of range(n)) { const [a, b] = [from + ((to - from) * i) / n, from + ((to - from) * (i + 1)) / n], at = (r, t) => F.P(c + r * Math.cos(t), v + r * Math.sin(t), d); face(out, slot, r0 < 1e-3 ? [at(0, a), at(r1, a), at(r1, b)] : [at(r0, a), at(r1, a), at(r1, b), at(r0, b)], [F.normal[0], 0, F.normal[1]], color); }
}
/** A hipped or gabled roof from the rectangle at L0 to the smaller one at L1. */
function hip(out, slot, [x0, x1, z0, z1], L0, [a0, a1, b0, b1], L1, color, top = color) {
  const lo = [[x0, y(L0), z0], [x1, y(L0), z0], [x1, y(L0), z1], [x0, y(L0), z1]],
    hi = [[a0, y(L1), b0], [a1, y(L1), b0], [a1, y(L1), b1], [a0, y(L1), b1]];
  const to = [[0, 1, -1], [1, 1, 0], [0, 1, 1], [-1, 1, 0]];
  for (const i of range(4)) {
    const j = (i + 1) % 4,
      p = Math.hypot(hi[i][0] - hi[j][0], hi[i][2] - hi[j][2]) > 1e-3 ? [lo[i], lo[j], hi[j], hi[i]] : [lo[i], lo[j], hi[j]];
    face(out, slot, p, to[i], color);
  }
  if (a1 - a0 > 1e-3 && b1 - b0 > 1e-3) face(out, slot, hi, UP, top);
}
/** A dome of revolution over (cx, cz): pairs [radius, height L] from the foot up. */
function turned(out, slot, [cx, cz], rings, n, color, phase = 0) {
  for (let j = 1; j < rings.length; j++)
    for (const i of range(n)) {
      const at = ([r, L], k) => { const t = phase + (2 * Math.PI * k) / n; return [cx + r * Math.cos(t), y(L), cz + r * Math.sin(t)]; },
        t = phase + (2 * Math.PI * (i + 0.5)) / n,
        rise = rings[j][1] - rings[j - 1][1],
        run = rings[j - 1][0] - rings[j][0],
        p = rings[j][0] < 1e-3 ? [at(rings[j - 1], i), at(rings[j - 1], i + 1), at(rings[j], i)] : [at(rings[j - 1], i), at(rings[j - 1], i + 1), at(rings[j], i + 1), at(rings[j], i)];
      face(out, slot, p, [Math.cos(t) * rise, run, Math.sin(t) * rise], color);
    }
}

// ------------------------------------------------------------------------------------------------------ the building of 1913
const C = [72.1, -15.3];
const octagon = (a) => range(8).map((i) => { const t = Math.PI * (0.125 + i / 4), r = a / Math.cos(Math.PI / 8); return [C[0] + r * Math.cos(t), C[1] + r * Math.sin(t)]; });
const swell = (r) => 11.3 + Math.sqrt(177 - r * r);
function rotunda(out, d) {
  extrude(out, 'brick', octagon(11.9), FOOT, y(16.7), BRICK, { top: d < 1 });
  if (d > 0) {
    extrude(out, 'trim', octagon(12.15), y(15.9), y(16.7), TERRA2, { top: false, bottom: true });
    extrude(out, 'trim', octagon(12.7), y(16.7), y(17.7), TERRA, { bottom: true });
  }
  const m = pick(d, 2, 3, 6, 9), n = pick(d, 8, 16, 24, 48), rows = range(m + 1).map((i) => { const r = 11.6 * Math.cos((i / m) * Math.acos(4.2 / 11.6)); return [r, i ? swell(r) : 17.7]; });
  turned(out, 'stucco', C, rows, n, DOME, Math.PI / 8);
  if (d < 1) { turned(out, 'trim', C, [[4.2, rows.at(-1)[1]], [0, rows.at(-1)[1] + 0.4]], 8, GRAY); return; }
  // Eight ribs in rose between white edges.
  if (d > 1)
    for (const i of range(8)) {
      const t = Math.PI * (0.125 + i / 4), dir = [Math.cos(t), Math.sin(t)], side = [-dir[1], dir[0]];
      for (let j = 1; j <= m; j++) {
        const at = (k, s, lift) => { const [r, L] = rows[k], w = s * (0.55 + 0.05 * r), q = Math.sqrt(Math.max(0.1, r * r - w * w)); return [C[0] + dir[0] * (q + lift) + side[0] * w, y(L) + lift, C[1] + dir[1] * (q + lift) + side[1] * w]; };
        const strip = (s0, s1, lift, color, slot) => face(out, slot, [at(j - 1, s0, lift), at(j - 1, s1, lift), at(j, s1, lift), at(j, s0, lift)], [dir[0], 1, dir[1]], color);
        strip(-1, 1, 0.1, RIB, 'mark');
        if (d > 2) for (const e of [-1, 1]) strip(e * 0.78, e * 1.06, 0.16, WHITE, 'mark2');
      }
    }
  // The green ring round the skylight.
  const k = pick(d, 8, 12, 20, 32), T = rows.at(-1)[1];
  turned(out, 'trim', C, d > 1 ? [[4.55, T - 0.35], [4.75, T + 0.2], [4.55, T + 0.95], [4.1, T + 1.05], [3.75, T + 0.8]] : [[4.6, T - 0.35], [4.6, T + 1], [3.8, T + 1]], k, COPPER);
  if (d > 1) turned(out, 'trim', C, [[3.75, T + 0.8], [3.75, T + 0.05]], k, COPPER);
  turned(out, 'glass', C, [[3.75, T + (d > 1 ? 0.05 : 0.9)], [0, T + (d > 1 ? 0.7 : 1.2)]], k, SKYGLASS);
}

/** A corner pavilion round (cx, cz); `open` lists the walls that are seen. */
function pavilion(out, d, [cx, cz], open) {
  const h = 3.75, R = [cx - h, cx + h, cz - h, cz + h];
  box(out, 'brick', R, G, 13.2, BRICK, { topSlot: 'roof', topColor: TERRA2 });
  const n = pick(d, 6, 8, 16, 24);
  turned(out, 'stucco', [cx, cz], d < 1 ? [[3.6, 13.2], [2.5, 16.6], [0, 17.5]] : [[3.65, 13.8], [3.65, 14.4], [3.35, 15.6], [2.6, 16.6], [1.4, 17.3], [0, 17.5]].filter((_, i) => d > 1 || i % 2 || i === 0), n, DOME);
  if (d < 1) return;
  const grow = (k) => [R[0] - k, R[1] + k, R[2] - k, R[3] + k];
  box(out, 'trim', grow(0.55), 13.2, 13.8, TERRA, { bottom: true });
  if (d > 1) { box(out, 'trim', grow(0.25), 12.75, 13.2, TERRA2, { top: false, bottom: true }); box(out, 'trim', grow(0.18), 4.6, 5.2, TERRA, { bottom: true }); }
  const S = { e: east(R[2], R[3], R[1]), n: north(R[0], R[1], R[2]), s: south(R[0], R[1], R[3]) };
  for (const k of open) {
    const { F } = S[k], c = h;
    if (d < 2) { flat(out, 'trim', F, c - 1.3, c + 1.3, y(5.2), y(11.3), 0.1, TERRA); flat(out, 'glass', F, c - 0.8, c + 0.8, y(5.6), y(10.9), 0.16, GLASS); continue; }
    // The tall window in its frame: two lights with a carved panel between, a broken pediment on consoles.
    fbox(out, 'trim', F, c - 1.3, c + 1.3, y(5.2), y(11.3), 0, 0.18, TERRA);
    for (const [a, b] of [[5.6, 7.4], [8.9, 10.9]]) { flat(out, 'glass', F, c - 0.82, c + 0.82, y(a), y(b), 0.24, GLASS); if (d > 2) flat(out, 'mark2', F, c - 0.82, c + 0.82, y((a + b) / 2) - 0.05, y((a + b) / 2) + 0.05, 0.3, WHITE); }
    fbox(out, 'mark', F, c - 0.75, c + 0.75, y(7.65), y(8.65), 0.18, 0.26, TERRA2);
    fbox(out, 'trim', F, c - 1.95, c + 1.95, y(11.3), y(11.75), 0, 0.5, TERRA, { bottom: true });
    for (const e of [-1, 1]) {
      fbox(out, 'trim', F, c + e * 1.62 - 0.22, c + e * 1.62 + 0.22, y(10), y(11.3), 0, 0.36, TERRA2, { bottom: true });
      const P = (u, L, k2) => F.P(c + e * u, y(L), k2), N = [F.normal[0], 0, F.normal[1]];
      face(out, 'trim', [P(1.95, 11.75, 0.5), P(0.5, 12.75, 0.5), P(0.5, 12.3, 0.5), P(1.2, 11.75, 0.5)], N, TERRA);
      face(out, 'trim', [P(1.95, 11.75, 0), P(1.95, 11.75, 0.5), P(0.5, 12.75, 0.5), P(0.5, 12.75, 0)], UP, TERRA);
    }
    fbox(out, 'trim', F, c - 0.35, c + 0.35, y(11.75), y(12.7), 0, 0.42, TERRA2);
    // The dormer with a round head that breaks through the cornice.
    const q = pick(d, 4, 4, 6, 12), D = 0.62, half = 1.1, top = arched(c, half, y(13.2), y(14.5), q);
    pane(out, 'brick', F, top, D, BRICK2);
    ringband(out, 'trim', F, c, half, half + 0.32, y(14.5), D + 0.1, TERRA, q);
    for (let i = 1; i < top.length; i++) { const [a, b] = [top[i - 1], top[i]]; face(out, 'trim', [F.P(...a, D + 0.1), F.P(...b, D + 0.1), F.P(...b, -1.2), F.P(...a, -1.2)], [(F.P(1, 0)[0] - F.P(0, 0)[0]) * ((a[0] + b[0]) / 2 - c), 1, (F.P(1, 0)[2] - F.P(0, 0)[2]) * ((a[0] + b[0]) / 2 - c)], TERRA); }
    pane(out, 'shade', F, arched(c, 0.36, y(13.35), y(14.6), q), D + 0.06, DARK);
  }
}

const AX = -15.5; // the axis of the arches
function portal(out, d) {
  const X = 88, face0 = X + 0.6;
  if (d < 1) { box(out, 'trim', [80, face0, AX - 6, AX + 6], G, 14.4, TERRA); box(out, 'brick', [80, X, AX - 8.9, AX + 8.9], G, 12.2, BRICK, { topSlot: 'roof', topColor: TERRA2 }); return; }
  // Brick piers either side, with a round window.
  for (const e of [-1, 1]) {
    const [a, b] = [AX + e * 7.45 - 1.5, AX + e * 7.45 + 1.5];
    box(out, 'brick', [79, face0 + 0.4, a, b], G, 12, BRICK, { topSlot: 'roof', topColor: TERRA2 });
    if (d < 2) continue;
    box(out, 'trim', [84.5, face0 + 0.75, a - 0.2, b + 0.2], 12, 12.5, TERRA, { bottom: true });
    box(out, 'trim', [84.5, face0 + 0.6, a - 0.1, b + 0.1], 10.6, 11, TERRA, { bottom: true });
    box(out, 'trim', [84.5, face0 + 0.55, a - 0.05, b + 0.05], 4.6, 5.2, TERRA, { bottom: true });
    box(out, 'brick', [84.5, face0 + 0.2, a + 0.1, b - 0.1], 12.5, 14, BRICK2);
    box(out, 'trim', [84.4, face0 + 0.35, a - 0.05, b + 0.05], 14, 14.3, TERRA, { bottom: true });
    for (const z of [a + 0.55, b - 0.55]) turned(out, 'trim', [face0 - 0.25, z], [[0.2, 14.3], [0.42, 14.62], [0.3, 15], [0, 15.12]], pick(d, 4, 4, 6, 12), TERRA);
    const { F, u } = east(a, b, face0 + 0.4), c = u(AX + e * 7.45), k = pick(d, 6, 6, 10, 20);
    ringband(out, 'trim', F, c, 0.42, 0.78, y(9.35), 0.12, TERRA, k, 0, 2 * Math.PI);
    ringband(out, 'glass', F, c, 0, 0.42, y(9.35), 0.08, GLASS, k, 0, 2 * Math.PI);
    fbox(out, 'trim', F, c - 0.24, c + 0.24, y(8), y(8.6), 0, 0.16, TERRA, { bottom: true });
    flat(out, 'shade', F, c - 0.11, c + 0.11, y(6.6), y(7.9), 0.09, DARK);
  }
  // Behind the arches a vaulted porch, here a plain room with the door.
  const [z0, z1] = [AX - 5.95, AX + 5.95], W = east(z0, z1, face0), n = pick(d, 3, 4, 8, 16), spring = y(8.2), half = 1.52, top = y(11);
  const inner = X - 3.6;
  box(out, 'trim', [79, inner, z0, z1], G, 11, dim(TERRA2, 0.62), { top: false });
  face(out, 'trim', [[inner, y(10.4), z0], [face0 - 0.8, y(10.4), z0], [face0 - 0.8, y(10.4), z1], [inner, y(10.4), z1]], [0, -1, 0], TERRA);
  const { F, u, l } = W, centers = [3.96, 0, -3.96].map((k) => u(AX + k)), N = [F.normal[0], 0, F.normal[1]];
  // The wall over the arches with its thickness.
  for (const depth of d > 1 ? [0, -0.8] : [0]) {
    const NN = depth ? N.map((v) => -v) : N, cuts = [0, ...centers.flatMap((c) => [c - half, c + half]), l];
    for (const i of range(4)) face(out, 'trim', [[cuts[2 * i], spring], [cuts[2 * i + 1], spring], [cuts[2 * i + 1], top], [cuts[2 * i], top]].map(([a, v]) => F.P(a, v, depth)), NN, TERRA);
    for (const c of centers) for (const i of range(n)) { const at = (k) => { const t = Math.PI * (1 - k / n); return [c + half * Math.cos(t), spring + half * Math.sin(t)]; }, [a, b] = [at(i), at(i + 1)]; face(out, 'trim', [F.P(...a, depth), F.P(...b, depth), F.P(b[0], top, depth), F.P(a[0], top, depth)], NN, TERRA); }
  }
  if (d > 1) for (const c of centers) for (const i of range(n)) { const at = (k) => { const t = Math.PI * (1 - k / n); return [c + half * Math.cos(t), spring + half * Math.sin(t)]; }, [a, b] = [at(i), at(i + 1)], m = Math.PI * (1 - (i + 0.5) / n); face(out, 'trim', [F.P(...a, 0), F.P(...b, 0), F.P(...b, -0.8), F.P(...a, -0.8)], [N[0] === 0 ? 1 : 0, -Math.sin(m), Math.cos(m)], TERRA2); }
  // Columns: two half ones at the ends, two between the arches.
  for (const [i, e] of [-5.72, -1.98, 1.98, 5.72].entries()) {
    const c = [face0 - 0.4, AX + e], k = pick(d, 4, 5, 8, 16), r = 0.44;
    turned(out, 'trim', c, [[r, 5], [r * 0.9, 7.35], [0.62, 8.05]], k, TERRA, Math.PI / 4);
    if (d > 1) { box(out, 'trim', [c[0] - 0.52, c[0] + 0.52, c[1] - (i ? 0.5 : 0.24), c[1] + (i < 3 ? 0.5 : 0.24)], 5, 5.35, TERRA2); box(out, 'trim', [c[0] - 0.55, c[0] + 0.5, c[1] - (i ? 0.52 : 0.24), c[1] + (i < 3 ? 0.52 : 0.24)], 7.95, 8.2, TERRA, { bottom: true }); }
  }
  const back = east(z0, z1, inner);
  if (d > 1) {
    fbox(out, 'trim', back.F, back.l / 2 - 1.45, back.l / 2 + 1.45, y(5), y(8.7), 0, 0.14, TERRA);
    flat(out, 'glass', back.F, back.l / 2 - 1.1, back.l / 2 + 1.1, y(5.05), y(8.3), 0.2, BRONZE);
    for (const c of centers) ringband(out, 'trim', F, c, half, half + 0.34, spring, 0.12, WHITE, n);
    for (const c of centers) fbox(out, 'trim', F, c - 0.22, c + 0.22, y(9.55), y(10.5), 0, 0.3, TERRA, { bottom: true });
  }
  // Entablature, carved attic and the gable with the county's arms.
  fbox(out, 'trim', F, 0, l, top, y(12), -8, 0.12, TERRA);
  if (d > 2) sign(out, 'mark', F, 'LOS ANGELES COUNTY  HISTORICAL AND  ART MUSEUM', l / 2, y(11.33), 0.34, 0.17, LETTER, { weight: 0.14, narrow: 0.74, gap: 1.5 });
  fbox(out, 'trim', F, -0.1, l + 0.1, y(12), y(12.35), -8, 0.42, TERRA, { bottom: true });
  fbox(out, 'trim', F, 0.2, l - 0.2, y(12.35), y(14), -5, 0.1, TERRA);
  fbox(out, 'trim', F, 0, l, y(14), y(14.4), -5, 0.45, TERRA, { bottom: true });
  if (d < 2) { pane(out, 'trim', F, [[l / 2 - 4, y(14.4)], [l / 2 - 1.8, y(16.2)], [l / 2 + 1.8, y(16.2)], [l / 2 + 4, y(14.4)]], 0.1, TERRA); return; }
  for (const e of [-1, 1]) { const c = l / 2 + e * 3.9; fbox(out, 'mark', F, c - 1.45, c + 1.45, y(12.75), y(13.7), 0.1, 0.2, TERRA2); if (d > 2) for (const k of range(5)) ringband(out, 'mark2', F, c - 1.1 + k * 0.55, 0.12, 0.22, y(13.22), 0.26, TERRA, 8, 0, 2 * Math.PI); }
  const G1 = [[-5.2, 14.4], [-4.9, 14.95], [-4, 15.35], [-3, 15.05], [-2, 15.6], [-2, 16.3], [2, 16.3], [2, 15.6], [3, 15.05], [4, 15.35], [4.9, 14.95], [5.2, 14.4]].map(([a, L]) => [l / 2 + a, y(L)]);
  const thick = [0.05, -0.6];
  for (const [k, D] of thick.entries()) {
    const NN = k ? N.map((v) => -v) : N,
      base = G1[0][1];
    for (const i of [1, 2, 3, 4, 6, 8, 9, 10, 11]) {
      const [p, q] = [G1[i - 1], G1[i]],
        shape = [[p[0], base], p, q, [q[0], base]].filter(([u, v], j) => j === 0 || j === 3 || v > base + 1e-3);
      face(out, 'trim', shape.map(([u, v]) => F.P(u, v, D)), NN, TERRA);
    }
  }
  for (let i = 1; i < 12; i++) { const [a, b] = [G1[i - 1], G1[i]], up = [0, 1, 0], dirz = b[1] - a[1]; face(out, 'trim', [F.P(...a, 0.05), F.P(...b, 0.05), F.P(...b, -0.6), F.P(...a, -0.6)], Math.abs(b[0] - a[0]) < 1e-3 ? [0, 0, dirz > 0 ? 1 : -1] : up, TERRA2); }
  fbox(out, 'trim', F, l / 2 - 2.25, l / 2 + 2.25, y(16.3), y(16.6), -0.75, 0.35, TERRA, { bottom: true });
  const k = pick(d, 8, 8, 12, 24);
  fbox(out, 'trim', F, l / 2 - 1.75, l / 2 + 1.75, y(12.5), y(16.3), 0.05, 0.22, TERRA);
  ringband(out, 'mark', F, l / 2, 0, 1.5, y(14.3), 0.3, TERRA2, k, 0, 2 * Math.PI);
  ringband(out, 'mark2', F, l / 2, 0.95, 1.5, y(14.3), 0.4, TERRA, k, 0, 2 * Math.PI);
  pane(out, 'mark2', F, [[-0.55, 0.6], [0.55, 0.6], [0.55, -0.2], [0, -0.75], [-0.55, -0.2]].map(([a, v]) => [l / 2 + a, y(14.3) + v]), 0.42, TERRA);
  for (const e of [-1.95, -1.35, 1.35, 1.95]) turned(out, 'trim', [face0 - 0.2, AX + e], [[0.12, 16.6], [0.24, 16.95], [0.1, 17.15], [0, 17.55]], pick(d, 4, 4, 5, 8), TERRA);
  // The eagle, its wings half raised, and the flagpole behind it.
  const E = [face0 - 0.2, AX], P = (z, L, x = 0) => [E[0] + x, y(L), E[1] + z];
  box(out, 'trim', [E[0] - 0.3, E[0] + 0.3, AX - 0.6, AX + 0.6], 16.6, 17, TERRA);
  turned(out, 'trim', E, [[0.24, 17], [0.42, 17.6], [0.3, 18.25], [0.16, 18.6], [0, 18.75]], pick(d, 4, 4, 6, 10), TERRA2);
  for (const e of [-1, 1]) for (const [x, dir] of [[0.12, 1], [-0.12, -1]]) face(out, 'trim', [P(e * 0.2, 17.4, x), P(e * 0.85, 17.3, x), P(e * 1.15, 18.3, x), P(e * 0.3, 18.2, x)], [dir, 0, 0], TERRA2);
  bar(out, 'trim', [E[0] - 2.4, y(12), AX], [E[0] - 2.4, y(26.5), AX], 0.18, WHITE, pick(d, 3, 3, 4, 8));
}

/** One of the tiled wings: brick to the bracketed eave, a glazed ridge on the roof. */
function wing(out, d, R, long, ends, glaze) {
  const [x0, x1, z0, z1] = R, o = d ? 0.85 : 0, eave = 12.2, ridge = 15.4;
  box(out, 'brick', R, G, eave - 0.1, BRICK, { top: false });
  const E = [x0 - o, x1 + o, z0 - o, z1 + o], half = (long === 'z' ? x1 - x0 : z1 - z0) / 2 + o, m = long === 'z' ? (x0 + x1) / 2 : (z0 + z1) / 2, a = long === 'z' ? E[2] : E[0], b = long === 'z' ? E[3] : E[1];
  const r = [ends[0] ? a + half : a, ends[1] ? b - half : b];
  hip(out, 'tile', E, eave, long === 'z' ? [m, m, ...r] : [...r, m, m], ridge, TILE);
  if (d > 1) face(out, 'trim', [[E[0], y(eave), E[2]], [E[1], y(eave), E[2]], [E[1], y(eave), E[3]], [E[0], y(eave), E[3]]], [0, -1, 0], TERRA2);
  if (d < 1) return;
  // Skylight lying on both slopes along the ridge.
  if (glaze) {
    const slope = (ridge - eave) / half, w = 3.9, [p, q] = glaze, h = y(ridge) + 0.16;
    for (const e of [-1, 1]) {
      const at = (s, t, k = 0) => (long === 'z' ? [m + e * t, h - slope * t + k, s] : [s, h - slope * t + k, m + e * t]), dir = long === 'z' ? [e * 0.3, 1, 0] : [0, 1, e * 0.3];
      face(out, 'glass', [at(p, 0), at(q, 0), at(q, w), at(p, w)], dir, SKYGLASS);
      const n = pick(d, 0, 0, 8, 16);
      for (const i of range(n + (n ? 1 : 0))) { const s = p + ((q - p) * i) / n; face(out, 'mark', [at(s - 0.07, 0, 0.06), at(s + 0.07, 0, 0.06), at(s + 0.07, w, 0.06), at(s - 0.07, w, 0.06)], dir, PALE); }
      face(out, 'mark', [at(p, w, 0.05), at(q, w, 0.05), at(q, w + 0.2, 0.03), at(p, w + 0.2, 0.03)], dir, PALE);
    }
  }
}
/** The walls of a wing: string courses, brackets and groups of three round-headed windows. */
function dress(out, d, { F, l }, from = 0, to = l) {
  if (d < 1) return;
  if (d < 2) { flat(out, 'glass', F, from + 1, to - 1, y(5.8), y(7.8), 0.08, GLASS); return; }
  const w = to - from, n = Math.max(1, Math.round(w / 5));
  fbox(out, 'trim', F, from, to, y(4.6), y(5.15), 0, 0.14, TERRA);
  fbox(out, 'trim', F, from, to, y(8.35), y(8.65), 0, 0.12, TERRA);
  fbox(out, 'trim', F, from, to, y(11.1), y(11.5), 0, 0.14, TERRA, { bottom: true });
  const k = Math.round(w / pick(d, 1, 1, 2.4, 1.2));
  for (const i of range(k)) { const c = from + (w * (i + 0.5)) / k; fbox(out, 'trim', F, c - 0.14, c + 0.14, y(11.5), y(12.1), 0, 0.6, TERRA2, { bottom: true }); }
  for (const i of range(n)) {
    const c = from + (w * (i + 0.5)) / n, m = pick(d, 2, 2, 3, 8);
    fbox(out, 'trim', F, c - 2.05, c + 2.05, y(5.35), y(6.85), 0, 0.09, TERRA);
    for (const e of [-1.32, 0, 1.32]) { pane(out, 'glass', F, arched(c + e, 0.48, y(5.55), y(7.1), m), 0.15, GLASS); ringband(out, 'trim', F, c + e, 0.48, 0.7, y(7.1), 0.13, TERRA, m); }
    if (d > 2) for (const e of [-2.0, -0.66, 0.66, 2.0]) flat(out, 'mark', F, c + e - 0.1, c + e + 0.1, y(5.35), y(7.15), 0.2, TERRA2);
  }
}

function old(out, d) {
  rotunda(out, d);
  pavilion(out, d, [84, -27.75], ['e', 'n']);
  pavilion(out, d, [84, -3.25], ['e', 's']);
  pavilion(out, d, [59.9, -27.75], ['n']);
  portal(out, d);
  wing(out, d, [63.3, 80.4, -60.4, -26], 'z', [1, 0], [-52, -31.5]);
  wing(out, d, [63.9, 80.4, -5, 29.8], 'z', [0, 1], [2, 21.4]);
  wing(out, d, [30, 62, -24.3, -8.6], 'x', [1, 0], null);
  dress(out, d, east(-60.4, -31.6, 80.4));
  dress(out, d, north(63.3, 80.4, -60.4));
  dress(out, d, west(-60.4, -31.6, 63.3));
  dress(out, d, east(0.6, 29.8, 80.4));
  dress(out, d, south(63.9, 80.4, 29.8));
  dress(out, d, north(30, 56, -24.3));
  // The terrace before the arches, its steps and lamps.
  const T = 5, [a, b] = [AX - 6.4, AX + 6.4], n = pick(d, 1, 2, 5, 10);
  box(out, 'paving', [80, 91, AX - 9.6, AX + 9.6], G, T, STONE);
  if (d < 1) return;
  for (const i of range(n)) box(out, 'paving', [90.5, 91 + (5 * (i + 1)) / n, a, b], G, T - (2.4 * (i + 1)) / (n + 0.25), i % 2 ? STONE : dim(STONE, 0.95));
  for (const e of [-1, 1]) {
    const c = AX + e * 7.9;
    box(out, 'trim', [91, 94.6, c - 1.5, c + 1.5], G, 5.3, TERRA);
    if (d < 2) continue;
    box(out, 'trim', [90.9, 94.8, c - 1.65, c + 1.65], 5.3, 5.55, TERRA2, { bottom: true });
    turned(out, 'shade', [93.2, c], [[0.55, 5.55], [0.5, 5.9], [0.2, 6.1], [0.16, 8], [0.28, 8.2]], pick(d, 4, 4, 6, 10), DARK);
    turned(out, 'mark', [93.2, c], [[0.24, 8.2], [0.46, 8.5], [0.42, 8.9], [0, 9.15]], pick(d, 4, 4, 8, 12), WHITE);
    if (d > 2) for (const [x0, L0, x1, L1] of [[91, 5.95, 96, 3.6]]) { const z = AX + e * 6.2; bar(out, 'shade', [x0, y(L0), z], [x1, y(L1), z], 0.07, GRAY, 4); for (const i of range(4)) { const f = i / 3, x = x0 + (x1 - x0) * f; bar(out, 'shade', [x, y(L0 + (L1 - L0) * f - 0.95), z], [x, y(L0 + (L1 - L0) * f), z], 0.06, GRAY, 3); } }
  }
}

// ----------------------------------------------------------------------------------------------- the long block and its additions
function windows(out, d, W, list, L0, L1, w, k = 0.06) {
  if (d < 1) return;
  for (const c of list) {
    flat(out, 'glass', W.F, c - w / 2, c + w / 2, y(L0), y(L1), k, GLASS);
    if (d > 2) { fbox(out, 'mark', W.F, c - w / 2 - 0.1, c + w / 2 + 0.1, y(L0) - 0.14, y(L0), 0, 0.18, CREAM2, { bottom: true }); flat(out, 'mark2', W.F, c - w / 2, c + w / 2, y((L0 + L1) / 2) - 0.05, y((L0 + L1) / 2) + 0.05, k + 0.06, PALE); if (w > 1.2) flat(out, 'mark', W.F, c - 0.05, c + 0.05, y(L0), y(L1), k + 0.08, PALE); }
  }
}
/** Rows of small white lanterns in the gutter between the high block and the tiled strips. */
function lanterns(out, d, z0, z1, spans) {
  for (const [a, b] of spans) {
    const n = Math.round((b - a) / 5.4);
    if (d < 2) { box(out, 'roof', [a, b, z0, z1], 19, 19.7, PALE); continue; }
    for (const i of range(n)) { const x = a + ((b - a) * (i + 0.5)) / n; box(out, 'roof', [x - 2.1, x + 2.1, z0, z1], 19, 19.75, i % 2 ? PALE : WHITE); }
  }
}
function long(out, d) {
  // The high middle.
  const H = [-72, 63, 6.2, 24];
  if (d < 2) box(out, 'stucco', H, 12, 27, CREAM, { topSlot: 'roof', topColor: GRAY });
  else { box(out, 'stucco', H, 12, 27, CREAM, { top: false }); }
  box(out, 'stucco', [-82.4, -72, 6.2, 24], 12, 25.3, CREAM, { topSlot: 'roof', topColor: GRAY });
  const S = south(H[0], H[1], H[3]), N = north(H[0], H[1], H[2]), E = east(H[2], H[3], H[1]);
  if (d > 1) {
    const deck = (x0, x1, color) => face(out, 'roof', [[x0, y(26.6), H[2] + 0.4], [x1, y(26.6), H[2] + 0.4], [x1, y(26.6), H[3] - 0.4], [x0, y(26.6), H[3] - 0.4]], UP, color);
    deck(H[0] + 0.4, -29.5, WHITE);
    deck(12, H[1] - 0.4, GRAY);
    // Its parapet.
    const ring = (k, L) => [[H[0] + k, y(L), H[2] + k], [H[1] - k, y(L), H[2] + k], [H[1] - k, y(L), H[3] - k], [H[0] + k, y(L), H[3] - k]];
    for (const i of range(4)) { const j = (i + 1) % 4, [o, q, b] = [ring(0, 27), ring(0.4, 27), ring(0.4, 26.6)]; face(out, 'stucco', [o[i], o[j], q[j], q[i]], UP, CREAM2); face(out, 'stucco', [q[i], q[j], b[j], b[i]], [[0, 0, 1], [-1, 0, 0], [0, 0, -1], [1, 0, 0]][i], CREAM); }
    box(out, 'stucco', [25.5, 37, 8.5, 15], 26.6, 28.3, CREAM2, { topSlot: 'roof', topColor: GRAY });
    box(out, 'stucco', [-80, -73, 8, 22], 25.3, 26.2, PALE, { topSlot: 'roof', topColor: GRAY });
  }
  const row = (x0, x1, step) => range(Math.floor((x1 - x0) / step) + 1).map((i) => x0 + i * step);
  windows(out, d, S, [...row(-68, -33, 5.8), ...row(16, 59, 5.8)].map(S.u), 22.4, 24.7, 2.3);
  windows(out, d, N, [...row(-68, -33, 5.8), ...row(16, 59, 5.8)].map(N.u), 22.4, 24.7, 2.3);
  windows(out, d, E, [4.6, 6.3, 11.5, 13.2], 21.8, 25, 1.1);
  // The raised middle under tiles.
  box(out, 'stucco', [-29.5, 12, 6, 24.25], 12, 27.6, CREAM, { top: false });
  hip(out, 'tile', d ? [-29.5, 12, 5.4, 24.9] : [-29.5, 12, 6, 24.25], 27.5, [-29.5, 12, 15.4, 15.4], 29.5, TILE);
  for (const [a, b] of [[-30, -21.5], [4, 12.5]]) box(out, 'stucco', [a, b, 5.6, 14.6], 26, 30.5, CREAM, { topSlot: 'roof', topColor: WHITE });
  const M = south(-29.5, 12, 24.25);
  windows(out, d, M, range(pick(d, 0, 8, 16, 16)).map((i, _, all) => 1.6 + ((M.l - 3.2) * i) / (all.length - 1)), 22.6, 24.6, 1.35);
  // The lower ranges with their tiled strips and lanterns.
  const strip = (x0, x1, z0, z1, L0, L1, end) => {
    const s = z1 > z0 ? 1 : -1, o = d ? 0.45 : 0, x9 = end ? x1 - Math.abs(z1 - z0) : x1;
    face(out, 'tile', [[x0, y(L1), z0], [x9, y(L1), z0], [x1 + (end ? o : 0), y(L0) - 0.1, z1 + s * o], [x0, y(L0) - 0.1, z1 + s * o]], [0, 1, s * 0.3], TILE2);
    if (end) { face(out, 'tile', [[x9, y(L1), z0], [x1 + o, y(L0) - 0.1, z1 + s * o], [x1 + o, y(L0) - 0.1, z0 - s * 5.5]], [0.3, 1, 0], TILE2); }
    if (d > 1) face(out, 'trim', [[x0, y(L0) - 0.1, z1], [x1, y(L0) - 0.1, z1], [x1, y(L0) - 0.1, z1 + s * o], [x0, y(L0) - 0.1, z1 + s * o]], [0, -1, 0], CREAM2);
  };
  for (const [a, b] of [[-82.4, -25.2], [5.2, 64]]) box(out, 'stucco', [a, b, 24, 36.8], G, 18.75, CREAM, { topSlot: 'roof', topColor: GRAY });
  box(out, 'stucco', [-82.4, 64, -7.8, 6.2], G, 18.75, CREAM, { topSlot: 'roof', topColor: GRAY });
  for (const [a, b, e] of [[-82.4, -30.4, false], [11.2, 64, true]]) strip(a, b, 30.2, 36.8, 18.85, 20.7, e);
  for (const [a, b, e] of [[-82.4, -19.8, false], [1, 64, true]]) strip(a, b, 0, -7.8, 18.85, 21.2, e);
  for (const [a, b] of [[-82.4, -30.4], [11.2, 57.4]]) face(out, 'stucco', [[a, y(18.75), 30.2], [b, y(18.75), 30.2], [b, y(20.7), 30.2], [a, y(20.7), 30.2]], [0, 0, -1], CREAM);
  for (const [a, b] of [[-82.4, -19.8], [1, 56.2]]) face(out, 'stucco', [[a, y(18.75), 0], [b, y(18.75), 0], [b, y(21.2), 0], [a, y(21.2), 0]], [0, 0, 1], CREAM);
  if (d) { lanterns(out, d, 24.7, 29.3, [[-77, -31], [12, 57]]); lanterns(out, d, 0.8, 5.2, [[-77, -21], [3, 57]]); }
  const A = south(-82.4, 64, 36.8);
  if (d) for (const x of [-62, -44, 24, 42]) { flat(out, 'glass', A.F, A.u(x) - 1.25, A.u(x) + 1.25, y(7), y(15.6), 0.07, GLASS); if (d > 1) for (const h of [9.2, 11.3, 13.4]) flat(out, 'mark', A.F, A.u(x) - 1.25, A.u(x) + 1.25, y(h) - 0.08, y(h) + 0.08, 0.13, BRONZE); }
  windows(out, d, A, [-73, -53, -35, 15, 33, 52].map(A.u), 6.2, 7.8, 1.2);
  if (d > 1) { fbox(out, 'mark', A.F, 0, A.l, y(18.2), y(18.5), 0, 0.14, CREAM2, { bottom: true }); fbox(out, 'mark', A.F, 0, A.l, y(3.4), y(3.7), 0, 0.12, CREAM2); }
  // The entrance on the south.
  for (const [a, b] of [[-30.4, -25], [5, 11.2]]) box(out, 'stucco', [a, b, 29, 40.2], G, 19.7, CREAM, { topSlot: 'roof', topColor: WHITE });
  box(out, 'stucco', [-25.2, 5.2, 24.25, 42.2], G, 18.9, CREAM, { top: d < 2 });
  const B = south(-25.2, 5.2, 42.2), m = B.l / 2;
  if (d > 1) {
    const r = (k, L) => [[-25.2 + k, y(L), 24.3 + (k ? 0 : 0)], [5.2 - k, y(L), 24.3], [5.2 - k, y(L), 42.2 - k], [-25.2 + k, y(L), 42.2 - k]], [o, q, b] = [r(0, 18.9), r(0.4, 18.9), r(0.4, 18.35)];
    for (const i of [1, 2, 3]) { const j = (i + 1) % 4; face(out, 'stucco', [o[i], o[j], q[j], q[i]], UP, CREAM2); face(out, 'stucco', [q[i], q[j], b[j], b[i]], [0, [-1, 0, 0], [0, 0, -1], [1, 0, 0]][i], CREAM); }
    face(out, 'roof', b, UP, WHITE);
    write(out, 'mark', (u, v) => [-10 + u, y(18.35) + 0.08, 35.4 - v], 'NHM.ORG', 4.1, GLASS, UP, { weight: 0.2, narrow: 0.92 });
  }
  if (d > 0) {
    // A beam on brackets under the top.
    fbox(out, 'stucco', B.F, 1.2, B.l - 1.2, y(17.1), y(17.8), 0, 0.75, CREAM, { bottom: true });
    if (d > 1) for (const i of range(15)) { const c = 2 + ((B.l - 4) * i) / 14; fbox(out, 'stucco', B.F, c - 0.32, c + 0.32, y(16.2), y(17.1), 0, 0.62, CREAM2, { bottom: true }); }
    fbox(out, 'trim', B.F, 3.2, B.l - 3.2, y(4.7), y(6.7), 0, 0.12, WHITE);
    for (const e of [-1, 0, 1]) {
      const c = m + e * 2.5;
      flat(out, 'glass', B.F, c - 0.95, c + 0.95, y(4.75), y(9.1), 0.2, BRONZE);
      if (d < 2) continue;
      flat(out, 'mark', B.F, c - 0.95, c + 0.95, y(7), y(7.2), 0.26, TERRA2);
      flat(out, 'mark2', B.F, c - 0.05, c + 0.05, y(4.75), y(7), 0.26, DARK);
      if (d > 2) for (const i of range(3)) { flat(out, 'mark2', B.F, c - 0.95 + 0.47 * (i + 1) - 0.03, c - 0.95 + 0.47 * (i + 1) + 0.03, y(7.2), y(9.1), 0.28, TERRA2); flat(out, 'mark', B.F, c - 0.95, c + 0.95, y(7.2 + 0.475 * (i + 1)) - 0.03, y(7.2 + 0.475 * (i + 1)) + 0.03, 0.31, TERRA2); }
    }
    if (d > 1) {
      for (const c of [-3.75, -1.25, 1.25, 3.75]) fbox(out, 'trim', B.F, m + c - 0.28, m + c + 0.28, y(4.7), y(9.2), 0, 0.34, WHITE);
      fbox(out, 'trim', B.F, m - 4.03, m + 4.03, y(9.1), y(9.6), 0, 0.4, WHITE, { bottom: true });
      sign(out, 'mark', B.F, 'LOS ANGELES COUNTY MUSEUM', m, y(12.6), 0.78, 0.1, LETTER, { weight: 0.15 });
      sign(out, 'mark', B.F, 'OF', m, y(11.75), 0.5, 0.1, LETTER, { weight: 0.15 });
      sign(out, 'mark', B.F, 'NATURAL HISTORY', m, y(10.6), 0.78, 0.1, LETTER, { weight: 0.15 });
    }
  }
  // Terrace and steps.
  const n = pick(d, 1, 2, 6, 12);
  box(out, 'paving', [-24.5, 4.5, 42.2, 46.4], G, 4.7, STONE);
  if (d < 1) return;
  for (const i of range(n)) { const f = (i + 1) / n; box(out, 'paving', [-24.5 - 4 * f, 4.5 + 4 * f, 42.4 + 0.05 * i, 46.4 + 7 * f], G, 4.7 - (1.9 * (i + 1)) / (n + 0.3), i % 2 ? STONE : dim(STONE, 0.95)); }
  box(out, 'paving', [-33, 13, 40.4, 58.8], G, 2.75, PALE);
  for (const e of [-24, 4]) box(out, 'stucco', [e - 0.9, e + 0.9, 42.2, 46.3], G, 6.6, WHITE);
  if (d < 2) return;
  for (const i of range(4)) box(out, 'paving', [-14.5, -5.5, 58.7, 59.2 + i * 0.5], G, 2.55 - i * 0.22, STONE);
  for (const [a, b] of [[-32.8, -15], [-5, 12.8]]) { box(out, 'stucco', [a, b, 58.2, 58.7], G, 3.4, CREAM2); extrude(out, 'roof', [[a, 58.7], [b, 58.7], [b, 60], [a, 60]], FOOT, y(2.7), HEDGE); }
  for (const x of [-17, -13, -10, -7, -3]) { bar(out, 'shade', [x, y(5.65), 46.4], [x, y(3.7), 53.4], 0.08, GRAY, 3); for (const f of [0, 0.5, 1]) { const [h, z] = [5.65 - 1.95 * f, 46.4 + 7 * f]; bar(out, 'shade', [x, y(h - 0.95), z], [x, y(h), z], 0.07, GRAY, 3); } }
  for (const x of [-29, 9]) bar(out, 'mark', [x, y(2.7), 55], [x, y(15), 55], 0.16, PALE, pick(d, 3, 3, 4, 8));
}

function additions(out, d) {
  // North: the gray block in the middle, low ranges, the glass cube with its bridge.
  box(out, 'stucco', [-19.8, 0.9, -18.4, 0.6], G, 22.8, CREAM, { topSlot: 'roof', topColor: GRAY });
  box(out, 'stucco', [-85.4, -19.8, -21.4, -7.8], G, 12, CREAM, { topSlot: 'roof', topColor: GRAY });
  box(out, 'stucco', [-85.4, -43, -34.2, -21.4], G, 6.7, CREAM2, { topSlot: 'roof', topColor: PALE });
  box(out, 'stucco', [0.9, 10.4, -21.8, -7.8], G, 12.1, CREAM, { topSlot: 'roof', topColor: GRAY });
  box(out, 'stucco', [10.4, 30, -24.4, -7.8], G, 12.7, CREAM, { topSlot: 'roof', topColor: GRAY });
  if (d) {
    const W = north(-85.4, -19.8, -21.4), V = north(-85.4, -43, -34.2), Q = north(10.4, 30, -24.4);
    windows(out, d, W, range(11).map((i) => 3 + i * 5.9), 8.4, 10.4, 2.2);
    windows(out, d, V, range(7).map((i) => 3.4 + i * 5.9), 3.8, 5.6, 2.4);
    windows(out, d, Q, range(4).map((i) => 2.6 + i * 4.8), 5.6, 8.4, 2);
    box(out, 'stucco', [14, 27, -20, -11], 12.7, 14, PALE, { topSlot: 'roof', topColor: GRAY });
    box(out, 'stucco', [-79, -64, -12.6, -9.6], 12, 14.8, PALE, { topSlot: 'roof', topColor: PALE });
  }
  const K = [-19.2, -0.2, -34.1, -18.4];
  box(out, 'glass', K, G, 17.9, CUBE, { top: false });
  box(out, 'trim', [K[0] - 0.15, K[1] + 0.15, K[2] - 0.15, K[3] - 0.1], 17.9, 18.7, WHITE, { bottom: true, topSlot: 'roof', topColor: WHITE });
  if (d) {
    for (const [w, n] of [[north(K[0], K[1], K[2]), 6], [east(K[2], K[3], K[1]), 5], [west(K[2], K[3], K[0]), 5]]) {
      const t = pick(d, 0, 0.2, 0.12, 0.07);
      for (const i of range(n + 1)) { const u = Math.min(w.l - t, Math.max(t, (w.l * i) / n)); flat(out, 'mark', w.F, u - t, u + t, FOOT, y(17.9), 0.07, WHITE); }
      for (const L of [2.6, 5, 8.2, 11.4, 14.7]) flat(out, 'mark2', w.F, 0, w.l, y(L) - t, y(L) + t, 0.12, WHITE);
    }
  }
  if (d > 1) {
    // The bridge comes down to the garden.
    const S = [[-34.1, 4.9], [-40, 4.9], [-62, 2.7]], x0 = -12.3, x1 = -6.1;
    flat(out, 'glass', north(K[0], K[1], K[2]).F, 6.6, 12.2, y(4.95), y(7.6), 0.2, DARK);
    for (let i = 1; i < S.length; i++) {
      const [[a, h], [b, g]] = [S[i - 1], S[i]];
      face(out, 'paving', [[x0, y(h), a], [x1, y(h), a], [x1, y(g), b], [x0, y(g), b]], UP, PALE);
      face(out, 'paving', [[x0, y(h) - 0.55, a], [x1, y(h) - 0.55, a], [x1, y(g) - 0.55, b], [x0, y(g) - 0.55, b]], [0, -1, 0], GRAY);
      for (const [x, e] of [[x0, -1], [x1, 1]]) {
        face(out, 'paving', [[x, y(h) - 0.55, a], [x, y(h), a], [x, y(g), b], [x, y(g) - 0.55, b]], [e, 0, 0], GRAY);
        bar(out, 'shade', [x, y(h) + 1.05, a], [x, y(g) + 1.05, b], 0.09, WHITE, 4);
        const n = Math.round((a - b) / 2.2);
        for (const k of range(n + 1)) { const f = k / n; bar(out, 'shade', [x, y(h + (g - h) * f), a + (b - a) * f], [x, y(h + (g - h) * f) + 1.05, a + (b - a) * f], 0.07, WHITE, 3); }
      }
    }
    face(out, 'paving', [[x0, y(2.15), -62], [x1, y(2.15), -62], [x1, y(2.7), -62], [x0, y(2.7), -62]], [0, 0, -1], GRAY);
    for (const z of [-40, -47, -54]) for (const x of [x0 + 0.8, x1 - 0.8]) bar(out, 'shade', [x, FOOT, z], [x, y(4.9 - Math.max(0, -40 - z) * 0.1) - 0.5, z], 0.35, GRAY, 6);
  }
  // West: the older end wall, then the white NHM Commons.
  box(out, 'stucco', [-93, -82.4, -4.8, 36.8], G, 18.3, CREAM, { topSlot: 'roof', topColor: WHITE });
  box(out, 'stucco', [-90, -84, 2, 30], 18.3, 20.3, PALE, { topSlot: 'roof', topColor: WHITE });
  const O = 13.6;
  box(out, 'trim', [-121, -93, -1.8, 28], G, O, WHITE, { top: d < 2, topSlot: 'roof' });
  box(out, 'trim', [-103.4, -93, -7, -1.8], G, O, WHITE, { topSlot: 'roof' });
  box(out, 'trim', [-119, -93, 28, 36.8], G, 8.8, WHITE, { topSlot: 'roof', topColor: STONE });
  if (d < 1) return;
  const S2 = south(-119, -93, 36.8), S3 = south(-121, -93, 28), W2 = west(-1.8, 28, -121), N2 = north(-121, -103.4, -1.8);
  const glazed = (w, a, b, L0, L1, step) => { flat(out, 'glass', w.F, a, b, y(L0), y(L1), 0.08, CUBE); if (d > 1) { const n = Math.round((b - a) / step), t = pick(d, 0, 0, 0.09, 0.05); for (const i of range(n + 1)) flat(out, 'mark', w.F, a + ((b - a) * i) / n - t, a + ((b - a) * i) / n + t, y(L0), y(L1), 0.14, WHITE); if (L1 - L0 > 3.6) flat(out, 'mark2', w.F, a, b, y(L1 - 1.3) - t, y(L1 - 1.3) + t, 0.18, WHITE); } };
  glazed(S2, 1.2, S2.l - 1, 1.8, 7.4, 2.4);
  glazed(S3, 2, S3.l - 6, 9.1, 12.6, 2.4);
  glazed(W2, 14, W2.l - 1.4, 1.8, 6.2, 2.4);
  glazed(W2, 6, W2.l - 4, 9.4, 11.8, 2.4);
  windows(out, d, N2, [4, 9, 14], 9.2, 11.4, 2.6);
  if (d < 2) return;
  const r = (k, L) => [[-121 + k, y(L), -1.8 + k], [-93, y(L), -1.8 + k], [-93, y(L), 28 - k], [-121 + k, y(L), 28 - k]], [o, q, b] = [r(0, O), r(0.4, O), r(0.4, O - 0.6)];
  for (const i of [0, 2, 3]) { const j = (i + 1) % 4; face(out, 'trim', [o[i], o[j], q[j], q[i]], UP, WHITE); face(out, 'trim', [q[i], q[j], b[j], b[i]], [[0, 0, 1], 0, [0, 0, -1], [1, 0, 0]][i], PALE); }
  face(out, 'roof', b, UP, WHITE);
  for (const w of [S2, { F: facade([-119, 28], [0, 1]), l: 8.8 }]) fbox(out, 'glass', w.F, 0.1, w.l - 0.1, y(8.8), y(9.9), -0.2, -0.1, CUBE);
  for (const [x0, x1, z0, z1] of [[-116, -111, 29.4, 33.4], [-106, -99, 29.4, 32]]) box(out, 'stucco', [x0, x1, z0, z1], 8.8, 9.5, STONE, { topSlot: 'roof', topColor: HEDGE });
}

function build(out, d) {
  old(out, d);
  long(out, d);
  additions(out, d);
}

const wrap = (draw, maxTriangles) => folded(layered(outward(draw, { maxTriangles }), { over: ['brick', 'stucco', 'tile', 'trim', 'glass', 'roof', 'paving', 'shade', 'mark', 'mark2'] }));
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
