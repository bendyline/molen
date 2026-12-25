/**
 * Hong Kong Museum of Art, Tsim Sha Tsui (1991, recast 2015-2019): three windowless blocks clad in rows of folded
 * pale panels, long window slits, a glazed storey with light fins set back on the roof, a dark glass lobby towards
 * the avenue of palms, a green glass box round the corner entrance and a white annex towards the Cultural Centre.
 *
 * Frame (footprint.json): origin in the middle of the mapped museum, +Z north to Salisbury Road, +X west, Y = 0 the
 * pavement. Plans are the mapped ones; heights, rows and windows were measured by fitting a camera to two photographs
 * (from the north-east and the north-west) on the mapped corners. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, extrude, facade, fbox, outwardRing, quad4, rgb, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  panel: { slot: 'wall', graph: 'concrete_panel', roughness: 0.8 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.8 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.2, metallic: 0.1 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.1 },
};

const PANEL = rgb('c4bfba'),
  PANEL2 = rgb('b7b1ac'),
  PALE = rgb('d2cdc7'),
  STEEL = rgb('5b5c62'),
  SHADE = rgb('8d8884'),
  FASCIA = rgb('8a8784'),
  STONE = rgb('8e8984'),
  BLACK = rgb('2a2725'),
  BRONZE = rgb('3b3633'),
  GLASS = rgb('262d2e'),
  TEAL = rgb('2f7478'),
  GREEN = rgb('32504b'),
  PALEGLASS = rgb('8ea396'),
  UPPER = rgb('798a82'),
  FIN = rgb('d3d6cb'),
  CAP = rgb('6f7370'),
  WHITE = rgb('e6e6e2'),
  GREY = rgb('bcbcba'),
  PIER = rgb('807a70'),
  ROOF = rgb('a3a29d'),
  PLANT = rgb('8b8d8b'),
  LETTER = rgb('ecefec');

const range = (n) => Array.from({ length: n }, (_, i) => i);
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** One row of cladding is 0.8225 m high: 20 rows on the west and middle blocks, 28 on the east block. */
const ROW = 0.8225,
  TOP = 27.3,
  /** How far the ledge at the foot of each row stands out. */
  LEDGE = 0.35;
/** The three clad blocks: plan, underside, top, number of rows and the slits cut into their walls. */
const BLOCKS = [
  { ring: [[13.5, -24.7], [46.76, -24.31], [35, 11.6], [13.4, 11.53]], y0: TOP - 20 * ROW, y1: TOP, rows: 20 },
  { ring: [[9.45, -25.65], [9.42, 9.27], [-15.2, 8.84], [-26.94, -21.1], [-29.11, -25.15], [-26.82, -26.08]], y0: TOP - 20 * ROW, y1: TOP, rows: 20 },
  { ring: [[-12.39, 14.99], [-36.67, 27.45], [-71.01, -3.86], [-31.45, -23.68], [-29.55, -19.65], [-17.67, 4.87]], y0: TOP - 28 * ROW, y1: TOP, rows: 28 },
];
/** Openings by the corner a wall starts from (its outward direction), u in metres from there, rows from below. */
const SLITS = [
  // West block: a slit that turns the corner from the avenue to the west side.
  { from: [13.4, 11.53], to: [35, 11.6], u0: 0.5, u1: 99, r0: 7, r1: 10, kind: 'slit', corner1: true },
  { from: [35, 11.6], to: [46.76, -24.31], u0: 0, u1: 7.5, r0: 7, r1: 10, kind: 'slit', corner0: true, splay: 1.2 },
  // Middle block: a thin one over the lobby.
  { from: [-15.2, 8.84], to: [9.42, 9.27], u0: 0.3, u1: 15.9, r0: 14, r1: 16, kind: 'slit' },
  // East block: the splayed frame that carries the museum's banner.
  { from: [-71.01, -3.86], to: [-36.67, 27.45], u0: 15.6, u1: 30.2, r0: 5, r1: 26, kind: 'frame' },
  // Harbour side.
  { from: [46.76, -24.31], to: [13.5, -24.7], u0: 6, u1: 27, r0: 6, r1: 10, kind: 'slit' },
  { from: [9.45, -25.65], to: [-26.82, -26.08], u0: 5, u1: 29, r0: 5, r1: 10, kind: 'slit' },
];
const near = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.2;

/** Rows of folded panels between straight ledges. Along a row every 4.8 m: a fin, a panel that comes out to the
 * edge of the ledge, one that turns back and one that ends flat; the next row is shifted by a quarter. */
const UNIT = 4.8,
  FOLDS = [[1.9, LEDGE - 0.03], [3.15, 0.14], [UNIT, 0]];
function clad(out, F, block, detail, hole, e0, e1) {
  const { y0, y1, rows } = block,
    h = (y1 - y0) / rows,
    L = F.length;
  const [hu0, hu1] = hole ? [hole.u0, Math.min(hole.u1, L)] : [1e9, 1e9];
  const [ha, hb] = hole ? [y0 + hole.r0 * h, y0 + hole.r1 * h] : [0, 0];
  const inHole = (r) => hole && r >= hole.r0 && r < hole.r1;
  if (hole && detail > 0) (hole.kind === 'frame' ? bannerFrame : slit)(out, F, hole, ha, hb, hu0, hu1, detail, e0, e1);
  if (detail < 2) {
    const wall = (a, b, c, d) => b - a > 0.05 && d - c > 0.05 && quad4(out, 'panel', F.P(a, c), F.P(b, c), F.P(b, d), F.P(a, d), PANEL);
    if (!hole || detail === 0) wall(0, L, y0, y1);
    else {
      wall(0, L, y0, ha);
      wall(0, L, hb, y1);
      wall(0, hu0, ha, hb);
      wall(hu1, L, ha, hb);
    }
    if (hole && detail === 0) quad4(out, 'glass', F.P(hu0, ha, 0.3), F.P(hu1, ha, 0.3), F.P(hu1, hb, 0.3), F.P(hu0, hb, 0.3), hole.kind === 'frame' ? STEEL : GLASS);
    if (detail === 0) return;
    for (let r = 2; r < rows; r += 2)
      for (const [a, b] of inHole(r) || inHole(r - 1) ? [[0, hu0], [hu1, L]] : [[0, L]]) {
        const y = y0 + r * h;
        if (b - a > 0.5) quad4(out, 'panel', F.P(a, y - 0.12, 0.14), F.P(b, y - 0.12, 0.14), F.P(b, y + 0.12, 0.14), F.P(a, y + 0.12, 0.14), SHADE);
      }
    return;
  }
  // The ledges run through; at a corner they meet in a mitre.
  const T = 0.07;
  const ledge = (a, b, y) => {
    if (b - a < 0.05) return;
    const [A, C] = [a === 0 ? -LEDGE * e0 : a, b === L ? L + LEDGE * e1 : b];
    quad4(out, 'panel', F.P(a, y, 0), F.P(b, y, 0), F.P(C, y, LEDGE), F.P(A, y, LEDGE), SHADE);
    quad4(out, 'panel', F.P(A, y, LEDGE), F.P(C, y, LEDGE), F.P(C, y + T, LEDGE), F.P(A, y + T, LEDGE), PALE);
    quad4(out, 'panel', F.P(A, y + T, LEDGE), F.P(C, y + T, LEDGE), F.P(b, y + T, 0), F.P(a, y + T, 0), PANEL2);
  };
  for (const r of range(rows + 1)) for (const [a, b] of hole && r > hole.r0 && r < hole.r1 ? [[0, hu0], [hu1, L]] : [[0, L]]) ledge(a, b, y0 + r * h - (r === rows ? T : 0));
  const row = (a, b, r) => {
    if (b - a < 0.05) return;
    const [yb, yt] = [y0 + r * h, y0 + (r + 1) * h],
      points = [[a, 0]],
      fins = [];
    for (let f = 1.1 + (r % 2 ? 1.2 : 0); f < b - 0.2; f += UNIT) {
      if (f < a + 0.2) continue;
      points.push([f, 0]);
      fins.push(f);
      if (f + UNIT > b) break;
      for (const [u, d] of FOLDS) points.push([f + u, d]);
    }
    points.push([b, 0]);
    for (let k = 1; k < points.length; k++) {
      const [[ua, da], [ub, db]] = [points[k - 1], points[k]];
      if (ub - ua < 0.02) continue;
      quad4(out, 'panel', F.P(ua, yb, da), F.P(ub, yb, db), F.P(ub, yt, db), F.P(ua, yt, da), db > da ? PANEL : db < da ? (da > 0.2 ? PALE : PANEL) : mix(PANEL, PANEL2, 0.6));
    }
    if (detail === 3)
      for (const f of fins) {
        quad4(out, 'panel', F.P(f + 0.02, yb, LEDGE - 0.02), F.P(f + 0.02, yb, 0), F.P(f + 0.02, yt, 0), F.P(f + 0.02, yt, LEDGE - 0.02), PALE);
        quad4(out, 'panel', F.P(f - 0.02, yb, 0), F.P(f - 0.02, yb, LEDGE - 0.02), F.P(f - 0.02, yt, LEDGE - 0.02), F.P(f - 0.02, yt, 0), PALE);
      }
  };
  for (const r of range(rows)) for (const [a, b] of inHole(r) ? [[0, hu0], [hu1, L]] : [[0, L]]) row(a, b, r);
  // The parapet behind the last ledge.
  fbox(out, 'trim', F, 0, L, y1 - 0.4, y1 - 0.005, -0.4, -0.01, FASCIA);
}

/** Window slits: glass in a thin pale frame, set back under a dark gap; at a corner the glass runs on. */
function slit(out, F, hole, ya, yb, u0, u1, detail, e0, e1) {
  const d = -0.3,
    s = hole.splay ?? 0.2,
    [a, b] = [hole.corner0 ? -d * e0 : u0 + 0.2, hole.corner1 ? u1 + d * e1 : u1 - s],
    [ga, gb] = [ya + 0.12, yb - 0.35];
  quad4(out, 'trim', F.P(u0, ya + 0.02, 0), F.P(u1, ya + 0.02, 0), F.P(b, ya + 0.02, d), F.P(a, ya + 0.02, d), BLACK);
  quad4(out, 'trim', F.P(a, yb, d), F.P(b, yb, d), F.P(u1, yb, 0), F.P(u0, yb, 0), BLACK);
  if (!hole.corner0) quad4(out, 'trim', F.P(u0, ya, 0.3), F.P(a, ya, d), F.P(a, yb, d), F.P(u0, yb, 0.3), SHADE);
  if (!hole.corner1) quad4(out, 'trim', F.P(b, ya, d), F.P(u1, ya, 0.3), F.P(u1, yb, 0.3), F.P(b, yb, d), SHADE);
  quad4(out, 'trim', F.P(a, ya, d), F.P(b, ya, d), F.P(b, yb, d), F.P(a, yb, d), BLACK);
  quad4(out, 'glass', F.P(a, ga, d + 0.06), F.P(b, ga, d + 0.06), F.P(b, gb, d + 0.06), F.P(a, gb, d + 0.06), TEAL);
  if (detail < 2) return;
  for (const [x0, x1, z0, z1] of [[a, b, ga - 0.06, ga + 0.04], [a, b, gb - 0.04, gb + 0.06], ...(hole.corner0 ? [] : [[a, a + 0.09, ga, gb]]), ...(hole.corner1 ? [] : [[b - 0.09, b, ga, gb]])]) quad4(out, 'trim', F.P(x0, z0, d + 0.14), F.P(x1, z0, d + 0.14), F.P(x1, z1, d + 0.14), F.P(x0, z1, d + 0.14), WHITE);
  const n = Math.round((b - a) / (detail === 3 ? 1.9 : 3.8));
  for (const k of range(n - 1)) {
    const u = a + ((k + 1) * (b - a)) / n;
    quad4(out, 'trim', F.P(u - 0.03, ga, d + 0.1), F.P(u + 0.03, ga, d + 0.1), F.P(u + 0.03, gb, d + 0.1), F.P(u - 0.03, gb, d + 0.1), BLACK);
  }
}

/** The deep splayed frame of the east block and the banner that hangs in it. */
function bannerFrame(out, F, hole, y0, y1, u0, u1, detail) {
  const f = LEDGE + 0.12,
    deep = 1.2;
  const o = [[u0, y0], [u1, y0], [u1, y1], [u0, y1]],
    i = [[u0 + 0.4, y0 + 1.8], [u1 - 2.8, y0 + 1.8], [u1 - 2.8, y1 - 1.4], [u0 + 0.4, y1 - 1.4]];
  for (const k of range(4)) {
    const m = (k + 1) % 4;
    quad4(out, 'trim', F.P(...o[k], f), F.P(...o[m], f), F.P(...i[m], -deep), F.P(...i[k], -deep), mix(STEEL, k === 2 ? BLACK : FASCIA, [0.35, 0, 0.35, 0.35][k]));
    quad4(out, 'trim', F.P(...o[k], 0), F.P(...o[m], 0), F.P(...o[m], f), F.P(...o[k], f), FASCIA);
  }
  quad4(out, 'trim', ...i.map((p) => F.P(...p, -deep)), mix(STEEL, BLACK, 0.55));
  if (detail < 2) return;
  const [a, b, c, d] = [u0 + 1.8, u0 + 11.4, y0 + 2.2, y0 + 13.3];
  fbox(out, 'trim', F, a, b, c, d, -deep, 0.9, FASCIA, { bottom: true });
  quad4(out, 'trim', F.P(a + 0.15, c + 0.15, 0.95), F.P(b - 0.15, c + 0.15, 0.95), F.P(b - 0.15, d - 0.15, 0.95), F.P(a + 0.15, d - 0.15, 0.95), mix(STEEL, BLACK, 0.4));
  fbox(out, 'trim', F, a - 0.2, b + 0.2, d, d + 0.25, -0.6, 1.5, GREY, { bottom: true });
  if (detail === 3) letters(out, F, 'HKMOA', a + 1.4, d - 2.4, 1.35, 0.99, 0.11, 0.35);
}

/** Letters as strokes in a unit cell: [x0, y0, x1, y1]. */
const O = range(10).map((k) => {
  const p = (j) => [0.4 + 0.4 * Math.cos((j / 10) * 2 * Math.PI), 0.5 + 0.5 * Math.sin((j / 10) * 2 * Math.PI)];
  return [...p(k), ...p(k + 1)];
});
const small = (strokes) => strokes.map(([a, b, c, d]) => [a, b * 0.68, c, d * 0.68]);
const N = [[0, 0, 0, 1], [0, 0.75, 0.25, 1], [0.25, 1, 0.5, 0.8], [0.5, 0.8, 0.5, 0]];
const GLYPHS = {
  H: [[0, 0, 0, 1], [0.7, 0, 0.7, 1], [0, 0.5, 0.7, 0.5]],
  K: [[0, 0, 0, 1], [0, 0.4, 0.65, 1], [0.2, 0.58, 0.7, 0]],
  M: [[0, 0, 0, 1], [0, 1, 0.45, 0.2], [0.45, 0.2, 0.9, 1], [0.9, 1, 0.9, 0]],
  O,
  A: [[0, 0, 0.4, 1], [0.4, 1, 0.8, 0], [0.16, 0.36, 0.64, 0.36]],
  o: small(O),
  n: small(N),
  m: small([...N, [0.5, 0.75, 0.75, 1], [0.75, 1, 1, 0.8], [1, 0.8, 1, 0]]),
  u: small([[0, 1, 0, 0.2], [0, 0.2, 0.25, 0], [0.25, 0, 0.5, 0.2], [0.5, 0, 0.5, 1]]),
  s: small([[0.5, 0.9, 0.1, 0.95], [0.1, 0.95, 0.05, 0.6], [0.05, 0.6, 0.5, 0.4], [0.5, 0.4, 0.45, 0.05], [0.45, 0.05, 0, 0.1]]),
  e: small([[0, 0.5, 0.55, 0.5], [0.55, 0.5, 0.45, 0.95], [0.45, 0.95, 0.1, 0.95], [0.1, 0.95, 0, 0.5], [0, 0.5, 0.1, 0.05], [0.1, 0.05, 0.5, 0.1]]),
  g: small([...O.map(([a, b, c, d]) => [a * 0.75, b, c * 0.75, d]), [0.6, 1, 0.6, -0.3], [0.6, -0.3, 0.1, -0.35]]),
  f: [[0.4, 1, 0.2, 0.9], [0.2, 0.9, 0.2, 0], [0, 0.65, 0.4, 0.65]],
  r: small([[0, 0, 0, 1], [0, 0.7, 0.35, 1]]),
  t: [[0.2, 0.95, 0.2, 0.08], [0.2, 0.08, 0.4, 0], [0, 0.65, 0.4, 0.65]],
};
Object.assign(GLYPHS, {
  香: [[0.7, 1, 0.3, 0.92], [0.05, 0.8, 0.95, 0.8], [0.5, 0.95, 0.5, 0.5], [0.48, 0.78, 0.05, 0.52], [0.52, 0.78, 0.95, 0.52], [0.27, 0.42, 0.27, 0], [0.73, 0.42, 0.73, 0], [0.27, 0.42, 0.73, 0.42], [0.27, 0.21, 0.73, 0.21], [0.27, 0, 0.73, 0]],
  港: [[0.08, 0.95, 0.2, 0.84], [0.02, 0.66, 0.15, 0.56], [0.04, 0.02, 0.22, 0.38], [0.48, 1, 0.48, 0.55], [0.78, 1, 0.78, 0.55], [0.34, 0.82, 0.94, 0.82], [0.28, 0.56, 1, 0.56], [0.48, 0.55, 0.28, 0.3], [0.78, 0.55, 1, 0.32], [0.45, 0.36, 0.8, 0.36], [0.8, 0.36, 0.8, 0.2], [0.45, 0.2, 0.8, 0.2], [0.45, 0.36, 0.45, 0.03], [0.45, 0.03, 0.95, 0.03], [0.95, 0.03, 0.95, 0.14]],
  藝: [[0.03, 0.92, 0.97, 0.92], [0.32, 1, 0.32, 0.84], [0.68, 1, 0.68, 0.84], [0.06, 0.76, 0.46, 0.76], [0.26, 0.83, 0.26, 0.42], [0.04, 0.6, 0.48, 0.6], [0.06, 0.42, 0.46, 0.45], [0.52, 0.7, 0.86, 0.7], [0.68, 0.82, 0.54, 0.4], [0.86, 0.7, 0.86, 0.42], [0.86, 0.42, 0.98, 0.42], [0.24, 0.32, 0.76, 0.32], [0.04, 0.2, 0.96, 0.2], [0.42, 0.2, 0.2, 0.02], [0.2, 0.02, 0.8, 0.04], [0.68, 0.14, 0.84, 0]],
  術: [[0.22, 1, 0.03, 0.78], [0.24, 0.74, 0.02, 0.46], [0.15, 0.58, 0.15, 0], [0.3, 0.68, 0.66, 0.68], [0.47, 0.98, 0.47, 0], [0.45, 0.66, 0.3, 0.3], [0.5, 0.6, 0.66, 0.36], [0.56, 0.94, 0.65, 0.82], [0.72, 0.9, 0.96, 0.9], [0.7, 0.6, 0.99, 0.6], [0.86, 0.6, 0.86, 0.03], [0.86, 0.03, 0.76, 0.08]],
  館: [[0.24, 1, 0, 0.7], [0.24, 1, 0.46, 0.74], [0.12, 0.72, 0.36, 0.72], [0.1, 0.62, 0.38, 0.62], [0.38, 0.62, 0.38, 0.32], [0.1, 0.47, 0.38, 0.47], [0.1, 0.32, 0.38, 0.32], [0.1, 0.62, 0.1, 0.02], [0.1, 0.02, 0.3, 0.12], [0.2, 0.28, 0.42, 0], [0.74, 1, 0.75, 0.88], [0.5, 0.86, 0.98, 0.86], [0.5, 0.86, 0.5, 0.72], [0.98, 0.86, 0.98, 0.72], [0.6, 0.7, 0.6, 0], [0.6, 0.7, 0.9, 0.7], [0.9, 0.7, 0.9, 0.42], [0.6, 0.42, 0.9, 0.42], [0.6, 0.27, 0.92, 0.27], [0.92, 0.27, 0.92, 0], [0.6, 0, 0.92, 0]],
});
const WIDTH = { 香: 1.2, 港: 1.2, 藝: 1.2, 術: 1.2, 館: 1.2, H: 0.95, K: 0.95, M: 1.15, O: 1.05, A: 1, o: 1, n: 0.75, m: 1.25, u: 0.75, s: 0.75, e: 0.8, g: 0.85, f: 0.6, r: 0.6, t: 0.6 };
function letters(out, F, text, u, y, size, d, pen, gap = 0, color = LETTER, wide = 1) {
  for (const c of text) {
    for (const [a, b, e, g] of GLYPHS[c] ?? []) {
      const [x0, y0, x1, y1] = [u + a * size * wide, y + b * size, u + e * size * wide, y + g * size],
        l = Math.hypot(x1 - x0, y1 - y0);
      const [tx, ty] = [((x1 - x0) / l) * (pen / 2), ((y1 - y0) / l) * (pen / 2)];
      quad4(out, 'trim', F.P(x0 - tx + ty, y0 - ty - tx, d), F.P(x1 + tx + ty, y1 + ty - tx, d), F.P(x1 + tx - ty, y1 + ty + tx, d), F.P(x0 - tx - ty, y0 - ty + tx, d), color);
    }
    u += (c === ' ' ? 0.6 : WIDTH[c]) * size * wide + gap;
  }
}

function blocks(out, detail) {
  for (const [i, b] of BLOCKS.entries()) {
    const ring = outwardRing(b.ring);
    for (const k of range(ring.length)) {
      const [p, q] = [ring[k], ring[(k + 1) % ring.length]],
        F = wallFace(p, q);
      // How far a line one metre out runs past each corner.
      const turn = (A, B) => Math.tan(Math.atan2(-(A.normal[0] * B.along[0] + A.normal[1] * B.along[1]), A.normal[0] * B.normal[0] + A.normal[1] * B.normal[1]) / 2);
      const e0 = turn(wallFace(ring.at(k - 1), p), F),
        e1 = turn(F, wallFace(q, ring[(k + 2) % ring.length]));
      // Sides that touch the next block need no cladding.
      const inner = (i === 1 && p[0] < -12 && F.normal[0] < -0.6) || (i === 2 && F.normal[0] > 0.8 && F.length > 15);
      if (inner) quad4(out, 'panel', F.P(0, b.y0), F.P(F.length, b.y0), F.P(F.length, b.y1), F.P(0, b.y1), PANEL2);
      else clad(out, F, b, detail, SLITS.find((s) => near(s.from, p) && near(s.to, q)), e0, e1);
    }
    out.addCap('roof', 'palette:#ffffff', ring, [], () => b.y1 - (detail > 1 ? 0.38 : 0), [0, 1, 0], (p) => p, ROOF);
    out.addCap('stone', 'palette:#ffffff', ring, [], () => b.y0, [0, -1, 0], (p) => p, BLACK);
  }
  // The dark joint between the west and the middle block.
  abox(out, 'glass', [9, 0, -23], [13.8, 26, 4], BLACK, { bottom: false });
  if (detail < 2) return;
  for (const [x0, x1, z0, z1, h] of [[17, 22, -18, -12, 1.6], [26, 34, -19, -15, 1.2], [20, 25, -4, 2, 1.4], [-62, -57, -5, -1, 1.1]]) abox(out, 'roof', [x0, TOP - 0.6, z0], [x1, TOP + h, z1], PLANT, { bottom: false });
}

const LANTERN = [[-53.24, -7.69], [-26.94, -21.1], [-27.91, -22.84], [13.43, -22.52], [13.43, 6.27], [-13.88, 6.01], [-15.08, 3.69], [-17.67, 4.87], [-15.04, 10.07], [-38.73, 22.02], [-55.77, 6.52], [-50.4, 0]];
/** The glazed storey on the roof: two tiers of glass behind light fins. */
function lantern(out, detail) {
  const [y0, ym, y1] = [TOP - 0.7, 32.2, 34.4],
    ring = outwardRing(LANTERN);
  extrude(out, 'glass', ring, y0, y1, PALEGLASS, { topSlot: 'roof', topColor: ROOF });
  for (const k of range(ring.length)) {
    const F = wallFace(ring[k], ring[(k + 1) % ring.length]);
    if (F.length < 4) continue;
    if (F.normal[0] > 0.98) {
      // The end towards the west block is closed.
      quad4(out, 'trim', F.P(0, y0, 0.15), F.P(F.length, y0, 0.15), F.P(F.length, y1, 0.15), F.P(0, y1, 0.15), GREY);
      continue;
    }
    if (detail > 0) quad4(out, 'glass', F.P(0, ym, 0.08), F.P(F.length, ym, 0.08), F.P(F.length, y1 - 0.2, 0.08), F.P(0, y1 - 0.2, 0.08), UPPER);
    if (detail > 1) {
      const n = Math.round(F.length / (detail === 3 ? 1.15 : 2.3));
      for (const i of range(n + 1)) {
        const u = Math.min(F.length - 0.05, Math.max(0.05, (i * F.length) / n));
        fbox(out, 'trim', F, u - 0.045, u + 0.045, y0 + 0.3, y1, 0, detail === 3 ? 0.28 : 0.25, FIN);
      }
      fbox(out, 'trim', F, 0, F.length, ym - 0.06, ym + 0.06, 0, 0.14, FIN);
      fbox(out, 'trim', F, 0, F.length, y1 - 0.05, y1 + 0.12, -0.3, 0.32, CAP, { bottom: true });
    } else if (detail === 1) {
      const n = Math.round(F.length / 5);
      for (const i of range(n)) quad4(out, 'trim', F.P((i + 0.35) * (F.length / n), y0, 0.16), F.P((i + 0.65) * (F.length / n), y0, 0.16), F.P((i + 0.65) * (F.length / n), y1, 0.16), F.P((i + 0.35) * (F.length / n), y1, 0.16), mix(PALEGLASS, FIN, 0.6));
    }
  }
}

function lobby(out, detail) {
  // Dark glass under the middle and west blocks; the harbour side stands behind stone piers.
  extrude(out, 'glass', [[-12, 8], [34.4, 10.8], [45.4, -23.2], [-27.5, -24.4]], -1, 11, GLASS, { top: false });
  // Forward hall towards the avenue.
  const F = facade([-9.18, 19.96], [1, 0.0129]),
    [L, H] = [40.97, 10.6];
  // Between the hall, the entrance box and the clad blocks.
  extrude(out, 'glass', [[-9, 8.9], [-9, 13.4], [-12.4, 14.9], [-15.4, 9]], -1, 10.4, GLASS, { topSlot: 'roof', topColor: ROOF });
  extrude(out, 'glass', [[-9.1, 11], [-9.1, 18.9], [31.2, 19.4], [31.2, 11]], -1, H - 0.2, GLASS, { topSlot: 'roof', topColor: ROOF });
  fbox(out, 'stone', F, 0, L, H - 0.65, H, -9, 0, BLACK, { bottom: true });
  fbox(out, 'stone', F, L - 0.7, L, -1, H - 0.65, -9, 0, mix(BLACK, STONE, 0.18));
  if (detail < 1) return;
  for (const u of [0.6, 10.5, 20.5, 30.4]) fbox(out, 'trim', F, u, u + 2, -1, H - 0.65, -1.2, -0.12, PIER);
  if (detail > 1) {
    const n = detail === 3 ? 28 : 14;
    for (const i of range(n)) fbox(out, 'trim', F, 0.4 + (i * (L - 1.2)) / n, 0.47 + (i * (L - 1.2)) / n, 0, H - 0.65, -0.95, -0.7, BRONZE);
    fbox(out, 'trim', F, 0, L - 0.7, 2.9, 3, -0.95, -0.75, BRONZE);
    // Door in the stone end.
    const W = facade([31.72, 17.6], [0.03, -1]);
    fbox(out, 'glass', W, 0.6, 2.7, 0, 3, -0.2, 0.06, GLASS);
    // Stone piers on the harbour side.
    const S = facade([45.6, -24.2], [-1, -0.0165]);
    for (const i of range(9)) fbox(out, 'stone', S, i * 8.8, i * 8.8 + 1.4, -1, 10.7, -0.8, 0.1, STONE);
    fbox(out, 'stone', S, 0, 72.8, -1, 0.6, -0.8, 0, STONE);
  }
  // Under the east block: a stone corner, a passage to the harbour and the entrance.
  extrude(out, 'stone', [[-70.4, -4], [-62.2, 3.7], [-52.5, -6.5], [-58.5, -9.8]], -1, 4.45, STONE, { top: false });
  extrude(out, 'stone', [[-45.2, 19.1], [-36.67, 26.8], [-12.7, 14.6], [-18, 4.6], [-29.8, -19.4], [-33.5, -22.2], [-42, -17.6]], -1, 4.45, STONE, { top: false });
  if (detail < 2) return;
  const E = facade([-45.2, 19.1], [0.739, 0.674]);
  fbox(out, 'trim', E, 0.2, 5.4, 0, 4.2, 0, 0.12, PIER);
  if (detail === 3) for (const i of range(9)) fbox(out, 'trim', E, 0.2 + i * 0.63, 0.26 + i * 0.63, 0, 4.2, 0.12, 0.2, BRONZE);
  const D = wallFace([-36.67, 26.8], [-12.7, 14.6]);
  fbox(out, 'glass', D, 4.2, 18.5, 0, 2.9, -0.1, 0.08, BLACK);
  if (detail === 3) for (const i of range(9)) fbox(out, 'trim', D, 5.6 + i * 1.4, 5.66 + i * 1.4, 0, 2.9, 0.08, 0.16, PIER);
}

/** The green glass box over the entrance, with the museum's name along its top. */
function entranceBox(out, detail) {
  const ring = outwardRing([[-15.5, 8.92], [-11.44, 17.01], [-45.23, 33.97], [-49.29, 25.88]]),
    [y0, y1] = [4.4, 10.1];
  extrude(out, 'glass', ring, y0, y1, GREEN, { bottom: true, topSlot: 'roof', topColor: CAP });
  if (detail < 1) return;
  for (const k of range(4)) {
    const F = wallFace(ring[k], ring[(k + 1) % 4]);
    if (F.normal[1] < 0 && Math.abs(F.normal[0]) < 0.6) continue;
    fbox(out, 'trim', F, 0, F.length, y0, y0 + 0.3, 0, 0.12, BLACK, { bottom: true });
    fbox(out, 'trim', F, 0, F.length, y1 - 0.25, y1 + 0.05, 0, 0.12, BLACK);
    if (F.length < 12) quad4(out, 'glass', F.P(0.5, y0 + 0.5, 0.14), F.P(F.length - 1, y0 + 0.5, 0.14), F.P(F.length - 1, y1 - 0.5, 0.14), F.P(0.5, y1 - 0.5, 0.14), BLACK);
    if (detail < 2) continue;
    const n = Math.round(F.length / (detail === 3 ? 1.55 : 3.1));
    for (const i of range(n + 1)) fbox(out, 'trim', F, Math.max(0, (i * F.length) / n - 0.04), Math.min(F.length, (i * F.length) / n + 0.04), y0 + 0.3, y1 - 0.25, 0, 0.18, mix(GREEN, FIN, 0.35));
    if (F.length > 30 && detail === 3) {
      // Letters on the edge of the roof, with their dark sides behind them.
      const name = [['Hong Kong Museum of Art', 1.9, 1.02, 0.13, 0.69], ['香港藝術館', 15.6, 0.98, 0.075, 1]];
      for (const [d, color] of [[0.2, BLACK], [0.32, BLACK], [0.45, LETTER]]) for (const [text, u, size, pen, wide] of name) letters(out, F, text, u, y1 + 0.02, size, d, pen, 0, color, wide);
    }
  }
}

/** The white annex towards the Cultural Centre: a splayed frame round a band of teal glass. */
function annex(out, detail) {
  const [y0, y1] = [4.7, 12.6],
    body = [[36.8, 12.7], [65.5, 12.7], [70.82, -2.98], [62.75, -26.63], [46.9, -24.3], [36.8, 6.5]];
  extrude(out, 'panel', body, y0, y1, WHITE, { bottom: true, topSlot: 'roof', topColor: ROOF });
  extrude(out, 'glass', [[37.6, 11.2], [64.6, 11.2], [69.2, -3], [61.8, -25], [46.9, -23], [37.6, 6.5]], -1, y0, GLASS, { top: false });
  abox(out, 'panel', [31.9, -1, 14.2], [36.9, 5.8, 15.4], GREY, { bottom: false });
  const F = facade([36.8, 15.6], [1, 0]),
    L = 27.8;
  if (detail === 0) {
    fbox(out, 'panel', F, 0, L, y0, y1, -3, 0, WHITE, { bottom: true });
    quad4(out, 'glass', F.P(5.6, 5.75, 0.3), F.P(L - 0.7, 5.75, 0.3), F.P(L - 0.7, 8.2, 0.3), F.P(5.6, 8.2, 0.3), TEAL);
    return;
  }
  const o = [[0.6, 5.1], [L - 0.5, 5.1], [L - 0.5, 12.05], [0.6, 12.05]],
    i = [[5.6, 5.75], [L - 0.7, 5.75], [L - 0.7, 8.2], [5.6, 8.2]],
    e = [[0, y0], [L, y0], [L, y1], [0, y1]];
  for (const k of range(4)) {
    const m = (k + 1) % 4;
    quad4(out, 'panel', F.P(...e[k], 0), F.P(...e[m], 0), F.P(...o[m], 0), F.P(...o[k], 0), GREY);
    quad4(out, 'panel', F.P(...o[k], 0), F.P(...o[m], 0), F.P(...i[m], -2.6), F.P(...i[k], -2.6), WHITE);
    quad4(out, 'panel', F.P(...e[k], -3), F.P(...e[m], -3), F.P(...e[m], 0), F.P(...e[k], 0), WHITE);
  }
  quad4(out, 'glass', ...i.map((p) => F.P(...p, -2.6)), TEAL);
  const W = wallFace([65.5, 12.7], [70.82, -2.98]),
    V = wallFace([70.82, -2.98], [62.75, -26.63]);
  for (const G of [W, V]) quad4(out, 'glass', G.P(1.2, 5.75, 0.12), G.P(G.length - 1.2, 5.75, 0.12), G.P(G.length - 1.2, 8.2, 0.12), G.P(1.2, 8.2, 0.12), TEAL);
  if (detail < 2) return;
  for (const k of range(11)) fbox(out, 'trim', F, 7.4 + k * 1.79, 7.47 + k * 1.79, 5.75, 8.2, -2.6, -2.48, BRONZE);
  for (const G of [W, V]) for (const k of range(Math.round((G.length - 2.4) / 1.9))) fbox(out, 'trim', G, 1.2 + k * 1.9, 1.27 + k * 1.9, 5.75, 8.2, 0, 0.18, BRONZE);
  // Shop front beside the open bay under the frame.
  const S = facade([37.6, 11.2], [1, 0]);
  fbox(out, 'panel', S, -0.6, 5.6, 3.8, 4.7, 0, 2.2, GREY, { bottom: true });
  for (const u of [0, 1.8, 3.6, 5.4]) fbox(out, 'panel', S, u, u + 0.18, -1, 3.8, 0, 0.2, WHITE);
  fbox(out, 'panel', S, 5.6, 6.4, -1, 4.7, 0, 3, GREY);
}

function build(out, detail) {
  blocks(out, detail);
  lantern(out, detail);
  lobby(out, detail);
  entranceBox(out, detail);
  annex(out, detail);
}
const wrap = (detail, maxTriangles) => layered(outward((out) => build(out, detail), { maxTriangles }), { over: ['stone', 'roof', 'panel', 'glass', 'trim'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
