/**
 * Fort McHenry in Baltimore: the five-pointed brick star of 1798 to 1803 whose flag inspired "The
 * Star-Spangled Banner" in 1814. Brick scarps with stone copings carry a turfed parapet round the
 * ramparts; inside stand the gatehouse with its bombproofs, four brick barracks and quarters with white
 * verandas, the round-roofed powder magazine and the tall flagstaff. The ravelin before the gate, the
 * turfed magazines of the outer battery, its big guns and the replica water battery belong to it.
 *
 * Frame (footprint.json): the origin lies in the parade ground, +X runs east and +Z south, Y 0 is the
 * leveled ground inside and outside the walls. Plan from OpenStreetMap; heights from photographs
 * (reference-observations.json). Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam, loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.95 },
  grass: { slot: 'foundation', graph: 'stucco', roughness: 1 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.8 },
  paint: { slot: 'trim', graph: 'plaster_lime', roughness: 0.85 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.45 },
};

const BRICK = rgb('b97f6a'),
  BRICK2 = rgb('b07662'),
  STONE = rgb('c9c1b0'),
  PAVE = rgb('b88b79');
const TURF = rgb('64825f'),
  TURF2 = rgb('5f7c5b'),
  TURF3 = rgb('698764');
const ROOF = rgb('bd6c5b'),
  WHITE = rgb('f2efe6'),
  PLANK = rgb('b3a288');
const GLASS = rgb('3f4a4e'),
  SHUTTER = rgb('3e5548'),
  DOOR = rgb('4a3a30'),
  IRON = rgb('34373a'),
  RED = rgb('b23a3f'),
  BLUE = rgb('2f3d66');

/** Scarp foot and breast-height wall of the five bastions, point by point, from the gate clockwise. */
const OUTER = [[42.4, -0.2], [55.9, -1.7], [72.5, 13.6], [52.3, 25], [38.9, 20.2], [14.4, 45.8], [21, 58.8], [11.8, 78.3], [-5.1, 63.4], [-4.5, 50.2], [-36.1, 35], [-44.7, 44.4], [-68.3, 41.3], [-59.5, 20.2], [-46.5, 17.2], [-44.6, -18.3], [-56.8, -24.4], [-60.9, -45.9], [-38.6, -44.6], [-31.2, -34.4], [4.1, -41.3], [5.9, -54.6], [26.2, -64.8], [31.8, -43.2], [23.5, -33.4]];
const INNER = [[38.9, 6.7], [53.6, 4.8], [62.2, 12.7], [51.6, 18.8], [36.8, 13.7], [7, 45.1], [14.1, 58.9], [9.3, 68.5], [0.5, 61.3], [0.9, 47.5], [-38.3, 27.9], [-47.7, 38.6], [-59.4, 36.6], [-55.4, 25.5], [-41.1, 22], [-39, -21.6], [-51.6, -28], [-54, -39.4], [-41.7, -38.6], [-33.4, -27.7], [8.9, -36.2], [11.3, -50.5], [22.2, -56], [25.1, -44.3], [16, -33.2]];
const PARADE = [[15, -20.6], [7.8, -31.4], [-28.2, -24], [-33.9, -17.5], [-36.4, 22.2], [-35.9, 23.4], [2.1, 41.7], [4.5, 40.9], [32.3, 11.7], [32.3, 9.9], [26.9, 0.8]];
const WALL = 3.9,
  CREST = 5.6,
  WALK = 4;

const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

function ramparts(out, L) {
  const outer = [[34.5, -13.9], ...OUTER, [31.4, -19.5]],
    inner = [[31.5, -5.5], ...INNER, [21.5, -23.6]];
  for (let i = 1; i < outer.length; i++) {
    const a = outer[i - 1],
      b = outer[i],
      p = inner[i - 1],
      q = inner[i];
    // Outer points run clockwise from above, so the wall faces out from b to a.
    const F = wallFace(b, a),
      w = Math.hypot(b[0] - a[0], b[1] - a[1]);
    quad4(out, 'brick', F.P(0, -1.6, 0), F.P(w, -1.6, 0), F.P(w, WALL, 0), F.P(0, WALL, 0), i % 2 ? BRICK : BRICK2);
    if (L > 0) fbox(out, 'paint', F, -0.1, w + 0.1, WALL - 0.02, WALL + 0.28, -0.6, 0.12, STONE, { bottom: true });
    if (L > 2) {
      fbox(out, 'brick', F, 0, w, 0.9, 1.05, 0, 0.06, BRICK2, { bottom: true });
      // Stone quoins at the corners.
      for (let k = 0; k < 7; k++) {
        const s = k % 2 ? 0.75 : 0.45;
        for (const [u0, u1] of [[0, s], [w - s, w]]) fbox(out, 'paint', F, u0, u1, k * 0.55 + 0.06, k * 0.55 + 0.5, 0, 0.07, STONE, { bottom: true });
      }
    }
    const A = [a[0], WALL + (L > 0 ? 0.2 : 0), a[1]],
      Q = [b[0], WALL + (L > 0 ? 0.2 : 0), b[1]],
      c0 = lerp(p, a, 0.22),
      c1 = lerp(q, b, 0.22),
      C = [c0[0], CREST, c0[1]],
      D = [c1[0], CREST, c1[1]],
      E = [p[0], CREST - 0.1, p[1]],
      G = [q[0], CREST - 0.1, q[1]];
    const turf = [TURF, TURF2, TURF3][i % 3];
    quad4(out, 'grass', Q, A, C, D, turf);
    quad4(out, 'grass', D, C, E, G, TURF3);
    quad4(out, 'brick', [p[0], 2.5, p[1]], [q[0], 2.5, q[1]], G, E, BRICK);
  }
  // Terreplein between the breast-height wall and the retaining wall of the parade.
  const ring = [[33.4, -2.8], ...INNER, [21.3, -24], ...PARADE];
  extrude(out, 'brick', outwardRing(ring), -1.2, WALK, BRICK2, { topSlot: 'grass', topColor: TURF2 });
  if (L > 1)
    for (let i = 1; i < PARADE.length; i++) {
      const F = wallFace(PARADE[i], PARADE[i - 1]),
        w = Math.hypot(PARADE[i][0] - PARADE[i - 1][0], PARADE[i][1] - PARADE[i - 1][1]);
      fbox(out, 'paint', { P: F.P, normal: F.normal }, 0, w, WALK, WALK + 0.25, -0.15, 0.45, STONE, { bottom: true });
    }
}

/** Gatehouse on the fort's axis: arched passage, taller middle, stepped bombproof wings. */
const GATE = facade([33.9, -17.4], [-0.486, -0.874]);
function gatehouse(out, L) {
  const F = GATE,
    end = -11.1,
    tall = 6.2,
    low = 4.9;
  for (const s of [-1, 1]) {
    const box = (u0, u1, y0, y1, d0, d1, color, slot = 'brick', bottom = false) => fbox(out, slot, F, Math.min(s * u0, s * u1), Math.max(s * u0, s * u1), y0, y1, d0, d1, color, { bottom });
    box(1.5, 2.95, -1.2, tall, end, 0, BRICK);
    box(2.95, 7.4, -1.2, low, end, -3.1, BRICK2);
    box(7.4, 12.4, -1.2, low, end, -5.9, BRICK);
    box(2.95, 7.6, low, low + 0.25, end - 0.2, -2.9, ROOF, 'roof', true);
    box(7.6, 12.6, low, low + 0.25, end - 0.2, -5.7, ROOF, 'roof', true);
    if (L > 0) {
      // Parade side: a door and two windows to each wing.
      for (const [u, w, y0, h, c] of [[4.4, 1.2, 0, 2.5, WHITE], [6.6, 1, 0.9, 1.7, GLASS], [8.8, 1.2, 0, 2.5, DOOR], [11, 1, 0.9, 1.7, GLASS]]) {
        box(u - w / 2, u + w / 2, y0, y0 + h, end - 0.12, end, c, c === WHITE ? 'paint' : 'dark', true);
        if (L > 1) box(u - w / 2 - 0.12, u + w / 2 + 0.12, y0 + h, y0 + h + 0.22, end - 0.16, end, STONE, 'paint', true);
      }
      box(8.9, 10.1, low, 6.1, -8.6, -7.6, BRICK2);
    }
  }
  const steps = L > 2 ? 12 : L > 1 ? 8 : 4,
    r = 1.5,
    ys = 2.1;
  fbox(out, 'brick', F, -1.5, 1.5, 4, tall, end, 0, BRICK, {});
  for (let i = 0; i < steps; i++) {
    const at = (k) => {
      const t = Math.PI * (1 - k / steps);
      return [Math.cos(t) * r, ys + Math.sin(t) * r];
    };
    const [a, b] = [at(i), at(i + 1)];
    quad4(out, 'brick', F.P(a[0], a[1], 0), F.P(b[0], b[1], 0), F.P(b[0], 4, 0), F.P(a[0], 4, 0), BRICK);
    quad4(out, 'brick', F.P(b[0], b[1], end), F.P(a[0], a[1], end), F.P(a[0], 4, end), F.P(b[0], 4, end), BRICK);
    quad4(out, 'brick', F.P(a[0], a[1], end), F.P(b[0], b[1], end), F.P(b[0], b[1], 0), F.P(a[0], a[1], 0), PAVE);
    if (L > 1)
      for (const [d0, d1] of [[0, 0.12], [end, end - 0.12]]) {
        const c = (p, k) => [p[0] * k, ys + (p[1] - ys) * k];
        const [m, n] = [c(a, 1.2), c(b, 1.2)];
        if (d1 > d0) quad4(out, 'paint', F.P(a[0], a[1], d1), F.P(b[0], b[1], d1), F.P(n[0], n[1], d1), F.P(m[0], m[1], d1), STONE);
        else quad4(out, 'paint', F.P(b[0], b[1], d1), F.P(a[0], a[1], d1), F.P(m[0], m[1], d1), F.P(n[0], n[1], d1), STONE);
      }
  }
  fbox(out, 'roof', F, -3.15, 3.15, tall, tall + 0.25, end - 0.2, 0.2, ROOF, { bottom: true });
  if (L < 1) return;
  // Three white panels over the arch, stone posts beside it.
  for (const [u0, u1] of [[-2.35, -0.95], [-0.7, 0.7], [0.95, 2.35]])
    for (const [d0, d1] of [[0, 0.1], [end - 0.1, end]]) fbox(out, 'paint', F, u0, u1, 4.85, 5.65, d0, d1, WHITE, { bottom: true });
  for (const s of [-1, 1]) for (const [d0, d1] of [[0, 0.16], [end - 0.16, end]]) fbox(out, 'paint', F, s * 1.68 - 0.18, s * 1.68 + 0.18, 0, 2.2, d0, d1, STONE, {});
}

/**
 * Two-storey brick quarters: `a`-`b` is the brick front toward the parade. White veranda of `deep`
 * metres on two levels, low red roof falling away from the parade, chimneys at the back.
 */
function quarters(out, L, a, b, depth, bays, { deep = 2.2, chimneys = 2 } = {}) {
  const F = wallFace(a, b),
    w = Math.hypot(b[0] - a[0], b[1] - a[1]),
    hi = 7.9,
    lo = 6.7;
  fbox(out, 'brick', F, 0, w, -1.2, lo, -depth, 0, BRICK, {});
  for (const [u, s] of [[0, -1], [w, 1]]) {
    const t = [F.P(u, lo, -depth), F.P(u, lo, 0), F.P(u, hi, 0)];
    if (s > 0) tri(out, 'brick', t[1], t[0], t[2], BRICK);
    else tri(out, 'brick', t[0], t[1], t[2], BRICK);
  }
  quad4(out, 'brick', F.P(0, lo, 0), F.P(w, lo, 0), F.P(w, hi, 0), F.P(0, hi, 0), BRICK);
  const slab = (u0, u1, y0, d0, y1, d1, th, color, slot) => {
    const p = [F.P(u0, y0, d0), F.P(u1, y0, d0), F.P(u1, y1, d1), F.P(u0, y1, d1)],
      q = p.map(([x, y, z]) => [x, y - th, z]);
    quad4(out, slot, p[0], p[1], p[2], p[3], color);
    quad4(out, slot, q[3], q[2], q[1], q[0], color);
    for (let i = 0; i < 4; i++) quad4(out, slot, q[i], q[(i + 1) % 4], p[(i + 1) % 4], p[i], color);
  };
  slab(-0.25, w + 0.25, hi + 0.22, 0.25, lo + 0.17, -depth - 0.3, 0.2, ROOF, 'roof');
  // Veranda.
  slab(-0.1, w + 0.1, 5.75, deep + 0.3, 6.45, 0, 0.18, ROOF, 'roof');
  if (L > 0) fbox(out, 'paint', F, 0, w, 3.05, 3.35, 0, deep, WHITE, { bottom: true });
  if (L > 0) fbox(out, 'paint', F, 0, w, 5.45, 5.68, deep - 0.25, deep, WHITE, { bottom: true });
  if (L < 1) return;
  const posts = L > 1 ? bays : Math.max(2, Math.round(bays / 3));
  for (let i = 0; i <= posts; i++) {
    const u = Math.min(w - 0.12, Math.max(0.12, (w * i) / posts)),
      r = L > 1 ? 0.11 : 0.18;
    fbox(out, 'paint', F, u - r, u + r, -0.3, 5.5, deep - 2 * r, deep, WHITE, {});
  }
  if (L > 0) fbox(out, 'paint', F, 0, w, 4.2, 4.32, deep - 0.18, deep - 0.06, WHITE, { bottom: true });
  if (L < 2) fbox(out, 'paint', F, 0, w, 3.35, 4.25, deep - 0.13, deep - 0.09, WHITE, {});
  if (L > 1) {
    fbox(out, 'brick', F, -0.3, w + 0.3, -0.6, 0.32, 0, deep + 0.5, PAVE, {});
    const n = Math.round(w / (L > 2 ? 0.42 : 0.9));
    for (let i = 0; i < n; i++) {
      const u = (w * (i + 0.5)) / n;
      fbox(out, 'paint', F, u - 0.05, u + 0.05, 3.35, 4.2, deep - 0.16, deep - 0.08, WHITE, {});
    }
    for (const u of [0.05, w - 0.05]) fbox(out, 'paint', F, u - 0.04, u + 0.04, 4.2, 4.32, 0, deep, WHITE, { bottom: true });
  }
  if (L < 1) return;
  for (let i = 0; i < bays; i++) {
    const u = (w * (i + 0.5)) / bays,
      door = i % 3 === 1;
    for (const y of [0.32, 3.35]) {
      const [y0, h, half] = door ? [y, 2.15, 0.55] : [y + 0.75, 1.45, 0.48];
      fbox(out, 'dark', F, u - half, u + half, y0, y0 + h, 0, 0.13, door ? DOOR : GLASS, { bottom: true });
      if (L > 1) fbox(out, 'paint', F, u - half - 0.08, u + half + 0.08, y0 + h, y0 + h + 0.14, 0, 0.16, WHITE, { bottom: true });
      if (L > 2 && !door) {
        for (const s of [-1, 1]) fbox(out, 'dark', F, u + s * 0.76 - 0.23, u + s * 0.76 + 0.23, y0, y0 + h, 0, 0.09, SHUTTER, { bottom: true });
        fbox(out, 'paint', F, u - half, u + half, y0 + h / 2 - 0.04, y0 + h / 2 + 0.04, 0.13, 0.18, WHITE, { bottom: true });
        fbox(out, 'paint', F, u - 0.035, u + 0.035, y0, y0 + h, 0.13, 0.18, WHITE, { bottom: true });
      }
    }
  }
  // Small windows in the back wall over the rampart, and the ends.
  const R = wallFace([F.P(w, 0, -depth)[0], F.P(w, 0, -depth)[2]], [F.P(0, 0, -depth)[0], F.P(0, 0, -depth)[2]]);
  for (let i = 0; i < bays; i++) {
    const u = (w * (i + 0.5)) / bays;
    fbox(out, 'dark', R, u - 0.42, u + 0.42, 4.7, 5.9, 0, 0.12, GLASS, { bottom: true });
    if (L > 1) fbox(out, 'paint', R, u - 0.5, u + 0.5, 4.56, 4.7, 0, 0.18, WHITE, { bottom: true });
  }
  for (let i = 0; i < chimneys; i++) {
    const u = (w * (i + 0.5)) / chimneys;
    fbox(out, 'brick', F, u - 1.05, u + 1.05, 6.4, 8.7, -depth * 0.62, -depth * 0.62 + 0.85, BRICK2, {});
    if (L > 1) fbox(out, 'brick', F, u - 1.15, u + 1.15, 8.7, 8.9, -depth * 0.62 - 0.1, -depth * 0.62 + 0.95, BRICK, { bottom: true });
  }
}

/** Powder magazine: thick walls under a barrel roof of grey shingles, brick ends toward the parade. */
function magazine(out, L) {
  const F = wallFace([-25, -9.2], [-19, -16.1]),
    w = 9.14,
    depth = 12.2,
    y0 = 2.2,
    rise = 4.1,
    n = L > 2 ? 18 : L > 1 ? 12 : 6;
  const arc = Array.from({ length: n + 1 }, (_, i) => {
    const t = Math.PI * (1 - i / n);
    return [w / 2 + (Math.cos(t) * w) / 2, y0 + Math.sin(t) * rise];
  });
  fbox(out, 'brick', F, 0, w, -1.2, y0, -depth, 0, BRICK, {});
  for (let i = 0; i < n; i++) {
    const [a, b] = [arc[i], arc[i + 1]];
    tri(out, 'brick', F.P(w / 2, y0, 0), F.P(b[0], b[1], 0), F.P(a[0], a[1], 0), BRICK);
    tri(out, 'brick', F.P(w / 2, y0, -depth), F.P(a[0], a[1], -depth), F.P(b[0], b[1], -depth), BRICK);
    const k = (p) => [w / 2 + (p[0] - w / 2) * 1.05, y0 + (p[1] - y0) * 1.05];
    const [c, d] = [k(a), k(b)];
    quad4(out, 'dark', F.P(c[0], c[1], -0.45), F.P(d[0], d[1], -0.45), F.P(d[0], d[1], -depth + 0.45), F.P(c[0], c[1], -depth + 0.45), rgb(i % 2 ? '8b8880' : '827f78'));
    if (L > 1)
      for (const [d0, d1] of [[-0.45, 0.06], [-depth - 0.06, -depth + 0.45]]) {
        const e = (p) => [w / 2 + (p[0] - w / 2) * 1.09, y0 + (p[1] - y0) * 1.09];
        const [g, h] = [e(a), e(b)];
        quad4(out, 'brick', F.P(g[0], g[1], d1), F.P(h[0], h[1], d1), F.P(h[0], h[1], d0), F.P(g[0], g[1], d0), BRICK2);
        quad4(out, 'brick', F.P(a[0], a[1], d1), F.P(b[0], b[1], d1), F.P(h[0], h[1], d1), F.P(g[0], g[1], d1), BRICK2);
        quad4(out, 'brick', F.P(b[0], b[1], d0), F.P(a[0], a[1], d0), F.P(g[0], g[1], d0), F.P(h[0], h[1], d0), BRICK2);
      }
  }
  if (L > 0) {
    fbox(out, 'dark', F, w / 2 - 0.7, w / 2 + 0.7, 0, 2.1, 0, 0.13, DOOR, {});
    if (L > 1) fbox(out, 'paint', F, w / 2 - 0.95, w / 2 + 0.95, 2.1, 2.35, 0, 0.18, STONE, { bottom: true });
  }
}

/** Flagstaff in two spliced masts with crosstrees, flying the fifteen-striped flag. */
function flagstaff(out, L) {
  const [x, z] = [15.6, -11.9],
    sides = L > 1 ? 10 : 4;
  lathe(out, 'paint', [x, z], [[-0.6, 0.3, 0.3], [15.6, 0.2, 0.2]], sides, WHITE, { capTop: true });
  lathe(out, 'paint', [x + 0.36, z], [[13.2, 0.16, 0.16], [27.2, 0.09, 0.09]], sides, WHITE, { capTop: true });
  if (L > 0) {
    abox(out, 'dark', [x - 0.9, 14.9, z - 0.55], [x + 1.1, 15.1, z + 0.55], IRON);
    abox(out, 'paint', [x - 1.6, -0.6, z - 1.6], [x + 1.6, 1.3, z + 1.6], STONE, { bottom: false });
  }
  const dir = [0.83, -0.56],
    len = 8.4,
    high = 5.6,
    top = 26.6,
    cols = L > 2 ? 8 : L > 1 ? 4 : 2,
    rows = L > 1 ? 15 : 5;
  const at = (i, j) => {
    const s = (i / cols) * len,
      wave = Math.sin(s * 1.05) * 0.42 * Math.min(1, s / 2);
    return [x + 0.5 + dir[0] * s - dir[1] * wave, top - (j / rows) * high - s * 0.1, z + dir[1] * s + dir[0] * wave];
  };
  const n = [-dir[1] * 0.04, 0, dir[0] * 0.04];
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++) {
      const canton = i < cols / 2 && j < (rows * 8) / 15,
        c = canton ? BLUE : j % 2 ? WHITE : RED;
      const q = [at(i, j + 1), at(i + 1, j + 1), at(i + 1, j), at(i, j)];
      quad4(out, 'paint', ...q.map((p) => p.map((v, k) => v + n[k])), c);
      quad4(out, 'paint', ...q.reverse().map((p) => p.map((v, k) => v - n[k])), c);
    }
  if (L > 2)
    for (let r = 0; r < 5; r++)
      for (let c = 0; c < 3; c++) {
        const p = at(0.7 + c * 1.15 + (r % 2) * 0.35, 0.9 + r * 1.5);
        for (const s of [1, -1]) {
          const m = p.map((v, k) => v + n[k] * 2.6 * s),
            e = 0.17;
          const q = [[-e, -e], [e, -e], [e, e], [-e, e]].map(([u, v]) => [m[0] + dir[0] * u, m[1] + v, m[2] + dir[1] * u]);
          quad4(out, 'paint', ...(s > 0 ? q : q.reverse()), WHITE);
        }
      }
}

/** A turfed bombproof: a grassed mound over a brick chamber, with its door toward `face` radians. */
function mound(out, L, ring, high, face, base = -2.4) {
  const r = outwardRing(ring),
    cx = r.reduce((s, p) => s + p[0], 0) / r.length,
    cz = r.reduce((s, p) => s + p[1], 0) / r.length;
  const at = (y, k) => r.map(([x, z]) => [cx + (x - cx) * k, y, cz + (z - cz) * k]);
  const rings = L > 1 ? [at(base, 1.06), at(0.2, 1), at(high * 0.6, 0.86), at(high * 0.9, 0.64), at(high, 0.35)] : L > 0 ? [at(base, 1.06), at(0.2, 1), at(high, 0.5)] : [at(base, 1.06), at(high, 0.6)];
  loft(out, 'grass', L > 0 ? rings : rings.map((q) => q.filter((_, i) => q.length < 8 || i % 2 === 0)), TURF);
  if (L < 1) return;
  const far = Math.max(...r.map(([x, z]) => (x - cx) * Math.cos(face) + (z - cz) * Math.sin(face)));
  const F = facade([cx + Math.cos(face) * (far - 0.6), cz + Math.sin(face) * (far - 0.6)], [Math.sin(face), -Math.cos(face)]);
  fbox(out, 'brick', F, -2, 2, base, 2.3, -3, 0, BRICK, {});
  fbox(out, 'paint', F, -2.15, 2.15, 2.3, 2.5, -3, 0.15, STONE, { bottom: true });
  fbox(out, 'dark', F, -0.6, 0.6, 0, 1.9, 0, 0.13, DOOR, {});
}

/** A big smooth-bore gun on its iron carriage and stone platform, pointing along `face`. */
function gun(out, L, x, z, face, { y = 0, scale = 1, wood = false } = {}) {
  if (L < 2) return;
  const c = Math.cos(face),
    s = Math.sin(face),
    sides = L > 2 ? 10 : L > 1 ? 6 : 4;
  const p = (u, h, v) => [x + (c * u - s * v) * scale, y + h * scale, z + (s * u + c * v) * scale];
  if (!wood && L > 1) lathe(out, 'paint', [x, z], [[y - 1.4, 2.5, 2.5], [y + 0.35, 2.4, 2.4]], L > 2 ? 14 : 8, STONE, { capTop: true });
  const prof = [[-2, 0.18], [-1.9, 0.5], [-1.1, 0.58], [0, 0.55], [1.1, 0.36], [2.6, 0.29], [2.7, 0.33], [2.75, 0.2]];
  const rings = (L > 1 ? prof : [prof[1], prof[3], prof[6]]).map(([u, r]) => Array.from({ length: sides }, (_, i) => {
    const t = (i / sides) * Math.PI * 2;
    return p(u, 1.75 + u * 0.06 + Math.sin(t) * r, Math.cos(t) * r);
  }));
  for (let j = 1; j < rings.length; j++)
    for (let i = 0; i < sides; i++) quad4(out, 'dark', rings[j - 1][i], rings[j][i], rings[j][(i + 1) % sides], rings[j - 1][(i + 1) % sides], IRON);
  for (const k of [0, rings.length - 1]) for (let i = 1; i < sides - 1; i++) k ? tri(out, 'dark', rings[k][0], rings[k][i + 1], rings[k][i], IRON) : tri(out, 'dark', rings[k][0], rings[k][i], rings[k][i + 1], IRON);
  for (const v of [-0.62, 0.62]) {
    beam(out, wood ? 'paint' : 'dark', p(-1.8, 0.55, v), p(1.5, 0.85, v), 0.22 * scale, 0.5 * scale, wood ? RED : IRON);
    if (L > 1) beam(out, wood ? 'paint' : 'dark', p(0, 0.8, v), p(0, 1.75, v), 0.2 * scale, 0.7 * scale, wood ? RED : IRON);
  }
}

const RAVELIN = [[64.5, -12.5], [84, -46.3], [44.3, -45.7], [49.9, -26]];
const MAG2 = [[33.2, 49.1], [35.2, 54.1], [39.2, 57.4], [45, 59.8], [51.6, 60.8], [54.6, 60.6], [56.3, 57.6], [56.5, 54], [55.4, 47.8], [51.6, 43], [47.1, 39.3], [43, 38.5], [39.3, 39.1], [37.6, 40.4]];
const MAG3 = [[-12.2, 100.9], [-9.1, 97.2], [-8.9, 93.7], [-12.9, 89.5], [-15.1, 85.3], [-17.3, 80.5], [-17.7, 78], [-14.1, 78.3], [-15.5, 74.4], [-11, 73.2], [-9.1, 71.8], [-6.5, 72.6], [-1, 77.9], [4, 82], [6.5, 88], [7, 96], [4, 104], [-1, 108.5], [-8.1, 108.2]];
const TRAVERSE = [[86.6, 1.7], [82.5, -1.9], [78.6, -1.9], [74.3, 2.6], [74.7, 4.4], [76.9, 7.9], [81.6, 10.2], [85, 7.8], [86.8, 5.1]];
const PROOF1 = [[71.4, 22.7], [78.1, 17.9], [83.8, 25.8], [77.1, 30.6]];
const PROOF2 = [[13.3, 91.3], [16.6, 83.8], [25.5, 87.7], [22.2, 95.2]];

function outworks(out, L) {
  const ring = outwardRing(RAVELIN);
  extrude(out, 'brick', ring, -3, 2, BRICK, { topSlot: 'grass', topColor: TURF2 });
  // Turfed parapet along the two outer faces of the ravelin.
  const mid = [62, -33];
  for (const [a, b] of [[RAVELIN[0], RAVELIN[1]], [RAVELIN[1], RAVELIN[2]]]) {
    const inn = (p) => lerp(p, mid, 0.3),
      half = (p) => lerp(p, mid, 0.14),
      A = [a[0], 2, a[1]],
      Q = [b[0], 2, b[1]];
    const [c, d, e, f] = [half(a), half(b), inn(a), inn(b)];
    quad4(out, 'grass', Q, A, [c[0], 3.4, c[1]], [d[0], 3.4, d[1]], TURF);
    quad4(out, 'grass', [d[0], 3.4, d[1]], [c[0], 3.4, c[1]], [e[0], 2, e[1]], [f[0], 2, f[1]], TURF3);
    if (L > 0) {
      const F = wallFace(b, a);
      fbox(out, 'paint', F, -0.1, Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.1, 1.8, 2.12, -0.5, 0.12, STONE, { bottom: true });
    }
  }
  for (const [a, b] of [[RAVELIN[0], RAVELIN[2]]]) {
    // Ends of the parapet at the salients.
    for (const p of [a, b]) {
      const h = lerp(p, mid, 0.14),
        i = lerp(p, mid, 0.3);
      tri(out, 'grass', [p[0], 2, p[1]], [h[0], 3.4, h[1]], [i[0], 2, i[1]], TURF);
    }
  }
  gun(out, L, 65.4, -35, -Math.PI / 2, { y: 2 });
  mound(out, L, MAG2, 3.4, Math.PI * 1.15);
  mound(out, L, MAG3, 3.8, Math.PI * 1.55, -3);
  mound(out, L, TRAVERSE, 2.6, Math.PI, -3.4);
  mound(out, L, PROOF1, 2.6, Math.PI * 0.8, -3.4);
  mound(out, L, PROOF2, 2.2, Math.PI, -3.8);
  for (const [x, z, f] of [[70.8, 32.2, 0.8], [65, 34.5, 0.8], [59.8, 37.2, 0.8], [59.2, 49.3, 0.4], [61.6, 55.5, 0.3], [60.7, 63.3, -0.2], [46.5, 64.3, 1.3], [40.5, 64.8, 1.4], [33.5, 71, 0.5], [29.5, 78, 0.5]]) gun(out, L, x, z, f);
  // Replica of the shore battery of 1814 on the lower ground by the harbor: plank deck and breastwork.
  const W = wallFace([116.5, -27.9], [142.6, -42.2]),
    w = 29.8;
  fbox(out, 'paint', W, 0, w, -6.4, -2.9, -6.2, 0, PLANK, {});
  fbox(out, 'paint', W, 0, w, -2.9, -1.4, -6.2, -5.7, PLANK, {});
  for (let i = 0; i < 4; i++) {
    const q = W.P(3.6 + i * 7.4, 0, -3.4);
    gun(out, L, q[0], q[2], Math.atan2(-W.normal[1], -W.normal[0]), { y: -2.95, scale: 0.62, wood: true });
  }
}

function build(out, L) {
  ramparts(out, L);
  gatehouse(out, L);
  quarters(out, L, [-2.5, 29.7], [-32.8, 15.2], 6.7, 10, { chimneys: 3 });
  quarters(out, L, [-28, 14], [-26.8, -4.8], 7.1, 6, { deep: 2 });
  quarters(out, L, [-14.2, -16.6], [9, -21.2], 7.7, 8);
  quarters(out, L, [24.9, 5.4], [4.4, 27.1], 7.3, 10, { deep: 2, chimneys: 3 });
  magazine(out, L);
  flagstaff(out, L);
  outworks(out, L);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};

export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000 }), { over: ['dark', 'paint'] });
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000 }), { over: ['dark', 'paint'] });
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000 }), { over: ['dark', 'paint'] });
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000 }), { over: ['dark', 'paint'] });
