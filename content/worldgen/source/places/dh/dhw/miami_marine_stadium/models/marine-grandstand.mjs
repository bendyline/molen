/**
 * Waterside grandstand under eight folded concrete shells. +Z faces the basin in the northeast and
 * +X runs northwest along the seats. Every height below is written as surveyed, in meters above sea
 * level; `P` lowers it by the level of the forecourt, which is height 0 of the model.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { abox, fan, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  shell: { graph: 'concrete_plain', slot: 'roof', roughness: 0.88, metallic: 0 },
  structure: { graph: 'concrete_plain', slot: 'wall', roughness: 0.91, metallic: 0 },
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.92, metallic: 0 },
  rail: { graph: 'metal_painted', slot: 'trim', roughness: 0.6, metallic: 0.18 },
  paint: { localRef: 'palette:#ffffff', slot: 'door', roughness: 0.86, metallic: 0 },
};

const roofTop = ['c2beb4', 'bab5aa', 'c6c2b9', 'b5b0a5'].map(rgb);
const underside = ['a3977f', '998d76', 'a89c85'].map(rgb);
const concrete = rgb('b7aa90');
const parapet = rgb('b3a68b');
const shaded = rgb('8d826d');
const lime = rgb('cbc3b7');
const seam = rgb('8f846e');
const dark = rgb('4a4742');
const deck = rgb('a59c89');
const seats = ['aaa08c', 'a0967f', 'b0a693'].map(rgb);
const blue = ['5f86ad', '6d92b5', '55799f'].map(rgb);
const far = rgb('919a9e'); // seats and concrete seen together
const steel = rgb('8c9092');
// Sprayed paint changes from year to year: only its muted mixture is meant.
const spray = ['a98a8a', 'c9c2b4', '7f9a98', '8f8797', 'b39b74', '74849a', 'bdb5a5', '6f6a63', 'a77f72'].map(rgb);
const faded = ['bfae9f', 'd6d0c6', 'c4b28a', 'c7b3ab'].map(rgb);

const plaza = 1.55;
const foot = -4.5;
const west = -52.9; // southeast end of the roof, seen from the water on the left
const bay = 12.42;
const ridge = (i) => west + bay * i;
const valley = (i) => west + bay * (i + 0.5);
const [x0, x1] = [-53, 46.5]; // ends of the seats
const open = [2, 6]; // bays with the wide stairs and a way through to the seats

const P = ([x, y, z]) => [x, y - plaza, z];
const face = (out, slot, points, color) => fan(out, slot, points.map(P), color);
const box = (out, slot, lo, hi, color, more) => abox(out, slot, P(lo), P(hi), color, more);

/** Closed solid between two rings with the same number of corners. */
function loft(out, slot, a, b, color, caps = true) {
  let volume = 0;
  const faces = a.map((p, i) => {
    const j = (i + 1) % a.length;
    return [p, a[j], b[j], b[i]];
  });
  const ends = [[...a].reverse(), b];
  for (const f of [...faces, ...ends])
    for (let i = 1; i + 1 < f.length; i++) {
      const [p, q, r] = [f[0], f[i], f[i + 1]];
      volume += p[0] * (q[1] * r[2] - q[2] * r[1]) + p[1] * (q[2] * r[0] - q[0] * r[2]) + p[2] * (q[0] * r[1] - q[1] * r[0]);
    }
  for (const f of caps ? [...faces, ...ends] : faces) face(out, slot, volume > 0 ? f : [...f].reverse(), color);
}
/** Profile in the plane of a cross-section ([z, y] corners), from xa to xb. */
const profile = (out, slot, xa, xb, ring, color) =>
  loft(out, slot, ring.map(([z, y]) => [xa, y, z]), ring.map(([z, y]) => [xb, y, z]), color);
/** Leaning post with level cuts at both ends. */
function post(out, a, b, wide, deepA, deepB, color) {
  const ring = ([x, y, z], d) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => [x + (s * wide) / 2, y, z + (t * d) / 2]);
  loft(out, 'structure', ring(a, deepA), ring(b, deepB), color, false);
}

/** Lines of the shells: z and height on a ridge line, then on a valley line, and the thickness. */
const lines = [
  { r: [-9.3, 16.3], v: [-9.3, 16.1], t: 0.16 },
  { r: [-29.6, 19.7], v: [-29.6, 15.6], t: 0.35 },
  { r: [-36, 16.9], v: [-36, 16.65], t: 0.35 },
  { r: [-40.3, 15.2], v: [-42.2, 17.85], t: 0.35 },
];
const mix = (a, b, t) => a + (b - a) * t;

function roof(out, o) {
  const rows = [];
  for (let i = 0; i + 1 < lines.length; i++) {
    const n = i ? 1 : o.front;
    for (let k = 0; k < n; k++) {
      const [a, b, t] = [lines[i], lines[i + 1], k / n];
      rows.push({ r: a.r.map((q, m) => mix(q, b.r[m], t)), v: a.v.map((q, m) => mix(q, b.v[m], t)), t: mix(a.t, b.t, t) });
    }
  }
  rows.push(lines.at(-1));
  const n = o.across;
  for (let h = 0; h < 16; h++) {
    // u runs from the ridge line to the valley line of this half bay.
    const [xr, xv] = h % 2 ? [ridge((h + 1) / 2), valley((h - 1) / 2)] : [ridge(h / 2), valley(h / 2)];
    const at = (row, u, down = 0) => [mix(xr, xv, u), mix(row.r[1], row.v[1], u) - down, mix(row.r[0], row.v[0], u)];
    const turn = (points) => (h % 2 ? points : [...points].reverse());
    for (let j = 0; j + 1 < rows.length; j++)
      for (let i = 0; i < n; i++) {
        const [a, b, u, w] = [rows[j], rows[j + 1], i / n, (i + 1) / n];
        const shade = (h * 3 + j + i * 2) % 4;
        // Both sides are cut along the same diagonal, so the thin shell never crosses itself.
        const cut = (p, q, r, s, color) => {
          face(out, 'shell', turn([p, q, r]), color);
          face(out, 'shell', turn([p, r, s]), color);
        };
        cut(at(a, u), at(b, u), at(b, w), at(a, w), roofTop[shade]);
        cut(at(b, w, b.t), at(b, u, b.t), at(a, u, a.t), at(a, w, a.t), underside[shade % 3]);
      }
    const [first, last] = [rows[0], rows.at(-1)];
    face(out, 'shell', turn([at(first, 1, first.t), at(first, 0, first.t), at(first, 0), at(first, 1)]), concrete);
    // Deep edge beam of the rear gable.
    const beam = (u) => {
      const [x, y, z] = at(last, u);
      return [[x, y, z], [x, y, z + 0.6], [x, y - 0.95, z + 0.6], [x, y - 0.95, z]];
    };
    if (o.k) loft(out, 'shell', beam(0), beam(1), concrete);
    else face(out, 'shell', turn([at(last, 0), at(last, 0, 0.95), at(last, 1, 0.95), at(last, 1)]), concrete);
  }
  // Upright edges at both ends, thin toward the water and deep over the last support.
  const depth = [0.16, 0.5, 0.75, 0.95];
  for (const [x, s] of [[ridge(0), 1], [ridge(8), -1]])
    for (let i = 0; i < 3; i++) {
      const ring = (k) => {
        const [z, y] = lines[k].r;
        return [[x, y, z], [x + s * 0.45, y, z], [x + s * 0.45, y - depth[k], z], [x, y - depth[k], z]];
      };
      loft(out, 'shell', ring(i), ring(i + 1), concrete);
    }
  // Upright wall across the valleys above the row of columns.
  for (let i = 0; i < 8; i++) {
    const ring = (z) => [[ridge(i), 19.7, z], [valley(i), 15.4, z], [ridge(i + 1), 19.7, z]];
    loft(out, 'shell', ring(-29.75), ring(-29.45), lime);
    if (o.k < 2) continue;
    for (let k = 0; k < 3; k++) {
      const x = valley(i) - 3.4 + k * 2.3;
      const w = 1.1 + ((i * 3 + k) % 4) * 0.3;
      const low = 18.45 - (k % 2) * 0.25;
      face(out, 'paint', [[x + w, low, -29.79], [x, low, -29.79], [x, 19.45, -29.79], [x + w, 19.45, -29.79]], faded[(i + k * 3) % 4]);
    }
  }
}

function supports(out, o) {
  for (let i = 0; i <= 8; i++) {
    // Two struts lean from every low point of the rear edge to the feet beside it.
    for (const s of [-1, 1]) {
      if ((i === 0 && s < 0) || (i === 8 && s > 0)) continue;
      post(out, [ridge(i) + s * (bay / 2 - 0.95), foot, -33 + 0.9], [ridge(i) + s * 0.4, 14.75, -39.75], 0.75, 0.95, 0.95, concrete);
    }
    if (o.k) {
      const at = Math.min(x1 - 0.5, Math.max(x0 + 0.5, ridge(i)));
      profile(out, 'structure', at - 0.27, at + 0.27, [[-38.1, 11.8], [-38.1, 11.3], [-32.3, 8.6], [-31.4, 8.6], [-31.4, 9.9]], concrete);
    }
  }
  for (let i = 0; i < 8; i++) {
    // Central column: it leans toward the water and carries the valley of the shell.
    const lean = (y) => -33.6 + ((y - 1.6) * 4.9) / 13.8;
    post(out, [valley(i), foot, lean(foot)], [valley(i), 15.3, lean(15.3)], 0.85, 1.1, 2.1, concrete);
    if (o.k < 2) continue;
    for (const [k, y] of [[0, 2.6], [1, 3.7]]) {
      const back = (h) => lean(h) - (0.55 + ((h - foot) / 19.8) * 0.5) - 0.04;
      face(out, 'paint', [[valley(i) + 0.4, y, back(y)], [valley(i) - 0.4, y, back(y)], [valley(i) - 0.4, y + 1, back(y + 1)], [valley(i) + 0.4, y + 1, back(y + 1)]], spray[(i * 2 + k * 3) % 9]);
    }
  }
}

/** Height of the seats at z, and of the underside of their slab. */
const slope = (z) => 1.45 + (-4.6 - z) / 3;
const under = (z) => slope(z) - 0.6;

function stands(out, o) {
  const [zTop, zEnd] = [-38.05, -4.6];
  // Ways out: wide ones to the gallery behind, narrow ones down to the front deck.
  const holes = !o.k ? [] : open.flatMap((i) => [
    { a: ridge(i) - 5.2, b: ridge(i) + 5.2, from: -21.5, to: -16 },
    ...(o.k === 2 ? [{ a: ridge(i) - 0.5, b: ridge(i) + 1.5, from: -10.4, to: -4.6 }] : []),
  ]);
  const cuts = [...new Set([x0, x1, ...holes.flatMap(({ a, b }) => [a, b]), ...(o.k ? Array.from({ length: 7 }, (_, i) => ridge(i + 1)) : [])])].sort((a, b) => a - b);
  // The cuts of the holes lie on whole rows.
  const depth = (zEnd - zTop) / o.rows;
  const row = (z) => Math.round((z - zTop) / depth);
  for (let i = 0; i + 1 < cuts.length; i++) {
    const [a, b] = [cuts[i], cuts[i + 1]];
    const gaps = holes.filter((h) => h.a < b - 0.01 && h.b > a + 0.01).map((h) => [row(h.from), row(h.to)]);
    const inside = (r) => gaps.some(([p, q]) => r >= p && r < q);
    for (let r = 0; r < o.rows; r++) {
      if (inside(r)) continue;
      const [p, q] = [zTop + depth * r, zTop + depth * (r + 1)];
      const y = slope(p);
      const color = o.k === 1 && (i * 5 + r * 3) % 7 < 3 ? far : seats[(i * 2 + r) % 3];
      if (o.k) {
        face(out, 'base', [[a, y, q], [b, y, q], [b, y, p], [a, y, p]], color);
        face(out, 'base', [[a, y - depth / 3, q], [b, y - depth / 3, q], [b, y, q], [a, y, q]], seats[r % 3]);
      } else face(out, 'base', [[a, slope(q), q], [b, slope(q), q], [b, y, p], [a, y, p]], color);
    }
    // Underside in runs between the holes.
    const stops = [0, ...gaps.flat().sort((p, q) => p - q), o.rows];
    for (let k = 0; k + 1 < stops.length; k += 2) {
      const [p, q] = [zTop + depth * stops[k], zTop + depth * stops[k + 1]];
      if (q - p > 0.01) face(out, 'base', [[a, under(p), p], [b, under(p), p], [b, under(q), q], [a, under(q), q]], shaded);
    }
  }
  for (const { a, b, from, to } of holes) {
    const [p, q] = [zTop + depth * row(from), zTop + depth * row(to)];
    const low = to < -12 ? under : () => 1.25;
    for (const [x, s] of [[a, 1], [b, -1]]) {
      const side = [[x, low(q), q], [x, low(p), p], [x, slope(p), p], [x, slope(q), q]];
      face(out, 'base', s > 0 ? side : side.reverse(), concrete);
    }
    face(out, 'base', [[a, low(p), p], [b, low(p), p], [b, slope(p), p], [a, slope(p), p]], to < -12 ? concrete : dark);
    if (to < -12) face(out, 'base', [[b, low(q), q], [a, low(q), q], [a, slope(q), q], [b, slope(q), q]], concrete);
    else box(out, 'base', [a - 0.15, 0.9, p - 0.15], [b + 0.15, 1.25, q], concrete);
  }
  // What is left of the blue seats: broken rows, denser in some places than in others.
  if (o.k === 2)
    for (let r = 4; r < o.rows - 1; r++)
      for (let c = 0; c < 46; c++) {
        const a = x0 + 1.2 + c * 2.1;
        const b = a + 1.6 + ((c + r) % 3) * 0.24;
        const z = zTop + depth * (r + 0.55);
        if (Math.sin(c * 0.55 + r * 0.31) + Math.sin(c * 1.9 - r * 1.3) + Math.sin(c * 4.1 + r * 2.7) < 0.85) continue;
        if (holes.some((h) => h.a < b + 0.2 && h.b > a - 0.2 && r >= row(h.from) - 1 && r <= row(h.to))) continue;
        const y = slope(zTop + depth * r);
        box(out, 'paint', [a, y - 0.02, z - 0.2], [b, y + 0.2, z + 0.2], blue[(c + r) % 3], { bottom: false });
      }
  // Ends of the slab.
  for (const [x, s] of [[x0, -1], [x1, 1]]) {
    const side = [[x, under(zEnd), zEnd], [x, under(zTop), zTop], [x, slope(zTop), zTop], [x, slope(zEnd), zEnd]];
    face(out, 'base', s > 0 ? side : side.reverse(), concrete);
  }
  // Rear parapet, and the raking walls at both ends of the upper seats.
  box(out, 'structure', [x0, 11.7, -38.4], [x1, 14.25, zTop], parapet);
  for (const [a, b] of [[x0, x0 + 0.4], [x1 - 0.4, x1]])
    profile(out, 'structure', a - 0.02, b + 0.02, [[-38.3, 11.75], [-17.6, 4.75], [-17.6, 6.75], [-38.1, 14.1]], parapet);
  // Deck along the water.
  box(out, 'base', [x0 - 0.4, 0.62, -4.7], [x1 + 0.2, 0.96, -0.8], deck);
  if (o.k === 2) {
    for (let x = x0 + 3; x < x1; x += 3.1) box(out, 'structure', [x, 11.72, -38.44], [x + 0.06, 14.2, -38.39], seam);
    // Paint along the raking walls.
    for (let k = 0; k < 13; k++) {
      const z = -34 + k * 1.25;
      const [low, high] = [slope(z) + 0.15 - 0.4, slope(z) + 0.75 - 0.4];
      for (const [x, s] of [[x1 + 0.06, 1], [x0 - 0.06, -1]]) {
        const quad = [[x, low - 0.37, z + 1.1], [x, low, z], [x, high, z], [x, high - 0.37, z + 1.1]];
        face(out, 'paint', s > 0 ? quad : quad.reverse(), k % 5 === 3 ? spray[2] : k % 4 === 1 ? spray[1] : spray[0]);
      }
    }
  }
  if (!o.k) return;
  // Hand rails above the raking walls and down the end stairs.
  const t = o.k === 2 ? 0.05 : 0.09;
  for (const x of [x0 + 0.2, x1 - 0.2]) {
    for (const [za, ya, zb, yb] of [[-27, 11.15, -17.6, 7.75], [-17.6, 6.75, -4.6, 2.45], [-17.6, 6.3, -4.6, 2]]) {
      if (o.k < 2 && ya === 6.3) continue;
      const ring = (z, y) => [[x - t, y - t, z], [x + t, y - t, z], [x + t, y + t, z], [x - t, y + t, z]];
      loft(out, 'rail', ring(za, ya), ring(zb, yb), steel);
    }
    if (o.k === 2) {
      for (let z = -26.8; z < -4.5; z += 1.85) box(out, 'rail', [x - 0.04, slope(z), z - 0.04], [x + 0.04, z < -17.6 ? 7.75 + (-17.6 - z) * 0.362 : 6.75 + (-17.6 - z) * 0.33, z + 0.04], steel);
    }
  }
}

/** Rooms, gallery and stairs under the seats. */
function below(out, o) {
  const [a, b] = [x0, 47.5];
  const stairs = open.map((i) => [ridge(i) - 5.3, ridge(i) + 5.3]);
  const spans = [[a, stairs[0][0]], [stairs[0][1], stairs[1][0]], [stairs[1][1], b]];
  box(out, 'base', [a, foot, -35.8], [b, 2.5, -14.2], deck);
  for (const [p, q] of spans) {
    box(out, 'base', [p, foot, -36.15], [q, 3.35, -35.75], concrete);
    const [l, r] = [Math.max(p, x0 + 1), Math.min(q, x1 - 1)];
    // Ground floor and gallery floor rooms.
    box(out, 'structure', [l, 2.4, -30.5], [r, 4.8, -17.6], dark);
    profile(out, 'structure', l, r, [[-28, 5], [-20, 5], [-20, under(-20) + 0.1], [-28, under(-28) + 0.1]], dark);
    if (o.k < 2) {
      if (o.k) for (let x = p + 0.5; x < q - 3; x += 6.2) box(out, 'paint', [x, 1.75, -36.25], [x + 3.4, 3.2, -36.14], spray[Math.round((x + 60) / 6.2) % 9]);
      continue;
    }
    let n = Math.round(p + 60);
    for (let x = p + 0.3; x < q - 2; n++) {
      const w = 1.3 + ((n * 7) % 5) * 0.35;
      box(out, 'paint', [x, 1.68, -36.23], [x + w, 2.75 + ((n * 3) % 4) * 0.17, -36.14], spray[(n * 4) % 9]);
      x += w + 0.12;
    }
    for (let x = l + 0.4; x < r - 2.4; n++) {
      const w = 1.4 + ((n * 5) % 4) * 0.4;
      if (n % 3) box(out, 'paint', [x, 5.1, -28.09], [x + w, 6.7 + ((n * 3) % 3) * 0.4, -27.98], spray[(n * 5 + 2) % 9]);
      if (n % 4) box(out, 'paint', [x, 2.55, -30.59], [x + w, 4.2, -30.48], spray[(n * 2 + 1) % 9]);
      x += w + 0.7;
    }
  }
  // Low wall on the northwest end.
  box(out, 'base', [47.2, foot, -36], [47.6, 3.35, -22], concrete);
  if (o.k === 2)
    for (let k = 0; k < 7; k++) box(out, 'paint', [47.56, 1.6, -35.7 + k * 1.95], [47.68, 2.8 + (k % 3) * 0.2, -34 + k * 1.95], spray[(k * 4 + 2) % 9]);
  // Gallery floor, with its rail between the stairs.
  box(out, 'structure', [x0 + 0.5, 4.75, -32.6], [x1 - 0.5, 5.1, -17.4], concrete);
  for (const [p, q] of stairs) {
    box(out, 'structure', [p, 4.75, -17.6], [q, 5.1, -15.3], concrete);
    const n = o.k === 2 ? 11 : o.k ? 5 : 1;
    for (let i = 0; i < n; i++) box(out, 'base', [p, foot, -37.4 + (4.85 * i) / n], [q, plaza + (3.5 * (i + 1)) / n, -37.4 + (4.85 * (i + 1)) / n], i % 2 ? deck : concrete);
  }
  if (o.k)
    for (const [p, q] of spans) {
      const [l, r] = [Math.max(p, x0 + 0.6), Math.min(q, x1 - 0.6)];
      for (const y of o.k === 2 ? [5.5, 5.82, 6.15] : [6.1]) box(out, 'rail', [l, y, -32.55], [r, y + (o.k === 2 ? 0.05 : 0.1), -32.5], steel);
      const n = Math.max(1, Math.round((r - l) / 2.1));
      if (o.k === 2) for (let i = 0; i <= n; i++) box(out, 'rail', [mix(l, r - 0.05, i / n), 5.08, -32.57], [mix(l, r - 0.05, i / n) + 0.05, 6.2, -32.48], steel);
    }
  // Leaning band beam behind the struts, cut back at its ends.
  const cut = (x, s) => [[x - s * 0.1, 9.55, -32.5], [x - s * 1.4, 7.8, -31.95], [x - s * 1.4, 7.8, -31.3], [x - s * 0.1, 9.95, -31.3]];
  loft(out, 'structure', cut(x0, -1), cut(x1, 1), parapet);
  // Columns under the lower seats; the front ones stand in the water.
  if (!o.k) return;
  for (let i = 0; i <= 16; i += o.k === 2 ? 1 : 2) {
    const x = Math.min(x1 - 0.7, Math.max(x0 + 0.7, west + (bay / 2) * i));
    for (const z of [-9.4, -3.2]) box(out, 'base', [x - 0.3, foot, z - 0.3], [x + 0.3, z < -5 ? under(z) + 0.15 : 0.7, z + 0.3], shaded);
  }
  for (const x of [x0 + 0.35, x1 - 0.35])
    for (const z of [-23.3, -17.9]) box(out, 'structure', [x - 0.3, 2.45, z - 0.35], [x + 0.3, under(z) + 0.2, z + 0.35], concrete);
}

function build(out, o) {
  roof(out, o);
  supports(out, o);
  stands(out, o);
  below(out, o);
}

const lod = (o) => layered((out) => build(out, o), { over: ['rail', 'paint'] });
export const buildSkyline = lod({ k: 0, front: 1, across: 1, rows: 1 });
export const buildDistrict = lod({ k: 1, front: 3, across: 1, rows: 9 });
export const buildMaster = lod({ k: 2, front: 4, across: 2, rows: 37 });
