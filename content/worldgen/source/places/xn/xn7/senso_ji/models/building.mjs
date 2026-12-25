/**
 * Senso-ji, Asakusa, Tokyo: the great Kannon hall of 1958 under its light tiled roof, the two-storeyed
 * Hozomon of 1964, the five-storeyed pagoda of 1973 on its podium among low cloisters, the copper-roofed
 * halls of the court between them, and 300 m to the south the Kaminarimon of 1960 with its red lantern.
 * The shopping street between the two gates is the map's own.
 *
 * Frame (footprint.json): the front faces +Z, south; Y = 0 is the paved court. Plans follow the mapped
 * roofs; the heights of hall, gates and pagoda are the published ones, the rest is read from photographs.
 * Levels: 0 skyline (a short function of its own), 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { GOLD, WHITE, around, bays, box, brackets, flat, flight, frame, hipped, irimoya, lathe, pick, post, quad, railing, rgb, ridge, sectionRoof, side, slab } from './wa.mjs';

export const surfaces = {
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.6 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.75 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.6 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.93 },
};

const RED = rgb('b9382b'),
  DEEP = rgb('8c2a22'),
  TILE = rgb('8d9298'),
  SLATE = rgb('666b71'),
  HIP = rgb('5f646a'),
  COPPER = rgb('8aa395'),
  COPPEREDGE = rgb('5f7f70'),
  DARK = rgb('2b2320'),
  SHUT = rgb('3f7a63'),
  STONE = rgb('b7b2a7'),
  PAVE = rgb('c6c2b8'),
  BAND = rgb('dcd8cd'),
  LAMP = rgb('c5281f'),
  BLACK = rgb('211c1b'),
  STRAW = rgb('c9ab6c'),
  BRONZE = rgb('59605a'),
  UNDER = ['paint', DEEP, WHITE];

const tiled = (wall, more) => ({ color: SLATE, edge: HIP, hipColor: HIP, under: UNDER, wall, thick: 0.4, rafters: 0.6, face: ['plaster', WHITE], board: RED, beams: ['paint', RED], ...more });
const wall = (panel, more) => ({ post: RED, slot: 'paint', panel, width: 0.45, bars: SHUT, ...more });

/** A paper lantern: red body, black bands and rings, and the strokes of its lettering. */
function lantern(out, f, x, z, y0, h, r, detail, { color = LAMP, band = BLACK, letters = false } = {}) {
  const n = pick(detail, 0, 6, 10, 20),
    c = f.xz(x, z),
    Y = (t) => f.y + y0 + h * t;
  if (!n) return;
  const body = detail === 3 ? [[0.12, 0.72], [0.2, 0.9], [0.32, 0.99], [0.5, 1.02], [0.68, 0.99], [0.8, 0.9], [0.88, 0.72]] : [[0.12, 0.74], [0.32, 1], [0.68, 1], [0.88, 0.74]];
  lathe(out, 'paint', c, body.map(([t, k]) => [Y(t), r * k, r * k]), n, color);
  lathe(out, 'paint', c, [[Y(0), r * 0.62, r * 0.62], [Y(0.13), r * 0.76, r * 0.76]], n, detail > 1 ? GOLD : band);
  lathe(out, 'paint', c, [[Y(0.87), r * 0.76, r * 0.76], [Y(1), r * 0.6, r * 0.6]], n, band);
  if (!letters || detail < 3) return;
  // Bold strokes, front and back.
  const at = (u, v, s) => { const a = u * 0.75, k = r * (1.05 - 1.1 * Math.pow(Math.abs(v - 0.5), 2.2)); return [x + s * Math.sin(a) * k, y0 + h * v, z + s * Math.cos(a) * k]; };
  const bar = (u0, u1, v0, v1) => { for (const s of [1, -1]) quad(out, 'paint', f, at(u0, v0, s), at(u1, v0, s), at(u1, v1, s), at(u0, v1, s), BLACK); };
  for (const [a, b, d, e] of [[-0.62, 0.62, 0.79, 0.82], [-0.85, 0.85, 0.72, 0.755], [-0.06, 0.06, 0.56, 0.79], [-0.55, -0.16, 0.655, 0.685], [0.16, 0.55, 0.655, 0.685], [-0.6, 0.6, 0.6, 0.63], [-0.6, 0.6, 0.53, 0.56], [-0.6, -0.48, 0.53, 0.63], [0.48, 0.6, 0.53, 0.63], [-0.85, -0.72, 0.2, 0.49], [0.72, 0.85, 0.2, 0.49], [-0.72, -0.14, 0.455, 0.49], [0.14, 0.72, 0.455, 0.49], [-0.72, -0.14, 0.4, 0.425], [0.14, 0.72, 0.4, 0.425], [-0.72, -0.14, 0.34, 0.37], [0.14, 0.72, 0.34, 0.37], [-0.24, -0.14, 0.34, 0.49], [0.14, 0.24, 0.34, 0.49]]) bar(a, b, d, e);
}

/** The Kannon hall: ten bays square on a high podium, one vast hip-and-gable roof over all of it. */
function hondo(out, detail) {
  const f = frame(5.4, -41.5, 0),
    X = 17.2,
    Z = 16.2,
    F = 3.3,
    T = 9.4;
  box(out, 'stone', f, [-20.4, -2, -19.6], [20.4, 0.9, 19.6], STONE);
  box(out, 'plaster', f, [-19.4, 0.8, -18.6], [19.4, F - 0.4, 18.6], WHITE, { top: false });
  if (detail > 1) for (const S of around(f, 19.4, 18.6)) bays(out, S, 0, S.length, detail === 3 ? 10 : 5, 0.9, F - 0.4, detail, wall((i) => (i % 3 === 1 ? ['paint', DEEP] : ['plaster', WHITE])));
  box(out, 'paint', f, [-20.2, F - 0.45, -19.4], [20.2, F, 19.4], RED, { bottom: true, topSlot: 'stone', topColor: PAVE });
  railing(out, f, [[9.6, 19.2], [20, 19.2], [20, -19.2], [-20, -19.2], [-20, 19.2], [-9.6, 19.2]], F, detail, { color: RED, slot: 'paint', h: 1.05, caps: detail === 3, gap: 1.9 });
  flight(out, 'stone', frame(5.4, -41.5, 0), 9.2, 19.4, F, 25.6, 0.05, 18, detail, PAVE, { side: STONE, wall: 0.6, base: 0.5 });
  // The walls; the five middle bays of the front stand open to a dark hall.
  box(out, 'plaster', f, [-X, F - 0.1, -Z], [X, 11.2, Z - 3.6], WHITE, { top: false });
  box(out, 'plaster', f, [-X, F - 0.1, Z - 3.7], [-X + 6.6, 11.2, Z], WHITE, { top: false });
  box(out, 'plaster', f, [X - 6.6, F - 0.1, Z - 3.7], [X, 11.2, Z], WHITE, { top: false });
  box(out, 'paint', f, [-X + 6.5, T - 0.9, Z - 3.7], [X - 6.5, 11.2, Z], RED, { bottom: true, top: false });
  const pan = (i, n) => (i === 0 || i === n - 1 ? ['paint', SHUT] : i % 2 ? ['paint', DEEP] : ['plaster', WHITE, 'white']);
  const A = around(f, X, Z);
  if (detail) {
    for (const k of [1, 2, 3]) bays(out, A[k], 0, A[k].length, detail === 3 ? 9 : 5, F, T, detail, wall(pan, { width: 0.7 }));
    for (const [a, b] of [[0, 6.6], [2 * X - 6.6, 2 * X]]) bays(out, A[0], a, b, 2, F, T, detail, wall(() => ['paint', SHUT], { width: 0.7 }));
    flat(out, 'paint', side(f, [-X + 6.6, Z - 3.6], [X - 6.6, Z - 3.6]), 0, 2 * X - 13.2, F, T - 0.8, 0.1, DARK);
    const n = pick(detail, 0, 5, 8, 14);
    for (const u of [-10.6, -6.4, -2.2, 2.2, 6.4, 10.6]) post(out, 'paint', f, u, Z - 0.1, F, T, 0.42, n, RED);
    // The canopy's own posts and beam at the head of the steps.
    for (const u of [-9.6, -3.3, 3.3, 9.6]) post(out, 'paint', f, u, 21.4, detail > 1 ? 1.2 : 0, 10.1, 0.42, n, RED);
    box(out, 'paint', f, [-10.6, 8.7, 21.1], [10.6, 9.9, 21.7], RED, { bottom: true });
    if (detail > 1) for (const u of [-9.6, -3.3, 3.3, 9.6]) box(out, 'paint', f, [u - 0.25, 8.9, Z], [u + 0.25, 9.6, 21.3], RED, { bottom: true });
    if (detail > 1) flat(out, 'plaster', side(f, [-9.2, 21.7], [9.2, 21.7]), 0, 18.4, 9.05, 9.6, 0.05, WHITE);
  }
  lantern(out, f, 0, 18.4, 4.9, 4.2, 1.6, detail);
  if (detail > 1) for (const s of [-1, 1]) box(out, 'plaster', f, [s * 3.3 - 0.5, 3.4, 21.85], [s * 3.3 + 0.5, 8.4, 21.95], rgb('f3ead2'));
  brackets(out, f, X, Z, T - 0.1, 11.3, 3.4, detail, { color: RED, step: 2.2, under: detail > 1 ? ['plaster', WHITE] : null });
  irimoya(out, 'tile', f, { hx: 24.85, hz: 24.2, yE: 11.4, yR: 28.2, gx: 12.4, gable: 0.56, sag: 0.4, lift: 1.1, verge: 0.9 }, detail, tiled([X + 3.3, Z + 3.3, 0.3], { color: TILE, thick: 0.6, rafters: 0.65 }));
  ridge(out, f, 13.3, 28.1, 1.1, 0.9, detail, { color: TILE, pale: BAND });
  if (detail > 1) {
    // Gilt scrollwork in the gables, plates on the barge boards.
    const y = (t) => 28.2 - 16.8 * (t + 0.4 * t * (1 - t));
    for (const e of [-1, 1]) {
      const S = e > 0 ? side(f, [12.42, 11], [12.42, -11]) : side(f, [-12.42, -11], [-12.42, 11]);
      const base = y(0.56) + 0.6;
      for (const [u, h] of [[4.8, 1.5], [7.9, 4], [11, 7.6], [14.1, 4], [17.2, 1.5]]) flat(out, 'paint', S, u - 0.32, u + 0.32, base, base + h, 0.2, RED);
      flat(out, 'paint', S, 2.2, 19.8, base - 0.4, base + 0.35, 0.28, RED);
      flat(out, 'paint', S, 5.6, 16.4, base + 2.9, base + 3.5, 0.28, RED);
      // Gilt scrolls between the struts and along the verge.
      for (const [u, v, w, h] of [[6.35, 0.6, 1.9, 0.9], [9.45, 0.6, 1.9, 1.5], [12.55, 0.6, 1.9, 1.5], [15.65, 0.6, 1.9, 0.9], [9.5, 3.9, 1.5, 1.1], [12.5, 3.9, 1.5, 1.1]]) flat(out, 'paint', S, u - w / 2, u + w / 2, base + v, base + v + h, 0.14, GOLD);
    }
  }
  // The stair halls on the west and east sides.
  for (const s of [-1, 1]) {
    const g = frame(5.4 + s * 20.6, -38, 0, [s, 0]);
    box(out, 'paint', g, [-2.6, -1, -1.4], [2.6, 5.6, 2.4], RED, { top: false });
    if (detail) {
      sectionRoof(out, 'tile', frame(5.4 + s * 20.6, -38, 0, [0, 1]), [[-3.6, 5.5], [-1.8, 6], [0, 7], [1.8, 6], [3.6, 5.5]], 3.2, detail, { color: SLATE, edge: HIP, thick: 0.3, under: ['paint', DEEP], board: ['paint', RED] });
      flat(out, 'paint', side(g, [-1.2, 2.4], [1.2, 2.4]), 0, 2.4, 0.2, 3.6, 0.08, DARK);
    }
  }
}

/** The Hozomon: two full storeys of roof, five bays, three lanterns, and straw sandals on its north face. */
function hozomon(out, detail) {
  const f = frame(4.5, 48.4, 0),
    X = 10.5,
    Z = 4,
    T = 6;
  box(out, 'stone', f, [-13.4, -2, -6.8], [13.4, 0.3, 6.8], PAVE);
  const cols = [-X, -6.3, -2.4, 2.4, 6.3, X];
  // The guardians' rooms at both ends.
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-X, -6.3] : [6.3, X];
    box(out, 'plaster', f, [a, 0.2, -Z], [b, 7.6, Z], WHITE, { top: false });
    if (detail) {
      for (const S of [side(f, [a, Z], [b, Z]), side(f, [b, -Z], [a, -Z])]) bays(out, S, 0, b - a, 1, 0.4, T, detail, wall(() => ['paint', DARK, 'lattice'], { width: 0.7 }));
      const O = s < 0 ? side(f, [-X, -Z], [-X, Z]) : side(f, [X, Z], [X, -Z]),
        I = s < 0 ? side(f, [-6.3, Z], [-6.3, -Z]) : side(f, [6.3, -Z], [6.3, Z]);
      for (const S of [O, I]) bays(out, S, 0, 2 * Z, 2, 0.4, T, detail, wall(() => ['paint', RED], { width: 0.6 }));
    }
  }
  if (detail) for (const u of cols) for (const v of detail > 1 ? [-Z, 0, Z] : [-Z, Z]) if (Math.abs(u) < 3 || v) post(out, 'paint', f, u, v, 0.25, T + 0.3, 0.45, pick(detail, 0, 4, 7, 14), RED);
  box(out, 'paint', f, [-X - 0.1, T - 0.4, -Z - 0.15], [X + 0.1, 7.8, Z + 0.15], RED, { bottom: true, top: false });
  if (detail > 1) for (const S of [side(f, [-X, Z], [X, Z]), side(f, [X, -Z], [-X, -Z])]) for (let i = 0; i < 5; i++) flat(out, 'plaster', S, cols[i] + X + 0.5, cols[i + 1] + X - 0.5, T + 0.35, T + 0.95, 0.22, WHITE);
  brackets(out, f, X, Z, T + 0.9, 8.1, 2.4, detail, { color: RED, step: 2.1, under: detail > 1 ? ['plaster', WHITE] : null });
  const u = 10,
    w = 3.6;
  hipped(out, 'tile', f, { hx: 15.8, hz: 9.15, tx: u + 0.2, tz: w + 0.2, yE: 8, yT: 10.7, sag: detail === 2 ? 0.05 : 0.22, lift: 0.75 }, detail, tiled([X + 2.3, Z + 2.3, 0.3], { cols: pick(detail, 1, 2, 4, 8), rows: pick(detail, 1, 1, 1, 3) }));
  brackets(out, f, u, w, 10.4, 11.2, 1.4, detail, { color: RED, step: 2.2 });
  box(out, 'paint', f, [-u - 1.6, 11.1, -w - 1.6], [u + 1.6, 11.35, w + 1.6], RED, { bottom: true });
  const r = [u + 1.5, w + 1.5];
  railing(out, f, [[-r[0], r[1]], [r[0], r[1]], [r[0], -r[1]], [-r[0], -r[1]], [-r[0], r[1]]], 11.35, detail, { color: RED, slot: 'paint', h: 0.95, caps: false, gap: 1.6 });
  box(out, 'plaster', f, [-u, 10.2, -w], [u, 15.6, w], WHITE, { top: false });
  around(f, u, w).forEach((S, k) => bays(out, S, 0, S.length, k % 2 ? 2 : 5, 11.35, 13.9, detail, wall((i, n) => (n === 5 && i % 2 === 0 ? ['paint', SHUT] : ['paint', DEEP]), { width: 0.6 })));
  brackets(out, f, u, w, 13.8, 15.5, 2.9, detail, { color: RED, step: 2.1, under: detail > 1 ? ['plaster', WHITE] : null });
  irimoya(out, 'tile', f, { hx: 15.7, hz: 9.1, yE: 15.5, yR: 21.7, gx: 11, gable: 0.55, sag: 0.34, lift: 0.95, verge: 0.6 }, detail, tiled([u + 2.8, w + 2.8, 0.3], { color: rgb('7b8086'), thick: 0.5 }));
  ridge(out, f, 11.7, 21.6, 0.75, 0.65, detail, { color: TILE, pale: BAND });
  lantern(out, f, 0, 1.2, 2, 3.75, 1.35, detail);
  if (detail > 1) {
    for (const s of [-1, 1]) lantern(out, f, s * 4.35, 1.2, 2.4, 2.75, 0.75, detail, { color: rgb('b98f35'), band: BLACK });
    // The name board under the upper eave.
    const S = side(f, [-u, w], [u, w]);
    slab(out, 'paint', S, u - 0.95, u + 0.95, 12.2, 15, 2.6, 2.75, GOLD);
    flat(out, 'paint', S, u - 0.65, u + 0.65, 12.5, 14.7, 2.82, BLACK);
    // Two straw sandals on the north face, 4.5 m long.
    for (const s of [-1, 1]) lathe(out, 'paint', f.xz(s * 8.4, -Z - 0.45), [[1.2, 0.35, 0.16], [1.7, 0.72, 0.22], [3.4, 0.62, 0.22], [5, 0.74, 0.22], [5.6, 0.4, 0.16]], detail === 3 ? 12 : 8, STRAW);
  }
}

/** The pagoda: five storeys of 18 m eaves, gilt spire, on a podium 5 m high. */
function pagoda(out, detail) {
  const P = 5;
  box(out, 'stone', frame(-53, 38.6, 0), [-10.6, -2, -16], [10.6, P, 16], STONE, { topColor: PAVE });
  if (detail) railing(out, frame(-53, 38.6, 0), [[-10.4, 15.8], [10.4, 15.8], [10.4, -15.8], [-10.4, -15.8], [-10.4, 15.8]], P, detail, { color: RED, slot: 'paint', h: 1, caps: false, gap: 2 });
  const f = frame(-52.8, 34.2, P);
  box(out, 'stone', f, [-6.4, -0.1, -6.4], [6.4, 1, 6.4], PAVE);
  const T = [[4.5, 9.25], [4.2, 9], [3.9, 8.75], [3.6, 8.5], [3.35, 8.25]].map(([h, e], i) => ({ h, e, y0: i ? 5.1 * i + 2.8 : 1, y1: 5.1 * i + 4.6, yE: 5.1 * i + 5.7 }));
  T.forEach(({ h, e, y0, y1, yE }, i) => {
    box(out, 'plaster', f, [-h, y0 - 0.8, -h], [h, yE, h], WHITE, { top: false });
    if (i) {
      const r = h + 1.35;
      if (detail) box(out, 'paint', f, [-r - 0.05, y0 - 0.35, -r - 0.05], [r + 0.05, y0, r + 0.05], RED, { bottom: detail > 1 });
      railing(out, f, detail > 1 ? [[-r, r], [r, r], [r, -r], [-r, -r], [-r, r]] : [[-r, r], [r, r]], y0, detail === 1 ? 1 : 2, { color: RED, slot: 'paint', h: 0.8, caps: false, gap: 1.4 });
    }
    if (detail) for (const S of around(f, h, h)) bays(out, S, 0, S.length, 3, y0, y1, detail, wall((k) => (k === 1 ? ['paint', DEEP] : ['paint', SHUT]), { width: 0.4 }));
    brackets(out, f, h, h, y1 - 0.1, yE + 0.05, 2.8, detail, { color: RED, step: (2 * h) / 3 });
    const last = i === 4;
    const t = last ? 0.7 : T[i + 1].h + 0.4;
    hipped(out, 'tile', f, { hx: e, hz: e, tx: t, tz: t, yE, yT: last ? 32.6 : T[i + 1].y0 - 0.25, sag: detail === 2 ? 0.08 : last ? 0.36 : 0.25, lift: 0.8 }, detail, tiled([h + 2.7, h + 2.7, 0.35], { thick: 0.36, rafters: 0.7, cols: pick(detail, 1, 1, 2, 6), rows: pick(detail, 1, 1, last ? 2 : 1, last ? 4 : 2) }));
    if (detail === 3) for (const a of [-1, 1]) for (const b of [-1, 1]) lathe(out, 'paint', f.xz(a * (e - 0.35), b * (e - 0.35)), [[f.y + yE - 0.55, 0.2, 0.2], [f.y + yE - 0.05, 0.1, 0.1], [f.y + yE + 0.35, 0.03, 0.03]], 5, GOLD);
  });
  // The spire: box, bowl, nine rings, water-flame and jewels, all gilt.
  const c = f.xz(0, 0),
    Y = (v) => f.y + v;
  box(out, 'paint', f, [-0.95, 32.3, -0.95], [0.95, 33.4, 0.95], GOLD, { bottom: true });
  if (detail === 1) {
    lathe(out, 'paint', c, [[Y(33.3), 0.8, 0.8], [Y(43.5), 0.5, 0.5], [Y(48), 0, 0]], 4, GOLD);
    return;
  }
  const n = pick(detail, 0, 4, 6, 12);
  lathe(out, 'paint', c, [[Y(33.4), 0.95, 0.95], [Y(34), 0.75, 0.75], [Y(34.4), 0.3, 0.3]], n, GOLD);
  lathe(out, 'paint', c, [[Y(33.8), 0.2, 0.2], [Y(47), 0.12, 0.12]], detail === 3 ? 6 : 4, GOLD, { capTop: false });
  const rings = detail === 3 ? 9 : 5;
  for (let i = 0; i < rings; i++) {
    const y = 35.1 + (i * 7.4) / (rings - 1),
      r = 0.95 - (0.3 * i) / rings,
      t = detail === 3 ? 0.24 : 0.42;
    lathe(out, 'paint', c, [[Y(y - t), 0.24, 0.24], [Y(y - t * 0.4), r, r], [Y(y + t * 0.4), r, r], [Y(y + t), 0.24, 0.24]], n, GOLD);
  }
  for (const a of [0, 1]) {
    const p = (u, v) => (a ? [u, v, 0] : [0, v, u]);
    quad(out, 'paint', f, p(-0.62, 44.6), p(0, 43.3), p(0.62, 44.6), p(0, 46.2), GOLD);
  }
  lathe(out, 'paint', c, [[Y(46.2), 0.08, 0.08], [Y(46.7), 0.36, 0.36], [Y(47.1), 0.14, 0.14], [Y(47.4), 0.28, 0.28], [Y(48), 0, 0]], n, GOLD);
}

/** A long low hall, its ridge along the longer side: tiled or in green copper, red posts, white walls. */
function hall(out, [x0, z0, x1, z1], { h = 3.8, rise = 3, roof = 'tile', gable = 0.55, wallIn = 1.3, open = false, step = 2.6, floor = 0.4 }, detail) {
  const along = x1 - x0 >= z1 - z0,
    f = frame((x0 + x1) / 2, (z0 + z1) / 2, 0, along ? [0, 1] : [1, 0]),
    hx = Math.max(x1 - x0, z1 - z0) / 2,
    hz = Math.min(x1 - x0, z1 - z0) / 2,
    X = hx - wallIn,
    Z = hz - wallIn;
  box(out, 'stone', f, [-hx + 0.6, -2, -hz + 0.6], [hx - 0.6, floor, hz - 0.6], STONE, { topColor: PAVE });
  const k = open ? 0.55 : 1;
  box(out, 'plaster', f, [-X * k, floor - 0.1, -Z * k], [X * k, h + 0.2, Z * k], open ? rgb('6a4a3a') : WHITE, { top: false });
  if (detail) around(f, X, Z).forEach((S) => {
    const n = Math.max(1, Math.round(S.length / (detail === 3 ? step : step * 2.2)));
    if (detail === 1) return flat(out, 'paint', S, 0, S.length, h - 0.7, h, 0.05, RED);
    return bays(out, S, 0, S.length, n, floor, h, detail, wall(open ? () => [null, WHITE] : (i) => (i % 3 === 1 ? ['paint', DEEP] : ['plaster', WHITE, 'white']), { width: 0.3 }));
  });
  const green = roof === 'copper';
  irimoya(out, roof, f, { hx, hz, yE: h, yR: h + rise, gx: hx - hz * 0.55, gable, sag: 0.32, lift: 0.3, verge: 0.4 }, Math.min(detail, 3), tiled([X, Z, 0.3], { color: green ? COPPER : SLATE, edge: green ? COPPEREDGE : HIP, hipColor: green ? COPPEREDGE : HIP, thick: 0.35, rafters: detail === 3 ? 0.8 : 0 }));
  ridge(out, f, hx - hz * 0.55 + 0.4, h + rise - 0.06, 0.4, 0.45, detail === 3 ? 3 : Math.min(detail, 1), { slot: roof, color: green ? COPPEREDGE : TILE, cap: green ? COPPEREDGE : HIP, pale: green ? COPPER : BAND });
}

/** The water pavilion: a pyramid of green copper with a jewel, and the dragon basin under it. */
function chozuya(out, detail) {
  const f = frame(14.2, -1.6, 0);
  box(out, 'stone', f, [-4.2, -2, -4.2], [4.2, 0.25, 4.2], PAVE);
  const n = pick(detail, 4, 4, 6, 10);
  if (detail) for (const u of [-3.1, 3.1]) for (const v of detail > 1 ? [-3.1, 0, 3.1] : [-3.1, 3.1]) post(out, 'paint', f, u, v, 0.2, 4.3, 0.26, n, RED);
  for (const S of around(f, 3.1, 3.1)) slab(out, 'paint', S, -0.2, S.length + 0.2, 3.7, 4.4, -0.2, 0.2, RED);
  hipped(out, 'copper', f, { hx: 4.75, hz: 4.75, tx: 0.45, tz: 0.45, yE: 4.4, yT: 8.1, sag: 0.4, lift: 0.4 }, detail, tiled([3.1, 3.1, 0.3], { color: COPPER, edge: COPPEREDGE, hipColor: COPPEREDGE, thick: 0.35, rafters: 0.6 }));
  if (detail > 1) {
    box(out, 'copper', f, [-0.6, 7.9, -0.6], [0.6, 8.6, 0.6], COPPEREDGE);
    lathe(out, 'copper', f.xz(0, 0), [[8.55, 0.3, 0.3], [8.9, 0.42, 0.42], [9.3, 0.2, 0.2], [9.6, 0, 0]], n, COPPEREDGE);
    lathe(out, 'stone', f.xz(0, 0), [[0.2, 1.7, 1.7], [1, 1.8, 1.8]], n * 2, STONE);
    lathe(out, 'paint', f.xz(0, 0), [[0.9, 0.35, 0.35], [2.2, 0.3, 0.3], [2.6, 0, 0]], n, BRONZE);
  }
}
/** The great incense burner before the hall. */
function burner(out, detail) {
  if (detail < 2) return;
  const f = frame(4.7, 2.2, 0),
    n = detail === 3 ? 14 : 8;
  box(out, 'stone', f, [-1.9, -0.5, -1.9], [1.9, 0.4, 1.9], STONE);
  lathe(out, 'paint', f.xz(0, 0), [[0.35, 0.7, 0.7], [0.9, 0.55, 0.55], [1.3, 1.05, 1.05], [1.8, 1.1, 1.1]], n, BRONZE);
  for (const [a, b] of [[-0.9, -0.9], [0.9, -0.9], [0.9, 0.9], [-0.9, 0.9]]) post(out, 'paint', f, a, b, 0.4, 3, 0.09, 5, BRONZE);
  lathe(out, 'paint', f.xz(0, 0), [[2.85, 1.7, 1.7], [3, 1.75, 1.75], [3.35, 0.9, 0.9], [3.7, 0.25, 0.25], [4.1, 0, 0]], n, BRONZE);
}

/** The Kaminarimon: eight posts, a tiled gable and the lantern of the thunder gate. */
function kaminarimon(out, detail) {
  const f = frame(4.15, 361.1, 0),
    X = 5.6,
    Z = 3.3,
    T = 5;
  box(out, 'stone', f, [-7.4, -2.2, -4.6], [7.4, 0.35, 4.6], PAVE);
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-X, -2.35] : [2.35, X];
    box(out, 'plaster', f, [a, 0.3, -Z], [b, 6, Z], WHITE, { top: false });
    if (!detail) continue;
    for (const S of [side(f, [a, Z], [b, Z]), side(f, [b, -Z], [a, -Z])]) {
      bays(out, S, 0, b - a, 1, 0.45, T, detail, wall(() => ['paint', DARK, 'lattice'], { width: 0.55 }));
      if (detail > 1) { flat(out, 'paint', S, 0.3, b - a - 0.3, 0.5, 1.5, 0.1, SHUT); flat(out, 'paint', S, 0.3, b - a - 0.3, 3.9, 4.4, 0.12, SHUT); }
    }
    const O = s < 0 ? side(f, [-X, -Z], [-X, Z]) : side(f, [X, Z], [X, -Z]),
      I = s < 0 ? side(f, [-2.35, Z], [-2.35, -Z]) : side(f, [2.35, -Z], [2.35, Z]);
    bays(out, O, 0, 2 * Z, 2, 0.45, T, detail, wall(() => ['plaster', WHITE, 'white'], { width: 0.5 }));
    if (detail > 1) bays(out, I, 0, 2 * Z, 2, 0.45, T, detail, wall(() => ['paint', RED], { width: 0.5 }));
  }
  const n = pick(detail, 0, 5, 8, 16);
  if (detail) for (const u of [-X, -2.35, 2.35, X]) for (const v of [-Z, Z]) post(out, 'paint', f, u, v, 0.3, T + 0.2, 0.36, n, RED);
  box(out, 'paint', f, [-X - 0.2, T - 0.5, -Z - 0.2], [X + 0.2, 6.2, Z + 0.2], RED, { bottom: true, top: false });
  if (detail > 1) for (const S of [side(f, [-X, Z], [X, Z]), side(f, [X, -Z], [-X, -Z])]) for (const [a, b] of [[0.5, 2.8], [3.7, 7.5], [8.4, 10.7]]) flat(out, 'plaster', S, a, b, T + 0.25, T + 0.85, 0.26, WHITE);
  brackets(out, f, X, Z, T + 0.75, 6.4, 1.7, detail, { color: RED, step: 1.6 });
  irimoya(out, 'tile', f, { hx: 8.75, hz: 6.3, yE: 6.3, yR: 11, gx: 7.6, gable: 1, sag: 0.34, lift: 0.4, verge: 1.1 }, detail, tiled([X + 1.6, Z + 1.6, 0.3, 6.2], { color: rgb('747a80'), thick: 0.4, rafters: 0.45 }));
  ridge(out, f, 8.5, 10.92, 0.6, 0.55, detail, { color: TILE, pale: BAND });
  lantern(out, f, 0, 0.3, 0.75, 3.95, 1.65, detail, { letters: true });
  if (detail > 1) {
    const S = side(f, [-X, Z], [X, Z]);
    slab(out, 'paint', S, X - 1.25, X + 1.25, 5.05, 6.15, 0.5, 0.65, rgb('2f5b48'));
    if (detail === 3) for (const u of [-0.75, 0, 0.75]) flat(out, 'paint', S, X + u - 0.25, X + u + 0.25, 5.3, 5.9, 0.72, GOLD);
  }
}

/** Paved courts: one slab under the hall, the gate and the court between, another round the pagoda. */
function courts(out, detail) {
  const f = frame(0, 0, 0);
  box(out, 'stone', f, [-22, -2.4, -69], [33, 0, 61], STONE, { topColor: PAVE });
  // Another temple stands west of the northern half of the precinct.
  box(out, 'stone', f, [-64, -2.4, 10], [-31.4, 0, 36.6], STONE, { topColor: PAVE });
  box(out, 'stone', f, [-76, -2.4, 36.6], [-31.4, 0, 68], STONE, { topColor: PAVE });
  box(out, 'stone', f, [-31.4, -2.4, 10], [-22, 0, 61], STONE, { topColor: PAVE });
  if (!detail) return;
  const h = detail === 1 ? 0.12 : 0.07;
  box(out, 'stone', f, [0.6, -0.05, -15], [8.6, h, 41.4], BAND);
  box(out, 'stone', f, [0.6, -0.05, 55.3], [8.6, h, 60.8], BAND);
  box(out, 'stone', f, [-21, -0.05, 31.5], [32, h, 34.5], BAND);
}

function build(out, detail) {
  courts(out, detail);
  hondo(out, detail);
  hozomon(out, detail);
  pagoda(out, detail);
  hall(out, [-64, 12.3, -31.8, 22.2], {}, detail);
  hall(out, [-42, 20.6, -32, 56.4], { h: 3.6 }, detail);
  hall(out, [-74, 55.7, -32.8, 65.4], {}, detail);
  hall(out, [-74, 35.4, -64.4, 57], { h: 3.6 }, detail);
  hall(out, [-32.4, 46.4, -13.4, 57.6], { h: 4, rise: 3.6 }, detail);
  hall(out, [10, 13.9, 19.5, 28.8], { roof: 'copper', h: 3.6, rise: 2.7, open: true }, detail);
  hall(out, [-10.3, 13.7, -0.5, 28.5], { roof: 'copper', h: 3.6, rise: 2.7, open: true }, detail);
  hall(out, [-8.8, -5.6, -0.4, 7.8], { roof: 'copper', h: 3.4, rise: 2.4 }, detail);
  hall(out, [9.4, 3.6, 19.6, 8.2], { roof: 'copper', h: 3.2, rise: 1.6, wallIn: 0.8 }, detail);
  chozuya(out, detail);
  burner(out, detail);
  kaminarimon(out, detail);
}

function skyline(out) {
  courts(out, 0);
  const roof = (f, hx, hz, gx, y0, yE, yR, X, Z, color = SLATE, slot = 'tile', body = DEEP) => {
    if (y0 < yE) box(out, 'paint', f, [-X, y0, -Z], [X, yE + 0.6, Z], body, { top: false });
    hipped(out, slot, f, { hx, hz, tx: gx, tz: 0.01, yE, yT: yR, sag: 0, lift: 0 }, 0, { color, edge: slot === 'tile' ? HIP : COPPEREDGE, under: ['paint', DEEP], wall: [X, Z, 0.3], thick: 0.8 });
  };
  const m = frame(5.4, -41.5, 0);
  box(out, 'paint', m, [-20.2, -0.5, -19.4], [20.2, 3.3, 19.4], RED);
  irimoya(out, 'tile', m, { hx: 24.85, hz: 24.2, yE: 11, yR: 28.9, gx: 12.6, gable: 0.56, sag: 0.4, lift: 0, verge: 0.5 }, 0, tiled([17, 16, 0.3], { color: TILE, thick: 0.9 }));
  box(out, 'paint', m, [-17.2, 3.2, -16.2], [17.2, 11.4, 16.2], RED, { top: false });
  const g = frame(4.5, 48.4, 0);
  for (const s of [-1, 1]) box(out, 'paint', g, [s * 8.4 - 2.1, -0.5, -4], [s * 8.4 + 2.1, 6, 4], RED, { top: false });
  box(out, 'paint', g, [-10.5, 5.6, -4], [10.5, 8.2, 4], RED, { bottom: true, top: false });
  hipped(out, 'tile', g, { hx: 15.8, hz: 9.15, tx: 10, tz: 3.7, yE: 7.8, yT: 10.7, sag: 0, lift: 0 }, 0, tiled([10.5, 4, 0.3], { thick: 0.7 }));
  roof(g, 15.7, 9.1, 11.2, 10.4, 15.2, 22.2, 10, 3.6, rgb('7b8086'), 'tile', RED);
  box(out, 'stone', frame(-53, 38.6, 0), [-10.6, -0.5, -16], [10.6, 5, 16], STONE);
  const p = frame(-52.8, 34.2, 5);
  for (let i = 0; i < 5; i++) {
    const h = 4.5 - 0.28 * i, e = 9.25 - 0.25 * i, yE = 5.1 * i + 5.4, last = i === 4;
    box(out, 'paint', p, [-h, i ? 5.1 * i + 2 : -0.1, -h], [h, yE + 0.4, h], RED, { top: false });
    hipped(out, 'tile', p, { hx: e, hz: e, tx: last ? 0.5 : h, tz: last ? 0.5 : h, yE, yT: last ? 32.8 : yE + 2.4, sag: 0, lift: 0 }, 0, tiled([h, h, 0.3], { thick: 0.6 }));
  }
  lathe(out, 'paint', p.xz(0, 0), [[37, 0.9, 0.9], [48.5, 0.6, 0.6], [53, 0, 0]], 4, GOLD);
  const low = (x0, z0, x1, z1, h, r, copper) => {
    const along = x1 - x0 >= z1 - z0,
      f = frame((x0 + x1) / 2, (z0 + z1) / 2, 0, along ? [0, 1] : [1, 0]),
      a = Math.max(x1 - x0, z1 - z0) / 2,
      b = Math.min(x1 - x0, z1 - z0) / 2;
    roof(f, a, b, a - b * 0.6, -0.5, h, h + r, a - 1.2, b - 1.2, copper ? COPPER : SLATE, copper ? 'copper' : 'tile', WHITE);
  };
  low(-64, 12.3, -31.8, 22.2, 3.6, 3.2);
  low(-42, 22, -32, 56, 3.4, 3.2);
  low(-74, 55.7, -13.4, 65.4, 3.6, 3.2);
  low(-74, 35.4, -64.4, 57, 3.4, 3.2);
  low(10, 13.9, 19.5, 28.8, 3.4, 2.9, true);
  low(-10.3, 13.7, -0.5, 28.5, 3.4, 2.9, true);
  low(9.4, -6.4, 19.6, 8, 3.8, 3.4, true);
  const k = frame(4.15, 361.1, 0);
  for (const s of [-1, 1]) box(out, 'paint', k, [s * 4 - 1.7, -1.5, -3.3], [s * 4 + 1.7, 5.2, 3.3], RED, { top: false });
  box(out, 'paint', k, [-5.8, 4.6, -3.5], [5.8, 6.4, 3.5], RED, { bottom: true, top: false });
  sectionRoof(out, 'tile', k, [[-6.3, 6.1], [0, 11.5], [6.3, 6.1]], 8.75, 0, { color: SLATE, edge: HIP, thick: 0.6, under: ['paint', DEEP] });
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'plaster', 'copper', 'tile', 'paint'] });
export const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
