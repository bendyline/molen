/**
 * Cheong Wa Dae, the Blue House, Seoul: the main office building of 1991. A granite ground floor with a
 * terrace round it carries a second storey of ten bays under a great hip-and-gable roof of blue-green
 * glazed tiles with white plastered ridges; a porch of its own stands before the middle, and a smaller hall
 * under the same roof at either end of the forecourt.
 *
 * Frame (footprint.json): the front faces +Z, south; Y = 0 is the forecourt. Plan and the heights of
 * terrace, eaves and ridges follow the mapped parts of the building, details photographs.
 * Levels: 0 skyline (a short function of its own), 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { WHITE, around, box, flat, flight, frame, irimoya, lathe, pick, post, quad, rgb, side, slab } from './wa.mjs';

export const surfaces = {
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.45 },
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.9 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95 },
};

const TILE = rgb('4b6d76'),
  TILEDARK = rgb('2f5059'),
  LIME = rgb('e6e6df'),
  GRANITE = rgb('d2cfc6'),
  PALE = rgb('e2dfd7'),
  SHADE = rgb('b9b6ad'),
  GLASS = rgb('2b3437'),
  BRONZE = rgb('6d6a5c'),
  BRICK = rgb('a4664f'),
  JADE = rgb('7fa295'),
  PAVE = rgb('c3bcb3'),
  DRIVE = rgb('a69a97'),
  HEDGE = rgb('4a6334');

/** Blue-green tiles between white ridges; the gables are of patterned brick. */
const roof = (wall, more) => ({ color: TILE, edge: LIME, hipColor: LIME, under: ['stone', PALE, WHITE], wall, thick: 0.6, rafters: 0.62, face: ['paint', BRICK], board: LIME, beams: ['paint', LIME], ornament: TILEDARK, ...more });

/** The white ridge of a Korean roof with its dark tile cap and the dark beasts at its ends. */
function crest(out, f, half, y, h, w, detail) {
  const n = pick(detail, 1, 1, 2, 6);
  // It sags a little towards the middle.
  const rise = (u) => 0.5 * h * Math.pow(Math.abs(u / half), 2.4);
  for (let i = 0; i < n; i++) {
    const a = -half + (2 * half * i) / n,
      b = -half + (2 * half * (i + 1)) / n,
      p = (u, v, s) => [u, y + v + rise(u), s * w * 0.5];
    quad(out, 'paint', f, p(a, -0.5, 1), p(b, -0.5, 1), p(b, h, 1), p(a, h, 1), LIME);
    quad(out, 'paint', f, p(b, -0.5, -1), p(a, -0.5, -1), p(a, h, -1), p(b, h, -1), LIME);
    quad(out, 'tile', f, p(a, h, 1), p(b, h, 1), p(b, h, -1), p(a, h, -1), TILEDARK);
  }
  for (const s of [-1, 1]) {
    box(out, detail > 1 ? 'tile' : 'paint', f, [s * half - 0.35, y - 0.6, -w * 0.75], [s * half + 0.35, y + h * (detail > 1 ? 2.2 : 1.6), w * 0.75], TILEDARK);
    if (detail === 3) box(out, 'tile', f, [s * (half + 0.2) - 0.45, y + h * 2.15, -w * 0.4], [s * (half + 0.2) + 0.45, y + h * 2.6, w * 0.4], TILEDARK);
  }
}
/** One bar per hip cannot follow the full curve: the simpler levels curve less. */
const calm = (o, detail) => (detail === 3 ? o : { ...o, sag: o.sag * 0.35, lift: o.lift * 0.45 });
/** Small dark figures along the four hips. */
function beasts(out, f, hx, hz, gx, gz, yE, yG, detail, lift) {
  if (detail < 3) return;
  for (const s of [-1, 1]) for (const t of [-1, 1]) for (let i = 0; i < 6; i++) {
    const k = 0.9 - i * 0.075,
      x = s * (gx + (hx - gx) * k),
      z = t * (gz + (hz - gz) * k),
      y = yG + (yE - yG) * (k + 0.18 * k * (1 - k)) + lift * Math.pow(k, 5);
    box(out, 'tile', f, [x - 0.16, y + 0.1, z - 0.16], [x + 0.16, y + 1, z + 0.16], TILEDARK);
  }
}
/** Tiers of granite brackets under an eave. */
function brackets(out, f, X, Z, y0, y1, reach, detail, step) {
  const S = around(f, X, Z),
    T = around(f, X + reach, Z + reach);
  S.forEach((s, k) => {
    quad(out, 'stone', f, s.q(0, y0, 0), s.q(s.length, y0, 0), T[k].q(T[k].length, y1, 0), T[k].q(0, y1, 0), SHADE);
    if (detail < 2) return;
    const n = Math.max(1, Math.round(s.length / (detail === 3 ? step : step * 2)));
    for (let i = 0; i <= n; i++) {
      const u = (s.length * i) / n,
        h = y1 - y0,
        w = detail === 3 ? 1 : 1.5;
      slab(out, 'stone', s, u - 0.35 * w, u + 0.35 * w, y0 + h * 0.05, y0 + h * 0.4, 0, reach * 0.52, PALE, { top: false });
      if (detail === 3) slab(out, 'stone', s, u - 0.62, u + 0.62, y0 + h * 0.36, y0 + h * 0.64, reach * 0.2, reach * 0.74, PALE, { top: false });
      if (detail === 3) slab(out, 'stone', s, u - 0.85, u + 0.85, y0 + h * 0.62, y0 + h * 0.86, reach * 0.45, reach * 0.92, PALE, { top: false });
    }
  });
}
/** A wall of granite piers with windows between them. */
function piers(out, S, n, y0, y1, detail, { w = 1.1, sill = 0, head = 0.9, lattice = false, color = GLASS } = {}) {
  const b = S.length / n;
  if (detail === 1) return flat(out, 'glass', S, b * 0.2, S.length - b * 0.2, y0 + sill, y1 - head, 0.12, color);
  for (let i = 0; i < n; i++) flat(out, 'glass', S, b * i + w * 0.4, b * (i + 1) - w * 0.4, y0 + sill, y1 - head, 0.06, color);
  for (let i = 0; i <= n; i++) slab(out, 'stone', S, b * i - w / 2, b * i + w / 2, y0, y1, 0, 0.4, PALE, { bottom: false, top: false });
  slab(out, 'stone', S, 0, S.length, y1 - head, y1, 0, 0.3, PALE, { top: false, ends: false });
  if (sill) slab(out, 'stone', S, 0, S.length, y0, y0 + sill, 0, 0.22, GRANITE, { bottom: false, ends: false });
  if (detail === 3) for (let i = 0; i < n; i++) {
    const a = b * i + w / 2,
      e = b * (i + 1) - w / 2,
      h = y1 - head - y0 - sill;
    for (const k of lattice ? [0.33, 0.67] : [0.5]) flat(out, 'paint', S, a + (e - a) * k - 0.08, a + (e - a) * k + 0.08, y0 + sill, y1 - head, 0.14, BRONZE);
    if (lattice) for (const v of [0.02, 0.62]) flat(out, 'paint', S, a + 0.15, e - 0.15, y0 + sill + h * v, y0 + sill + h * v + 0.55, 0.2, JADE);
  }
}
/** A stone balustrade with posts. */
function balustrade(out, f, pts, y, detail) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const S = side(f, pts[i], pts[i + 1]);
    if (detail === 1) { slab(out, 'stone', S, 0, S.length, y, y + 1.1, -0.15, 0.15, PALE, { bottom: false }); continue; }
    slab(out, 'stone', S, 0, S.length, y, y + 0.25, -0.18, 0.18, PALE, { bottom: false, ends: false });
    slab(out, 'stone', S, 0, S.length, y + 0.8, y + 1.05, -0.12, 0.12, PALE, { ends: false });
    const n = Math.max(1, Math.round(S.length / (detail === 3 ? 2.4 : 5)));
    for (let j = 0; j <= n; j++) {
      const u = (S.length * j) / n;
      if (j === n && i + 2 < pts.length) continue;
      slab(out, 'stone', S, u - 0.2, u + 0.2, y, y + 1.35, -0.2, 0.2, GRANITE, { bottom: false });
      if (detail === 3 && j < n) flat(out, 'paint', S, u + 0.35, u + S.length / n - 0.35, y + 0.27, y + 0.78, 0, BRONZE);
      if (detail === 3 && j < n) quad(out, 'paint', f, S.q(u + S.length / n - 0.35, y + 0.27, -0.02), S.q(u + 0.35, y + 0.27, -0.02), S.q(u + 0.35, y + 0.78, -0.02), S.q(u + S.length / n - 0.35, y + 0.78, -0.02), BRONZE);
    }
  }
}

const FLOOR = 0.9,
  TERRACE = 7;
/** The ground floor: granite piers and dark glass under a terrace, and the low wing behind. */
function groundFloor(out, detail) {
  const f = frame(0, 0, 0);
  const slabTop = (x0, x1, z0, z1, y) => box(out, 'stone', f, [x0, -2, z0], [x1, y, z1], GRANITE, { topSlot: 'paving', topColor: SHADE });
  slabTop(-52.8, 50.4, -7, 7.8, TERRACE);
  slabTop(-32.7, 38.4, -35.2, -6.9, TERRACE);
  slabTop(24.3, 46.5, -39.9, -21.1, TERRACE - 0.3);
  slabTop(-37.1, -32.6, -15.5, -6.9, TERRACE - 0.6);
  slabTop(38.3, 42.3, -18.8, -15.1, TERRACE - 0.6);
  // The front between the end halls, left and right of the porch.
  for (const [a, b, n] of [[-33, -9.2, 4], [8.4, 29.4, 4]]) piers(out, side(f, [a, 7.8], [b, 7.8]), n, 0.4, TERRACE - 0.7, detail, { w: 1.3, head: 0.6 });
  const back = side(f, [24.3, -35.2], [-32.7, -35.2]);
  if (detail > 1) {
    piers(out, back, 10, 0.4, TERRACE - 0.7, Math.min(detail, 2), { w: 1.3, sill: 1, head: 1 });
    piers(out, side(f, [-32.7, -35.2], [-32.7, -15.5]), 4, 0.4, TERRACE - 0.7, Math.min(detail, 2), { w: 1.3, sill: 1, head: 1 });
    piers(out, side(f, [46.5, -21.1], [46.5, -39.9]), 3, 0.4, TERRACE - 1, Math.min(detail, 2), { w: 1.3, sill: 1, head: 1 });
    piers(out, side(f, [46.5, -39.9], [24.3, -39.9]), 4, 0.4, TERRACE - 1, Math.min(detail, 2), { w: 1.3, sill: 1, head: 1 });
  }
  // Cornice and balustrade of the terrace.
  if (detail) {
    for (const S of [side(f, [-33.2, 7.8], [29.4, 7.8]), side(f, [24.3, -35.2], [-32.7, -35.2])]) slab(out, 'stone', S, 0, S.length, TERRACE - 0.7, TERRACE + 0.05, 0, 0.55, PALE);
    balustrade(out, f, [[-33.2, 7.9], [29.4, 7.9]], TERRACE, detail);
    balustrade(out, f, [[24.4, -34.9], [-32.4, -34.9], [-32.4, -7]], TERRACE, detail);
  }
}
/** The second storey and the great roof. */
function mainHall(out, detail) {
  const f = frame(0.3, -15.2, 0),
    X = 27.6,
    Z = 15.2,
    T = 12.9;
  box(out, 'stone', f, [-X, TERRACE - 0.2, -Z], [X, 15.9, Z], GRANITE, { top: false });
  const S = around(f, X, Z);
  if (detail) S.forEach((s, k) => piers(out, s, k % 2 ? 5 : 9, TERRACE, T, detail, { w: 1, sill: 2.4, head: 1.2, lattice: k === 0 || detail === 2 }));
  brackets(out, f, X, Z, T, 15.6, 3.6, detail, 2.05);
  const o = { hx: 32.5, hz: 19.4, yE: 15.7, yR: 24, gx: 22.4, gable: 0.44, sag: 0.24, lift: 1.5, verge: 0.7 };
  irimoya(out, 'tile', f, calm(o, detail), detail, roof([X + 3.4, Z + 3.4, 0.45], { thick: 0.7 }));
  crest(out, f, 23.2, 23.95, 0.9, 0.9, detail);
  beasts(out, f, 32.5, 19.4, 22.4, 8.5, 15.7, 20.3, detail, 1.5);
}
/** The porch: round granite columns, painted beams, a small roof like the great one. */
function porch(out, detail) {
  const f = frame(-0.5, 13.6, 0);
  box(out, 'stone', f, [-8.4, -1.5, -5.9], [8.4, FLOOR, 5.2], PALE, { topSlot: 'paving', topColor: PAVE });
  flight(out, 'stone', f, 7.6, 5.2, FLOOR, 7.6, 0.02, 5, detail, PALE, { side: GRANITE, wall: 0.7, base: 1 });
  const n = pick(detail, 0, 5, 9, 18);
  if (detail) for (const x of [-7.2, -3.5, 3.5, 7.2]) for (const z of detail > 1 ? [-4.6, 0, 4.3] : [4.3]) if (Math.abs(x) > 5 || z) {
    post(out, 'stone', f, x, z, FLOOR - 0.05, 5, 0.46, n, PALE);
    if (detail === 3) box(out, 'stone', f, [x - 0.62, FLOOR - 0.05, z - 0.62], [x + 0.62, FLOOR + 0.3, z + 0.62], GRANITE);
  }
  const S = around(f, 7.2, 4.4);
  for (const s of S) {
    slab(out, 'stone', s, -0.4, s.length + 0.4, 4.7, 5.5, -0.3, 0.3, PALE);
    if (detail > 1) { const m = Math.round(s.length / 3.6); for (let i = 0; i < m; i++) flat(out, 'paint', s, (s.length * (i + 0.14)) / m, (s.length * (i + 0.34)) / m, 4.85, 5.35, 0.36, JADE); }
  }
  brackets(out, f, 7.2, 4.4, 5.4, 6.4, 1.2, detail, 1.8);
  irimoya(out, 'tile', f, calm({ hx: 9.4, hz: 6.75, yE: 6.4, yR: 9.9, gx: 5.6, gable: 0.5, sag: 0.3, lift: 0.95, verge: 0.4 }, detail), detail, roof([8.2, 5.4, 0.35], { thick: 0.45 }));
  crest(out, f, 6, 9.85, 0.5, 0.6, detail);
  beasts(out, f, 9.4, 6.75, 5.6, 3.4, 6.4, 7.9, detail, 0.95);
  // The doors behind it.
  flat(out, 'glass', side(frame(0, 0, 0), [-8, 7.9], [7, 7.9]), 0, 15, FLOOR, 5.4, 0.1, GLASS);
  if (detail > 1) for (const u of [0, 3.75, 7.5, 11.25, 15]) flat(out, 'paint', side(frame(0, 0, 0), [-8, 7.9], [7, 7.9]), u - 0.12, u + 0.12, FLOOR, 5.4, 0.2, BRONZE);
}
/** One of the two end halls, its ridge running north to south. */
function endHall(out, x, detail) {
  const f = frame(x, 21.4, 0, [1, 0]),
    X = 13.1,
    Z = 9.4,
    T = 5.8;
  box(out, 'stone', f, [-X - 1.4, -2, -Z - 1.4], [X + 1.4, FLOOR, Z + 1.4], PALE, { topSlot: 'paving', topColor: PAVE });
  box(out, 'stone', f, [-X, 0.8, -Z], [X, 7.6, Z], GRANITE, { top: false });
  if (detail) around(f, X, Z).forEach((s, k) => piers(out, s, k % 2 ? 3 : 5, FLOOR, T, detail, { w: 1.1, sill: 0.4, head: 0.9, lattice: true }));
  brackets(out, f, X, Z, T, 7.4, 1.8, detail, 2.2);
  irimoya(out, 'tile', f, calm({ hx: 15.8, hz: 12, yE: 7.4, yR: 14.6, gx: 9.8, gable: 0.5, sag: 0.28, lift: 1.2, verge: 0.6 }, detail), detail, roof([X + 1.6, Z + 1.5, 0.4], { thick: 0.55 }));
  crest(out, f, 10.5, 14.55, 0.7, 0.75, detail);
  beasts(out, f, 15.8, 12, 9.8, 6, 7.4, 10.5, detail, 1.2);
  // Steps towards the forecourt.
  if (detail) flight(out, 'stone', frame(x, 21.4, 0), 3, 14.4, FLOOR, 16.2, 0.02, 5, detail, PALE, { side: GRANITE, wall: 0.4, base: 0.6 });
}
/** Forecourt: the drive across the front, planted beds, flagpoles. */
function forecourt(out, detail) {
  const f = frame(0, 0, 0);
  box(out, 'paving', f, [-59.5, -2.4, -42.5], [57, 0, 45], PAVE);
  if (!detail) return;
  const h = detail === 1 ? 0.13 : 0.08;
  box(out, 'paving', f, [-58.5, -0.05, 38.4], [56, h, 44], DRIVE);
  box(out, 'paving', f, [-30.4, -0.05, 22.6], [26.8, h, 38.6], DRIVE);
  for (const [a, b] of [[-31, -11.8], [10.6, 27.4]]) {
    box(out, 'paint', f, [a, -0.05, 9.6], [b, 1.1, 12.6], HEDGE);
    if (detail > 1) box(out, 'stone', f, [a - 0.3, -0.05, 9.2], [b + 0.3, 0.45, 13], GRANITE);
  }
  if (detail < 2) return;
  const n = detail === 3 ? 8 : 5;
  for (const x of [-13.4, 12.2]) {
    lathe(out, 'paint', f.xz(x, 21.5), [[0, 0.13, 0.13], [11, 0.07, 0.07]], n, WHITE);
    lathe(out, 'stone', f.xz(x, 21.5), [[-0.1, 0.7, 0.7], [0.7, 0.5, 0.5]], n, PALE);
    if (detail === 3) for (const s of [0.03, -0.03]) {
      const q = [[x + 0.1, 7.2, 21.5 + s], [x + 0.9, 6.9, 21.5 + s], [x + 0.9, 10.4, 21.5 + s], [x + 0.1, 10.8, 21.5 + s]];
      if (s < 0) q.reverse();
      quad(out, 'paint', f, ...q, WHITE);
    }
  }
}

function build(out, detail) {
  forecourt(out, detail);
  groundFloor(out, detail);
  mainHall(out, detail);
  porch(out, detail);
  endHall(out, -45.1, detail);
  endHall(out, 41.8, detail);
}

function skyline(out) {
  forecourt(out, 0);
  const f = frame(0, 0, 0);
  box(out, 'stone', f, [-52.8, -1, -7], [50.4, 7, 7.8], PALE);
  box(out, 'stone', f, [-32.7, -1, -35.2], [38.4, 7, -6.9], PALE);
  box(out, 'stone', f, [24.3, -1, -39.9], [46.5, 6.7, -21.1], PALE);
  const m = frame(0.3, -15.2, 0);
  box(out, 'stone', m, [-27.6, 6.8, -15.2], [27.6, 15.4, 15.2], SHADE, { top: false });
  const r = (g, o, w) => {
    irimoya(out, 'tile', g, { sag: 0, lift: 0, verge: 0.4, ...o }, 0, roof(w, { thick: 0.9 }));
    crest(out, g, o.gx + 0.5, o.yR, 0.9, 1.4, 0);
  };
  r(m, { hx: 32.5, hz: 19.4, yE: 15.4, yR: 24, gx: 22.4, gable: 0.44 }, [27.6, 15.2, 0.4]);
  const p = frame(-0.5, 13.6, 0);
  box(out, 'stone', p, [-7.6, -1, -5], [7.6, 6.6, 4.7], SHADE, { top: false });
  r(p, { hx: 9.4, hz: 6.75, yE: 6.2, yR: 10, gx: 5.6, gable: 0.5 }, [7.6, 4.7, 0.4]);
  for (const x of [-45.1, 41.8]) {
    const g = frame(x, 21.4, 0, [1, 0]);
    box(out, 'stone', g, [-13.1, -1, -9.4], [13.1, 7.4, 9.4], SHADE, { top: false });
    r(g, { hx: 15.8, hz: 12, yE: 7.1, yR: 14.6, gx: 9.8, gable: 0.5 }, [13.1, 9.4, 0.4]);
  }
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['paving', 'stone', 'glass', 'tile', 'paint'] });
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
