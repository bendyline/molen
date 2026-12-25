/**
 * Holy Resurrection Cathedral (Nikolai-do), Tokyo: a white plastered church on a cross plan with dark stone trim, a drum of
 * sixteen arched bays under a ribbed green copper dome, and a bell tower with an open belfry over the west door.
 * Planned by Mikhail Shchurupov and designed by Josiah Conder, 1891; rebuilt by Shinichiro Okada after the 1923 earthquake, 1929.
 *
 * Frame (footprint.json): +Z is the entrance side (west-north-west), -X the arm towards the street in the north, -Z the
 * apse. Y = 0 is the level court round the church. The plan is the mapped outline, straightened; heights, openings and
 * stages come from cameras fitted together to six photographs at the mapped width.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { TAU, abox, course, cross, cut, facade, fan, fbox, flat, mix, ngon, outline, pick, quad4, rgb, seams, sector, sectorSeams, shape, shifted, sidesOf, slope, tri, turned, wall, wallFace } from './masonry.mjs';

export const surfaces = {
  plaster: { slot: 'wall', graph: 'stucco', roughness: 0.92 },
  stone: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.9 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6 },
  copper: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.66 },
  paint: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};

const WHITE = rgb('d6d2ca'),
  SHADE = rgb('bab6af'),
  STONE = rgb('807a78'),
  DARK = rgb('625d5c'),
  PLINTH = rgb('6e6968'),
  COPPER = rgb('639b87'),
  RIB = rgb('7cae9a'),
  LEAD = rgb('99a1a6'),
  ROOF = rgb('667270'),
  APSE = rgb('555d5c'),
  TEAL = rgb('23686b'),
  GLASS = rgb('2b3334'),
  PANE = rgb('7e8a8c'),
  GOLD = rgb('b08f4c'),
  BLUE = rgb('4a62a0'),
  BLACK = rgb('1d1c1b'),
  GILT = rgb('b99845'),
  STEP = rgb('77726c');

const FOOT = -2.2, CORN = 9.35, EAVE = 10.2, COPE = 11.2;
const C = [2.45, -1.8];
// Corner turrets and the turret in each re-entrant corner of the cross.
const T1 = [-6.35, 22.72], T2 = [11.15, 22.72], TOWER = [2.07, 21.435], TW = 3.57, TD = 3.485;

/** Corners of the ground plan; the third entry names the side that starts there. */
const RING = [
  [-6.3, 21.47, 'none'], [-6.868, 21.47, 'turret'], [-7.6, 22.204, 'turret'], [-7.6, 23.24, 'turret'], [-6.868, 23.972, 'turret'], [-5.832, 23.972, 'turret'],
  [-5.1, 23.24, 'bay'], [-1.5, 23.24, 'none'], [-1.5, 24.92, 'tower'], [5.64, 24.92, 'none'], [5.64, 23.24, 'bay'],
  [9.9, 23.24, 'turret'], [10.632, 23.972, 'turret'], [11.668, 23.972, 'turret'], [12.4, 23.24, 'turret'], [12.4, 22.204, 'turret'], [11.668, 21.47, 'none'],
  [11.1, 21.47, 'narthex'], [11.1, 13.6, 'side'], [11.1, 7.9, 'none'], [11.43, 7.9, 'none'], [12.7, 6.63, 'none'], [12.7, 6.3, 'side'],
  [17.77, 6.3, 'left'], [17.77, 1.75, 'none'], [19.72, 1.75, 'porch'], [19.72, -4.85, 'none'], [17.77, -4.85, 'right'],
  [17.77, -9.8, 'side2'], [12.8, -9.8, 'none'], [12.8, -10.13, 'none'], [11.53, -11.4, 'none'], [11.2, -11.4, 'side'],
  [11.2, -16.95, 'end'], [5.85, -16.95, 'apse'], [4.05, -19.25, 'apse'], [0.95, -19.25, 'apse'], [-0.95, -16.95, 'end'], [-6.1, -16.95, 'side2'],
  [-6.1, -11.57, 'none'], [-6.43, -11.57, 'none'], [-7.7, -10.3, 'none'], [-7.7, -9.97, 'side'],
  [-12.8, -9.97, 'right2'], [-12.8, -4.75, 'none'], [-14.72, -4.75, 'porch'], [-14.72, 1.65, 'none'], [-12.8, 1.65, 'left2'],
  [-12.8, 6.33, 'side2'], [-7.9, 6.33, 'none'], [-7.9, 6.66, 'none'], [-6.63, 7.93, 'none'], [-6.3, 7.93, 'side2'], [-6.3, 13.6, 'narthex'],
];
/** Without turrets, for the skyline. */
const PLAIN = RING.filter(([x, z, k], i) => k !== 'turret' && !(k === 'none' && [0, 16, 20, 21, 30, 31, 40, 41, 50, 51].includes(i))).map(([x, z, k]) => [x, z, k]);
const plan = (detail) => (detail < 1 ? PLAIN : RING);

/** Where the tall windows of a side stand, u from its start. */
const TALL = { side: (l) => l - 2.45 - (l > 5.3 ? 0.3 : 0), side2: (l) => 2.45 + (l > 5.3 ? 0.3 : 0), left: () => 2.6, right: () => 2.0, left2: () => 1.92, right2: () => 3.25, end: (l) => l / 2 };

/** Pieces of the plan between the openings: gaps(kind, length) gives [[u0, u1], …] left free on a side. */
function runs(path, gaps) {
  const out = [], n = path.length;
  let line = null;
  for (let i = 0; i < n; i++) {
    const a = path[i], b = path[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), P = (u) => [a[0] + ((b[0] - a[0]) * u) / l, a[1] + ((b[1] - a[1]) * u) / l];
    line = line ?? [[a[0], a[1]]];
    let u = 0;
    for (const [g0, g1] of gaps(a[2], l)) { if (g0 > u + 0.02) { line.push(P(g0)); out.push(line); } else if (line.length > 1) out.push(line); line = g1 < l - 0.02 ? [P(g1)] : null; u = g1; }
    if (u < l - 0.02) { line = line ?? [P(u)]; line.push([b[0], b[1]]); }
  }
  if (line && line.length > 1) { if (out.length && Math.hypot(out[0][0][0] - path[0][0], out[0][0][1] - path[0][1]) < 1e-6) out[0] = [...line.slice(0, -1), ...out[0]]; else out.push(line); }
  return out;
}

/** An ogee hood over a round arch: inner half width a, outer half width b, springing at y, point at top, legs down to foot. */
function hood(out, detail, F, { u, y, a, b, top, foot, d = 0.16, base = 0, color = STONE, tip = 0.5, lean = false }) {
  if (detail < 1) return;
  const n = pick(detail, 2, 3, lean ? 2 : 4, 7), T = (tip * Math.PI) / 2, inner = [], outer = [];
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * (Math.PI / 2);
    inner.push([a * Math.cos(t), y + a * Math.sin(t)]);
    if (t <= T) outer.push([b * Math.cos(t), y + b * Math.sin(t)]);
    else { const s = (t - T) / (Math.PI / 2 - T), p = [b * Math.cos(T), y + b * Math.sin(T)], q = [p[0] * 0.46, p[1] + (top - p[1]) * 0.44]; outer.push([(1 - s) * (1 - s) * p[0] + 2 * s * (1 - s) * q[0], (1 - s) * (1 - s) * p[1] + 2 * s * (1 - s) * q[1] + s * s * top]); }
  }
  if (detail < 2) { const r = outer.map(([p, q]) => [u - p, q]); return shape(out, 'stone', F, [[u - b, foot], ...r, ...outer.slice(0, -1).reverse().map(([p, q]) => [u + p, q]), [u + b, foot]], d * 0.4 + base, color); }
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
    const p = (k, e, z) => F.P(u + s * k[e][0], k[e][1], z), face = (...q) => quad4(out, 'stone', ...(s < 0 ? q : q.reverse()), color);
    face(p(outer, i, d), p(inner, i, d), p(inner, i + 1, d), p(outer, i + 1, d));
    face(p(outer, i, base), p(outer, i, d), p(outer, i + 1, d), p(outer, i + 1, base));
    if (detail > 2) face(p(inner, i, d), p(inner, i, base - 0.05), p(inner, i + 1, base - 0.05), p(inner, i + 1, d));
  }
  if (foot < y) for (const s of [-1, 1]) { const [p, q] = s < 0 ? [u - b, u - a] : [u + a, u + b]; if (detail < 3) { flat(out, 'stone', F, p, q, foot, y, d, color); const e = s < 0 ? p : q, w = [F.P(e, foot, base), F.P(e, foot, d), F.P(e, y, d), F.P(e, y, base)]; quad4(out, 'stone', ...(s < 0 ? w : w.reverse()), color); } else fbox(out, 'stone', F, p, q, foot, y, base - 0.02, d, color, { bottom: detail > 2 }); if (detail > 2) fbox(out, 'stone', F, p - 0.05, q + 0.05, foot - 0.02, foot + 0.24, base - 0.02, d + 0.05, DARK, { bottom: true }); }
}

/** A row of n small arches in stone from u0 to u1: feet at y0, crowns under y1; `point` lifts the top edge to a point over each. */
function row(out, detail, F, u0, u1, y0, y1, n, { d = 0.14, pier = 0.42, base = 0, color = STONE, point = 0 } = {}) {
  if (detail < 1) return;
  if (detail < 2) return flat(out, 'stone', F, u0, u1, y0 + (y1 - y0) * 0.45, y1, base + 0.05, color);
  const m = (u1 - u0) / n, r = m * (0.5 - pier / 2), k = pick(detail, 0, 0, 1, 3), R = m / 2, full = detail > 2;
  if (!full) d = 0.05;
  const spring = y1 - point - r - (m - 2 * r) * 0.55;
  for (let i = 0; i < n; i++) {
    const c = u0 + m * (i + 0.5);
    for (const s of [-1, 1]) {
      const q = (a, h, z) => F.P(c + s * a, h, z), face = (p) => (s < 0 ? p : p.slice().reverse());
      // Half of the pier, then the spandrel over the arch.
      if (full) quad4(out, 'stone', ...face([q(R, y0, d), q(r, y0, d), q(r, spring, d), q(R, spring, d)]), color);
      if (full) quad4(out, 'stone', ...face([q(r, y0, d), q(r, y0, base), q(r, spring, base), q(r, spring, d)]), color);
      if (full) quad4(out, 'stone', ...face([q(R, y0, base), q(r, y0, base), q(r, y0, d), q(R, y0, d)]), color);
      for (let j = 0; j < k; j++) {
        const t = (e) => (e / k) * (Math.PI / 2), a = (e) => [r * Math.cos(t(e)), spring + r * Math.sin(t(e))], o = (e) => { const f = 1 - e / k; return [R * f, point ? y1 - point * f * 1.4 - (f > 0.99 ? 0.02 : 0) : y1 - (m - 2 * r) * 0.1 - (R * 0.34) * f * f]; };
        quad4(out, 'stone', ...face([q(...o(j), d), q(...a(j), d), q(...a(j + 1), d), q(...o(j + 1), d)]), color);
        if (!full) continue;
        quad4(out, 'stone', ...face([q(...a(j), d), q(...a(j), base), q(...a(j + 1), base), q(...a(j + 1), d)]), color);
        quad4(out, 'stone', ...face([q(...o(j), base), q(...o(j), d), q(...o(j + 1), d), q(...o(j + 1), base)]), color);
      }
    }
  }
  if (!full) for (let i = 0; i <= n; i++) { const c = u0 + m * i; flat(out, 'stone', F, Math.max(u0, c - R + r), Math.min(u1, c + R - r), y0, spring, d, color); }
  if (full) for (const [u, s] of [[u0, -1], [u1, 1]]) { const p = [F.P(u, y0, base), F.P(u, y0, d), F.P(u, y1 - point * 1.4 - 0.04, d), F.P(u, y1 - point * 1.4 - 0.04, base)]; quad4(out, 'stone', ...(s < 0 ? p : p.reverse()), color); }
}

/** Two short columns between a base and a capital, the panels high at the corners of the tower and the porches. */
function twin(out, detail, F, u, w, y0, y1) {
  if (detail < 1) return;
  if (detail < 2) return flat(out, 'stone', F, u - w / 2, u + w / 2, y0, y1, 0.08, STONE);
  const h = w / 2;
  fbox(out, 'stone', F, u - h * 0.78, u + h * 0.78, y0, y1, 0, 0.06, DARK);
  fbox(out, 'stone', F, u - h, u + h, y0, y0 + 0.28, 0, 0.28, STONE, { bottom: true });
  fbox(out, 'stone', F, u - h, u + h, y1 - 0.3, y1, 0, 0.3, STONE, { bottom: true });
  for (const s of [-1, 1]) { const [x, , z] = F.P(u + s * w * 0.2, 0, 0.13), k = w * 0.16; turned(out, 'stone', [x, z], detail < 3 ? [[y0 + 0.28, k], [y1 - 0.3, k]] : [[y0 + 0.28, k * 1.15], [y0 + 0.4, k], [y1 - 0.5, k * 0.92], [y1 - 0.3, k * 1.35]], pick(detail, 4, 4, 4, 10), STONE); }
}

/** The tall window with teal frame, white reveal and ogee hood; `slim` for the apse. */
const tallHole = (u, slim, detail = 3) => (detail < 3 ? { u, y: 2.97, w: slim ? 0.84 : 1.84, h: slim ? 3.83 : 3.67, head: 'round', depth: 0.34, back: GLASS, cheek: slim ? DARK : SHADE } : { u, y: 2.97, w: slim ? 1.24 : 2.2, h: slim ? 4.03 : 3.87, head: 'round', depth: 0.22 });
function tall(out, detail, F, u, slim) {
  const w = slim ? 0.84 : 1.84, y = 2.97, h = slim ? 3.83 : 3.67, o = { u, y, w, h, head: 'round' }, n = pick(detail, 2, 3, 3, 8);
  hood(out, detail, F, slim ? { u, y: 6.02, a: 0.68, b: 1.04, top: 7.6, foot: 5.52 } : { u, y: 5.72, a: 1.2, b: 1.58, top: 7.82, foot: 5.28 });
  if (detail < 1) return flat(out, 'glass', F, u - w / 2, u + w / 2, y, y + h - 0.3, 0.06, GLASS);
  if (detail < 2) return shape(out, 'glass', F, outline(o, n), 0.1, GLASS);
  const G = { P: (a, b, d) => F.P(a, b, d - 0.22) }, big = tallHole(u, slim);
  if (detail > 2) wall(out, detail, 'plaster', G, [u - big.w / 2, u + big.w / 2], big.y, big.y + big.h + 0.02, [{ ...o, depth: 0.2, back: GLASS, cheek: slim ? DARK : TEAL }], SHADE, { n });
  const K = { P: (a, b, d) => F.P(a, b, d - (detail > 2 ? 0.4 : 0.32)) }, t = slim ? 0.05 : 0.07;
  if (detail > 2) {
    // Outer border of small panes, then the middle light.
    const r = w / 2, k = r - (slim ? 0.14 : 0.27), sp = y + h - r;
    if (!slim) for (const s of [-1, 1]) { flat(out, 'glass', K, u + (s < 0 ? -r : k), u + (s < 0 ? -k : r), y, sp, 0.012, PANE); flat(out, 'paint', K, u + s * k - 0.03, u + s * k + 0.03, y, sp, 0.03, TEAL); }
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI, b = ((i + 1) / 9) * Math.PI, p = (q, e) => [u + q * Math.cos(e), sp + q * Math.sin(e)];
      if (!slim) quad4(out, 'glass', K.P(...p(k, b), 0.012), K.P(...p(k, a), 0.012), K.P(...p(r, a), 0.012), K.P(...p(r, b), 0.012), PANE);
      quad4(out, 'paint', K.P(...p(k - 0.03, b), 0.03), K.P(...p(k - 0.03, a), 0.03), K.P(...p(k + 0.03, a), 0.03), K.P(...p(k + 0.03, b), 0.03), slim ? DARK : TEAL);
    }
    for (const q of [0.62, 1.24, 1.86, 2.48]) flat(out, 'paint', K, u - r, u + r, y + q - 0.025, y + q + 0.025, 0.036, slim ? DARK : TEAL);
  }
  const f = w / 2, s = y + h - f, m = pick(detail, 2, 3, 2, 8), c = slim ? DARK : TEAL;
  for (const e of [-1, 1]) flat(out, 'paint', K, u + (e < 0 ? -f : f - t), u + (e < 0 ? -f + t : f), y, s, 0.05, c);
  for (let i = 0; i < m * 2; i++) { const p = (q, e) => K.P(u + q * Math.cos((e / (m * 2)) * Math.PI), s + q * Math.sin((e / (m * 2)) * Math.PI), 0.05); quad4(out, 'paint', p(f - t, i + 1), p(f - t, i), p(f, i), p(f, i + 1), c); }
  fbox(out, 'stone', F, u - (slim ? 0.8 : 1.3), u + (slim ? 0.8 : 1.3), 2.82, 3.0, -0.4, 0.22, STONE, { bottom: true });
}

/** A pair of small arched lights under joined ogee hoods, and the pair of square ones in a dark frame below. */
const pairHoles = (u) => [-0.69, 0.69].flatMap((s) => [{ u: u + s, y: 5.34, w: 0.74, h: 1.72, head: 'round', depth: 0.22, back: GLASS, cheek: SHADE, bars: [1, 2], barColor: TEAL }, { u: u + s * 1.02, y: 1.7, w: 0.76, h: 1.62, depth: 0.22, back: GLASS, cheek: SHADE, bars: [2, 3], barColor: TEAL }]);
function pair(out, detail, F, u) {
  for (const s of [-0.69, 0.69]) hood(out, detail, F, { u: u + s, y: 6.72, a: 0.53, b: 0.7, top: 7.76, foot: 6.5, d: 0.1, tip: 0.6, lean: true });
  if (detail < 1) return;
  fbox(out, 'stone', F, u - 1.36, u + 1.36, 5.1, 5.34, 0, 0.14, STONE, { bottom: true });
  if (detail < 2) return flat(out, 'stone', F, u - 1.62, u + 1.62, 3.36, 3.62, 0.06, STONE);
  fbox(out, 'stone', F, u - 1.66, u + 1.66, 3.36, 3.64, 0, 0.16, STONE, { bottom: true });
  for (const s of [-1, 1]) fbox(out, 'stone', F, s < 0 ? u - 1.66 : u + 1.46, s < 0 ? u - 1.46 : u + 1.66, 2.72, 3.36, 0, 0.14, STONE, { bottom: true });
  fbox(out, 'stone', F, u - 1.3, u + 1.3, 1.56, 1.72, 0, 0.18, STONE, { bottom: true });
}

/** The front of the tower or of a porch: mosaic under an ogee arch, a round-headed door below, niches and twin columns. */
function portal(out, detail, F, u, k, mosaic) {
  const y = 5.9, a = 1.8 * k, b = 2.2 * k, t = 1.24 * k;
  hood(out, detail, F, { u, y, a, b, top: 8.12 + (k - 1) * 1.6, foot: y - 0.02, d: 0.18 });
  if (detail < 1) return flat(out, 'paint', F, u - 1.05, u + 1.05, 0.85, 4.4, 0.1, TEAL);
  if (detail < 2) {
    shape(out, 'glass', F, outline({ u, y, w: t * 2, h: t, head: 'round' }, 3), 0.12, mosaic);
    shape(out, 'paint', F, outline({ u, y: 0.85, w: 2.1, h: 3.7, head: 'round' }, 3), 0.1, TEAL);
  } else {
    // Orders stepping back to the mosaic; the door below under a plain round hood.
    const G = (d) => ({ P: (p, q, e) => F.P(p, q, e + d) }), n = pick(detail, 0, 0, 3, 8);
    wall(out, detail, 'plaster', G(-0.18), [u - a, u + a], y, y + a + 0.01, [{ u, y, w: t * 2 + 0.3, h: t + 0.15, head: 'round', depth: 0.14, open: true }], WHITE, { n });
    wall(out, detail, 'plaster', G(-0.32), [u - t - 0.15, u + t + 0.15], y, y + t + 0.16, [{ u, y, w: t * 2, h: t, head: 'round', depth: 0.1, back: mosaic }], SHADE, { n });
    if (detail > 2) {
      const K = G(-0.41), s = t * 0.5, tone = mosaic === GOLD ? BLUE : rgb('8b7f74');
      shape(out, 'glass', K, outline({ u, y: y + 0.05, w: s * 1.6, h: t * 0.62, head: 'round' }, 5), 0.01, tone);
      shape(out, 'glass', K, outline({ u, y: y + t * 0.52, w: s * 0.62, h: s * 0.7, head: 'round' }, 5), 0.02, mix(mosaic, WHITE, 0.45));
      shape(out, 'glass', K, outline({ u, y: y + t * 0.58, w: s * 0.34, h: s * 0.42, head: 'round' }, 5), 0.03, rgb('b98f72'));
    }
    fbox(out, 'stone', F, u - a - 0.02, u + a + 0.02, y - 0.2, y, -0.45, 0.16, STONE, { bottom: true });
    hood(out, detail, F, { u, y: 3.56, a: 1.2, b: 1.54, top: 5.12, foot: 3.16, d: 0.16, tip: 0.98 });
    const door = { u, y: 0.85, w: 2.1, h: 3.76, head: 'round', depth: 0.3, back: TEAL, backSlot: 'paint' };
    wall(out, detail, 'plaster', G(-0.2), [u - 1.2, u + 1.2], 0.85, 4.78, [door], SHADE, { n });
    if (detail > 2) {
      const K = G(-0.5);
      flat(out, 'paint', K, u - 1.05, u + 1.05, 3.44, 3.58, 0.06, mix(TEAL, BLACK, 0.3));
      shape(out, 'glass', K, outline({ u, y: 3.62, w: 1.8, h: 0.92, head: 'round' }, 6), 0.02, mosaic === GOLD ? mix(GOLD, BLACK, 0.35) : GLASS);
      for (const s of [-1, 1]) for (const [q0, q1] of [[1.05, 1.75], [1.9, 2.6], [2.75, 3.3]]) flat(out, 'paint', K, u + s * 0.52 - 0.32, u + s * 0.52 + 0.32, q0, q1, 0.015, mix(TEAL, BLACK, 0.22));
      flat(out, 'paint', K, u - 0.02, u + 0.02, 0.85, 3.44, 0.02, BLACK);
    }
  }
  row(out, detail, F, u - 1.42, u + 1.42, 5.12, 5.72, 5);
  for (const s of [-1, 1]) {
    const p = u + s * 2.52 * k;
    twin(out, detail, F, u + s * (k > 1.1 ? 3.02 : 2.8), k > 1.1 ? 0.9 : 0.72, 6.7, 8.66);
    if (detail < 2) continue;
    hood(out, detail < 3 ? 1 : 3, F, { u: p, y: 4.92, a: 0.3, b: 0.44, top: 5.64, foot: 4.86, d: 0.1 });
    shape(out, 'stone', F, outline({ u: p, y: 4.9, w: 0.62, h: 0.32, head: 'round' }, 3), 0.03, DARK);
    fbox(out, 'stone', F, p - 0.44, p + 0.44, 3.2, 3.46, 0, 0.1, STONE, { bottom: true });
  }
}
const portalHoles = (u, k) => [{ u, y: 0.85, w: 2.4, h: 3.91, head: 'round', depth: 0.2 }, { u, y: 5.9, w: 3.6 * k, h: 1.8 * k, head: 'round', depth: 0.18 }];

/** Walls up to the main cornice with everything set in them. */
function walls(out, detail) {
  const path = plan(detail), sides = sidesOf(path);
  sides.forEach((F, i) => {
    const kind = path[i][2], l = F.length, m = l / 2, tl = TALL[kind];
    const holes = detail < 2 ? [] : tl ? [tallHole(tl(l), false, detail)] : kind === 'apse' ? [tallHole(m, true, detail)] : kind === 'bay' ? pairHoles(m) : kind === 'narthex' ? [...pairHoles(m - 1.95), ...pairHoles(m + 1.95)]
      : kind === 'tower' ? portalHoles(m, 1.16) : kind === 'porch' ? portalHoles(m, 1) : kind === 'turret' ? [{ u: m, y: 7.6, w: 0.5, h: 1.16, head: 'round', depth: 0.1, back: SHADE, backSlot: 'plaster' }].filter(() => detail > 2) : [];
    wall(out, detail, 'plaster', F, [0, l], FOOT, CORN + 0.1, holes, WHITE, { barSlot: 'paint', n: pick(detail, 0, 0, tl ? 3 : 2, 6) });
    if (tl) { tall(out, detail, F, tl(l)); row(out, detail, F, tl(l) - 1.6, tl(l) + 1.6, 8.24, 8.82, 7); }
    if (kind === 'apse') { tall(out, detail, F, m, true); row(out, detail, F, m - 1.05, m + 1.05, 8.5, 9.06, 5); }
    if (kind === 'bay') { if (detail < 2 && detail > 0) lights(out, F, m); pair(out, detail, F, m); row(out, detail, F, m - 1.72, m + 1.72, 8.24, 8.86, 7); }
    if (kind === 'narthex') { for (const s of [-1.95, 1.95]) { if (detail < 2 && detail > 0) lights(out, F, m + s); if (detail) pair(out, detail, F, m + s); } row(out, detail, F, 0.35, l - 0.35, 8.24, 8.86, 16); }
    if (kind === 'tower') portal(out, detail, F, m, 1.16, rgb('b3a792'));
    if (kind === 'porch') portal(out, detail, F, m, 1, GOLD);
    if (kind === 'turret' && detail > 1) { hood(out, detail < 3 ? 1 : 3, F, { u: m, y: 8.5, a: 0.25, b: 0.4, top: 8.95, foot: 8.32, d: 0.07, tip: 0.98 }); fbox(out, 'stone', F, m - 0.36, m + 0.36, 7.36, 7.6, 0, 0.09, STONE, { bottom: true }); }
  });
  // Dark stone: plinth, sill and string courses between the openings, and the main cornice.
  const doors = (kind, l) => (kind === 'tower' || kind === 'porch' ? [[l / 2 - 1.2, l / 2 + 1.2]] : []);
  if (detail < 1) course(out, 'stone', path, [[0.06, FOOT], [0.06, 1.65]], PLINTH);
  else for (const run of runs(path, doors)) {
    course(out, 'stone', run, pick(detail, [], [[0.12, FOOT], [0.12, 1.65], [0, 1.68]], [[0.22, FOOT], [0.14, 1.6], [0, 1.66]], [[0.12, 0.7], [0.12, 1.55], [0, 1.66]]), PLINTH, { closed: false, ends: true });
    if (detail > 2) course(out, 'stone', run, [[0.24, FOOT], [0.24, 0.82], [0.1, 0.94]], PLINTH, { closed: false, ends: true });
  }
  if (detail > 0) {
    const sill = (kind, l) => (kind === 'bay' ? [l < 4 ? [0, l] : [l / 2 - 1.66, l / 2 + 1.66]] : kind === 'narthex' ? [[l / 2 - 3.61, l / 2 + 3.61]] : kind === 'tower' || kind === 'porch' ? [[l / 2 - 1.22, l / 2 + 1.22]] : []);
    const line = (kind, l) => (kind === 'bay' || kind === 'narthex' ? [[0, l]] : kind === 'tower' ? [[l / 2 - 2.55, l / 2 + 2.55]] : kind === 'porch' ? [[l / 2 - 2.2, l / 2 + 2.2]] : kind === 'apse' ? [[l / 2 - 1.04, l / 2 + 1.04]] : TALL[kind] ? [[TALL[kind](l) - 1.58, TALL[kind](l) + 1.58]] : []);
    const P = (y, h, d) => (detail < 2 ? [[d * 0.6, y], [d * 0.6, y + h]] : detail < 3 ? [[d, y], [d, y + h - 0.05], [0, y + h]] : [[0, y], [d, y + 0.06], [d, y + h - 0.08], [0, y + h]]);
    for (const run of runs(path, sill)) course(out, 'stone', run, P(2.7, 0.27, 0.15), STONE, { closed: false, ends: detail > 1 });
    for (const run of runs(path, line)) course(out, 'stone', run, P(5.7, 0.2, 0.1), STONE, { closed: false, ends: detail > 1 });
  }
  course(out, 'stone', path, pick(detail, [[0.1, CORN], [0.42, 10.2]], [[0, CORN], [0.42, 9.8], [0.44, 10.14], [-0.3, 10.24]], [[0, CORN], [0.16, 9.56], [0.44, 9.82], [0.46, 10.14], [-0.3, 10.24]], [[0, CORN], [0.14, 9.4], [0.16, 9.56], [0.28, 9.62], [0.32, 9.78], [0.44, 9.84], [0.47, 10.14], [-0.3, 10.24]]), DARK);
}
/** The four lights of a bay laid on the wall, for the district level. */
function lights(out, F, u) {
  for (const s of [-0.69, 0.69]) { flat(out, 'glass', F, u + s - 0.36, u + s + 0.36, 5.34, 6.95, 0.12, GLASS); flat(out, 'glass', F, u + s - 0.36, u + s + 0.36, 1.72, 3.3, 0.06, GLASS); }
}

/** The arms over the cornice: parapet, gables with their copings and crosses, roofs, dormers, blocks in the corners. */
const CROSS_KINDS = RING.map((p, i) => [i, p]).filter(([i]) => i > 17 && ![24, 25, 45, 46, 34, 35, 36, 37].includes(i) && i < 54).map(([, [x, z]]) => [x, z]);
function arms(out, detail) {
  const ring = detail < 1 ? PLAIN.filter(([x, z]) => z < 14 && Math.abs(x - 2.5) < 15.6 && z > -17 && !(z === -16.95 && Math.abs(x - 2.45) < 4) && !(Math.abs(x - 2.5) > 15 && z > -9 && z < 6)).map(([x, z]) => [x, z]) : CROSS_KINDS.filter(([x, z]) => !(z === -16.95 && Math.abs(x - 2.45) < 4) && !(Math.abs(x - 2.5) > 15 && z > -9 && z < 6));
  const inner = shifted(ring, -0.06, true);
  course(out, 'plaster', inner, [[0, 10.14], [0, detail < 1 ? COPE : 10.98]], WHITE);
  course(out, 'stone', inner, detail < 1 ? [] : detail < 2 ? [[0, 10.96], [0.12, COPE], [-0.45, COPE]] : [[0, 10.94], [0.12, 11.0], [0.12, 11.14], [0, COPE], [-0.5, COPE], [-0.5, 10.9]], DARK);
  const lid = 11.1;
  for (const [x0, z0, x1, z1] of [[-12.5, -9.6, 17.5, 6], [-5.8, -16.7, 10.9, -9.6], [-6, 6, 10.8, 13.4]]) quad4(out, 'lead', [x0, lid, z1], [x1, lid, z1], [x1, lid, z0], [x0, lid, z0], ROOF);
  // Gable of each arm: [centre of its foot, along, half width, length back to the core].
  const list = [[[-12.62, -1.62], [0, 1], 7.55, 5.4, true], [[17.6, -1.62], [0, -1], 7.55, 5.4, true], [[2.5, -16.78], [-1, 0], 7.95, 5.7, false], [[2.4, 13.42], [1, 0], 7.95, 6.2, false]];
  for (const [o, along, w, back, green] of list) gable(out, detail, facade(o, along), w, back, green);
  // Dormers over the side walls of the arms, and the blocks over the re-entrant turrets.
  const sides = [[[-10.3, -9.87], [-1, 0]], [[-10.35, 6.23], [1, 0]], [[15.2, 6.2], [1, 0]], [[15.2, -9.7], [-1, 0]], [[-6, -13.8], [0, 1]], [[11.1, -13.9], [0, -1]], [[-6.2, 10.6], [0, 1]], [[11, 10.6], [0, -1]]];
  for (const [o, along] of sides) dormer(out, detail, facade(o, along));
  if (detail < 1) return;
  for (const [x, z, sx, sz] of [[-6.3, 6.33, -1, 1], [11.1, 6.3, 1, 1], [11.2, -9.8, 1, -1], [-6.1, -9.97, -1, -1]]) block(out, detail, x, z, sx, sz);
}
function gable(out, detail, F, w, back, porch) {
  const s = w - 0.6, y0 = COPE - 0.05, line = [[-w, y0], [-s, 13.45], [0, 15.72], [s, 13.45], [w, y0]];
  shape(out, 'plaster', F, line, 0, WHITE);
  // Roof behind it, a little lower than the coping.
  const low = line.map(([u, y]) => (detail < 1 ? [u, y + 0.2] : [u * 0.985, y - (y > y0 ? 0.28 : 0)]));
  for (let i = 0; i < 4; i++) quad4(out, 'lead', F.P(...low[i], detail < 1 ? 0.2 : -0.4), F.P(...low[i + 1], detail < 1 ? 0.2 : -0.4), F.P(...low[i + 1], -back), F.P(...low[i], -back), ROOF);
  // Coping: dark moulding under a pale lead cap.
  const up = line.map(([u, y], i) => (i === 0 || i === 4 ? [u + Math.sign(u) * 0.22, y] : i === 2 ? [u, y + 0.24] : [u + Math.sign(u) * 0.15, y + 0.2]));
  for (let i = 0; i < 4; i++) {
    const [a, b, c, d] = [line[i], line[i + 1], up[i + 1], up[i]];
    quad4(out, 'lead', F.P(...a, 0.2), F.P(...b, 0.2), F.P(...c, 0.2), F.P(...d, 0.2), LEAD);
    if (detail < 1) continue;
    quad4(out, 'lead', F.P(...d, 0.2), F.P(...c, 0.2), F.P(...c, -0.5), F.P(...d, -0.5), LEAD);
    quad4(out, 'stone', F.P(...a, 0), F.P(...b, 0), F.P(...b, 0.2), F.P(...a, 0.2), DARK);
    quad4(out, 'lead', F.P(...b, -0.5), F.P(...a, -0.5), F.P(...d, -0.5), F.P(...c, -0.5), LEAD);
    if (detail > 1) { const m = ([u, y]) => [u * 0.985, y - 0.16 - (y > 12 ? 0.02 : -0.16)]; quad4(out, 'stone', F.P(...m(a), 0.06), F.P(...m(b), 0.06), F.P(...b, 0.06), F.P(...a, 0.06), DARK); }
  }
  const K = (u0, u1, a, b, d) => fbox(out, 'stone', F, u0, u1, a, b, -0.15 - d, -0.15 + d, DARK, { bottom: detail > 1 }), t = detail < 1 ? 0.13 : 0.09;
  if (detail < 1) { for (const e of [1, -1]) { const p = [F.P(-0.16, 15.7, -0.1), F.P(0.16, 15.7, -0.1), F.P(0.16, 17.2, -0.1), F.P(-0.16, 17.2, -0.1)]; quad4(out, 'stone', ...(e > 0 ? p : p.reverse()), DARK); } return; }
  K(-t, t, 15.75, 17.25, t); K(-0.42, 0.42, 16.62, 16.62 + 2 * t, t);
  if (detail > 1) K(-0.3, 0.3, 15.75, 16.02, 0.24);
  if (porch && detail > 2) {
    // The chi-rho over the porch.
    const y = 14.75;
    for (const a of [0, 1.05, -1.05, Math.PI / 2]) { const [c, q] = [Math.cos(a), Math.sin(a)], k = 0.36, e = 0.045; quad4(out, 'stone', F.P(-q * k - c * e, y - c * k + q * e, 0.05), F.P(-q * k + c * e, y - c * k - q * e, 0.05), F.P(q * k + c * e, y + c * k - q * e, 0.05), F.P(q * k - c * e, y + c * k + q * e, 0.05), STONE); }
    fbox(out, 'stone', F, 0, 0.2, y + 0.18, y + 0.36, 0.01, 0.06, STONE);
  }
}
/** Ogee gablet with two lights and a round one, its roof running back to the core. */
function dormer(out, detail, F) {
  const w = 1.24, b = 1.42, y = 12.95, top = 14.62, y0 = 11.05, back = -3.4, n = pick(detail, 1, 3, 4, 7);
  const half = []; for (let i = 0; i <= n; i++) { const t = (i / n) * (Math.PI / 2), T = 0.95; if (t <= T) half.push([b * Math.cos(t), y + b * Math.sin(t) * 0.92]); else { const s = (t - T) / (Math.PI / 2 - T), p = [b * Math.cos(T), y + b * Math.sin(T) * 0.92]; half.push([p[0] * (1 - s) * (1 - 0.3 * s), p[1] + (top - p[1]) * (0.7 * s + 0.3 * s * s)]); } }
  const ring = [...half.map(([p, q]) => [-p, q]), ...half.slice(0, -1).reverse()];
  shape(out, 'stone', F, [[-w, y0], ...ring.map(([p, q]) => [p * (w / b), q - 0.08]), [w, y0]], 0, STONE);
  for (let i = 0; i + 1 < ring.length; i++) { quad4(out, 'copper', F.P(...ring[i], 0.14), F.P(...ring[i + 1], 0.14), F.P(...ring[i + 1], back), F.P(...ring[i], back), COPPER); if (detail > 1) { const g = ([p, q]) => [p * 0.87, q - 0.1]; quad4(out, 'copper', F.P(...g(ring[i]), 0.14), F.P(...g(ring[i + 1]), 0.14), F.P(...ring[i + 1], 0.14), F.P(...ring[i], 0.14), RIB); quad4(out, 'copper', F.P(...g(ring[i]), -0.02), F.P(...g(ring[i + 1]), -0.02), F.P(...g(ring[i + 1]), 0.14), F.P(...g(ring[i]), 0.14), DARK); } }
  if (detail > 0) for (const s of [-1, 1]) { const p = [F.P(s * w, y0, 0), F.P(s * w, y0, back), F.P(s * w, y + 0.02, back), F.P(s * w, y + 0.02, 0)]; quad4(out, 'stone', ...(s < 0 ? p.reverse() : p), STONE); if (detail > 1) { const q = [F.P(s * w, y, 0.14), F.P(s * b, y, 0.14), F.P(s * b, y, back), F.P(s * w, y, back)]; quad4(out, 'stone', ...(s < 0 ? q : q.reverse()), DARK); } }
  if (detail < 1) return;
  for (const s of [-1, 1]) shape(out, 'glass', F, outline({ u: s * 0.46, y: 11.5, w: 0.62, h: 1.5, head: 'round' }, pick(detail, 0, 0, 3, 5)), 0.02, GLASS);
  if (detail < 2) return;
  const o = Array.from({ length: 8 }, (_, i) => [0.24 * Math.sin((i / 8) * TAU), 13.42 + 0.24 * Math.cos((i / 8) * TAU)]);
  shape(out, 'glass', F, o, 0.02, GLASS);
  if (detail > 2) for (const s of [-1, 1]) hood(out, detail, F, { u: s * 0.46, y: 12.69, a: 0.32, b: 0.43, top: 13.12, foot: 12.6, d: 0.07, tip: 0.98, color: mix(STONE, WHITE, 0.12) });
  fbox(out, 'stone', F, -0.1, 0.1, 11.45, 12.7, 0, 0.12, STONE);
}
/** White block with a stone cross over a re-entrant turret, under a small copper gable that runs back to the core. */
function block(out, detail, x, z, sx, sz) {
  const pts = [[x, z + sz * 1.6], [x + sx * 0.33, z + sz * 1.6], [x + sx * 1.6, z + sz * 0.33], [x + sx * 1.6, z]], path = sx * sz < 0 ? pts.slice().reverse() : pts, P = shifted(path, -0.12);
  course(out, 'plaster', P, [[0, 11.0], [0, 12.95]], WHITE, { closed: false });
  course(out, 'stone', P, detail < 2 ? [[0, 12.9], [0.34, 13.15], [0.34, 13.45]] : [[0, 12.88], [0.1, 12.95], [0.14, 13.1], [0.34, 13.22], [0.36, 13.45]], DARK, { closed: false });
  const E = shifted(P, 0.36), f = [(E[1][0] + E[2][0]) / 2, (E[1][1] + E[2][1]) / 2], c = [x - sx * 1.6, z - sz * 1.6], V = ([a, b], y) => [a, y, b];
  tri(out, 'copper', V(E[1], 13.45), V(E[2], 13.45), V(f, 14.5), mix(COPPER, DARK, 0.35));
  for (const t of [[V(E[0], 13.45), V(E[1], 13.45), V(f, 14.5)], [V(E[0], 13.45), V(f, 14.5), V(c, 14.6)], [V(E[2], 13.45), V(E[3], 13.45), V(c, 14.6)], [V(E[2], 13.45), V(c, 14.6), V(f, 14.5)]]) tri(out, 'copper', ...t, COPPER);
  if (detail < 2) return;
  const F = wallFace(P[1], P[2]), m = F.length / 2, b = (u0, u1, y0, y1) => fbox(out, 'stone', F, m + u0, m + u1, y0, y1, 0, 0.07, STONE);
  b(-0.13, 0.13, 11.55, 12.82); b(-0.37, 0.37, 12.32, 12.56); b(-0.3, 0.3, 11.5, 11.68); b(-0.21, 0.21, 11.68, 11.82);
}

/** Upper part of a porch: the row of small arches, and the copper vault leaning on the gable. */
function vault(out, detail, o, along, w) {
  const F = facade(o, along), top = 11.4, deep = 1.95;
  const box = [[-w, -deep], [-w, 0], [w, 0], [w, -deep]].map(([u, d]) => { const [x, , z] = F.P(u, 0, d); return [x, z]; });
  course(out, 'plaster', box, [[-0.04, 10.18], [-0.04, 11.2]], WHITE, { closed: false });
  course(out, 'stone', box, detail < 1 ? [[0.1, 11.1], [0.1, top]] : [[-0.04, 11.14], [0.16, 11.2], [0.16, top], [-0.3, top + 0.04]], DARK, { closed: false });
  const G = { P: (u, y, d) => F.P(u, y, d - 0.04) };
  row(out, detail, G, -w, w, 10.26, 11.14, 9, { d: 0.16, pier: 0.3, point: 0.14 });
  if (detail > 1) for (const s of [-1, 1]) row(out, detail, sideFace(F, s, w, deep), 0.1, deep, 10.26, 11.14, 3, { d: 0.12, pier: 0.3, point: 0.14 });
  quad4(out, 'lead', F.P(-w, top, 0), F.P(w, top, 0), F.P(w, top, -deep), F.P(-w, top, -deep), ROOF);
  // Three curved faces with a flared foot; the ribs of the front run straight up.
  const k = pick(detail, 2, 3, 5, 9), a0 = w - 0.18, lev = detail < 1 ? [[1, top]] : [[1, top + 0.02], [0.93, top + 0.24]];
  for (let i = 1; i <= k; i++) { const t = (i / k) * (Math.PI / 2); lev.push([0.93 * Math.cos(t) + 0.02, top + 0.24 + 2.42 * Math.sin(t)]); }
  const at = ([q]) => [a0 * q, -deep + 0.12 + (deep - 0.3) * Math.min(1, q + 0.02)];
  for (let i = 0; i + 1 < lev.length; i++) {
    const [a, b] = at(lev[i]), [c, d] = at(lev[i + 1]), y = lev[i][1], Y = lev[i + 1][1];
    quad4(out, 'copper', F.P(-a, y, b), F.P(a, y, b), F.P(c, Y, d), F.P(-c, Y, d), COPPER);
    quad4(out, 'copper', F.P(a, y, b), F.P(a, y, -deep), F.P(c, Y, -deep), F.P(c, Y, d), COPPER);
    quad4(out, 'copper', F.P(-a, y, -deep), F.P(-a, y, b), F.P(-c, Y, d), F.P(-c, Y, -deep), COPPER);
  }
  if (detail > 1) for (let j = -5; j <= 5; j++) {
    const u = (j / 5.4) * a0;
    for (let i = 0; i + 1 < lev.length; i++) {
      const [a, b] = at(lev[i]), [c, d] = at(lev[i + 1]); if (Math.abs(u) > a) break;
      const s = Math.abs(u) > c ? (a - Math.abs(u)) / (a - c) : 1, y = lev[i][1], Y = y + (lev[i + 1][1] - y) * s, e = b + (d - b) * s, r = 0.045;
      quad4(out, 'copper', F.P(u - r, y, b + 0.05), F.P(u + r, y, b + 0.05), F.P(u + r, Y + 0.02, e + 0.05), F.P(u - r, Y + 0.02, e + 0.05), RIB);
      if (s < 1) break;
    }
  }
  if (detail > 1) { const [x, , z] = F.P(0, 0, -deep + 0.2); turned(out, 'copper', [x, z], [[13.95, 0.22], [14.2, 0.12], [14.32, 0.14], [14.5, 0]], 6, COPPER); }
}
/** Side of a porch as a facade, u from the wall outwards on its left side and inwards on its right one. */
const sideFace = (F, s, w, deep) => ({ P: (u, y, d) => (s < 0 ? F.P(-w - d + 0.04, y, -deep + u - 0.04) : F.P(w + d - 0.04, y, -u + 0.04)) });

/** Core with cut corners, octagon, drum and dome. */
function middle(out, detail) {
  const a = 9.3, stage = cut(C, a, 2), oct = ngon(C, 8.7, 8);
  course(out, 'plaster', stage, [[0, 11.0], [0, 16.35]], WHITE);
  course(out, 'stone', stage, detail < 1 ? [[0.1, 16.1], [0.38, 16.65]] : detail < 2 ? [[0, 16.2], [0.36, 16.4], [0.36, 16.65]] : [[0, 16.15], [0.12, 16.2], [0.16, 16.36], [0.34, 16.42], [0.36, 16.65]], DARK);
  const edge = shifted(stage, 0.4, true), O = (i, y) => [oct[i][0], y, oct[i][1]], E = (i) => [edge[i][0], 16.66, edge[i][1]];
  // Skirt roof: low over the four sides, rising against the slanting sides of the octagon.
  for (let k = 0; k < 4; k++) {
    const i = k * 2, j = (i + 1) % 8, n = (i + 2) % 8, m = [(oct[j][0] + oct[n][0]) / 2, 18.0, (oct[j][1] + oct[n][1]) / 2];
    quad4(out, 'lead', E(i), E(j), O(j, 17.2), O(i, 17.2), ROOF);
    tri(out, 'lead', E(j), E(n), m, ROOF); tri(out, 'lead', E(j), m, O(j, 17.2), ROOF); tri(out, 'lead', E(n), O(n, 17.2), m, ROOF);
  }
  course(out, 'plaster', oct, [[0, 16.6], [0, 19.35]], WHITE);
  course(out, 'stone', oct, detail < 1 ? [[0.1, 18.95], [0.4, 19.86]] : [[0, 19.28], [0.32, 19.34], [0.4, 19.6], [0.4, 19.86]], DARK);
  course(out, 'lead', shifted(oct, 0.4, true), [[0, 19.86], [-1.2, 20.2]], LEAD);
  if (detail > 0) for (const F of sidesOf(oct)) { if (detail < 2) flat(out, 'stone', F, 0, F.length, 19.0, 19.3, 0.05, DARK); else for (let i = 0; i < 9; i++) { const u = (F.length * (i + 0.5)) / 9; fbox(out, 'stone', F, u - 0.13, u + 0.13, 18.86, 19.3, 0, 0.26, STONE, { bottom: true }); } }
  drum(out, detail);
}
function drum(out, detail) {
  const N = 16, A = 8.42, sides = sidesOf(ngon(C, A, N)), n = pick(detail, 1, 1, 2, 6), val = 22.7, crown = 24.06;
  const bell = (y) => 8.3 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 22.4) / 10.1, 2)));
  const depth = 0.12, rim = crown + 0.1;
  sides.forEach((F) => {
    const l = F.length, m = l / 2, R = 1.44, spring = crown - R;
    // Scalloped top: a round arch between two valleys.
    const arc = Array.from({ length: 2 * n + 1 }, (_, k) => { const t = (k / (2 * n)) * Math.PI; return [m - R * Math.cos(t), spring + R * Math.sin(t)]; }), line = [[0, val - 0.05], ...arc, [l, val - 0.05]];
    const win = { u: m, y: 20.42, w: 0.92, h: 2.32, head: 'round', depth: 0.22, back: GLASS, cheek: STONE };
    if (detail < 1) { flat(out, 'stone', F, 0, l, 19.9, 23.4, 0, STONE); return flat(out, 'glass', F, m - 0.46, m + 0.46, 20.42, 22.6, 0.05, GLASS); }
    if (detail < 2) {
      wall(out, detail, 'stone', F, [0, l], 19.9, line, [], STONE);
      shape(out, 'glass', F, outline(win, 1), 0.04, GLASS);
    } else {
      const G = (d) => ({ P: (u, y, e) => F.P(u, y, e - d) });
      wall(out, detail, 'stone', F, [0, l], 19.9, line, [{ u: m, y: 20.42, w: 2.0, h: 3.05, head: 'round', depth: detail > 2 ? depth : 0.2, back: detail > 2 ? undefined : DARK, backSlot: 'stone' }], STONE, { n });
      if (detail > 2) wall(out, detail, 'stone', G(depth), [m - 1, m + 1], 20.42, 23.48, [{ u: m, y: 20.42, w: 1.44, h: 2.68, head: 'round', depth }], DARK, { n });
      if (detail > 2) wall(out, detail, 'stone', G(depth * 2), [m - 0.72, m + 0.72], 20.42, 23.11, [win], STONE, { n });
      else shape(out, 'glass', G(0.2), outline(win, 2), 0.03, GLASS);
      if (detail > 2) for (const q of [20.85, 21.6, 22.3]) { const o = Array.from({ length: 8 }, (_, k) => [m + 0.3 * Math.sin((k / 8) * TAU), q + 0.3 * Math.cos((k / 8) * TAU)]); shape(out, 'glass', { P: (u, y, d) => F.P(u, y, d - 0.46) }, o, 0.02, PANE); }
    }
    // Copper from the scalloped edge in to the dome.
    const ctr = F.P(m, 0, 0), dir = [ctr[0] - C[0], ctr[2] - C[1]], len = Math.hypot(...dir), into = (u, y) => { const p = F.P(u, y, 0), q = [p[0] - C[0], p[2] - C[1]], r = Math.hypot(...q), t = (bell(rim) - 0.02) / r; return [C[0] + q[0] * t, y > 24 ? rim : rim - 0.05, C[1] + q[1] * t]; };
    for (let k = 0; k + 1 < line.length; k++) {
      const [p, q] = [line[k], line[k + 1]];
      if (len > 0) { tri(out, 'copper', F.P(...p, 0.1), F.P(...q, 0.1), into(...q), COPPER); tri(out, 'copper', F.P(...p, 0.1), into(...q), into(...p), COPPER); }
      if (detail > 1) { quad4(out, 'copper', F.P(p[0], p[1] - 0.12, 0.1), F.P(q[0], q[1] - 0.12, 0.1), F.P(...q, 0.1), F.P(...p, 0.1), RIB); if (detail > 2) quad4(out, 'copper', F.P(p[0], p[1] - 0.12, 0), F.P(q[0], q[1] - 0.12, 0), F.P(q[0], q[1] - 0.12, 0.1), F.P(p[0], p[1] - 0.12, 0.1), DARK); }
    }
    if (detail > 2) { const [x, , z] = F.P(0, 0, 0), e = [(x - C[0]) / 8.6, (z - C[1]) / 8.6]; turned(out, 'copper', [x + e[0] * 0.1, z + e[1] * 0.1], [[22.3, 0.03], [22.55, 0.14], [22.95, 0.17], [23.15, 0.06]], 6, COPPER); }
  });
  const k = pick(detail, 3, 4, 5, 12), t0 = detail < 1 ? 0.1 : Math.asin((rim - 0.08 - 22.4) / 10.1), dome = Array.from({ length: k + 1 }, (_, i) => { const t = t0 + (i / k) * (Math.PI / 2 - 0.075 - t0); return [22.4 + 10.1 * Math.sin(t), 8.3 * Math.cos(t)]; });
  turned(out, 'copper', C, dome, pick(detail, 12, 20, 24, 64), COPPER);
  ribs(out, detail, C, dome, pick(detail, 0, 0, 24, 64), 0.09);
  finial(out, detail);
}
/** Ribs of a dome: standing seams close up, flat strips from the street. */
function ribs(out, detail, c, rows, n, w) {
  if (detail > 2) return seams(out, 'copper', c, rows, n, w, w, RIB);
  for (let i = 0; i < n; i++) {
    const t = ((i + 0.5) / n) * TAU, F = facade(c, [Math.cos(t), -Math.sin(t)]);
    for (let j = 0; j + 1 < rows.length; j++) { const [p, q] = [rows[j], rows[j + 1]], k = Math.min(w, q[1] * 0.2); quad4(out, 'copper', F.P(-w, p[0], p[1] + 0.04), F.P(w, p[0], p[1] + 0.04), F.P(k, q[0] + 0.03, q[1] + 0.04), F.P(-k, q[0] + 0.03, q[1] + 0.04), RIB); }
  }
}
function finial(out, detail) {
  const n = pick(detail, 4, 6, 8, 16);
  if (detail < 1) turned(out, 'copper', C, [[32.2, 0.8], [34.7, 1.05], [36.8, 0.05]], n, COPPER);
  else {
    turned(out, 'copper', C, [[32.3, 0.86], [32.95, 0.84], [33.05, 0.76], [33.85, 0.86], [33.95, 1.0], [34.1, 1.0]], 8, COPPER);
    turned(out, 'copper', C, detail < 2 ? [[34.05, 0.9], [34.6, 1.07], [35.3, 0.75], [35.6, 0.35], [36.9, 0.05]] : [[34.08, 0.88], [34.35, 1.03], [34.65, 1.07], [35.0, 0.98], [35.3, 0.72], [35.42, 0.5], [35.55, 0.5], [35.95, 0.26], [36.15, 0.16], [36.3, 0.22], [36.45, 0.12], [36.6, 0.22], [36.8, 0.12], [36.95, 0.05]], n, COPPER);
  }
  cross(out, detail, C, 36.6, 2.55, GILT, { slot: 'paint', bars: 3, along: [1, 0], t: pick(detail, 0.14, 0.12, 0.09, 0.08) });
}

/** The bell tower over the cornice: arches, white stage with hooded round windows, panelled stage, open belfry and dome. */
function tower(out, detail) {
  const c = TOWER, R = (d) => [[c[0] - TW - d, c[1] + TD + d], [c[0] + TW + d, c[1] + TD + d], [c[0] + TW + d, c[1] - TD - d], [c[0] - TW - d, c[1] - TD - d]], base = R(0);
  course(out, 'plaster', base, [[0, 9.9], [0, 16]], WHITE);
  if (detail > 0) course(out, 'stone', base, [[0, 11.52], [0.22, 11.58], [0.22, 11.68], [0, 11.8]], DARK);
  course(out, 'stone', base, detail < 2 ? [[0.05, 13.75], [0.38, 14.3], [0.05, 14.62]] : [[0, 13.75], [0.1, 13.82], [0.14, 13.98], [0.34, 14.12], [0.36, 14.36], [0.05, 14.62]], DARK);
  course(out, 'stone', base, detail < 2 ? [[0.05, 15.85], [0.48, 16.56]] : [[0, 15.85], [0.16, 15.92], [0.2, 16.12], [0.42, 16.26], [0.48, 16.56]], DARK);
  const cap = R(0.48), oct = ngon(c, 3.2, 8);
  quad4(out, 'lead', ...cap.map(([x, z]) => [x, 16.56, z]), ROOF);
  for (const F of sidesOf(base)) {
    const l = F.length, m = l / 2;
    row(out, detail, F, 0, l, 10.36, 11.5, 9, { d: 0.2, pier: 0.32, point: 0.16 });
    if (detail < 1) continue;
    // Hooded round window.
    hood(out, detail, F, { u: m, y: 12.55, a: 0.6, b: 0.94, top: 13.62, foot: 11.96, d: 0.24 });
    const g = pick(detail, 0, 6, 10, 14), ring = (r) => Array.from({ length: g }, (_, i) => [m + r * Math.sin((i / g) * TAU), 12.42 + r * Math.cos((i / g) * TAU)]);
    if (detail > 1) shape(out, 'plaster', F, ring(0.52), 0.02, SHADE);
    shape(out, 'glass', F, ring(0.3), 0.1, BLACK);
    if (detail < 2) continue;
    // Three sunk panels between slightly raised piers.
    for (const [u0, u1] of [[0.02, 1.32], [l - 1.32, l - 0.02]]) fbox(out, 'plaster', F, u0, u1, 14.6, 15.86, 0, 0.1, WHITE);
    for (const [u0, u1, d] of [[0.34, 1.02, 0.1], [1.85, l - 1.85, 0], [l - 1.02, l - 0.34, 0.1]]) { flat(out, 'plaster', F, u0, u1, 14.84, 15.62, d + 0.012, mix(SHADE, STONE, 0.25)); flat(out, 'plaster', F, u0 + 0.07, u1 - 0.0, 14.84, 15.54, d + 0.02, SHADE); }
  }
  belfry(out, detail, c, oct);
}
function belfry(out, detail, c, oct) {
  course(out, 'stone', shifted(oct, 0.14, true), detail < 2 ? [[0, 16.5], [-0.1, 18.27]] : [[0, 16.5], [0, 17.0], [-0.12, 17.1], [-0.14, 18.0], [-0.02, 18.05], [-0.04, 18.2], [-0.5, 18.3]], STONE);
  fan(out, 'stone', shifted(oct, -0.2, true).map(([x, z]) => [x, 18.27, z]), DARK);
  const spring = 21.95, crown = 24.0, posts = ngon(c, 2.62, 8), n = pick(detail, 0, 0, 3, 7);
  posts.forEach(([x, z]) => {
    if (detail < 2) turned(out, 'stone', [x, z], [[18.25, 0.44], [spring + 0.75, 0.44]], pick(detail, 3, 5, 6, 10), STONE);
    else turned(out, 'stone', [x, z], detail > 2 ? [[18.25, 0.5], [18.5, 0.5], [18.62, 0.42], [18.75, 0.4], [21.3, 0.35], [21.36, 0.42], [21.44, 0.36], [21.62, 0.42], [21.8, 0.6], [spring + 0.02, 0.62]] : [[18.25, 0.44], [21.4, 0.36], [21.8, 0.6], [spring + 0.02, 0.62]], pick(detail, 4, 5, 6, 10), STONE);
    if (detail > 1) { const q = [c[0] + (x - c[0]) * 0.83, c[1] + (z - c[1]) * 0.83]; turned(out, 'stone', q, [[18.25, 0.34], [spring + 0.05, 0.34]], 4, DARK); }
  });
  const rim = crown + 0.06, A = 2.98, outer = sidesOf(ngon(c, A, 8)), inner = sidesOf(ngon(c, A - 0.75, 8).reverse());
  const bell = (y) => 3.0 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 22.35) / 3.05, 2)));
  outer.forEach((F) => {
    if (detail < 1) { flat(out, 'stone', F, 0, F.length, spring + 0.7, rim - 0.4, 0, STONE); return; }
    const l = F.length, m = l / 2, r = l / 2 - 0.42, R = l / 2 - 0.1, s2 = crown - R, k = pick(detail, 2, 2, 3, 6);
    const line = [[0, spring + 0.75], ...Array.from({ length: 2 * k + 1 }, (_, i) => [m - R * Math.cos((i / (2 * k)) * Math.PI), s2 + R * Math.sin((i / (2 * k)) * Math.PI)]), [l, spring + 0.75]];
    if (detail < 2) { const o = outline({ u: m, y: spring, w: 2 * r, h: 1.6, head: 'round' }, 2); wall(out, detail, 'stone', F, [0, l], spring, line, [], STONE); shape(out, 'glass', F, o, 0.03, BLACK); }
    else {
      wall(out, detail, 'stone', F, [0, l], spring, line, [{ u: m, y: spring, w: 2 * r, h: 1.55, head: 'round', depth: 0.75, open: true, cheek: DARK }], STONE, { n });
      if (detail > 2) hood(out, detail, F, { u: m, y: spring + 1.55 - r, a: r, b: r + 0.2, top: spring + 1.76, foot: spring + 1.55 - r, d: 0.08, tip: 0.98, color: DARK });
      flat(out, 'stone', { P: (u, y, d) => F.P(u, spring, -y) }, 0, 0.42, 0, 0.75, 0, DARK); flat(out, 'stone', { P: (u, y, d) => F.P(u, spring, -y) }, l - 0.42, l, 0, 0.75, 0, DARK);
    }
    for (let i = 0; i + 1 < line.length; i++) {
      const [p, q] = [line[i], line[i + 1]], into = ([u, y]) => { const v = F.P(u, y, 0), w = [v[0] - c[0], v[2] - c[1]], t = (bell(rim) - 0.01) / Math.hypot(...w); return [c[0] + w[0] * t, rim, c[1] + w[1] * t]; };
      tri(out, 'copper', F.P(...p, 0.08), F.P(...q, 0.08), into(q), COPPER); tri(out, 'copper', F.P(...p, 0.08), into(q), into(p), COPPER);
      if (detail > 1) { quad4(out, 'copper', F.P(p[0], p[1] - 0.09, 0.08), F.P(q[0], q[1] - 0.09, 0.08), F.P(...q, 0.08), F.P(...p, 0.08), RIB); if (detail > 2) quad4(out, 'copper', F.P(p[0], p[1] - 0.09, 0), F.P(q[0], q[1] - 0.09, 0), F.P(q[0], q[1] - 0.09, 0.08), F.P(p[0], p[1] - 0.09, 0.08), DARK); }
    }
  });
  if (detail > 1) {
    // Inside of the arches, the dark ceiling and the bells.
    if (detail > 2) inner.forEach((F) => { const l = F.length, m = l / 2; wall(out, detail, 'stone', F, [0, l], spring, 23.75, [{ u: m, y: spring, w: Math.min(l - 0.1, 2 * (1.235 - 0.42)), h: 1.55, head: 'round', depth: 0.001, open: true }], DARK, { n }); });
    const ceiling = ngon(c, A - 0.7, 8).map(([x, z]) => [x, 23.72, z]); fan(out, 'stone', ceiling.reverse(), BLACK);
    for (const [dx, dz, r] of [[0, 0, 0.8], [1.15, 0.7, 0.45], [-1.1, -0.75, 0.45]].slice(0, detail > 2 ? 3 : 1)) turned(out, 'stone', [c[0] + dx, c[1] + dz], [[21.6 - r * 1.7, r], [21.6 - r * 1.35, r * 0.8], [21.6 - r * 0.5, r * 0.58], [21.6 - r * 0.1, r * 0.4], [21.6, 0.05]], pick(detail, 0, 0, 6, 12), rgb('4a4a3e'));
    fbox(out, 'stone', facade(c, [1, 0]), -2.2, 2.2, 21.6, 21.85, -0.14, 0.14, BLACK, { bottom: true });
  } else turned(out, 'stone', c, [[18.2, 1.5], [22.3, 1.5]], 5, BLACK);
  const k = pick(detail, 2, 3, 4, 8), t0 = detail < 1 ? 0.35 : Math.asin((rim - 0.05 - 22.35) / 3.05), dome = Array.from({ length: k + 1 }, (_, i) => { const t = t0 + (i / k) * (Math.PI / 2 - 0.12 - t0); return [22.35 + 3.05 * Math.sin(t), 3.0 * Math.cos(t)]; });
  turned(out, 'copper', c, dome, pick(detail, 8, 12, 16, 32), COPPER);
  ribs(out, detail, c, dome, pick(detail, 0, 0, 16, 32), 0.06);
  turned(out, 'copper', c, detail < 2 ? [[25.2, 0.42], [26.4, 0.45], [27.9, 0.05]] : [[25.28, 0.42], [25.4, 0.36], [26.2, 0.36], [26.35, 0.52], [26.5, 0.5], [26.75, 0.3], [27.25, 0.16], [27.4, 0.22], [27.55, 0.12], [28.0, 0.06]], pick(detail, 4, 6, 8, 12), COPPER);
  cross(out, detail, c, 27.7, 2.45, GILT, { slot: 'paint', bars: 3, along: [1, 0], t: pick(detail, 0.12, 0.1, 0.08, 0.07) });
}

/** Low roof of the narthex, caps of the turrets, the apse's half dome, canopy and steps. */
function rest(out, detail) {
  quad4(out, 'lead', [-6.2, 10.2, 23.15], [11, 10.2, 23.15], [11, 11.05, 13.5], [-6.2, 11.05, 13.5], ROOF);
  // The roof rises above the level cornice: close the wedge at each side.
  tri(out, 'lead', [11, 10.14, 23.15], [11, 10.14, 13.5], [11, 11.05, 13.5], ROOF);
  tri(out, 'lead', [-6.2, 10.14, 13.5], [-6.2, 10.14, 23.15], [-6.2, 11.05, 13.5], ROOF);
  if (detail > 0) for (const t of [T1, T2]) { const o = ngon(t, 1.25, 8); slope(out, 'lead', shifted(o, -0.12, true), 10.2, shifted(o, -0.95, true), 10.62, LEAD, { top: true }); }
  // Apse: parapet, coping and a ribbed half dome.
  const ap = [[5.85, -16.95], [4.05, -19.25], [0.95, -19.25], [-0.95, -16.95]], in1 = shifted(ap, -0.06);
  course(out, 'plaster', in1, [[0, 10.18], [0, 11.2]], WHITE, { closed: false });
  if (detail > 0) course(out, 'stone', in1, [[0, 10.94], [0.12, 11.04], [0.12, 11.16], [-0.5, 11.24]], DARK, { closed: false });
  fan(out, 'lead', [...ap].reverse().map(([x, z]) => [x, 11.2, z]).reverse(), APSE);
  const k = pick(detail, 2, 3, 4, 9), rows = [...(detail < 1 ? [] : [[11.2, 2.75]]), ...Array.from({ length: k + 1 }, (_, i) => { const t = (i / k) * (Math.PI / 2 - 0.06); return [(detail < 1 ? 11.2 : 11.5) + (detail < 1 ? 3.15 : 2.85) * Math.sin(t), (detail < 1 ? 2.7 : 2.55) * Math.cos(t)]; })], c = [2.45, -16.75];
  sector(out, 'lead', c, rows, Math.PI / 2, (3 * Math.PI) / 2, pick(detail, 3, 6, 8, 18), APSE);
  if (detail > 1) sectorSeams(out, 'copper', c, rows, Math.PI / 2, (3 * Math.PI) / 2, 11, 0.06, 0.08, mix(APSE, WHITE, 0.2));
  if (detail > 1) turned(out, 'stone', [2.45, -16.98], [[14.2, 0.16], [14.4, 0.07], [14.6, 0.12], [14.85, 0]], 6, DARK);
  if (detail > 0) steps(out, detail);
  if (detail > 0) canopy(out, detail);
}
function steps(out, detail) {
  const n = detail < 2 ? 1 : 5, top = 0.85;
  for (const [o, along, w, base] of [[[2.07, 24.92], [1, 0], 3.1, 1.75], [[-14.72, -1.55], [0, 1], 1.9, 0.5], [[19.72, -1.55], [0, -1], 1.9, 0.5]]) {
    const F = facade(o, along);
    for (let i = 0; i < n; i++) { const y = top - ((n - 1 - i) * top) / n, d = base + (n - 1 - i) * 0.34; fbox(out, 'stone', F, -w - (n - 1 - i) * 0.12, w + (n - 1 - i) * 0.12, i ? y - top / n - 0.02 : -0.6, y, -0.5, d, STEP); }
  }
}
/** Dark barrel canopy before the west door, on brackets, with an ogee front and a small cross. */
function canopy(out, detail) {
  const F = facade([2.07, 24.92], [1, 0]), r = 1.95, y = 3.45, deep = 1.85, n = pick(detail, 0, 6, 10, 18), P = (k, i, d) => { const t = (i / n) * Math.PI; return F.P(-k * Math.cos(t), y + k * Math.sin(t), d); };
  for (let i = 0; i < n; i++) {
    quad4(out, 'lead', P(r, i, deep), P(r, i + 1, deep), P(r, i + 1, 0), P(r, i, 0), DARK);
    quad4(out, 'plaster', P(r - 0.1, i + 1, deep), P(r - 0.1, i, deep), P(r - 0.1, i, 0), P(r - 0.1, i + 1, 0), SHADE);
    quad4(out, 'stone', P(r + 0.05, i, deep + 0.02), P(r - 0.22, i, deep + 0.02), P(r - 0.22, i + 1, deep + 0.02), P(r + 0.05, i + 1, deep + 0.02), BLACK);
  }
  if (detail < 2) return;
  const G = { P: (u, v, d) => F.P(u, v, d + deep) };
  hood(out, detail, G, { u: 0, y, a: r - 0.24, b: r + 0.08, top: y + r + 0.62, foot: y, d: 0.08, color: DARK, tip: 0.72 });
  for (const s of [-1, 1]) {
    fbox(out, 'stone', F, s < 0 ? -r - 0.4 : r - 0.12, s < 0 ? -r + 0.12 : r + 0.4, y - 0.18, y + 0.02, 0, deep + 0.12, DARK, { bottom: true });
    const u = s * (r - 0.02), q = [F.P(u, y - 0.18, 0), F.P(u, y - 1.05, 0), F.P(u, y - 0.18, deep * 0.45)]; for (const e of [-0.05, 0.05]) { const w = q.map((v) => [v[0] + e, v[1], v[2]]); tri(out, 'paint', ...(e < 0 ? w : [w[0], w[2], w[1]]), TEAL); } quad4(out, 'paint', ...[[q[1], -0.05], [q[1], 0.05], [q[2], 0.05], [q[2], -0.05]].map(([v, e]) => [v[0] + e, v[1], v[2]]), TEAL);
  }
  const [x, , z] = F.P(0, 0, deep + 0.05); cross(out, detail, [x, z], y + r + 0.55, 0.95, DARK, { slot: 'paint', bars: 1, along: [1, 0], t: 0.05 });
  if (detail > 2) for (let i = 1; i < 9; i++) { const d = (i / 9) * deep; for (let j = 0; j < n; j++) quad4(out, 'lead', P(r + 0.03, j, d + 0.03), P(r + 0.03, j + 1, d + 0.03), P(r + 0.03, j + 1, d - 0.03), P(r + 0.03, j, d - 0.03), BLACK); }
}
/** Rain pipes in the corners. */
function pipes(out, detail) {
  if (detail < 3) return;
  for (const [x, z] of [[-1.62, 23.38], [5.76, 23.38], [-12.94, -4.89], [-12.94, 1.79], [-12.94, -8.8], [17.91, 1.89], [17.91, -4.99], [-6.44, 13.6], [11.24, 13.6], [-8.02, -10.11], [-6.24, -11.72], [-8.02, 6.47], [-6.44, 8.07], [12.9, 6.44], [11.24, 8.02], [12.94, -9.94], [11.34, -11.54]]) { turned(out, 'paint', [x, z], [[-0.3, 0.07], [9.3, 0.07]], 6, BLACK); abox(out, 'paint', [x - 0.16, 9.0, z - 0.16], [x + 0.16, 9.4, z + 0.16], BLACK, { bottom: true }); }
}

function build(out, detail) {
  walls(out, detail);
  arms(out, detail);
  vault(out, detail, [-14.72, -1.55], [0, 1], 3.2);
  vault(out, detail, [19.72, -1.55], [0, -1], 3.3);
  middle(out, detail);
  tower(out, detail);
  rest(out, detail);
  pipes(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['plaster', 'stone', 'lead', 'copper', 'glass', 'paint'] });
export const buildSkyline = wrap((out) => build(out, 0), 1000);
export const buildDistrict = wrap((out) => build(out, 1), 4000);
export const buildStreet = wrap((out) => build(out, 2), 16000);
export const buildCloseup = wrap((out) => build(out, 3), 64000);
