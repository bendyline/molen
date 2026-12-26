/**
 * Kyoto National Museum, Kyoto: the main hall of the former Imperial Museum, by Katayama Tokuma, finished in
 * 1895, and its main gate. The hall is one tall storey of orange brick and pale stone on a granite plinth.
 * Low ranges join a pedimented middle, two corner pavilions in front and four more to the sides and back;
 * every pavilion carries a bulging slate roof with copper hips, a round dormer and an iron crest. The gate,
 * 148 m west of the hall and 3.4 m lower, has two brick lodges with copper domes and two lamp-topped piers.
 *
 * Frame (footprint.json): +Z is the entrance front, facing west; +X runs south; the origin is the middle of
 * the hall. Y = 0 is the ground round the hall; GATE is the ground at the gate. The plan follows the mapped
 * outlines, drawn in 0.45 m because those follow the cornices; the two halves are drawn alike. Heights are
 * scaled from photographs. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, balustrade, band, course, fan, fbox, flat, lathe, outline, pane, pick, pierced, quad4, reveal, rgb, shifted, tri, wallFace, walls } from './classic.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.93 },
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'stone_granite', roughness: 0.93 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.95 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.85 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.72 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.32 },
};

const BRICK = rgb('d48a67'),
  RED = rgb('9c5b4b'),
  SAND = rgb('c6bba5'),
  PALE = rgb('cfcbbe'),
  GRIT = rgb('ada092'),
  GRIT2 = rgb('b5afa4'),
  SHADE = rgb('a69c8a'),
  JOINT = rgb('9f9b90'),
  GRANITE = rgb('b9b7b0'),
  SLATE = rgb('62666b'),
  DUSK = rgb('565b60'),
  COPPER = rgb('93bda6'),
  DOME = rgb('667872'),
  IRON = rgb('4b4f4e'),
  WHITE = rgb('e4e2d8'),
  GLASS = rgb('46555f'),
  MEAN = rgb('7f8a8b'),
  DARK = rgb('2e2f2f');
const FOOT = -1.5,
  PLINTH = 1.45,
  DADO = 2.75,
  CAP = 6.9,
  CORNICE = 8.3,
  RAIL = 9.2,
  PARAPET = 9.5,
  CORNICE2 = 10.1,
  PARAPET2 = 11.2,
  FLOOR = 1.9,
  GATE = -3.4;

// ------------------------------------------------------------------------------------ walls of the ranges

/** The rim of a round panel on the wall F. */
function disc(detail, F, u, y, r, d) {
  const n = detail === 3 ? 14 : 8;
  return Array.from({ length: n }, (_, i) => F.P(u + r * Math.cos((i / n) * 2 * Math.PI), y + r * Math.sin((i / n) * 2 * Math.PI), d));
}

/** A stone pilaster on the wall F, u - w/2 to u + w/2, with a foot and a cap. */
function pilaster(out, detail, F, u, w, y = DADO, Y = CAP, d = 0.16) {
  const [a, b] = [u - w / 2, u + w / 2];
  if (detail < 3) return flat(out, 'trim', F, a, b, y, Y, detail === 2 ? d : 0.08, SAND);
  fbox(out, 'trim', F, a, b, y, Y, 0, d, SAND);
  fbox(out, 'trim', F, a - 0.07, b + 0.07, y, y + 0.28, 0, d + 0.07, SAND);
  fbox(out, 'trim', F, a - 0.08, b + 0.08, Y - 0.3, Y, 0, d + 0.1, SAND, { bottom: true });
}
/** A pier of banded pale stone. */
function pier(out, detail, F, a, b, y, Y, d = 0.12) {
  if (detail < 2) return flat(out, 'stone', F, a, b, y, Y, 0.08, PALE);
  fbox(out, 'stone', F, a, b, y, Y, 0, d, PALE);
  if (detail < 3) return;
  const n = Math.round((Y - y) / 0.42);
  for (let i = 1; i < n; i++) flat(out, 'trim', F, a + 0.02, b - 0.02, y + ((Y - y) * i) / n - 0.025, y + ((Y - y) * i) / n + 0.025, d + 0.012, JOINT);
}
/** A round-headed window with an iron grille, in a stone surround. */
function grille(out, detail, F, u, [u0, u1]) {
  const half = 0.86,
    low = DADO + 0.05,
    spring = 5.75,
    steps = pick(detail, 0, 0, 4, 8);
  if (detail < 2) return flat(out, 'glass', F, u - half, u + half, low, 6.4, 0.07, MEAN);
  const hole = outline(u, half, low, spring, steps),
    ring = outline(u, half + 0.3, low, spring, steps);
  if (detail === 2) {
    pane(out, 'trim', F, ring, 0.06, SAND);
    return pane(out, 'glass', F, hole, 0.1, MEAN);
  }
  pierced(out, 'brick', F, [u0, u1], [DADO, CAP], hole, 0, BRICK);
  reveal(out, 'trim', F, hole, 0.1, -0.4, SAND);
  band(out, 'trim', F, hole, ring, 0.1, SAND, true);
  pane(out, 'glass', F, hole, -0.4, GLASS);
  fbox(out, 'trim', F, u - 0.16, u + 0.16, 6.45, 6.85, 0.05, 0.28, SAND, { bottom: true });
  for (const s of [-1, 1]) fbox(out, 'trim', F, u + s * 1.01 - 0.2, u + s * 1.01 + 0.2, 5.45, 5.65, 0, 0.2, SAND, { bottom: true });
  for (let i = 0; i < 7; i++) flat(out, 'paint', F, u - 0.72 + i * 0.24 - 0.03, u - 0.72 + i * 0.24 + 0.03, low, spring + Math.sqrt(0.72 - Math.pow(i * 0.24 - 0.72, 2)), -0.1, WHITE);
  for (const y of [low + 0.2, 4.55, 4.72, 5.7]) flat(out, 'paint', F, u - half, u + half, y, y + 0.06, -0.09, WHITE);
}
/** One face of a pavilion: banded piers, brick panels with roundels, paired pilasters and the grated window. */
function pavilionFace(out, detail, a, b, { roundels = true } = {}) {
  const F = wallFace(a, b),
    L = F.length,
    m = L / 2,
    p = L * 0.137;
  if (detail < 3) flat(out, 'brick', F, 0, L, DADO, CAP, 0, BRICK);
  else {
    flat(out, 'brick', F, 0, m - 1.1, DADO, CAP, 0, BRICK);
    flat(out, 'brick', F, m + 1.1, L, DADO, CAP, 0, BRICK);
  }
  pier(out, detail, F, 0, p, DADO, CORNICE - 0.7);
  pier(out, detail, F, L - p, L, DADO, CORNICE - 0.7);
  grille(out, detail, F, m, [m - 1.1, m + 1.1]);
  for (const s of [-1, 1]) {
    if (detail === 1) flat(out, 'trim', F, m + s * 1.98 - 0.7, m + s * 1.98 + 0.7, DADO, CAP, 0.08, SAND);
    else for (const u of [1.55, 2.4]) pilaster(out, detail, F, m + s * u, 0.56);
    if (detail < 2) continue;
    const e = m + s * (L / 2 - p - 0.14);
    pilaster(out, detail, F, e, 0.28);
    const c = m + s * (2.68 + (L / 2 - p - 0.28 - 2.68) / 2),
      w = (L / 2 - p - 0.28 - 2.68) / 2;
    flat(out, 'trim', F, c - w, c + w, 5.32, 5.5, 0.03, SAND);
    if (!roundels) continue;
    fan(out, 'trim', disc(detail, F, c, 6.22, 0.52, 0.06), SAND);
    if (detail === 3) fan(out, 'trim', disc(detail, F, c, 6.22, 0.38, 0.09), SHADE);
  }
  // The little pediment over the middle.
  const h = m * 0.6,
    [A, B, C] = [F.P(m - h, CORNICE, 0.62), F.P(m + h, CORNICE, 0.62), F.P(m, CORNICE + 1.25, 0.62)],
    back = (q) => q.map((v, i) => v + F.P(0, 0, -0.3)[i] - F.P(0, 0, 0.62)[i]);
  quad4(out, 'copper', A, C, back(C), back(A), COPPER);
  quad4(out, 'copper', C, B, back(B), back(C), COPPER);
  if (detail < 3) return tri(out, 'trim', A, B, C, SAND);
  const [a1, b1, c1] = [F.P(m - h * 0.72, CORNICE, 0.62), F.P(m + h * 0.72, CORNICE, 0.62), F.P(m, CORNICE + 0.88, 0.62)],
    deep = (q) => q.map((v, i) => v + F.P(0, 0, 0.3)[i] - F.P(0, 0, 0.62)[i]);
  quad4(out, 'trim', A, a1, c1, C, SAND);
  quad4(out, 'trim', b1, B, C, c1, SAND);
  tri(out, 'trim', deep(a1), deep(b1), deep(c1), SHADE);
  quad4(out, 'trim', deep(a1), deep(c1), c1, a1, SAND);
  quad4(out, 'trim', deep(c1), deep(b1), b1, c1, SAND);
}
/** One face of a range: n brick panels between pilasters. */
function rangeFace(out, detail, a, b, n, { frames = true, medallion = false } = {}) {
  const F = wallFace(a, b),
    w = F.length / n;
  flat(out, 'brick', F, 0, F.length, DADO, CAP, 0, BRICK);
  for (let i = 0; i <= n; i++) pilaster(out, detail, F, Math.max(0.24, Math.min(F.length - 0.24, w * i)), i % n ? 0.62 : 0.48);
  if (detail < 2) return;
  for (let i = 0; i < n; i++) {
    const [p, q] = [w * i + 0.32, w * (i + 1) - 0.32],
      m = (p + q) / 2;
    flat(out, 'trim', F, p, q, 5.32, 5.5, 0.03, SAND);
    if (medallion && i === (n - 1) / 2) {
      fan(out, 'trim', disc(detail, F, m, 6, 0.68, 0.12), SAND);
      fan(out, 'glass', disc(detail, F, m, 6, 0.4, 0.15), MEAN);
      fbox(out, 'trim', F, m - 0.85, m + 0.85, 6.6, 6.8, 0, 0.35, SAND, { bottom: true });
    } else if (frames) {
      flat(out, 'trim', F, p + 0.22, q - 0.22, 5.7, 6.56, 0.05, SAND);
      if (detail === 3) {
        flat(out, 'trim', F, p + 0.38, q - 0.38, 5.84, 6.43, 0.065, SHADE);
        fbox(out, 'trim', F, m - 0.16, m + 0.16, 6.33, 6.73, 0.03, 0.15, SAND, { bottom: true });
      }
    }
  }
}
/** The slots that let air under the floor. */
function vents(out, F, n) {
  for (let i = 0; i < n; i++) flat(out, 'glass', F, (F.length * (i + 0.5)) / n - 0.2, (F.length * (i + 0.5)) / n + 0.2, 0.85, 1.18, 0.235, DARK);
}

// ------------------------------------------------------------------------------------ the plan

/** Outer corners of the +X half from the portico round to the middle of the back, and what stands between them. */
const HALF = [
  [[8.8, 27.6], ['range', 6]],
  [[24.7, 27.6], null],
  [[24.7, 29.2], ['pavilion']],
  [[37, 29.2], ['pavilion']],
  [[37, 16.7], null],
  [[36.3, 16.7], ['range', 5, { frames: false, medallion: true }]],
  [[36.3, 1.2], null],
  [[36.8, 1.2], ['pavilion']],
  [[36.8, -9.7], ['pavilion']],
  [[25.7, -9.7], null],
  [[25.7, -8.6], ['range', 3]],
  [[17, -8.6], ['range', 5]],
  [[17, -24.4], null],
  [[18, -24.4], ['pavilion']],
  [[18, -35.4], ['pavilion']],
  [[6.9, -35.4], null],
  [[6.9, -34.6], ['half']],
  [[0, -34.6], null],
];
const PATH = HALF.map(([p]) => p);
const COURT = [[26.2, 17.4], [8.8, 17.4], [8.8, 0.5], [26.2, 0.5]];
/** Pavilions of the +X half: walls [x0, z0, x1, z1] and the sides that carry a dormer. */
const PAVILIONS = [
  [[24.7, 16.7, 37, 29.2], ['front', 'right']],
  [[25.7, -9.7, 36.8, 1.2], ['back', 'right']],
  [[6.9, -35.4, 18, -24.4], ['back', 'right']],
];
/** Draws `draw` as it is and again mirrored in x. */
function both(out, draw) {
  draw(out, 1);
  draw({
    addTriangle: (slot, ref, p, n, uv, ...more) => out.addTriangle(slot, ref, [p[0], p[2], p[1]].map(flip), flip(n), uv, ...more),
    addQuad: (slot, ref, p, n, uv, ...more) => out.addQuad(slot, ref, [p[0], p[3], p[2], p[1]].map(flip), flip(n), uv, ...more),
    addConvexPolygon: (slot, ref, p, n, ...more) => out.addConvexPolygon(slot, ref, p.slice().reverse().map(flip), flip(n), ...more),
    addCap: (slot, ref, p, n, ...more) => out.addCap(slot, ref, p.slice().reverse().map(flip), flip(n), ...more),
  }, -1);
}
const flip = ([x, y, z]) => [-x, y, z];
const profile = (detail, y) => pick(detail, [[0, y - 0.6], [0.5, y - 0.15], [0, y]], [[0, y - 0.65], [0.52, y - 0.2], [0, y + 0.03]], [[0, y - 0.75], [0.5, y - 0.35], [0.55, y], [0, y + 0.03]], [[0, y - 0.72], [0.1, y - 0.7], [0.14, y - 0.45], [0.46, y - 0.38], [0.56, y], [0, y + 0.04]]);
function dentils(out, F, y) {
  const n = Math.floor(F.length / 0.55);
  for (let i = 0; i < n; i++) fbox(out, 'trim', F, (F.length * (i + 0.5)) / n - 0.11, (F.length * (i + 0.5)) / n + 0.11, y - 0.6, y - 0.4, 0.08, 0.38, SAND, { bottom: true });
}

function ranges(out, detail) {
  both(out, (o) => {
    HALF.forEach(([p, spec], i) => {
      if (!spec) return i < HALF.length - 1 && walls(o, 'stone', [p, PATH[i + 1]], DADO, CAP, PALE);
      const q = PATH[i + 1],
        [kind, n, opts] = spec;
      if (kind === 'pavilion') pavilionFace(o, detail, p, q);
      else if (kind === 'range') rangeFace(o, detail, p, q, n, opts);
      else rangeFace(o, detail, p, q, 2, {});
    });
    // Plinth, dado, frieze and cornice run round everything.
    if (detail > 1) {
      course(o, 'base', PATH, [[0.22, FOOT], [0.22, PLINTH - 0.12], [0.1, PLINTH]], GRANITE);
      course(o, 'trim', PATH, [[0.1, PLINTH], [0.1, DADO - 0.2], [0.24, DADO - 0.14], [0.22, DADO], [0, DADO + 0.03]], SAND);
      course(o, 'trim', PATH, [[0, CAP], [0.09, CAP + 0.04], [0.09, CORNICE - 0.72]], PALE);
    } else {
      course(o, 'base', PATH, [[0.12, FOOT], [0.12, DADO], [0, DADO]], GRANITE);
      course(o, 'trim', PATH, [[0.04, CAP], [0.04, CORNICE - 0.6]], PALE);
    }
    course(o, 'trim', PATH, profile(detail, CORNICE), SAND);
    if (detail === 3) HALF.forEach(([p, spec], i) => {
      if (!spec) return;
      const F = wallFace(p, PATH[i + 1]);
      dentils(o, F, CORNICE);
      vents(o, F, Math.max(2, Math.round(F.length / 4)));
      if (spec[0] === 'pavilion') for (let k = 0; k < 7; k++) {
        const c = F.P(F.length / 2 - 0.9 + k * 0.3, 0, 0.14);
        lathe(o, 'trim', [c[0], c[2]], [[PLINTH + 0.1, 0.13, 0.13], [DADO - 0.2, 0.08, 0.08]], 4, PALE, { capTop: false });
      }
    });
    // Down pipes beside the pavilions.
    if (detail > 1) for (const [a, b, u] of [[[8.8, 27.6], [24.7, 27.6], 15.5], [[8.8, 27.6], [24.7, 27.6], 0.4], [[36.3, 16.7], [36.3, 1.2], 0.3], [[36.3, 16.7], [36.3, 1.2], 15.2]]) fbox(o, 'paint', wallFace(a, b), u - 0.09, u + 0.09, FOOT, CORNICE - 0.7, 0.24, 0.42, rgb('6f8f80'));
    // Balustrades over the ranges.
    const rail = (a, b, n) => balustrade(o, detail, a, b, CORNICE, RAIL - CORNICE, n, PALE, { shade: SHADE, post: 0.28, per: 7 });
    for (const [i, n] of [[0, 6], [5, 5], [10, 3], [11, 5]]) rail(PATH[i], PATH[i + 1], n);
    // The walls to the court, plain stone with tall windows left out.
    walls(o, 'stone', COURT, FOOT, CORNICE, PALE);
    walls(o, 'stone', [COURT[3], COURT[0]], FOOT, CORNICE, PALE);
    if (detail) course(o, 'trim', [...COURT, COURT[0]], profile(1, CORNICE), SAND);
    abox(o, 'stone', [20.5, FOOT, 4], [23.3, 3, 14.3], rgb('8d8f90'), { bottom: false });
    for (const P of PAVILIONS) pavilionRoof(o, detail, ...P);
    slopes(o, detail, [8.3, 17.3, 27, 27.4], 'x', [10.4, 23.2]);
    slopes(o, detail, [26.3, -0.5, 36.1, 18.5], 'z', [3.4, 14.4]);
    slopes(o, detail, [8.3, -8.4, 27, 0.6], 'x', [10.4, 23.2]);
    slopes(o, detail, [7.4, -26, 16.8, -4], 'z', [-22.5, -11.5]);
  });
  balustrade(out, detail, [6.9, -34.6], [-6.9, -34.6], CORNICE, RAIL - CORNICE, 5, PALE, { shade: SHADE, post: 0.28, per: 7 });
  slopes(out, detail, [-8, -34.4, 8, -25], 'x', [-5.2, 5.2]);
  walls(out, 'stone', [[-7.2, -25.2], [7.2, -25.2]], 5, CORNICE, PALE);
  // The low hall filling the rear court.
  quad4(out, 'slate', [-7.5, 6.2, -18.4], [7.5, 6.2, -18.4], [7.5, 6.9, -25.2], [-7.5, 6.9, -25.2], DUSK);
  quad4(out, 'slate', [-7.5, 6.6, -9.4], [7.5, 6.6, -9.4], [7.5, 6.6, -18.4], [-7.5, 6.6, -18.4], SLATE);
  quad4(out, 'stone', [7.5, 6.2, -18.4], [-7.5, 6.2, -18.4], [-7.5, 6.6, -18.4], [7.5, 6.6, -18.4], SHADE);
  for (const s of [-1, 1]) walls(out, 'stone', s > 0 ? [[7.5, -9.4], [7.5, -25.2]].reverse() : [[-7.5, -9.4], [-7.5, -25.2]], 6, CORNICE, PALE);
}
/** The roof of a range: slate slopes with a raised strip of copper along the ridge between m0 and m1. */
function slopes(out, detail, [x0, z0, x1, z1], along, [m0, m1]) {
  const y = CORNICE + 0.05,
    Y = 10.75,
    lie = along === 'x',
    c = lie ? (z0 + z1) / 2 : (x0 + x1) / 2,
    h = lie ? (z1 - z0) / 2 : (x1 - x0) / 2,
    [e0, e1] = lie ? [x0, x1] : [z0, z1],
    // Point at t along the ridge, s across it; s > 0 lies on the side the outside of a left-to-right wall looks to.
    P = (t, s, v) => (lie ? [t, v, c + s] : [c + s, v, -t]),
    [t0, t1] = lie ? [e0, e1] : [-e1, -e0],
    [k0, k1] = lie ? [m0, m1] : [-m1, -m0];
  const side = (slot, a, b, s, v, V, lo, hi, color) => (s > 0 ? quad4(out, slot, P(a, hi, v), P(b, hi, v), P(b, lo, V), P(a, lo, V), color) : quad4(out, slot, P(b, -hi, v), P(a, -hi, v), P(a, -lo, V), P(b, -lo, V), color));
  for (const s of [-1, 1]) {
    side('slate', t0, t1, s, y, Y, 0, h, SLATE);
    if (!detail) continue;
    const w = h * 0.52,
      v = Y - (Y - y) * 0.52;
    side('copper', k0, k1, s, v + 0.32, Y + 0.32, 0, w, COPPER);
    if (detail > 1) side('copper', k0, k1, s, v - 0.05, v + 0.32, w, w, DARK);
  }
  if (detail < 2) return;
  for (const [t, s] of [[k0, -1], [k1, 1]]) {
    const w = h * 0.52,
      v = Y - (Y - y) * 0.52,
      q = [P(t, w, v + 0.32), P(t, 0, Y + 0.32), P(t, -w, v + 0.32), P(t, -w, v - 0.05), P(t, w, v - 0.05)];
    fan(out, 'copper', s > 0 ? q.reverse() : q, COPPER);
  }
  crest(out, detail, P(k0 + 0.1, 0, 0), P(k1 - 0.1, 0, 0), Y + 0.32, 0.32, 0.8);
  for (const t of [k0 + 0.1, k1 - 0.1]) spike(out, detail, P(t, 0, 0), Y + 0.3, 1);
}
/** An iron crest from a to b (their heights are ignored). */
function crest(out, detail, a, b, y, h, step = 0.42) {
  const F = wallFace([a[0], a[2]], [b[0], b[2]]),
    L = F.length;
  if (detail < 3) return fbox(out, 'paint', F, 0, L, y, y + h * 0.45, -0.03, 0.03, IRON);
  fbox(out, 'paint', F, 0, L, y + 0.04, y + 0.09, -0.025, 0.025, IRON, { bottom: true });
  fbox(out, 'paint', F, 0, L, y + h * 0.62, y + h * 0.68, -0.025, 0.025, IRON, { bottom: true });
  const n = Math.max(2, Math.round(L / step));
  for (let i = 0; i < n; i++) {
    const u = (L * (i + 0.5)) / n;
    fan(out, 'paint', [F.P(u - 0.035, y, 0), F.P(u + 0.035, y, 0), F.P(u + 0.09, y + h * 0.8, 0), F.P(u, y + h, 0), F.P(u - 0.09, y + h * 0.8, 0)], IRON);
  }
}
/** A tall iron finial. */
function spike(out, detail, [x, , z], y, h) {
  if (detail < 3) return lathe(out, 'paint', [x, z], [[y, 0.09, 0.09], [y + h, 0, 0]], 4, IRON, { capTop: false });
  lathe(out, 'paint', [x, z], [[y, 0.07, 0.07], [y + h * 0.45, 0.05, 0.05], [y + h * 0.55, 0.15, 0.15], [y + h * 0.65, 0.04, 0.04], [y + h, 0, 0]], 5, IRON, { capTop: false });
}

// ------------------------------------------------------------------------------------ the bulging roofs

/**
 * A slate roof that rises from [x0, z0, x1, z1] at y in a quarter ellipse to the deck [X0, Z0, X1, Z1] at Y, with copper hips,
 * a curb round the deck and an iron crest on it.
 */
function bulge(out, detail, lo, hi, y, Y, { deck = DUSK, iron = 0.95, tips = 2.4 } = {}) {
  const n = pick(detail, 2, 3, 4, 8),
    t0 = 0.28,
    at = (i) => { const t = t0 + ((i / n) * (Math.PI - 2 * t0)) / 2, k = (v) => (v - Math.sin(t0)) / (1 - Math.sin(t0)); return [(Math.cos(t0) - Math.cos(t)) / Math.cos(t0), k(Math.sin(t))]; };
  const ring = (i, g = 0) => {
    const [s, v] = at(i),
      m = lo.map((p, j) => p + (hi[j] - p) * s),
      Yy = y + (Y - y) * v;
    return [[m[0] - g, Yy + g, m[3] + g], [m[2] + g, Yy + g, m[3] + g], [m[2] + g, Yy + g, m[1] - g], [m[0] - g, Yy + g, m[1] - g]];
  };
  for (let i = 0; i < n; i++) {
    const [a, b] = [ring(i), ring(i + 1)];
    for (let k = 0; k < 4; k++) quad4(out, 'slate', a[k], a[(k + 1) % 4], b[(k + 1) % 4], b[k], SLATE);
  }
  if (detail > 1) for (let i = 0; i < n; i++) {
    // Copper on the hips: a strip each side of every corner line.
    const [a, b] = [ring(i, 0.05), ring(i + 1, 0.05)];
    for (let k = 0; k < 4; k++) for (const e of [1, 3]) {
      const j = (k + e) % 4,
        w = (r) => { const l = Math.hypot(r[j][0] - r[k][0], r[j][2] - r[k][2]); return r[k].map((v, q) => v + ((r[j][q] - v) / l) * 0.3); };
      const q = [a[k], w(a), w(b), b[k]];
      quad4(out, 'copper', ...(e === 1 ? q : q.reverse()), COPPER);
    }
  }
  const top = ring(n);
  const [x0, z0, x1, z1] = [top[0][0], top[2][2], top[1][0], top[0][2]];
  abox(out, 'copper', [x0 - 0.2, Y - 0.12, z0 - 0.2], [x1 + 0.2, Y + 0.28, z1 + 0.2], detail > 1 ? SHADE : COPPER, { bottom: detail > 2 });
  quad4(out, 'copper', [x0, Y + 0.3, z1], [x1, Y + 0.3, z1], [x1, Y + 0.3, z0], [x0, Y + 0.3, z0], deck);
  const c = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
  if (detail) for (let k = 0; k < 4; k++) {
    const [p, q] = [c[k], c[(k + 1) % 4]];
    crest(out, detail, [p[0], 0, p[1]], [q[0], 0, q[1]], Y + 0.28, iron);
    spike(out, detail, [p[0], 0, p[1]], Y + 0.28, tips);
  }
  if (detail > 1) for (let k = 0; k < 4; k++) {
    // The copper gutter at the foot.
    const [p, q] = [ring(0, 0.02)[k], ring(0, 0.02)[(k + 1) % 4]];
    fbox(out, 'copper', wallFace([p[0], p[2]], [q[0], q[2]]), 0, Math.hypot(q[0] - p[0], q[2] - p[2]), y - 0.1, y + 0.2, -0.1, 0.1, COPPER);
  }
}
/** A dormer standing on the wall face F at u: a round light (or a tall one) under a small copper hood. */
function dormer(out, detail, F, u, y, r, d, deep, tall = 0) {
  const steps = pick(detail, 0, 0, 5, 10),
    [w, Y] = [r + 0.3, y + r + 0.35 + tall];
  if (detail < 2) return fbox(out, 'trim', F, u - w, u + w, y - 0.1, Y + r * 0.8, d - deep, d, SHADE);
  const face = outline(u, w, y - 0.15, Y - 0.1, steps);
  pane(out, 'trim', F, face, d, SHADE);
  for (let i = 0; i + 1 < face.length; i++) quad4(out, 'copper', F.P(...face[i], d - deep), F.P(...face[i], d + 0.12), F.P(...face[i + 1], d + 0.12), F.P(...face[i + 1], d - deep), COPPER);
  if (tall) return pane(out, 'glass', F, outline(u, r - 0.1, y + 0.1, Y - 0.15, steps), d + 0.05, GLASS);
  fan(out, 'paint', disc(detail, F, u, y + r + 0.2, r, d + 0.05), WHITE);
  fan(out, 'glass', disc(detail, F, u, y + r + 0.2, r * 0.78, d + 0.09), GLASS);
  if (detail < 3) return;
  for (const [a, b, p, q] of [[-0.03, 0.03, -0.75, 0.75], [-0.75, 0.75, -0.03, 0.03]]) flat(out, 'paint', F, u + a * (Math.abs(a) > 0.1 ? r : 1), u + b * (Math.abs(b) > 0.1 ? r : 1), y + r + 0.2 + p * (Math.abs(p) > 0.1 ? r : 1), y + r + 0.2 + q * (Math.abs(q) > 0.1 ? r : 1), d + 0.12, IRON);
  fbox(out, 'trim', F, u - w - 0.3, u + w + 0.3, y - 0.35, y - 0.12, d - deep, d + 0.15, SHADE, { bottom: true });
  for (const s of [-1, 1]) fbox(out, 'trim', F, u + s * (w + 0.12) - 0.14, u + s * (w + 0.12) + 0.14, y - 0.15, y + r * 0.9, d - deep, d + 0.02, SHADE);
}
/** The attic wall of a pavilion, its corner blocks with their carved palmettes, and the roof. */
function attic(out, detail, [x0, z0, x1, z1], y, Y) {
  const g = 0.05,
    loop = [[x0 - g, z1 + g], [x1 + g, z1 + g], [x1 + g, z0 - g], [x0 - g, z0 - g]];
  course(out, 'stone', loop, [[0, y], [0, Y], [-1.6, Y + 0.02]], PALE, { closed: true });
  if (detail < 2) return;
  for (const [x, z, sx, sz] of [[x0, z1, 1, -1], [x1, z1, -1, -1], [x1, z0, -1, 1], [x0, z0, 1, 1]]) {
    const [a, b] = [[x - sx * 0.15, z - sz * 0.15], [x + sx * 1.55, z + sz * 1.55]];
    abox(out, 'stone', [Math.min(a[0], b[0]), y, Math.min(a[1], b[1])], [Math.max(a[0], b[0]), Y + 0.12, Math.max(a[1], b[1])], PALE, { bottom: false });
    const c = [x + sx * 0.7, z + sz * 0.7];
    lathe(out, 'trim', c, [[Y + 0.1, 0.75, 0.75], [Y + 0.45, 0.6, 0.6], [Y + 0.95, 0.25, 0.25], [Y + 1.05, 0, 0]], detail === 3 ? 7 : 4, SHADE, { capTop: false });
  }
}
function pavilionRoof(out, detail, rect, sides) {
  const [x0, z0, x1, z1] = rect,
    [cx, cz] = [(x0 + x1) / 2, (z0 + z1) / 2];
  attic(out, detail, rect, CORNICE, PARAPET);
  bulge(out, detail, [x0 + 0.7, z0 + 0.7, x1 - 0.7, z1 - 0.7], [cx - 2.5, cz - 2.6, cx + 2.5, cz + 2.6], PARAPET + 0.05, 12.65);
  if (!detail) return;
  for (const s of sides) {
    const F = s === 'front' ? wallFace([x0, z1], [x1, z1]) : s === 'right' ? wallFace([x1, z1], [x1, z0]) : wallFace([x1, z0], [x0, z0]);
    dormer(out, detail, F, F.length / 2, 10.05, 0.62, -0.95, 1.7);
  }
}

// ------------------------------------------------------------------------------------ the middle

function middle(out, detail) {
  const [x, zb, zf] = [8.8, -9.5, 29.1],
    loop = [[-x, zf], [x, zf], [x, zb], [-x, zb]];
  walls(out, 'stone', loop, FOOT, CORNICE2 - 0.6, PALE, true);
  course(out, 'trim', loop, profile(detail, CORNICE2), SAND, { closed: true });
  attic(out, detail, [-x, 18, x, zf], CORNICE2, PARAPET2);
  if (detail > 1) for (const [a, b] of [[-8.8, -7.1], [7.1, 8.8]]) pier(out, detail, wallFace([-1, zf], [1, zf]), a + 1, b + 1, DADO, CORNICE - 0.4);
  if (detail > 1) for (const s of [-1, 1]) {
    abox(out, 'base', [Math.min(s * 6.9, s * 9.05), FOOT, 28.2], [Math.max(s * 6.9, s * 9.05), PLINTH, 29.35], GRANITE, { bottom: false });
    abox(out, 'trim', [Math.min(s * 6.9, s * 8.95), PLINTH, 28.2], [Math.max(s * 6.9, s * 8.95), DADO, 29.25], SAND, { bottom: false });
    fbox(out, 'trim', wallFace([-1, zf], [1, zf]), Math.min(s * 7, s * 8.85) + 1, Math.max(s * 7, s * 8.85) + 1, CORNICE - 0.5, CORNICE, 0, 0.35, SAND, { bottom: true });
  }
  bulge(out, detail, [-7.5, 18.7, 7.5, 28.3], [-4, 21.1, 4, 25.7], PARAPET2 + 0.05, 15.4, { deck: COPPER, iron: 1.15, tips: 2.9 });
  if (detail) dormer(out, detail, wallFace([-1, 28.6], [1, 28.6]), 1, 12.1, 0.95, -0.7, 2.2, 0.8);
  // The long hall behind, under a hipped roof with a copper ridge light.
  const [y, Y, r0] = [CORNICE2 + 0.05, 13.7, -4];
  quad4(out, 'slate', [8.9, y, 18.4], [8.9, y, -9.6], [0, Y, r0], [0, Y, 18.4], SLATE);
  quad4(out, 'slate', [-8.9, y, -9.6], [-8.9, y, 18.4], [0, Y, 18.4], [0, Y, r0], SLATE);
  tri(out, 'slate', [8.9, y, -9.6], [-8.9, y, -9.6], [0, Y, r0], SLATE);
  if (!detail) return;
  const w = 2,
    v = Y - ((Y - y) * w) / 8.9 + 0.4;
  for (const s of [-1, 1]) {
    const q = (z0, z1, a, b, p, P) => (s > 0 ? [[a, p, z1], [a, p, z0], [b, P, z0], [b, P, z1]] : [[-a, p, z0], [-a, p, z1], [-b, P, z1], [-b, P, z0]]);
    quad4(out, 'copper', ...q(-3.6, 12.4, w, 0, v, Y + 0.45), COPPER);
    quad4(out, 'copper', ...q(-3.6, 12.4, w, w, v - 0.45, v), IRON);
  }
  fan(out, 'copper', [[-w, v - 0.45, 12.4], [w, v - 0.45, 12.4], [w, v, 12.4], [0, Y + 0.45, 12.4], [-w, v, 12.4]], COPPER);
  fan(out, 'copper', [[w, v - 0.45, -3.6], [-w, v - 0.45, -3.6], [-w, v, -3.6], [0, Y + 0.45, -3.6], [w, v, -3.6]], COPPER);
  if (detail > 1) crest(out, detail, [0, 0, 12.3], [0, 0, -3.5], Y + 0.45, 0.4, 0.8);
}

function portico(out, detail) {
  const [x, z, zb] = [7, 34.85, 29.1],
    top = 9.4,
    F = wallFace([-x, z], [x, z]),
    U = (v) => v + x,
    cap = 7.9;
  const bays = [-3.8, 0, 3.8],
    half = 1.1,
    spring = 5.25,
    steps = pick(detail, 0, 3, 5, 12);
  const edge = [[-x, zb], [-x, z], [x, z], [x, zb]];
  // Front with its three arches.
  if (!detail) flat(out, 'brick', F, 0, 2 * x, FOOT, top, 0, SAND);
  else {
    flat(out, 'brick', F, 0, U(-5.7), FOOT, cap, 0, BRICK);
    flat(out, 'brick', F, U(5.7), 2 * x, FOOT, cap, 0, BRICK);
    for (const b of bays) {
      const hole = outline(U(b), half, FLOOR, spring, steps);
      pierced(out, 'brick', F, [U(b) - 1.9, U(b) + 1.9], [FLOOR - 0.01, cap], hole, 0, BRICK);
      pane(out, 'glass', F, hole, detail > 1 ? -1.1 : -0.5, detail > 1 ? GLASS : DARK);
      if (detail > 1) {
        reveal(out, 'trim', F, hole, 0, -1.1, SAND, false);
        band(out, 'trim', F, hole, outline(U(b), half + 0.34, FLOOR, spring, steps), 0.08, SAND, detail === 3);
        flat(out, 'paint', F, U(b) - half, U(b) + half, 4.7, 4.9, -1.04, rgb('8fa8ad'));
      }
      if (detail < 3) continue;
      flat(out, 'paint', F, U(b) - 0.04, U(b) + 0.04, FLOOR, 4.7, -1.04, rgb('8fa8ad'));
      for (const s of [-1, 1]) fbox(out, 'trim', F, U(b) + s * 1.27 - 0.26, U(b) + s * 1.27 + 0.26, 4.95, 5.25, 0, 0.2, SAND, { bottom: true });
      fbox(out, 'trim', F, U(b) - 0.2, U(b) + 0.2, 6.3, 6.75, 0.05, 0.3, SAND, { bottom: true });
      flat(out, 'trim', F, U(b) - 1.15, U(b) + 1.15, 6.72, 7.6, 0.06, SAND);
      flat(out, 'trim', F, U(b) - 0.95, U(b) + 0.95, 6.86, 7.46, 0.075, SHADE);
    }
    quad4(out, 'trim', [-x, FLOOR, z], [x, FLOOR, z], [x, FLOOR, zb], [-x, FLOOR, zb], GRANITE);
    // Its paired outer pilasters and the two between the arches, on pedestals.
    for (const u of [-6.62, -5.72, -1.9, 1.9, 5.72, 6.62]) {
      const w = Math.abs(u) > 6 ? 0.74 : 0.62;
      if (detail < 2) { flat(out, 'trim', F, U(u) - w / 2, U(u) + w / 2, FLOOR, cap, 0.1, SAND); continue; }
      fbox(out, 'trim', F, U(u) - w / 2 - 0.08, U(u) + w / 2 + 0.08, FLOOR - 0.4, 3, 0, 0.34, SAND);
      fbox(out, 'trim', F, U(u) - w / 2, U(u) + w / 2, 3, cap, 0, 0.22, SAND);
      if (detail === 3) {
        fbox(out, 'trim', F, U(u) - w / 2 - 0.06, U(u) + w / 2 + 0.06, 3, 3.3, 0, 0.3, SAND);
        fbox(out, 'trim', F, U(u) - w / 2 - 0.09, U(u) + w / 2 + 0.09, cap - 0.55, cap, 0, 0.34, PALE, { bottom: true });
      }
    }
  }
  for (const [a, b] of [[edge[0], edge[1]], [edge[2], edge[3]]]) {
    const S = wallFace(a, b);
    flat(out, 'brick', S, 0, S.length, FOOT, cap, 0, detail ? BRICK : SAND);
    if (!detail) { flat(out, 'trim', S, 0, S.length, cap, top, 0, SAND); continue; }
    for (const u of [0.4, S.length - 0.37]) pilaster(out, detail, S, u, 0.74, 3, cap, 0.2);
    if (detail > 1) {
      flat(out, 'trim', S, 0.8, S.length - 0.8, 6.2, 6.4, 0.04, SAND);
      if (detail === 3) flat(out, 'trim', S, 1.4, S.length - 1.4, 6.72, 7.6, 0.05, SAND);
    }
  }
  if (detail) {
    course(out, 'base', edge, [[0.3, FOOT], [0.3, FLOOR - 0.35], [0, FLOOR - 0.3]], GRANITE);
    for (const [a, b] of [[edge[0], edge[1]], [edge[2], edge[3]]]) if (detail > 1) fbox(out, 'trim', wallFace(a, b), 0, 5.75, FLOOR - 0.35, 3, 0, 0.12, SAND);
    course(out, 'trim', edge, detail > 1 ? [[0, cap - 0.02], [0.12, cap], [0.24, cap + 0.12], [0.16, cap + 0.35], [0.16, top]] : [[0, cap - 0.02], [0.1, cap], [0.1, top]], SAND);
  }
  if (detail === 3) {
    // The frieze: a panel of raised characters between two of scrolls.
    flat(out, 'trim', F, U(-3.9), U(3.9), 8.42, 9.2, 0.175, PALE);
    for (let i = 0; i < 7; i++) for (const [a, b, c, d] of [[-0.24, 0.24, 0.5, 0.58], [-0.24, 0.24, 0.24, 0.31], [-0.05, 0.05, 0.02, 0.6], [-0.24, -0.16, 0.05, 0.31], [0.16, 0.24, 0.05, 0.31]]) flat(out, 'trim', F, U(-3 + i) + a, U(-3 + i) + b, 8.5 + c, 8.5 + d, 0.2, SHADE);
    for (const s of [-1, 1]) flat(out, 'trim', F, U(s * 5.2) - 0.8, U(s * 5.2) + 0.8, 8.5, 9.1, 0.19, SHADE);
  }
  course(out, 'trim', edge, profile(detail, CORNICE2).map(([d, y]) => [d + 0.1, y]), SAND);
  if (detail === 3) for (let i = 0; i < 3; i++) dentils(out, wallFace(edge[i], edge[i + 1]), CORNICE2);
  // Pediment, its carved field and the roof running back to the middle tower.
  const [A, B, C] = [[-x - 0.6, CORNICE2, z + 0.6], [x + 0.6, CORNICE2, z + 0.6], [0, 13.05, z + 0.6]],
    back = ([a, b]) => [a, b, 28.6];
  quad4(out, 'slate', A, C, back(C), back(A), SLATE);
  quad4(out, 'slate', C, B, back(B), back(C), SLATE);
  if (detail < 2) return tri(out, 'trim', A, B, C, SAND);
  const [a, b, c] = [[-5.9, CORNICE2, z + 0.6], [5.9, CORNICE2, z + 0.6], [0, 12.4, z + 0.6]],
    deep = ([p, q, r]) => [p, q, r - 0.5];
  quad4(out, 'trim', A, a, c, C, SAND);
  quad4(out, 'trim', b, B, C, c, SAND);
  tri(out, 'trim', deep(a), deep(b), deep(c), PALE);
  quad4(out, 'trim', deep(a), deep(c), c, a, SAND);
  quad4(out, 'trim', deep(c), deep(b), b, c, SAND);
  for (const s of [-1, 1]) beam(out, 'copper', [s * 7.6, CORNICE2 + 0.06, z + 0.5], [0, 13.1, z + 0.5], 0.4, 0.12, COPPER);
  // The copper palmette on the ridge.
  lathe(out, 'copper', [0, z + 0.2], [[12.9, 0.95, 0.45], [13.3, 0.8, 0.4], [13.7, 0.45, 0.3], [14, 0, 0]], detail === 3 ? 10 : 5, COPPER, { capTop: false });
  if (detail < 3) return;
  const D = z + 0.26,
    v = (p, q) => [p, CORNICE2 + q, D];
  fan(out, 'trim', [v(-0.6, 0.75), v(0, 0.25), v(0.6, 0.75), v(0.55, 1.6), v(0, 1.95), v(-0.55, 1.6)], SAND);
  for (const s of [-1, 1]) for (const q of [[[0.75, 0.15], [1.7, 0.15], [1.55, 1.05], [0.95, 1.3]], [[1.8, 0.15], [2.9, 0.15], [2.6, 0.7], [1.9, 0.9]], [[3, 0.12], [4.4, 0.12], [3.3, 0.5], [3.05, 0.55]]]) {
    const p = q.map(([i, j]) => v(s * i, j));
    quad4(out, 'trim', ...(s < 0 ? p.reverse() : p), SAND);
  }
  for (const s of [-1, 1]) for (let i = 1; i < 14; i++) {
    const t = i / 14,
      p = [s * 7.3 * (1 - t), CORNICE2 - 0.28 + 2.9 * t, z];
    abox(out, 'trim', [p[0] - 0.1, p[1], z + 0.2], [p[0] + 0.1, p[1] + 0.2, z + 0.55], SAND);
  }
}
function steps(out, detail) {
  const z0 = 36.1,
    run = 3.4,
    n = pick(detail, 1, 2, 5, 10);
  abox(out, 'base', [-6.6, FOOT, 34.85], [6.6, FLOOR, z0], GRANITE, { bottom: false });
  if (detail) for (let i = 0; i < n; i++) abox(out, 'base', [-6.6, FOOT, z0 + (run * i) / n], [6.6, FLOOR - (FLOOR * (i + 1)) / (n + 1), z0 + (run * (i + 1)) / n], GRANITE, { bottom: false });
  if (detail) for (const s of [-1, 1]) abox(out, 'base', [Math.min(s * 6.6, s * 8), FOOT, 34.4], [Math.max(s * 6.6, s * 8), 1.4, 39.8], PALE, { bottom: false });
  if (detail > 1) for (const s of [-1, 1]) {
    // Green iron lamp posts before the front.
    const c = [s * 14, 40.3];
    lathe(out, 'paint', c, [[FOOT, 0.3, 0.3], [0.7, 0.26, 0.26], [0.8, 0.12, 0.12], [5.3, 0.08, 0.08]], detail === 3 ? 8 : 4, COPPER, { capTop: false });
    lathe(out, 'paint', c, [[5.3, 0.12, 0.12], [5.5, 0.2, 0.2], [6.05, 0.36, 0.36], [6.1, 0.42, 0.42], [6.3, 0, 0]], detail === 3 ? 8 : 4, WHITE, { capTop: false });
  }
}

// ------------------------------------------------------------------------------------ the main gate

function gate(out, detail) {
  const G = GATE,
    F0 = G - 1.6;
  both(out, (o) => {
    // The lodge's square front, its arch of two lattice lights, the drum and dome behind it.
    const [x0, x1, z0, z1] = [7.4, 11.35, 144.2, 150],
      loop = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
    walls(o, 'brick', loop.slice(1).concat([loop[0]]), G + 1.45, G + 3.4, RED);
    const F = wallFace(loop[0], loop[1]),
      m = F.length / 2,
      arch = (r, low, sp) => outline(m, r, G + low, G + sp, pick(detail, 0, 3, 5, 10));
    if (detail > 1) {
      const hole = arch(0.82, 1.1, 1.77);
      pierced(o, 'brick', F, [0, F.length], [G + 1.1, G + 3.4], hole, 0, RED);
      reveal(o, 'trim', F, hole, 0.06, -0.35, GRIT);
      pane(o, 'glass', F, hole, -0.35, detail === 3 ? DARK : MEAN);
      band(o, 'trim', F, hole, arch(1.16, 1.1, 1.77), 0.06, GRIT, detail === 3);
      fbox(o, 'trim', F, m - 0.14, m + 0.14, G + 1.1, G + 2.57, -0.35, -0.02, GRIT);
      if (detail === 3) for (const s of [-1, 1]) {
        for (let i = 0; i < 4; i++) flat(o, 'paint', F, m + s * (0.2 + i * 0.18) - 0.025, m + s * (0.2 + i * 0.18) + 0.025, G + 1.12, G + 1.75 + Math.sqrt(0.67 - Math.pow(0.2 + i * 0.18, 2)) - 0.03, -0.25, WHITE);
        for (let i = 0; i < 7; i++) flat(o, 'paint', F, Math.min(m + s * 0.14, m + s * 0.75), Math.max(m + s * 0.14, m + s * 0.75), G + 1.15 + i * 0.17, G + 1.19 + i * 0.17, -0.24, WHITE);
        fan(o, 'trim', disc(detail, F, m + s * 1.14, G + 2.87, 0.2, 0.05), GRIT);
      }
    } else {
      flat(o, 'brick', F, 0, F.length, G + 1.1, G + 3.4, 0, RED);
      pane(o, 'glass', F, arch(0.95, 1.1, 1.77), 0.06, MEAN);
    }
    course(o, 'base', loop, [[0.14, F0], [0.14, G + 0.95], [0.05, G + 1], [0.05, G + 1.45], [0, G + 1.49]], GRIT, { closed: true });
    course(o, 'trim', loop, [[-0.02, G + 3.37], [0.05, G + 3.38], [0.05, G + 3.92], [0.42, G + 4.03], [0.42, G + 4.22], [0, G + 4.38]], GRIT2, { closed: true });
    quad4(o, 'base', [x0, G + 4.38, z1], [x1, G + 4.38, z1], [x1, G + 4.38, z0], [x0, G + 4.38, z0], SHADE);
    if (detail === 3) for (let i = 0; i < 10; i++) {
      fan(o, 'trim', disc(2, F, 0.62 + (i * (F.length - 1.24)) / 9, G + 3.66, 0.14, 0.08), GRIT);
    }
    // Low wing towards the drive and the return to the garden wall.
    const wing = [[5.75, 147.42], [7.4, 147.42], [7.4, 144.2], [5.75, 144.2]];
    walls(o, 'brick', wing, G + 1.6, G + 3.7, RED, true);
    course(o, 'base', wing, [[0.1, F0], [0.1, G + 1.1], [0.03, G + 1.62], [0, G + 1.66]], GRIT, { closed: true });
    course(o, 'trim', wing, [[0, G + 3.7], [0.12, G + 3.8], [0.12, G + 4], [0, G + 4.02]], GRIT, { closed: true });
    quad4(o, 'base', [5.75, G + 4.02, 147.42], [7.4, G + 4.02, 147.42], [7.4, G + 4.02, 144.2], [5.75, G + 4.02, 144.2], SHADE);
    if (detail > 1) {
      const W = wallFace(wing[0], wing[1]);
      flat(o, 'trim', W, 0.35, 1.35, G + 1.2, G + 2.6, 0.06, GRIT);
      flat(o, 'glass', W, 0.58, 1.12, G + 1.35, G + 2.4, 0.09, MEAN);
    }
    abox(o, 'base', [11.3, F0, 146.4], [12.2, G + 1.47, 148.5], GRIT, { bottom: false });
    abox(o, 'brick', [11.3, G + 1.47, 146.5], [12.1, G + 3.4, 148.4], RED, { bottom: false });
    abox(o, 'trim', [11.3, G + 3.4, 146.45], [12.15, G + 4, 148.45], GRIT2, { bottom: false });
    abox(o, 'trim', [11.3, G + 4, 146.1], [12.5, G + 4.2, 148.8], GRIT2);
    const c = [7.95, 145.81],
      n = pick(detail, 6, 8, 14, 28);
    lathe(o, 'brick', c, [[G + 4, 1.6, 1.6], [G + 4.75, 1.6, 1.6]], n, RED, { capTop: false });
    lathe(o, 'trim', c, detail > 1 ? [[G + 4.72, 1.55, 1.55], [G + 4.75, 1.68, 1.68], [G + 5.3, 1.68, 1.68], [G + 5.42, 1.95, 1.95], [G + 5.56, 1.95, 1.95], [G + 5.62, 1.7, 1.7], [G + 5.95, 1.74, 1.74], [G + 6, 1.55, 1.55]] : [[G + 4.72, 1.55, 1.55], [G + 4.75, 1.68, 1.68], [G + 5.5, 1.9, 1.9], [G + 6, 1.6, 1.6]], n, GRIT2, { capTop: false });
    const k = pick(detail, 2, 3, 4, 7);
    lathe(o, 'copper', c, Array.from({ length: k + 1 }, (_, i) => { const t = (i / k) * (Math.PI / 2 - 0.14); return [G + 5.98 + 1.35 * Math.sin(t), 1.5 * Math.cos(t), 1.5 * Math.cos(t)]; }), n, DOME);
    if (detail > 1) {
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * 2 * Math.PI,
          p = (r, y) => [c[0] + r * Math.cos(a), y, c[1] - r * Math.sin(a)];
        if (detail === 3) {
          for (let j = 0; j < 5; j++) { const [s, t] = [(j / 5) * 1.4, ((j + 1) / 5) * 1.4]; beam(o, 'copper', p(1.53 * Math.cos(s), G + 5.98 + 1.38 * Math.sin(s)), p(1.53 * Math.cos(t), G + 5.98 + 1.38 * Math.sin(t)), 0.07, 0.05, DOME); }
          const q = p(1.6, 0);
          abox(o, 'copper', [q[0] - 0.09, G + 5.9, q[2] - 0.09], [q[0] + 0.09, G + 6.2, q[2] + 0.09], IRON, { bottom: false });
        }
      }
    }
    if (detail) lathe(o, 'paint', c, detail > 1 ? [[G + 7.25, 0.4, 0.4], [G + 7.45, 0.16, 0.16], [G + 7.6, 0.28, 0.28], [G + 7.75, 0.1, 0.1], [G + 8.2, 0.08, 0.08], [G + 8.45, 0.24, 0.24], [G + 8.55, 0.05, 0.05], [G + 9.05, 0, 0]] : [[G + 7.25, 0.35, 0.35], [G + 9, 0, 0]], detail === 3 ? 8 : 4, IRON, { capTop: false });
    // The tall pier beside the drive with its lantern.
    const [p, z] = [3.05, 146.1],
      A = (slot, w, d, y, Y, color, opts) => abox(o, slot, [p - w, y, z - d], [p + w, Y, z + d], color, opts);
    if (detail > 1) {
      A('base', 1.2, 0.72, F0, G + 1.1, GRIT, { bottom: false });
      A('trim', 1.12, 0.64, G + 1.1, G + 1.6, GRIT, { bottom: false });
      A('brick', 1.1, 0.55, G + 1.6, G + 3.65, RED, { bottom: false });
      A('trim', 1.24, 0.66, G + 3.65, G + 3.9, GRIT);
    }
    A('brick', 0.72, 0.72, detail > 1 ? G + 1.1 : F0, G + 4, RED, { bottom: false });
    A('trim', 0.72, 0.72, G + 4, G + 4.6, GRIT, { bottom: false });
    A('trim', 0.98, 0.98, G + 4.6, G + 4.82, SHADE);
    lathe(o, 'trim', [p, z], [[G + 4.82, 0.92, 0.92], [G + 5.2, 0.6, 0.6], [G + 5.45, 0.25, 0.25]], pick(detail, 4, 4, 6, 12), SHADE);
    if (!detail) return;
    lathe(o, 'paint', [p, z], [[G + 5.4, 0.14, 0.14], [G + 5.6, 0.14, 0.14], [G + 6.2, 0.36, 0.36], [G + 6.26, 0.42, 0.42], [G + 6.5, 0.1, 0.1], [G + 6.7, 0, 0]], detail === 3 ? 6 : 4, rgb('7f8b7a'), { capTop: false });
    if (detail < 2) return;
    for (const s of [-1, 1]) {
      const f = s > 0 ? wallFace([p - 0.72, z + 0.72], [p + 0.72, z + 0.72]) : wallFace([p + 0.72, z - 0.72], [p - 0.72, z - 0.72]);
      flat(o, 'trim', f, 0.4, 1.04, G + 1.65, G + 3.95, 0.04, GRIT);
      flat(o, 'paint', f, 0.56, 0.88, G + 1.85, G + 3.75, 0.07, DARK);
    }
    // Wrought iron: the wicket beside the pier and a leaf of the great gate, swung in.
    grate(o, detail, [4.25, z], [5.75, z], G, 3.3);
    grate(o, detail, [1.75, z], [1.75, z - 1.7], G, 3.4);
  });
}
/** A wrought-iron gate leaf from a to b. */
function grate(out, detail, a, b, y, h) {
  const F = wallFace(a, b),
    L = F.length,
    n = detail === 3 ? 9 : 4;
  for (let i = 0; i <= n; i++) {
    const u = (L * i) / n,
      w = i % n ? 0.025 : 0.05;
    fbox(out, 'paint', F, Math.max(0, u - w), Math.min(L, u + w), y + 0.05, y + h * (i % n ? 0.96 : 1), -0.03, 0.03, IRON);
  }
  for (const t of detail === 3 ? [0.04, 0.3, 0.38, 0.72, 0.92] : [0.05, 0.34, 0.92]) fbox(out, 'paint', F, 0, L, y + h * t, y + h * t + 0.07, -0.03, 0.03, IRON, { bottom: true });
  if (detail < 3) return;
  const c = [L / 2, y + h * 0.55];
  for (let i = 0; i < 12; i++) {
    const [s, t] = [(i / 12) * 2 * Math.PI, ((i + 1) / 12) * 2 * Math.PI],
      p = (r, v) => F.P(c[0] + r * Math.cos(v), c[1] + r * Math.sin(v), 0.035);
    quad4(out, 'paint', p(0.42, s), p(0.5, s), p(0.5, t), p(0.42, t), IRON);
  }
}

// ------------------------------------------------------------------------------------ the levels

function build(out, detail) {
  ranges(out, detail);
  middle(out, detail);
  portico(out, detail);
  steps(out, detail);
  gate(out, detail);
}
/** From far off: plain walls in the mean colour of brick and stone under the same roofs. */
function skyline(out) {
  const WALL = rgb('c3a78f');
  both(out, (o) => {
    walls(o, 'brick', [PATH[0], PATH[1]], FOOT, RAIL, WALL);
    walls(o, 'brick', [PATH[5], PATH[6]], FOOT, RAIL, WALL);
    walls(o, 'brick', [PATH[10], PATH[11], PATH[12]], FOOT, RAIL, WALL);
    walls(o, 'stone', COURT, 0, CORNICE, PALE);
    walls(o, 'stone', [COURT[3], COURT[0]], 0, CORNICE, PALE);
    for (const [[x0, z0, x1, z1]] of PAVILIONS) {
      walls(o, 'brick', [[x0, z1], [x1, z1], [x1, z0], [x0, z0]], FOOT, PARAPET, WALL, true);
      const [cx, cz] = [(x0 + x1) / 2, (z0 + z1) / 2];
      tent(o, [x0, z0, x1, z1], PARAPET, [cx - 3.6, cz - 3.7, cx + 3.6, cz + 3.7], 12.6);
    }
    for (const [rect, along] of [[[8.5, 17.4, 26, 27.6], 'x'], [[26.2, 1, 36.3, 17], 'z'], [[8.5, -8.6, 26, 0.5], 'x'], [[7.4, -25, 17, -4], 'z']]) slopes(o, 0, rect, along, [0, 0]);
    // Gate lodge with its dome, and the pier.
    walls(o, 'brick', [[5.8, 150], [11.8, 150], [11.8, 144.2], [5.8, 144.2]], GATE - 1.6, GATE + 4.8, RED, true);
    quad4(o, 'base', [5.8, GATE + 4.8, 150], [11.8, GATE + 4.8, 150], [11.8, GATE + 4.8, 144.2], [5.8, GATE + 4.8, 144.2], SHADE);
    lathe(o, 'copper', [7.65, 146.1], [[GATE + 4.8, 1.65, 1.65], [GATE + 6, 1.6, 1.6], [GATE + 7.3, 0.4, 0.4]], 6, DOME);
    lathe(o, 'brick', [3.05, 146.1], [[GATE - 1.6, 1, 1], [GATE + 4.8, 1, 1], [GATE + 6.4, 0, 0]], 4, RED, { rotation: Math.PI / 4 });
  });
  walls(out, 'brick', [[6.9, -34.6], [-6.9, -34.6]], FOOT, RAIL, WALL);
  slopes(out, 0, [-7, -34.6, 7, -25.2], 'x', [0, 0]);
  quad4(out, 'slate', [-7.5, 6.6, -9.4], [7.5, 6.6, -9.4], [7.5, 6.6, -25.2], [-7.5, 6.6, -25.2], DUSK);
  walls(out, 'stone', [[-8.8, 29.1], [8.8, 29.1], [8.8, -9.5], [-8.8, -9.5]], FOOT, CORNICE2, PALE, true);
  walls(out, 'stone', [[-8.8, 29.1], [8.8, 29.1], [8.8, 18], [-8.8, 18]], CORNICE2, PARAPET2, PALE, true);
  tent(out, [-8.8, 18, 8.8, 29.1], PARAPET2, [-5.6, 20.2, 5.6, 26.6], 15.9);
  const [y, Y] = [CORNICE2 + 0.05, 13.9];
  quad4(out, 'slate', [8.9, y, 18.4], [8.9, y, -9.6], [0, Y, -4], [0, Y, 18.4], SLATE);
  quad4(out, 'slate', [-8.9, y, -9.6], [-8.9, y, 18.4], [0, Y, 18.4], [0, Y, -4], SLATE);
  tri(out, 'slate', [8.9, y, -9.6], [-8.9, y, -9.6], [0, Y, -4], SLATE);
  walls(out, 'brick', [[-7, 29], [-7, 34.85], [7, 34.85], [7, 29]], FOOT, CORNICE2, WALL);
  const [A, B, C] = [[-7.5, CORNICE2, 35.3], [7.5, CORNICE2, 35.3], [0, 13.05, 35.3]];
  tri(out, 'trim', A, B, C, SAND);
  quad4(out, 'slate', A, C, [0, 13.05, 28.6], [-7.5, CORNICE2, 28.6], SLATE);
  quad4(out, 'slate', C, B, [7.5, CORNICE2, 28.6], [0, 13.05, 28.6], SLATE);
  abox(out, 'base', [-7, FOOT, 34.85], [7, 1.2, 38], GRANITE, { bottom: false });
}
/** A bulging roof in one slope. */
function tent(out, [x0, z0, x1, z1], y, [X0, Z0, X1, Z1], Y) {
  const a = [[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]],
    b = [[X0, Y, Z1], [X1, Y, Z1], [X1, Y, Z0], [X0, Y, Z0]];
  for (let k = 0; k < 4; k++) quad4(out, 'slate', a[k], a[(k + 1) % 4], b[(k + 1) % 4], b[k], SLATE);
  quad4(out, 'copper', ...b, DUSK);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['base', 'stone', 'brick', 'trim', 'slate', 'copper', 'glass', 'paint'] });
export const raw = { skyline, district: (out) => build(out, 1), street: (out) => build(out, 2), closeup: (out) => build(out, 3) };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
