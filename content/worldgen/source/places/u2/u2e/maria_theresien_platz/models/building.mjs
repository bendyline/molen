/**
 * Maria-Theresien-Platz, Vienna: the Maria Theresa monument (Kaspar von Zumbusch and Carl von Hasenauer, 1888) between the two museums, the four
 * Triton and Naiad basins and the clipped yews of the parterres.
 *
 * Frame (footprint.json): origin at the empress, +X north-east to the Ring (the way she faces), +Z south-east to the Kunsthistorisches Museum.
 * Y = 0 is the ground round the monument (180.15 m); `ground(x)` follows the square's slight fall to the Ring. The monument's outline and height, the
 * places of its generals and advisers, the basins and the lawns are OpenStreetMap's; the yews stand along the mapped lawns at representative places.
 */
import { beam, sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, extrude, lathe, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.85 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.8 },
  leaf: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 1 },
  water: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.15 },
};
const GRANITE = rgb('a39a8c'),
  PLINTH = rgb('8f867a'),
  DARK = rgb('6a655d'),
  COLUMN = rgb('5c5f58'),
  CORNICE = rgb('7b756b'),
  BRONZE = rgb('4a574c'),
  PATINA = rgb('5f7466'),
  RIM = rgb('d8cfbd'),
  FIGURE = rgb('ded7c8'),
  POOL = rgb('5e8078'),
  YEW = rgb('3d5a2b'),
  YEW_TOP = rgb('4a6a33'),
  BOX = rgb('4f7236');

/** The square falls about a metre from the Museumsplatz to the Ring. */
const GROUND = [[-95, 0.75], [-75, 0.7], [-60, 0.4], [-45, 0.25], [-30, 0.1], [-15, 0], [15, -0.05], [30, -0.12], [45, -0.2], [60, -0.4], [75, -0.6], [95, -0.75]];
export function ground(x) {
  const i = Math.min(GROUND.length - 2, Math.max(0, GROUND.findIndex(([a]) => a > x) - 1));
  const [a, p] = GROUND[i], [b, q] = GROUND[i + 1];
  return p + ((q - p) * Math.min(1, Math.max(0, (x - a) / (b - a))));
}

/** OpenStreetMap's octagon round the monument (way 93891798). */
const OCTAGON = [[-12.58, 8.65], [-13.15, -7.63], [-8.35, -12.27], [7.67, -12.05], [12.1, -7.72], [12.05, 7.97], [7.42, 12.5], [-8.2, 12.73]];
const BASINS = [[-42.52, 31.09], [41.83, -31.04], [42.55, 29.56], [-43.47, -29.37]];
/** The eight mapped lawns of the parterres, two round each basin. */
const LAWNS = [
  [[35.34, -52.5], [35.26, -48.93], [39.35, -48.36], [39.48, -40.08], [33.5, -39.2], [33.65, -33.96], [30.19, -32.69], [29.38, -29.47], [33.71, -27.38], [33.89, -22.06], [39.78, -21.32], [39.9, -13.23], [35.78, -12.26], [35.93, -9.09], [23.51, -8.88], [23.22, -11.33], [10.51, -23.84], [7.9, -23.79], [7.63, -37.0], [10.9, -37.19], [10.9, -40.01], [16.64, -42.18], [20.93, -47.99], [22.0, -52.27]],
  [[70.38, -13.52], [70.48, -9.62], [47.95, -9.35], [47.71, -12.35], [43.94, -13.01], [43.8, -21.43], [50.04, -22.42], [49.9, -27.77], [53.24, -28.76], [53.87, -32.35], [49.8, -34.22], [49.72, -39.46], [43.49, -40.08], [43.36, -48.43], [47.6, -49.07], [47.52, -52.7], [69.66, -53.07], [69.73, -49.16], [73.4, -49.24], [73.75, -13.47]],
  [[-37.65, -50.86], [-24.42, -51.23], [-21.48, -44.02], [-15.28, -39.85], [-13.01, -39.47], [-12.97, -36.75], [-10.02, -36.71], [-9.78, -23.46], [-12.61, -23.3], [-24.55, -10.82], [-24.86, -8.14], [-37.0, -7.95], [-37.08, -11.21], [-41.32, -11.17], [-41.51, -20.71], [-35.34, -20.7], [-35.31, -26.09], [-31.61, -27.52], [-31.68, -31.18], [-35.36, -32.8], [-35.62, -37.78], [-41.78, -37.74], [-41.96, -47.62], [-37.64, -47.61]],
  [[-75.53, -37.74], [-75.17, -21.14], [-69.24, -11.64], [-62.49, -9.95], [-62.44, -7.55], [-48.96, -7.76], [-48.99, -11.13], [-45.24, -11.28], [-45.4, -20.68], [-51.61, -20.63], [-51.83, -26.1], [-54.91, -26.71], [-56.07, -29.47], [-51.89, -32.74], [-51.76, -37.53], [-45.71, -37.74], [-46.01, -47.61], [-50.28, -47.62], [-50.41, -51.06], [-63.21, -50.85], [-63.17, -48.63], [-69.49, -47.01]],
  [[71.45, 47.38], [71.52, 50.76], [49.23, 51.13], [49.25, 47.45], [45.0, 47.44], [44.79, 37.99], [51.05, 37.9], [51.02, 32.96], [54.03, 31.91], [54.77, 28.05], [50.94, 26.2], [50.9, 21.16], [44.49, 20.45], [44.34, 11.52], [48.49, 11.46], [48.44, 8.26], [70.77, 7.95], [70.81, 11.47], [74.16, 11.47], [75.15, 47.1]],
  [[36.15, 8.49], [36.16, 11.63], [40.29, 11.59], [40.47, 20.28], [34.6, 21.22], [34.61, 26.28], [30.2, 28.79], [32.16, 32.74], [34.66, 33.26], [34.83, 38.16], [40.78, 38.04], [40.99, 47.53], [36.76, 47.66], [36.78, 51.35], [23.52, 51.57], [20.68, 44.41], [14.98, 40.5], [12.03, 39.71], [11.98, 37.22], [8.94, 36.54], [8.71, 23.61], [11.59, 23.51], [23.66, 11.15], [23.81, 8.69]],
  [[-37.55, 9.64], [-37.5, 12.66], [-40.89, 12.76], [-40.74, 21.74], [-34.66, 22.4], [-34.63, 27.69], [-30.99, 28.85], [-30.6, 32.47], [-34.46, 34.25], [-34.38, 39.41], [-40.41, 40.14], [-40.25, 48.76], [-36.13, 49.27], [-36.09, 52.61], [-23.39, 52.35], [-21.08, 46.82], [-16.1, 41.64], [-11.65, 40.26], [-11.72, 37.6], [-8.71, 36.84], [-8.93, 24.17], [-11.57, 24.24], [-24.33, 11.88], [-24.46, 9.44]],
  [[-73.74, 23.4], [-75.11, 24.0], [-74.73, 38.96], [-71.95, 43.92], [-67.32, 48.96], [-61.41, 50.45], [-61.37, 52.99], [-48.57, 52.79], [-48.47, 49.47], [-44.18, 48.83], [-44.33, 40.07], [-50.48, 39.65], [-50.66, 34.92], [-54.56, 33.01], [-54.76, 29.96], [-50.78, 27.94], [-50.82, 22.91], [-44.69, 22.27], [-44.8, 13.13], [-48.51, 13.26], [-48.56, 9.81], [-62.17, 10.02], [-62.12, 12.54], [-69.67, 15.67]],
];
const inside = (ring, x, z) => ring.reduce((odd, [ax, az], i) => { const [bx, bz] = ring[(i + 1) % ring.length]; return az > z !== bz > z && x < ax + ((z - az) * (bx - ax)) / (bz - az) ? !odd : odd; }, false);
const edgeDistance = (ring, x, z) => Math.min(...ring.map(([ax, az], i) => { const [bx, bz] = ring[(i + 1) % ring.length], l = (bx - ax) ** 2 + (bz - az) ** 2, t = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / l)); return Math.hypot(x - ax - t * (bx - ax), z - az - t * (bz - az)); }));
/** Tall clipped yews along each lawn's edge, low domes between them. */
export const TOPIARY = LAWNS.flatMap((ring) => {
  const spots = [];
  const walk = (inset, room, kind) => ring.forEach(([ax, az], i) => {
    const [bx, bz] = ring[(i + 1) % ring.length], l = Math.hypot(bx - ax, bz - az);
    for (let s = 0; s < l; s += 0.75) for (const side of [-1, 1]) {
      const x = ax + ((bx - ax) * s) / l - (side * inset * (bz - az)) / l, z = az + ((bz - az) * s) / l + (side * inset * (bx - ax)) / l;
      if (inside(ring, x, z) && edgeDistance(ring, x, z) > inset - 0.05 && spots.every((q) => Math.hypot(q.x - x, q.z - z) > (q.kind === kind ? room : 3.6))) spots.push({ x, z, kind });
    }
  });
  walk(2.6, 9.2, 'tall');
  walk(1.9, 4.6, 'low');
  return spots;
});

function yew(out, { x, z, kind }, i, d) {
  const y = ground(x), size = 0.9 + 0.2 * (((i * 37) % 11) / 10);
  if (d === 0) { if (kind === 'tall' && i % 3 !== 2) lathe(out, 'leaf', [x, z], [[y - 0.3, 1.7, 1.7], [y + 3.3 * size, 1.3, 1.3]], 4, YEW, { rotation: i }); return; }
  if (kind === 'tall') {
    const h = 3.5 * size, r = 1.65 * size, sides = d === 3 ? 14 : d === 2 ? 8 : 5;
    const layers = d === 3 ? [[y - 0.3, r * 0.96], [y + h * 0.3, r * 1.04], [y + h * 0.72, r * 0.97], [y + h * 0.9, r * 0.86], [y + h, r * 0.55]] : d === 2 ? [[y - 0.3, r], [y + h * 0.78, r * 0.97], [y + h, r * 0.6]] : [[y - 0.3, r], [y + h, r * 0.86]];
    lathe(out, 'leaf', [x, z], layers.map(([a, b]) => [a, b, b]), sides, i % 3 ? YEW : YEW_TOP, { rotation: i });
  } else {
    const r = 1.15 * size;
    if (d === 3) lathe(out, 'leaf', [x, z], [[y - 0.2, r * 0.9, r * 0.9], [y + r * 0.45, r, r], [y + r * 0.95, r * 0.78, r * 0.78], [y + r * 1.3, r * 0.35, r * 0.35]], 10, BOX, { rotation: i });
    else lathe(out, 'leaf', [x, z], [[y - 0.2, r, r], [y + r * 1.15, r * 0.6, r * 0.6]], d === 2 ? 6 : 4, BOX, { rotation: i });
  }
}

/** A person standing or, with `sit`, enthroned: robe, shoulders, head and arms. */
function figure(out, slot, [x, y, z], height, heading, color, d, { sit = false, arm = false } = {}) {
  const c = Math.cos(heading), s = Math.sin(heading), P = (f, u, r) => [x + f * c - r * s, y + u, z + f * s + r * c], k = height / 6;
  const sides = [4, 5, 8, 14][d];
  if (sit) {
    lathe(out, slot, [P(0.5 * k, 0, 0)[0], P(0.5 * k, 0, 0)[2]], [[y, 1.55 * k, 1.55 * k], [y + 0.9 * k, 1.35 * k, 1.35 * k], [y + 2.5 * k, 1.1 * k, 1.1 * k]], sides, color, { rotation: heading });
    if (d > 0) beam(out, slot, P(-0.75 * k, 0, 0), P(-0.95 * k, 4.3 * k, 0), 2.1 * k, 0.45 * k, color);
  } else lathe(out, slot, [x, z], [[y, 1.0 * k, 1.0 * k], [y + 2.6 * k, 0.72 * k, 0.72 * k]], sides, color, { rotation: heading });
  const bx = P(0, 0, 0);
  lathe(out, slot, [bx[0], bx[2]], [[y + 2.4 * k, 0.8 * k, 0.8 * k], [y + 3.7 * k, 0.95 * k, 0.95 * k], [y + 4.6 * k, 0.72 * k, 0.72 * k], [y + 4.9 * k, 0.26 * k, 0.26 * k]], sides, color, { rotation: heading });
  if (d === 0) return;
  sphere(out, slot, [bx[0], y + 5.4 * k, bx[2]], [0.5 * k, 0.62 * k, 0.5 * k], color, [4, 5, 7, 12][d], [3, 3, 5, 8][d]);
  if (d < 2) return;
  for (const r of [-1, 1]) {
    const up = arm && r > 0;
    beam(out, slot, P(0.1 * k, 4.3 * k, 0.85 * k * r), P(0.9 * k, (up ? 4.0 : 3.0) * k, 1.25 * k * r), 0.42 * k, 0.42 * k, color);
    beam(out, slot, P(0.9 * k, (up ? 4.0 : 3.0) * k, 1.25 * k * r), P((up ? 2.2 : 1.7) * k, (up ? 4.6 : 2.9) * k, (up ? 1.5 : 0.9) * k * r), 0.34 * k, 0.34 * k, color);
  }
}

/** A general on horseback, riding out from the monument; about 4.6 m from hoof to hat. */
function rider(out, [x, y, z], heading, d) {
  const c = Math.cos(heading), s = Math.sin(heading), P = (f, u, r = 0) => [x + f * c - r * s, y + u, z + f * s + r * c];
  if (d < 2) { beam(out, 'paint', P(-1.6, 1.9), P(1.7, 2.1), 1.0, 1.5, BRONZE); beam(out, 'paint', P(1.2, 2.3), P(2.2, 3.7), 0.6, 0.9, BRONZE); beam(out, 'paint', P(0.1, 2.5), P(0.1, 4.7), 0.9, 0.8, BRONZE); for (const f of [-1.2, 1.2]) beam(out, 'paint', P(f, 0), P(f, 1.6), 0.7, 0.35, BRONZE); return; }
  const n = d === 3 ? 12 : 7;
  sphere(out, 'paint', P(0, 2.15), [1.35 + 0.35 * Math.abs(c), 0.78, 1.35 + 0.35 * Math.abs(s)].map((v, i) => (i === 1 ? v : v * 0.62)), BRONZE, n, d === 3 ? 8 : 5);
  sphere(out, 'paint', P(-0.95, 2.2), [0.78, 0.8, 0.78], BRONZE, n, d === 3 ? 8 : 5);
  sphere(out, 'paint', P(0.95, 2.2), [0.74, 0.8, 0.74], BRONZE, n, d === 3 ? 8 : 5);
  beam(out, 'paint', P(1.2, 2.3), P(2.0, 3.45), 0.55, 0.95, BRONZE);
  beam(out, 'paint', P(1.85, 3.55), P(2.75, 2.95), 0.42, 0.52, BRONZE);
  beam(out, 'paint', P(-1.6, 2.5), P(-2.1, 1.0), 0.3, 0.42, BRONZE);
  for (const [f, r, lift] of [[-1.15, 0.38, 0], [-0.95, -0.38, 0], [1.1, 0.36, 0], [1.25, -0.36, 1]]) {
    beam(out, 'paint', P(f, 1.75, r), P(f + (lift ? 0.55 : 0.05), 0.95, r), 0.32, 0.42, BRONZE);
    beam(out, 'paint', P(f + (lift ? 0.55 : 0.05), 0.98, r), P(f + (lift ? 0.3 : -0.05), lift ? 0.45 : -0.05, r), 0.22, 0.28, BRONZE);
  }
  beam(out, 'paint', P(-0.05, 2.7), P(0, 4.05), 0.85, 0.62, BRONZE);
  sphere(out, 'paint', P(0.05, 4.4), [0.3, 0.36, 0.3], BRONZE, d === 3 ? 10 : 6, d === 3 ? 6 : 4);
  beam(out, 'paint', P(-0.4, 4.62), P(0.5, 4.62), 0.75, 0.16, BRONZE);
  for (const r of [-1, 1]) { beam(out, 'paint', P(0.05, 2.75, 0.45 * r), P(0.45, 1.55, 0.78 * r), 0.36, 0.4, BRONZE); beam(out, 'paint', P(0, 3.85, 0.45 * r), P(0.75, 3.2, 0.42 * r), 0.24, 0.26, BRONZE); }
}

const grown = (ring, by) => ring.map(([x, z]) => { const l = Math.hypot(x, z); return [x * (1 + by / l), z * (1 + by / l)]; });
/** A square with cut corners, half-width `a`, corner cut `c`. */
const cut = (a, c) => [[a, a - c], [a - c, a], [c - a, a], [-a, a - c], [-a, c - a], [c - a, -a], [a - c, -a], [a, c - a]];
const CX = -0.5, CZ = 0.1;
const at = (ring) => ring.map(([x, z]) => [x + CX, z + CZ]);
const DIAGONALS = [[1, 1], [1, -1], [-1, -1], [-1, 1]];

function monument(out, d) {
  // Granite steps, then the cross-shaped plinth that carries the generals on its corners.
  const steps = d > 1 ? [[9.6, 0.45], [9.05, 0.9], [8.5, 1.35]] : [[9.4, 1.35]];
  let y = -1.2;
  for (const [a, top] of steps) { extrude(out, 'stone', at(cut(a, a * 0.55)), y, top, GRANITE); y = top - (d > 1 ? 0.02 : 0); }
  extrude(out, 'stone', at(cut(5.9, 2.6)), 1.3, 3.0, PLINTH);
  for (const [sx, sz] of DIAGONALS) {
    const h = Math.atan2(sz, sx), p = [CX + sx * 5.25, CZ + sz * 5.0];
    const c = Math.cos(h), s = Math.sin(h), Q = (f, r) => [p[0] + f * c - r * s, p[1] + f * s + r * c];
    const block = (l, w) => [Q(l, w), Q(-l, w), Q(-l, -w), Q(l, -w)];
    extrude(out, 'stone', block(2.7, 1.45), 1.3, 3.95, PLINTH);
    if (d > 1) { extrude(out, 'stone', block(2.95, 1.65), 3.9, 4.25, GRANITE); extrude(out, 'stone', block(2.95, 1.65), 1.3, 1.75, GRANITE); }
    if (d > 0) rider(out, [p[0], d > 1 ? 4.25 : 3.95, p[1]], h, d); else abox(out, 'paint', [p[0] - 0.9, 3.9, p[1] - 0.9], [p[0] + 0.9, 8.2, p[1] + 0.9], BRONZE);
  }
  // The pedestal: base, die with its reliefs between paired columns, entablature.
  if (d > 0) extrude(out, 'paint', at(cut(3.55, 0.9)), 2.9, 4.6, DARK);
  extrude(out, 'paint', at(cut(2.65, 0.7)), d > 0 ? 4.5 : 2.9, 11.3, DARK);
  extrude(out, 'paint', at(cut(3.35, 0.9)), 11.2, 11.9, CORNICE);
  if (d > 1) { extrude(out, 'paint', at(cut(3.7, 0.95)), 11.85, 12.25, CORNICE); extrude(out, 'paint', at(cut(2.75, 0.7)), 12.2, 13.3, DARK); extrude(out, 'paint', at(cut(3.0, 0.75)), 13.25, 13.5, CORNICE); }
  else extrude(out, 'paint', at(cut(2.8, 0.7)), 11.85, 13.5, CORNICE);
  if (d > 1)
    for (const [sx, sz] of DIAGONALS) for (const [u, v] of [[3.05, 2.1], [2.1, 3.05]]) {
      const p = [CX + sx * u, CZ + sz * v];
      lathe(out, 'paint', p, d === 3 ? [[4.6, 0.42, 0.42], [4.85, 0.42, 0.42], [4.95, 0.31, 0.31], [10.3, 0.27, 0.27], [10.5, 0.34, 0.34], [11.2, 0.46, 0.46]] : [[4.6, 0.33, 0.33], [10.4, 0.28, 0.28], [11.2, 0.42, 0.42]], d === 3 ? 12 : 6, COLUMN);
      if (d === 3) lathe(out, 'paint', p, [[10.35, 0.36, 0.36], [11.18, 0.5, 0.5]], 8, PATINA, { capTop: false });
    }
  // Reliefs in round-headed fields, and the four advisers standing before them.
  for (const [k, [nx, nz]] of [[1, 0], [0, 1], [-1, 0], [0, -1]].entries()) {
    if (d > 1) {
      const o = 2.72, w = 1.25, ring = [[-w, 5.4], [w, 5.4], [w, 8.7]];
      for (let i = 1; i < 8; i++) ring.push([w * Math.cos((i / 8) * Math.PI), 8.7 + w * Math.sin((i / 8) * Math.PI)]);
      ring.push([-w, 8.7]);
      const F = ([u, h], e) => [CX + nx * (o + e) - nz * u, h, CZ + nz * (o + e) + nx * u];
      for (let i = 1; i + 1 < ring.length; i++) { const p = [ring[0], ring[i + 1], ring[i]].map((q) => F(q, 0)); out.addTriangle('paint', 'palette:#ffffff', p, [nx, 0, nz], [[0, 0], [1, 0], [0, 1]], PATINA); }
      if (d === 3) for (const [u, h] of [[-0.7, 6.3], [0, 6.6], [0.65, 6.2], [-0.35, 7.6], [0.4, 7.7]]) sphere(out, 'paint', F([u, h], 0), [0.26 + 0.1 * Math.abs(nz), 0.62, 0.26 + 0.1 * Math.abs(nx)], BRONZE, 8, 6);
    }
    if (d > 0) figure(out, 'paint', [CX + nx * 4.15, d > 1 ? 4.55 : 3, CZ + nz * 4.05], d > 1 ? 3.2 : 4.4, Math.atan2(nz, nx), BRONZE, d === 1 ? 1 : d, { arm: k === 1 });
  }
  // The empress on her throne, one hand held out toward the Ring; four seated Virtues at her corners.
  if (d > 1) for (const [sx, sz] of DIAGONALS) figure(out, 'paint', [CX + sx * 2.45, 13.5, CZ + sz * 2.45], 2.1, Math.atan2(sz, sx), BRONZE, d === 3 ? 2 : 1, { sit: true });
  figure(out, 'paint', [CX - 0.2, 13.5, CZ], 5.86, 0, BRONZE, d, { sit: true, arm: true });
  // Granite bollards and chains on the mapped octagon.
  if (d > 1) {
    const posts = OCTAGON.flatMap(([ax, az], i) => { const [bx, bz] = OCTAGON[(i + 1) % 8], n = Math.max(2, Math.round(Math.hypot(bx - ax, bz - az) / 3.2)); return Array.from({ length: n }, (_, j) => [ax + ((bx - ax) * j) / n, az + ((bz - az) * j) / n]); });
    posts.forEach(([x, z], i) => {
      lathe(out, 'stone', [x, z], [[-0.4, 0.27, 0.27], [0.85, 0.22, 0.22], [1.0, 0.12, 0.12]], d === 3 ? 8 : 4, GRANITE);
      if (d === 3) { const [u, v] = posts[(i + 1) % posts.length]; beam(out, 'paint', [x, 0.75, z], [(x + u) / 2, 0.48, (z + v) / 2], 0.09, 0.09, DARK); beam(out, 'paint', [(x + u) / 2, 0.48, (z + v) / 2], [u, 0.75, v], 0.09, 0.09, DARK); }
    });
  } else if (d === 1) extrude(out, 'stone', grown(OCTAGON, -0.2), -0.6, 0.3, GRANITE);
}

function basin(out, [x, z], i, d) {
  const y = ground(x), n = [5, 8, 20, 40][d];
  if (d > 1) {
    lathe(out, 'stone', [x, z], [[y - 0.8, 4.06, 4.06], [y + 0.5, 4.06, 4.06], [y + 0.58, 3.98, 3.98], [y + 0.58, 3.55, 3.55], [y + 0.3, 3.5, 3.5]], n, RIM, { capTop: false });
    lathe(out, 'water', [x, z], [[y + 0.1, 3.52, 3.52], [y + 0.4, 3.52, 3.52]], n, POOL);
  } else { lathe(out, 'stone', [x, z], [[y - 0.6, 4.06, 4.06], [y + 0.45, 4.06, 4.06]], n, d ? POOL : RIM); }
  if (d === 0) return;
  lathe(out, 'stone', [x, z], [[y + 0.3, 1.35, 1.35], [y + 0.95, 1.05, 1.05], [y + 1.35, 0.6, 0.6]], [4, 5, 7, 12][d], RIM, { rotation: i });
  if (d > 0) figure(out, 'stone', [x, y + 1.25, z], 2.3, i * 1.7, FIGURE, d === 1 ? 1 : 2, { sit: true, arm: true });
  if (d === 3) for (const a of [0.6, 2.7, 4.8]) figure(out, 'stone', [x + 1.25 * Math.cos(a + i), y + 0.45, z + 1.25 * Math.sin(a + i)], 1.7, a + i, FIGURE, 2, { sit: true });
}

const draw = (d) => (out) => {
  monument(out, d);
  BASINS.forEach((b, i) => basin(out, b, i, d));
  TOPIARY.forEach((t, i) => yew(out, t, i, d));
};
export const raw = { skyline: draw(0), district: draw(1), street: draw(2), closeup: draw(3) };
const wrap = (build, maxTriangles) => layered(outward(build, { maxTriangles }), { over: ['paint', 'stone', 'leaf', 'water'] });
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
