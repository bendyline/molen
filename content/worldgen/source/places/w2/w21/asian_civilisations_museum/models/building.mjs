/**
 * Asian Civilisations Museum, Singapore: the Empress Place Building (government offices of the 1860s and later), three
 * cross wings on a spine beside the Singapore River, with an arcaded portico towards Empress Place, a rusticated ground
 * floor, tall louvred windows with small ones over them, a modillion cornice, tiled hipped roofs behind parapets and one
 * wing raised by a storey at the river.
 *
 * Frame (footprint.json): origin at the story's point inside the mapped outline, +Z to the south-east (the portico), -X to
 * the south-west (the river). Heights and bays come from cameras solved on open photographs with the mapped outline.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { DOWN, SIDES, UP, arch, block, dash, face, flat, lid, looking, mix, mould, offset, outOf, pane, pick, range, rect, rod, shift, strip, stud, surround, wall } from './parts.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.9 },
  trim: { slot: 'trim', graph: 'stucco', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.8 },
  flat: { slot: 'roof', graph: 'membrane', roughness: 0.92 },
  white: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.6 },
  metal: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.5, metallic: 0.2 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.6 },
};
const WALL = rgb('f4dba4'),
  TRIM = rgb('f0e9d8'),
  BASE = rgb('ece3cf'),
  GROOVE = rgb('b9ae97'),
  SHADE = rgb('d9cfb8'),
  LEAD = rgb('b9bab8'),
  TILE = rgb('bd7354'),
  RIDGE = rgb('a86249'),
  ROOF = rgb('a9a49a'),
  GLASS = rgb('39424a'),
  DARK = rgb('23262a'),
  FRAME = rgb('e4e4de'),
  LOUVRE = rgb('d3d5d1'),
  SLAT = rgb('a9adaa'),
  STEEL = rgb('35393c'),
  INSIDE = rgb('b7a988'),
  SIGN = rgb('26272b'),
  PIPE = rgb('c9ccca');

const FOOT = -1,
  LEDGE = 6.55,
  CAP = 14.45, // top of the pilasters
  SOFFIT = 15.5,
  TOP = 15.96,
  PARAPET = 17.02,
  EAVE = 16.45,
  CROWN = 20.35, // cornice of the raised wing
  CROWN2 = 21.36;

/** The whole building at the height of its two main storeys, from the portico round by the north-east. */
const RING = [
  [-13.9, 73.2], [4.2, 73.2], [4.2, 65.7], [9.3, 65.7], [9.3, 49.4], [17.4, 49.4], [17.4, 31.1], [9.5, 31.1], [9.5, -0.2], [23.4, -0.2], [23.4, -15], [4, -15], [4, -37.5],
  [30.7, -37.5], [30.7, -55.4], [4.5, -55.4], [4.5, -62.6], [-7.5, -62.6], [-7.5, -55.4], [-19, -55.4], [-19, -40.7], [-35.2, -40.7], [-35.2, -29.9], [-13.6, -29.9], [-13.6, -14.9],
  [-25.75, -14.9], [-25.75, -0.2], [-12.2, -0.2], [-12.2, 31.1], [-49, 31.1], [-49, 49.6], [-19.2, 49.6], [-19.2, 65.7], [-13.9, 65.7],
];
const UPPER = [-35.2, -40.7, -11, -29.9]; // the raised storey

/** A wall that looks front, back, left or right between two plan coordinates, with its openings in the same coordinates. */
function side(look, at, p, q) {
  const s = look === 'back' || look === 'right' ? -1 : 1,
    [a, b] = s > 0 ? [p, q] : [-q, -p];
  return { F: looking[look](at), a, b, u: (v) => v * s };
}
const N = 'n', // a pair of leaves
  W = 'w'; // four leaves
const HALF = { n: 0.76, w: 1.58, s: 0.62 };
/** Rows of evenly spaced bays: n of them from c on, each `step` further. */
const row = (c, step, n, k = N, g) => range(n).map((i) => ({ v: c + i * step, k, g }));
/** Pilasters half way between bays. */
const between = (bays) => bays.slice(1).map((b, i) => (b.v + bays[i].v) / 2);

/** Every outside wall: bays with the kind of opening below, pilasters, corner piers (ends that are outer corners), pipes. */
function walls() {
  const list = [],
    put = (look, at, p, q, bays, o = {}) => list.push({ ...side(look, at, p, q), look, bays, posts: o.posts ?? between(bays), ends: o.ends ?? [1, 1], pipes: o.pipes ?? [], ...o });
  const front = row(51.9, 3.6, 4);
  // Front block, its return walls and the wide openings beside the portico.
  put('front', 65.7, -19.2, -13.9, [{ v: -16.05, k: N }], { posts: [], ends: [1, 0], pipes: [-14.2] });
  put('front', 65.7, 4.2, 9.3, [{ v: 5.95, k: N }], { posts: [], ends: [0, 1], pipes: [4.55] });
  put('left', -19.2, 49.6, 65.7, front, { ends: [0, 1], pipes: [50] });
  put('right', 9.3, 49.4, 65.7, front, { ends: [0, 1], quiet: 1 });
  // South-west wing and its short end behind the front block.
  const wing = [-45.6, -41.15, -36.6, -32.1, -27.6].map((v) => ({ v, k: N }));
  put('front', 49.6, -49, -19.2, [...wing, { v: -22.7, k: 'm' }], { posts: [-43.35, -38.9, -34.35, -29.85, -25.3], ends: [1, 0], pipes: [-34.95, -19.6], attic: 1 });
  put('left', -49, 31.1, 49.6, [34.45, 40.35, 46.25].map((v) => ({ v, k: N })), { pipes: [48], attic: 1 });
  put('back', 31.1, -49, -12.2, [...wing, { v: -23.1, k: N, g: 0 }, { v: -18.6, k: N, g: 0 }, { v: -14.7, k: N, g: 0 }].map((b) => ({ ...b, g: b.v > -38.6 ? 0 : b.g })), { posts: [-43.35, -38.9, -34.35, -29.85, -25.35, -20.85, -16.6], ends: [1, 0], pipes: [-38.3], attic: 1, stone: 1 });
  put('front', 49.4, 9.3, 17.4, [{ v: 13.2, k: N }], { posts: [], ends: [0, 1] });
  put('right', 17.4, 31.1, 49.4, [34.45, 40.35, 46.25].map((v) => ({ v, k: N })), { quiet: 1 });
  put('back', 31.1, 9.5, 17.4, [{ v: 13.4, k: N }], { posts: [], ends: [0, 1], quiet: 1 });
  // Spine.
  const spine = row(2.7, 6.2, 5);
  put('left', -12.2, -0.2, 31.1, spine.map((b) => ({ ...b, g: b.v > 6 ? 0 : N })), { posts: [0.9, 4.7, 7.1, 10.9, 13.3, 17.1, 19.5, 23.3, 25.7, 29.4], ends: [0, 0], pipes: [18.3, 30.4] });
  put('right', 9.5, -0.2, 31.1, spine, { posts: [5.8, 12, 18.2, 24.4], ends: [0, 0], quiet: 1 });
  put('left', -13.6, -29.9, -14.9, row(-27.2, 4.8, 3), { ends: [0, 0], quiet: 1 });
  put('right', 4, -37.5, -15, row(-35.2, 4.5, 5), { ends: [0, 0], quiet: 1 });
  // Middle wing.
  const end = row(-13.1, 3.7, 4);
  put('left', -25.75, -14.9, -0.2, end.map((b) => ({ ...b, g: 0 })), {});
  put('back', -14.9, -25.75, -13.6, [-23, -19.4, -15.8].map((v) => ({ v, k: N })), { ends: [1, 0], quiet: 1 });
  put('front', -0.2, -25.75, -12.2, [-23, -18.9, -14.8].map((v) => ({ v, k: N })), { ends: [1, 0], quiet: 1 });
  put('right', 23.4, -15, -0.2, end, { quiet: 1 });
  put('back', -15, 4, 23.4, row(6.6, 4.8, 4), { ends: [0, 1], quiet: 1 });
  put('front', -0.2, 9.5, 23.4, row(11.9, 4.6, 3), { ends: [0, 1], quiet: 1 });
  // Raised wing at the river, its two main storeys.
  put('back', -40.7, -35.2, -19, [{ v: -32.35, k: N, g: 's' }, { v: -27.85, k: N, g: 's' }, { v: -22, k: W, g: 'o' }], { posts: [-30.1, -24.9], ends: [1, 0], pipes: [-25.6, -34] });
  put('left', -35.2, -40.7, -29.9, row(-38.95, 3.65, 3).map((b) => ({ ...b, g: 's' })), {});
  put('front', -29.9, -35.2, -13.6, [-32.4, -27.85, -22, -16.6].map((v) => ({ v, k: N, g: 's' })), { ends: [1, 0], quiet: 1 });
  // North-west block and its projection.
  put('back', -55.4, -19, -7.5, [{ v: -16.05, k: N }, { v: -11, k: N }], { posts: [-13.3], ends: [1, 0], pipes: [-17.35, -8] });
  put('left', -19, -55.4, -40.7, [-52.5, -48.3, -44.2].map((v) => ({ v, k: N })), { posts: [-53.95, -50.4, -46.25, -41.5], ends: [1, 0], pipes: [-41] });
  put('back', -62.6, -7.5, 4.5, row(-5.35, 3.85, 3, 's'), {});
  put('left', -7.5, -62.6, -55.4, [{ v: -58.75, k: W }], { posts: [-60.95, -56.4], ends: [1, 0], pipes: [-61.7] });
  put('right', 4.5, -62.6, -55.4, [{ v: -58.75, k: W }], { posts: [-60.95, -56.4], ends: [1, 0] });
  put('back', -55.4, 4.5, 30.7, row(8.4, 6.3, 4, W, 'o'), { ends: [0, 1] });
  put('right', 30.7, -55.4, -37.5, row(-52.4, 4, 4), { quiet: 1 });
  put('front', -37.5, 4, 30.7, row(8.4, 6.3, 4, W), { ends: [0, 1], quiet: 1 });
  return list;
}

/** Leaves of a window in a flat opening set back by `deep`: glazing above, louvres below `rail`. */
function leaves(out, F, u, half, low, top, rail, n, d, { rows = 3, deep = -0.16 } = {}) {
  const G = shift(F, d === 3 ? deep : 0.015);
  if (d < 2) {
    flat(out, 'glass', F, u - half, u + half, rail, top, 0.03, d ? GLASS : rgb('6d7072'));
    if (rail > low) flat(out, 'white', F, u - half, u + half, low, rail, 0.03, d ? LOUVRE : rgb('bcbcb2'));
    return;
  }
  flat(out, 'glass', G, u - half, u + half, rail, top, 0, GLASS);
  if (rail > low) flat(out, 'white', G, u - half, u + half, low, rail, 0.01, LOUVRE);
  const w = (2 * half) / n;
  if (d === 2) {
    for (const i of range(n + 1)) { const c = u - half + i * w; flat(out, 'white', G, Math.max(u - half, c - 0.07), Math.min(u + half, c + 0.07), low, top, 0.02, FRAME); }
    flat(out, 'white', G, u - half, u + half, mix(rail, top, 0.5) - 0.03, mix(rail, top, 0.5) + 0.03, 0.018, FRAME);
    return;
  }
  const line = arch({ u, half, low, spring: top, kind: 'flat' });
  strip(out, 'wall', F, line, line, 0, deep, SHADE);
  for (const i of range(n)) {
    const a = u - half + i * w,
      b = a + w;
    for (const [p, q] of [[a, a + 0.08], [b - 0.08, b]]) flat(out, 'white', G, p, q, low, top, 0.045, FRAME);
    for (const [y, Y] of [[top - 0.08, top], [rail - 0.05, rail + 0.06], [low, low + 0.09]]) flat(out, 'white', G, a + 0.08, b - 0.08, y, Y, 0.042, FRAME);
    flat(out, 'white', G, (a + b) / 2 - 0.018, (a + b) / 2 + 0.018, rail + 0.06, top - 0.08, 0.03, FRAME);
    for (const j of range(rows - 1)) { const y = mix(rail + 0.06, top - 0.08, (j + 1) / rows); flat(out, 'white', G, a + 0.08, b - 0.08, y - 0.018, y + 0.018, 0.028, FRAME); }
    if (rail > low) for (const j of range(6)) { const y = mix(low + 0.12, rail - 0.08, (j + 0.5) / 6); flat(out, 'white', G, a + 0.1, b - 0.1, y - 0.03, y + 0.03, 0.022, SLAT); }
  }
}
/** The moulded frame of a window: jambs and head, `ear` wider at the top. */
function casing(out, F, u, half, low, top, w, d, { sill = false } = {}) {
  if (d === 1) return flat(out, 'trim', F, u - half - w, u + half + w, low - (sill ? 0.25 : 0), top + w, 0.02, TRIM);
  if (d === 0) return;
  const p = d === 3 ? 0.09 : 0.05,
    put = (a, b, y, Y, q) => (d === 3 ? stud(out, 'trim', F, a, b, y, Y, 0, q, TRIM, { bottom: true }) : flat(out, 'trim', F, a, b, y, Y, q, TRIM));
  put(u - half - w, u - half, low, top, p);
  put(u + half, u + half + w, low, top, p);
  put(u - half - w, u + half + w, top, top + w, p);
  if (d === 3) for (const [a, b, y, Y] of [[u - half - w - 0.06, u + half + w + 0.06, top + w - 0.07, top + w + 0.02], [u - half - w - 0.05, u - half - w + 0.05, low, top + w], [u + half + w - 0.05, u + half + w + 0.05, low, top + w]]) flat(out, 'trim', F, a, b, y, Y, p + 0.04, TRIM);
  if (sill) { put(u - half - w - 0.08, u + half + w + 0.08, low - 0.2, low, p + 0.07); if (d === 3) put(u - half - w, u + half + w, low - 0.34, low - 0.2, p); }
}
/** One bay of the upper storeys. */
function upperBay(out, F, u, k, d, low = LEDGE + 0.07, small = true) {
  const n = k === N || k === 's' ? 2 : 4,
    half = k === 'm' ? 1.3 : HALF[k],
    top = 9.95,
    rail = 7.95;
  casing(out, F, u, half, low, top, 0.24, d);
  leaves(out, F, u, half, low, top, rail, n, d, { rows: 4 });
  if (small) { casing(out, F, u, half, 11.95, 13.22, 0.24, d, { sill: true }); leaves(out, F, u, half, 11.95, 13.22, 11.95, n, d); }
  // Hood on a plain frieze.
  if (d === 1) return flat(out, 'trim', F, u - half - 0.5, u + half + 0.5, 10.5, 10.85, 0.04, TRIM);
  if (d < 2) return;
  const h = half + 0.36;
  if (d === 3) stud(out, 'trim', F, u - h + 0.06, u + h - 0.06, top + 0.26, 10.48, 0, 0.07, TRIM);
  stud(out, 'trim', F, u - h - 0.06, u + h + 0.06, 10.48, 10.64, 0, 0.16, TRIM, { bottom: true });
  stud(out, 'trim', F, u - h - 0.16, u + h + 0.16, 10.64, 10.8, 0, 0.32, TRIM, { bottom: true });
}
/** The opening of a bay in the rusticated storey, or none. */
function lowerHole(u, k, g) {
  if (g === 0) return null;
  if (g === 's') return { u, half: 0.42, low: 3.55, spring: 4.6, kind: 'round' };
  if (g === 'o') return { u, half: 1.5, low: 0.9, spring: 3.62, kind: 'round' };
  if (k === W || k === 'm') return { u, half: k === 'm' ? 1.32 : 1.55, low: 1.6, spring: 4.15, rise: 0.98, kind: 'segment' };
  return { u, half: k === 's' ? 0.62 : 0.78, low: 1.2, spring: 4.05, kind: 'round' };
}
function lowerBay(out, F, H, g, d) {
  const st = pick(d, 1, 2, 2, 5),
    line = arch(H, st),
    apex = H.spring + (H.rise ?? H.half);
  if (d < 2) return pane(out, 'glass', F, line, 0.03, d ? GLASS : rgb('7b7d7c'), H.kind);
  const w = Math.min(0.42, H.half * 0.55),
    deep = g === 'o' ? -0.7 : -0.28;
  if (d === 2) {
    pane(out, 'glass', F, line, 0.02, g === 'o' ? DARK : GLASS, H.kind);
    strip(out, 'trim', F, arch({ ...H, half: H.half + w, rise: (H.rise ?? H.half) + w, low: H.spring }, st), arch({ ...H, low: H.spring }, st), 0.05, 0.05, TRIM);
    if (g !== 'o') { flat(out, 'white', F, H.u - 0.06, H.u + 0.06, H.low, H.spring, 0.03, FRAME); flat(out, 'white', F, H.u - H.half, H.u + H.half, H.spring - 0.07, H.spring + 0.07, 0.035, FRAME); if (g !== 's') flat(out, 'white', F, H.u - H.half, H.u + H.half, H.low, 2.3, 0.025, LOUVRE); }
    return;
  }
  const G = shift(F, deep);
  strip(out, 'wall', F, line, line, 0, deep, SHADE);
  pane(out, 'glass', G, line, 0, g === 'o' ? DARK : GLASS, H.kind);
  const head = { ...H, low: H.spring };
  surround(out, 'trim', F, head, w, 0.06, TRIM, st);
  strip(out, 'trim', F, arch({ ...head, half: H.half + w, rise: (H.rise ?? H.half) + w }, st), arch({ ...head, half: H.half + w - 0.12, rise: (H.rise ?? H.half) + w - 0.12 }, st), 0.12, 0.12, TRIM);
  strip(out, 'trim', F, arch({ ...head, half: H.half + w, rise: (H.rise ?? H.half) + w }, st), arch({ ...head, half: H.half + w, rise: (H.rise ?? H.half) + w }, st), 0.06, 0.12, TRIM);
  if (g === 'o') return;
  if (g === 's') { flat(out, 'white', G, H.u - 0.03, H.u + 0.03, H.low, apex - 0.02, 0.03, FRAME); flat(out, 'white', G, H.u - H.half, H.u + H.half, H.spring - 0.03, H.spring + 0.03, 0.03, FRAME); stud(out, 'trim', F, H.u - 0.6, H.u + 0.6, H.low - 0.16, H.low, 0, 0.1, TRIM, { bottom: true }); return; }
  // Fanlight and leaves.
  const r = H.rise ?? H.half,
    n = H.half > 1 ? 7 : 5;
  flat(out, 'white', G, H.u - H.half, H.u + H.half, H.spring - 0.08, H.spring + 0.08, 0.05, FRAME);
  for (const i of range(n)) { const a = (Math.PI * (i + 1)) / (n + 1); dash(out, 'white', G, [H.u + 0.2 * Math.cos(a), H.spring + 0.1 + 0.16 * Math.sin(a)], [H.u + (H.half - 0.05) * Math.cos(a), H.spring + (r - 0.05) * (H.kind === 'segment' ? Math.pow(Math.sin(a), 0.6) : Math.sin(a))], 0.018, 0.03, FRAME); }
  leaves(out, G, H.u, H.half, H.low, H.spring - 0.08, 2.35, H.half > 1 ? 4 : 2, 3, { rows: 3, deep: 0.012 });
}
/** A pilaster on its pedestal, from the ledge to the entablature. */
function pilaster(out, F, a, b, y, Y, d, { q = 0.13, pedestal = true } = {}) {
  if (d < 2) return d ? flat(out, 'trim', F, a, b, y, Y, 0.05, TRIM) : undefined;
  const base = pedestal ? y + 1.4 : y,
    e = 0.08;
  if (pedestal) stud(out, 'trim', F, a - e, b + e, y, base - 0.18, 0, q + e, TRIM, { top: false });
  if (d === 2) { if (pedestal) flat(out, 'trim', F, a - e * 1.6, b + e * 1.6, base - 0.18, base, q + e * 1.6, SHADE); stud(out, 'trim', F, a, b, base, Y, 0, q, TRIM, { top: false }); flat(out, 'trim', F, a - e, b + e, Y - 0.4, Y, q + 0.03, TRIM); return; }
  if (pedestal) { stud(out, 'trim', F, a - 0.13, b + 0.13, y, y + 0.2, 0, q + 0.15, TRIM); stud(out, 'trim', F, a - 0.16, b + 0.16, base - 0.18, base, 0, q + 0.17, TRIM, { bottom: true }); }
  stud(out, 'trim', F, a - 0.1, b + 0.1, base, base + 0.14, 0, q + 0.1, TRIM);
  stud(out, 'trim', F, a - 0.05, b + 0.05, base + 0.14, base + 0.26, 0, q + 0.05, TRIM);
  stud(out, 'trim', F, a, b, base + 0.26, Y - 0.5, 0, q, TRIM, { top: false });
  for (const [s, t, w] of [[0.5, 0.42, 0.05], [0.42, 0.24, 0], [0.24, 0.12, 0.07], [0.12, 0, 0.14]]) stud(out, 'trim', F, a - w, b + w, Y - s, Y - t, 0, q + w, TRIM, { bottom: w > 0, top: w > 0 });
}
/** Horizontal joints of the rusticated storey between its openings. */
function joints(out, F, a, b, holes, y0, y1, d) {
  if (d < 2) return;
  const n = d === 3 ? Math.round((y1 - y0) / 0.44) : Math.round((y1 - y0) / 1.1),
    w = d === 3 ? 0.03 : 0.035;
  for (const i of range(n)) {
    const y = mix(y0, y1, (i + 0.7) / n),
      cuts = holes.filter((h) => y > h.low - 0.05 && y < h.spring + (h.rise ?? h.half) + 0.42).map((h) => {
        const over = y > h.spring - 0.05 ? Math.min(0.42, h.half * 0.55) : 0,
          r = (h.rise ?? h.half) + over,
          t = Math.min(1, Math.max(0, (y - h.spring) / r)),
          m = (h.half + over) * Math.sqrt(Math.max(0, 1 - t * t));
        return [h.u - m, h.u + m];
      }).sort((p, q) => p[0] - q[0]);
    let u = a;
    for (const [p, q] of [...cuts, [b, b]]) { if (p - u > 0.08) flat(out, 'trim', F, u, p, y - w, y + w, 0.012, GROOVE); u = Math.max(u, q); }
  }
}
function pipe(out, F, u, y, Y, d) {
  if (d < 3) return d === 2 ? flat(out, 'metal', F, u - 0.07, u + 0.07, y, Y, 0.1, PIPE) : undefined;
  stud(out, 'metal', F, u - 0.07, u + 0.07, y, Y - 0.35, 0.05, 0.2, PIPE);
  stud(out, 'metal', F, u - 0.2, u + 0.2, Y - 0.35, Y, 0, 0.32, PIPE, { bottom: true });
}

function facade(out, S, d) {
  const { F, a, b, u, bays, ends, posts, pipes } = S,
    q = S.quiet && d > 1 ? 2 : d,
    [l, r] = S.look === 'back' || S.look === 'right' ? [ends[1], ends[0]] : ends;
  const holes = bays.map((c) => lowerHole(u(c.v), c.k, c.g)).filter(Boolean);
  if (q < 3) {
    flat(out, 'trim', F, a, b, FOOT, LEDGE, 0, BASE);
    flat(out, 'wall', F, a, b, LEDGE, CAP + 0.1, 0, WALL);
  } else {
    wall(out, 'trim', F, a, b, FOOT, LEDGE, holes, BASE, { steps: 5 });
    wall(out, 'wall', F, a, b, LEDGE, CAP + 0.1, bays.flatMap((c) => { const half = c.k === 'm' ? 1.3 : HALF[c.k]; return [{ u: u(c.v), half, low: LEDGE + 0.07, spring: 9.95, kind: 'flat' }, { u: u(c.v), half, low: 11.95, spring: 13.22, kind: 'flat' }]; }), WALL);
  }
  for (const c of bays) {
    if (q === 0) { if (!S.quiet) { const h = HALF[c.k] ?? 1.3; flat(out, 'glass', F, u(c.v) - h, u(c.v) + h, 7.2, 9.95, 0.03, rgb('858786')); if (c.g !== 0) flat(out, 'glass', F, u(c.v) - h, u(c.v) + h, 11.95, 13.2, 0.03, rgb('858786')); } continue; }
    upperBay(out, F, u(c.v), c.k, q);
    const H = lowerHole(u(c.v), c.k, c.g);
    if (H) lowerBay(out, F, H, c.g, q);
    if (c.g === 's' && q > 1) for (const [y, Y] of [[0.7, 1.15]]) flat(out, 'glass', F, u(c.v) - 0.36, u(c.v) + 0.36, y, Y, 0.015, DARK);
  }
  if (q === 0) return;
  for (const v of posts) pilaster(out, F, u(v) - 0.45, u(v) + 0.45, LEDGE, CAP, q);
  const e = q > 1 ? 0.13 : 0;
  if (q > 1) (q === 3 ? stud : (o, s, G, m, n, y, Y, d0, d1, c) => flat(o, s, G, m, n, y, Y, d1, c))(out, 'trim', F, a - (l ? 0.12 : 0), b + (r ? 0.12 : 0), FOOT, 0.88, 0, 0.12, TRIM);
  if (l) pilaster(out, F, a - e, a + 1.25, LEDGE, CAP, q);
  if (r) pilaster(out, F, b - 1.25, b + e, LEDGE, CAP, q);
  if (!S.stone) joints(out, F, a, b, holes, 0.95, 5.95, q);
  // Springing band of the arches.
  if (q > 1 && holes.length) {
    const spring = holes[0].spring;
    let from = a;
    for (const h of [...holes].sort((m, n) => m.u - n.u).concat({ u: b, half: 0 })) { const to = h.u - h.half; if (to - from > 0.1) (q === 3 ? stud : (o, s, G, m, n, y, Y, d0, d1, c) => flat(o, s, G, m, n, y, Y, d1, c))(out, 'trim', F, from, to, spring - 0.14, spring + 0.02, 0, 0.09, TRIM); from = h.u + h.half; }
  }
  for (const v of pipes) { pipe(out, F, u(v), LEDGE + 0.1, 15.2, q); pipe(out, F, u(v), FOOT, 5.95, q); }
  // Ventilating strips in the frieze and the parapet of the south-west wing.
  if (S.attic && q > 1) {
    const cut = [...posts.map(u), a + 0.6, b - 0.6].sort((m, n) => m - n);
    for (const i of range(cut.length - 1)) {
      const [m, n] = [cut[i] + 0.62, cut[i + 1] - 0.62];
      if (n - m < 0.5) continue;
      flat(out, 'glass', F, m, n, 15.08, 15.27, 0.075, rgb('4b4842'));
      flat(out, 'glass', F, m, n, 16.3, 16.62, 0.012, rgb('6b665c'));
      if (q === 3) for (const j of range(3)) flat(out, 'trim', F, m, n, 16.33 + j * 0.1, 16.37 + j * 0.1, 0.03, SHADE);
    }
  }
}

/** Entablature, cornice and parapet round the main storeys, and the ledge over the ground floor. */
function belts(out, d) {
  mould(out, 'trim', RING, pick(d, [[0.2, 6.05], [0.27, LEDGE]], [[0, 6.05], [0.27, 6.05], [0.27, LEDGE], [0, LEDGE]], [[0, 6.02], [0.12, 6.05], [0.27, 6.36], [0.27, LEDGE], [0, LEDGE]], [[0, 6], [0.1, 6.03], [0.1, 6.24], [0.17, 6.3], [0.27, 6.38], [0.27, LEDGE], [0, LEDGE + 0.05]]), TRIM);
  mould(out, 'trim', RING, pick(d, [[0, CAP], [0.61, SOFFIT], [0.61, TOP], [0, TOP]], [[0, CAP], [0.06, SOFFIT], [0.61, SOFFIT], [0.61, TOP], [0, TOP]], [[0, CAP], [0.13, CAP], [0.13, 14.9], [0.06, 15], [0.06, SOFFIT], [0.5, SOFFIT], [0.61, TOP - 0.1], [0.61, TOP], [0, TOP]], [[0, CAP], [0.12, CAP], [0.12, 14.66], [0.15, 14.67], [0.15, 14.86], [0.22, 14.92], [0.22, 15], [0.06, 15.04], [0.06, 15.24], [0.14, 15.28], [0.14, SOFFIT], [0.46, SOFFIT], [0.48, 15.7], [0.61, 15.84], [0.61, TOP], [0, TOP + 0.03]]), TRIM);
  // Modillions.
  if (d > 1)
    for (const S of walls().concat(PORTICO)) {
      const q = S.quiet ? 2 : d,
        n = Math.max(2, Math.round((S.b - S.a) / (q === 3 ? 0.74 : 1.5)));
      for (const i of range(n)) { const c = mix(S.a, S.b, (i + 0.5) / n), w = 0.16; if (q === 3) { stud(out, 'trim', S.F, c - w, c + w, SOFFIT - 0.2, SOFFIT, 0.14, 0.44, TRIM, { bottom: true, top: false }); } else flat(out, 'trim', S.F, c - 0.2, c + 0.2, SOFFIT - 0.22, SOFFIT - 0.02, 0.2, SHADE); }
    }
  // Parapet: everywhere but on the raised wing.
  const r = offset(RING, 0),
    at = r.findIndex(([x, z]) => x === -35.2 && z === -29.9),
    to = r.findIndex(([x, z]) => x === -35.2 && z === -40.7),
    turned = [...r.slice(Math.max(at, to)), ...r.slice(0, Math.max(at, to))],
    path = turned.slice(1, -1);
  mould(out, 'trim', path, pick(d, [[0, TOP], [0, PARAPET], [-0.36, EAVE - 0.05]], [[0, TOP], [0, PARAPET], [-0.35, PARAPET], [-0.35, EAVE - 0.1]], [[0, TOP], [0, PARAPET - 0.12], [0.07, PARAPET - 0.1], [0.07, PARAPET], [-0.35, PARAPET], [-0.35, EAVE - 0.1]], [[0.06, TOP], [0.06, TOP + 0.14], [0, TOP + 0.16], [0, PARAPET - 0.14], [0.08, PARAPET - 0.11], [0.08, PARAPET - 0.02], [-0.02, PARAPET], [-0.4, PARAPET - 0.02], [-0.4, PARAPET - 0.1], [-0.35, PARAPET - 0.11], [-0.35, EAVE - 0.1]]), TRIM, { closed: false });
}
const PORTICO = [{ ...side('front', 73.2, -13.9, 4.2) }, { ...side('left', -13.9, 65.7, 73.2) }, { ...side('right', 4.2, 65.7, 73.2) }];

/** The portico: three arches in front, one at each side, a room over it. */
function portico(out, d) {
  const mid = -4.75,
    three = [{ u: -10, half: 1.06, low: 0, spring: 3.85, kind: 'round' }, { u: mid + 0.25, half: 1.24, low: 0, spring: 3.9, kind: 'round' }, { u: 0.75, half: 1.06, low: 0, spring: 3.85, kind: 'round' }];
  for (const S of PORTICO) {
    const { F, a, b } = S,
      front = b - a > 10,
      c = (a + b) / 2,
      holes = front ? three : [{ u: c, half: 1.6, low: 0, spring: 3.4, kind: 'round' }],
      bays = front ? three.map((h) => ({ u: h.u, k: N })) : [{ u: c, k: W }];
    if (d < 2) flat(out, 'trim', F, a, b, FOOT, LEDGE, 0, BASE);
    else { flat(out, 'trim', F, a, b, FOOT, 0, 0, BASE); wall(out, 'trim', F, a, b, 0, LEDGE, holes, BASE, { steps: pick(d, 1, 1, 2, 6) }); }
    if (d < 3) flat(out, 'wall', F, a, b, LEDGE, CAP + 0.1, 0, WALL);
    else wall(out, 'wall', F, a, b, LEDGE, CAP + 0.1, bays.flatMap((o) => [{ u: o.u, half: HALF[o.k], low: LEDGE + 0.07, spring: 9.95, kind: 'flat' }, { u: o.u, half: HALF[o.k], low: 11.95, spring: 13.22, kind: 'flat' }]), WALL);
    for (const h of holes) {
      const st = pick(d, 1, 2, 2, 6),
        line = arch(h, st);
      if (d < 2) { pane(out, 'glass', F, line, 0.03, d ? rgb('4d463a') : rgb('8a8272'), 'round'); continue; }
      strip(out, 'trim', F, line, line, 0, -0.9, SHADE);
      const head = { ...h, low: h.spring };
      surround(out, 'trim', F, head, 0.42, 0.06, TRIM, st, { edge: d > 2 ? 1 : 0 });
      if (d > 2) strip(out, 'trim', F, arch({ ...head, half: h.half + 0.42 }, st), arch({ ...head, half: h.half + 0.28 }, st), 0.12, 0.12, TRIM);
    }
    if (d === 0) { for (const o of bays) flat(out, 'glass', F, o.u - HALF[o.k], o.u + HALF[o.k], 7.2, 9.95, 0.03, rgb('858786')); continue; }
    for (const o of bays) upperBay(out, F, o.u, o.k, d);
    const e = d > 1 ? 0.13 : 0;
    if (front) for (const [p, q] of [[a - e, a + 1.3], [b - 1.3, b + e]]) pilaster(out, F, p, q, LEDGE, CAP, d);
    else { const s = S.look === 'left' || F.normal[0] < 0 ? 1 : -1; for (const [p, q, x] of [[0, 1.2, e], [1.4, 2.05, 0]]) { const m = s > 0 ? b - q : a + p, n = s > 0 ? b - p : a + q; pilaster(out, F, s > 0 ? m : m - x, s > 0 ? n + x : n, LEDGE, CAP, d); } }
    if (d < 2) continue;
    joints(out, F, a, b, holes, 0.95, 5.95, d);
    let from = a;
    for (const h of [...holes, { u: b, half: 0 }]) {
      const to = h.u - h.half;
      if (d === 3) { stud(out, 'trim', F, from - (from === a ? 0.1 : 0.05), to + (to === b ? 0.1 : 0.05), FOOT, 0.85, 0, 0.12, TRIM); stud(out, 'trim', F, from, to, 3.66, 3.86, 0, 0.1, TRIM, { bottom: true }); }
      else flat(out, 'trim', F, from, to, 3.66, 3.86, 0.06, TRIM);
      from = h.u + h.half;
    }
    if (front) {
      for (const v of [a + 1.75, b - 1.75]) { pipe(out, F, v, LEDGE + 0.1, 15.2, d); pipe(out, F, v, 0.85, 5.95, d); }
      if (d === 3) for (const v of [-12.35, -7.3, -1.95, 3]) { const [x, , z] = F.P(v, 0, 0.36); block(out, 'metal', x - 0.14, z - 0.14, x + 0.14, z + 0.14, 3.95, 4.45, STEEL, { bottom: true }); block(out, 'metal', x - 0.2, z - 0.2, x + 0.2, z + 0.2, 4.45, 4.58, STEEL, { bottom: true }); rod(out, 'metal', [x, 3.95, z], [x, 3.6, z - 0.34], 0.03, 0.03, STEEL); }
    }
  }
  if (d < 2) return;
  // Inside: floor on four steps, ceiling, the wall of the building with its three doorways.
  const [x0, x1, z0, z1] = [-13, 3.3, 65.7, 72.3];
  lid(out, 'trim', rect(x0, z0, x1, z1), 0.02, rgb('9a9384'));
  face(out, 'trim', [[x0, 5.7, z0], [x1, 5.7, z0], [x1, 5.7, z1], [x0, 5.7, z1]], DOWN, INSIDE);
  const B = looking.front(z0 + 0.02);
  flat(out, 'trim', B, x0, x1, 0, 5.7, 0, INSIDE);
  for (const [k, h] of three.entries()) {
    const door = { u: h.u, half: k === 1 ? 1.15 : 0.9, low: 0.75, spring: 3.6, kind: 'round' },
      line = arch(door, d === 3 ? 5 : 2);
    pane(out, 'glass', B, line, 0.03, k === 1 ? DARK : GLASS, 'round');
    if (d === 3) { surround(out, 'trim', B, door, 0.2, 0.08, TRIM, 5); flat(out, 'white', B, door.u - door.half, door.u + door.half, 3.52, 3.68, 0.05, FRAME); flat(out, 'white', B, door.u - 0.05, door.u + 0.05, 0.75, 3.52, 0.05, FRAME); }
  }
  for (const i of range(4)) block(out, 'trim', x0 + 0.05, z0 + 0.1, x1 - 0.05, z0 + 3.4 - i * 0.36, 0.02 + i * 0.18, 0.2 + i * 0.18, rgb('8d8778'), { top: true });
}

/** A hipped roof surface over x0..x1, z0..z1 with its ridge along the longer side; ends not in `hips` stay open. */
function roof(out, x0, z0, x1, z1, y, Y, d, axis, hips = [1, 1]) {
  const P = axis === 'x' ? (l, w, h) => [l, h, w] : (l, w, h) => [w, h, l],
    [l0, l1, w0, w1] = axis === 'x' ? [x0, x1, z0, z1] : [z0, z1, x0, x1],
    half = (w1 - w0) / 2,
    m = (w0 + w1) / 2,
    a = l0 + (hips[0] ? half : 0),
    b = Math.max(a + 0.01, l1 - (hips[1] ? half : 0)),
    one = b - a < 0.05;
  for (const w of [w0, w1]) face(out, 'roof', one ? [P(l0, w, y), P(l1, w, y), P(a, m, Y)] : [P(l0, w, y), P(l1, w, y), P(b, m, Y), P(a, m, Y)], UP, TILE);
  if (hips[0]) face(out, 'roof', [P(l0, w0, y), P(l0, w1, y), P(a, m, Y)], UP, TILE);
  if (hips[1]) face(out, 'roof', [P(l1, w0, y), P(l1, w1, y), P(b, m, Y)], UP, TILE);
  if (d < 3) return;
  const up = 0.03;
  if (!one) rod(out, 'roof', P(a, m, Y + up), P(b, m, Y + up), 0.14, 0.14, RIDGE);
  for (const [k, l, e] of [[hips[0], l0, a], [hips[1], l1, b]]) if (k) for (const w of [w0, w1]) rod(out, 'roof', P(l, w, y + up), P(e, m, Y + up), 0.12, 0.12, RIDGE);
}
/** A dormer on the south-west wing, looking front (s = 1) or back. */
function dormer(out, x, s, d) {
  const z = 40.35 + s * 6.95,
    slope = (20.2 - EAVE) / 8.9,
    on = (y) => 40.35 + s * (8.9 - (y - EAVE) / slope),
    F = s > 0 ? looking.front(z) : looking.back(z),
    u = x * s,
    low = 17.05,
    eave = 18.68,
    tip = 19.55;
  for (const k of SIDES) face(out, 'white', [[x + k * 0.78, low, z], [x + k * 0.78, eave, z], [x + k * 0.78, eave, on(eave)]], [k, 0, 0], TRIM);
  face(out, 'white', [F.P(u - 0.78, low, 0), F.P(u + 0.78, low, 0), F.P(u + 0.78, eave, 0), F.P(u - 0.78, eave, 0)], outOf(F), TRIM);
  face(out, 'white', [F.P(u - 0.78, eave, 0), F.P(u + 0.78, eave, 0), F.P(u, tip - 0.08, 0)], outOf(F), TRIM);
  flat(out, 'glass', F, u - 0.46, u + 0.46, 17.45, 18.6, 0.015, DARK);
  const o = 0.32;
  for (const k of SIDES) {
    const e = x + k * 1.12,
      y = eave - 0.2,
      f = z + s * o;
    face(out, 'roof', [[e, y, f], [x, tip, f], [x, tip, on(tip)], [e, y, on(y)]], UP, TILE);
    if (d > 1) face(out, 'white', [[e, y - 0.1, f], [e, y, f], [x, tip, f], [x, tip - 0.12, f]], [0, 0, s], TRIM);
  }
  if (d === 3) for (const k of SIDES) stud(out, 'white', F, u + k * 0.53 - 0.07, u + k * 0.53 + 0.07, 17.38, 18.62, 0, 0.05, TRIM);
}
function roofs(out, d) {
  const i = 0.36;
  roof(out, -49 + i, 31.1 + i, 17.4 - i, 49.6 - i, EAVE, 20.2, d, 'x');
  roof(out, -19.2 + i, 37.1, 9.3 - i, 65.7 - i, EAVE, 21.6, d, 'z');
  roof(out, -12.2 + i, -7.5, 9.5 - i, 46.5, EAVE, 20.6, d, 'z', [0, 1]);
  roof(out, -25.75 + i, -14.9 + i, 23.4 - i, -0.2 - i, EAVE, 20.5, d, 'x');
  roof(out, -13.6 + i, -46.4, 4 - i, -7.5, EAVE, 20.2, d, 'z', [0, 0]);
  roof(out, -19 + i, -55.4 + i, 30.7 - i, -37.5 - i, EAVE, 20.65, d, 'x');
  roof(out, -7.5 + i, -62.6 + i, 4.5 - i, -49.5, EAVE, 18.95, d, 'z', [1, 0]);
  lid(out, 'flat', rect(-13.6, 65.2, 3.9, 72.9), EAVE - 0.05, ROOF);
  if (d > 0) for (const x of [-41.8, -37.3, -32.7, -28.1]) for (const s of SIDES) dormer(out, x, s, d);
}

/** The storey over the raised wing. */
function raised(out, d) {
  const [x0, z0, x1, z1] = UPPER,
    ring = rect(x0, z0, x1, z1),
    sides = [
      { ...side('back', z0, x0, x1), look: 'back', bays: [[-32.35, N], [-27.85, N], [-22, W], [-14.5, N]], posts: [-30.1, -24.9, -18.9, -16.3], ends: [1, 1], pipes: [-25.6, -34], blank: [-14.5] },
      { ...side('left', x0, z0, z1), look: 'left', bays: [[-38.95, N], [-35.3, N], [-31.65, N]], posts: [-37.1, -33.5], ends: [1, 1], pipes: [] },
      { ...side('front', z1, x0, x1), look: 'front', bays: [[-32.35, N], [-27.85, N], [-22, W], [-14.5, N]], posts: [-30.1, -24.9, -18.9, -16.3], ends: [1, 1], pipes: [], quiet: 1, blank: [-14.5] },
      { ...side('right', x1, z0, z1), look: 'right', bays: [], posts: [], ends: [1, 1], pipes: [], quiet: 1 },
    ],
    low = TOP,
    cap = 19.45;
  for (const S of sides) {
    const { F, a, b, u } = S,
      q = S.quiet && d > 1 ? 2 : d,
      bays = S.bays.filter(([v]) => !S.blank?.includes(v));
    if (q === 3) wall(out, 'wall', F, a, b, low, cap, bays.map(([v, k]) => ({ u: u(v), half: HALF[k], low: 16.25, spring: 18.95, kind: 'flat' })), WALL);
    else flat(out, 'wall', F, a, b, low, cap, 0, WALL);
    for (const [v, k] of bays) {
      casing(out, F, u(v), HALF[k], 16.25, 18.95, 0.24, q);
      leaves(out, F, u(v), HALF[k], 16.25, 18.95, k === W ? 18.9 : 17.4, k === W ? 4 : 2, q, { rows: 3 });
    }
    if (q === 0) continue;
    for (const v of S.posts) pilaster(out, F, u(v) - 0.4, u(v) + 0.4, low, cap, q, { pedestal: false, q: 0.1 });
    const e = q > 1 ? 0.1 : 0;
    pilaster(out, F, a - e, a + 1.15, low, cap, q, { pedestal: false, q: 0.1 });
    pilaster(out, F, b - 1.15, b + e, low, cap, q, { pedestal: false, q: 0.1 });
    for (const v of S.pipes) pipe(out, F, u(v), low, cap + 0.3, q);
  }
  mould(out, 'trim', ring, pick(d, [[0, cap], [0.55, 20.05], [0.55, CROWN], [0, CROWN2], [-0.35, 20.7]], [[0, cap], [0.1, 20], [0.55, 20.05], [0.55, CROWN], [0, CROWN], [0, CROWN2], [-0.35, CROWN2], [-0.35, 20.7]], [[0, cap], [0.1, cap], [0.1, 19.95], [0.5, 20.05], [0.55, CROWN], [0, CROWN], [0, CROWN2 - 0.1], [0.07, CROWN2 - 0.1], [0.07, CROWN2], [-0.35, CROWN2], [-0.35, 20.7]], [[0, cap], [0.1, cap], [0.1, 19.7], [0.17, 19.74], [0.17, 19.82], [0.07, 19.86], [0.07, 19.98], [0.24, 20.06], [0.44, 20.1], [0.55, 20.25], [0.55, CROWN], [0.04, CROWN + 0.03], [0.04, CROWN + 0.15], [0, CROWN + 0.16], [0, CROWN2 - 0.14], [0.08, CROWN2 - 0.1], [0.08, CROWN2], [-0.4, CROWN2], [-0.4, CROWN2 - 0.1], [-0.35, CROWN2 - 0.11], [-0.35, 20.7]]), TRIM);
  lid(out, 'flat', rect(x0 + 0.3, z0 + 0.3, x1 - 0.3, z1 - 0.3), 20.72, ROOF);
  roof(out, x0 + 0.6, z0 + 0.6, -21.4, z1 - 0.6, 20.8, 23.65, d, 'x');
  if (d > 1) block(out, 'trim', -14, -37.2, -12.2, -35.6, 20.72, 22.7, rgb('b3b0a7'));
}

const LETTERS = {
  A: [0.8, [[0, 0], [0.4, 1], [0.8, 0]], [[0.16, 0.36], [0.64, 0.36]]],
  S: [0.6, [[0.58, 0.84], [0.42, 0.98], [0.18, 0.98], [0.04, 0.78], [0.14, 0.58], [0.46, 0.44], [0.58, 0.22], [0.42, 0.02], [0.16, 0.02], [0.02, 0.18]]],
  I: [0.12, [[0.06, 0], [0.06, 1]]],
  N: [0.72, [[0.05, 0], [0.05, 1], [0.67, 0], [0.67, 1]]],
  C: [0.72, [[0.7, 0.82], [0.5, 0.98], [0.24, 0.98], [0.04, 0.72], [0.04, 0.28], [0.24, 0.02], [0.5, 0.02], [0.7, 0.18]]],
  V: [0.72, [[0, 1], [0.36, 0], [0.72, 1]]],
  L: [0.5, [[0.05, 1], [0.05, 0.04], [0.5, 0.04]]],
  T: [0.62, [[0, 0.96], [0.62, 0.96]], [[0.31, 0.96], [0.31, 0]]],
  O: [0.86, [[0.26, 0.02], [0.04, 0.28], [0.04, 0.72], [0.26, 0.98], [0.6, 0.98], [0.82, 0.72], [0.82, 0.28], [0.6, 0.02], [0.26, 0.02]]],
  M: [0.92, [[0.05, 0], [0.1, 1], [0.46, 0.1], [0.82, 1], [0.87, 0]]],
  U: [0.7, [[0.05, 1], [0.05, 0.25], [0.2, 0.03], [0.5, 0.03], [0.65, 0.25], [0.65, 1]]],
  E: [0.56, [[0.52, 0.96], [0.05, 0.96], [0.05, 0.04], [0.54, 0.04]], [[0.05, 0.52], [0.46, 0.52]]],
};
/** Lettering in strokes from u0 to u1, `h` high. */
function sign(out, F, text, u0, u1, y, h, q, d) {
  const gap = 0.24,
    wide = [...text].reduce((n, c) => n + (c === ' ' ? 0.42 : LETTERS[c][0] + gap), -gap),
    k = (u1 - u0) / wide;
  let u = u0;
  for (const c of text) {
    if (c === ' ') { u += 0.42 * k; continue; }
    const [w, ...lines] = LETTERS[c];
    for (const [j, l] of lines.entries()) for (const i of range(l.length - 1)) dash(out, 'metal', F, [u + l[i][0] * k, y + l[i][1] * h], [u + l[i + 1][0] * k, y + l[i + 1][1] * h], h * (d === 3 ? 0.075 : 0.09), q + j * 0.004 + i * 0.0015, SIGN);
    u += (w + gap) * k;
  }
}

/** The low glass-walled restaurant and river entrance under a terrace, and the plain low range on the other side. */
function terraces(out, d) {
  const T = [[-38.1, 31.1], [-38.1, 6.5], [-33, 6.5], [-33, -17.2], [-25.75, -17.2], [-25.75, 6.5], [-12.2, 6.5], [-12.2, 31.1]],
    y = 6.1,
    Y = 6.58;
  mould(out, 'metal', T, [[0, y], [0, Y]], rgb('4a4d50'));
  if (!out.addCap('flat', 'palette:#ffffff', T, [], () => Y, UP, (p) => p, ROOF)) throw new Error('terrace');
  if (d > 1) lid(out, 'metal', offset(T, -0.05), y, rgb('3b3d40'));
  mould(out, 'glass', T, [[-0.7, FOOT], [-0.7, y]], rgb('2a3036'));
  const open = [[-38.1, 6.5, 31.1, 'left'], [-33, -17.2, 6.5, 'left']];
  if (d < 2) return;
  for (const [x, a, b, look] of open) {
    const F = looking[look](x),
      n = Math.round((b - a) / 3.7);
    for (const i of range(n + 1)) { const u = mix(a + 0.4, b - 0.4, i / n); stud(out, 'metal', F, u - 0.12, u + 0.12, FOOT, y, -0.7, -0.42, STEEL, { top: false }); }
    if (d === 3) for (const i of range(n * 2)) { const u = mix(a + 0.4, b - 0.4, (i + 0.5) / (n * 2)); flat(out, 'metal', F, u - 0.03, u + 0.03, 0, y, -0.68, STEEL); }
    flat(out, 'metal', F, a, b, 2.75, 2.85, -0.67, STEEL);
  }
  // Balustrade of the terrace.
  const rail = (F, a, b) => { stud(out, 'metal', F, a, b, Y + 1.04, Y + 1.1, -0.2, -0.12, STEEL, { bottom: true }); const n = Math.round((b - a) / (d === 3 ? 1.5 : 3)); for (const i of range(n + 1)) { const u = mix(a + 0.05, b - 0.05, i / n); flat(out, 'metal', F, u - 0.03, u + 0.03, Y, Y + 1.04, -0.14, STEEL); } };
  rail(looking.left(-38.1), 6.6, 31);
  rail(looking.left(-33), -17.1, 6.4);
  rail(looking.back(-17.2), 25.9, 32.9);
  rail(looking.back(6.5), 33.1, 38);
}
function lowRange(out, d) {
  const [x0, z0, x1, z1] = [9.5, -0.2, 30.8, 5.9];
  mould(out, 'trim', rect(x0, z0, x1, z1), pick(d, [[0, FOOT], [0, 6.3]], [[0, FOOT], [0, 5.9], [0.2, 5.9], [0.2, 6.3]], [[0, FOOT], [0, 5.6], [0.12, 5.65], [0.25, 5.95], [0.25, 6.3]], [[0, FOOT], [0, 5.6], [0.12, 5.65], [0.25, 5.95], [0.25, 6.3]]), BASE, { top: true, topSlot: 'flat', topColor: ROOF });
  if (d === 0) return;
  const F = looking.front(z1);
  for (const u of row(12.2, 5.3, 4).map((b) => b.v)) { const H = lowerHole(u, N, N); lowerBay(out, F, H, N, Math.min(d, 2)); }
  joints(out, F, x0, x1, row(12.2, 5.3, 4).map((b) => lowerHole(b.v, N, N)), 0.95, 5.5, Math.min(d, 2));
  const G = looking.right(x1);
  lowerBay(out, G, lowerHole(-2.85, N, N), N, Math.min(d, 2));
}

/** The low flat-roofed annex against the north-west block. */
function annex(out, d) {
  const [x0, z0, x1, z1] = [6.8, -60.4, 19.6, -55.4],
    y = 3.5,
    ring = [[x1, z1], [x1, z0], [x0, z0], [x0, z1]];
  mould(out, 'trim', ring, d > 1 ? [[0, FOOT], [0, y - 0.3], [0.18, y - 0.25], [0.18, y]] : [[0, FOOT], [0, y]], BASE, { top: true, topSlot: 'flat', topColor: ROOF });
  if (d === 0) return;
  const F = looking.back(z0);
  for (const [v, h] of [[17.6, 0.55], [14.4, 1.1], [9.6, 1.1]]) flat(out, 'glass', F, -v - h, -v + h, 0.25, 2.45, 0.02, GLASS);
  if (d > 1) { joints(out, F, -x1, -x0, [[17.6, 0.55], [14.4, 1.1], [9.6, 1.1]].map(([v, h]) => ({ u: -v, half: h, low: 0.25, spring: 2.45, rise: 0.01 })), 0.5, 3.1, d); for (const [v, h] of [[17.6, 0.55], [14.4, 1.1], [9.6, 1.1]]) for (const k of [-1, 0, 1]) flat(out, 'white', F, -v + k * h - 0.05, -v + k * h + 0.05, 0.25, 2.5, 0.04, FRAME); }
}

/** Iron balcony on brackets over the river end of the south-west wing, and the ramp below it. */
function balcony(out, d) {
  if (d === 0) return;
  const F = looking.left(-49),
    [a, b, q] = [32.6, 48, 1.9];
  stud(out, 'metal', F, a, b, 6.42, 6.6, 0.27, q, rgb('8b8a84'), { bottom: true });
  if (d < 2) return;
  const n = d === 3 ? 62 : 14;
  for (const [G, m, k, w] of [[shift(F, q - 0.06), a, b, n], [looking.back(a), 49.05, 49 + q, d === 3 ? 7 : 2], [looking.front(b), -49 - q, -49.05, d === 3 ? 7 : 2]]) {
    for (const [y, Y] of [[7.6, 7.66], [6.74, 6.78]]) flat(out, 'metal', G, m, k, y, Y, 0.012, STEEL);
    for (const i of range(w + 1)) { const u = mix(m, k, i / w); flat(out, 'metal', G, u - 0.012 - (d === 2 ? 0.02 : 0), u + 0.012 + (d === 2 ? 0.02 : 0), 6.6, 7.6, 0, STEEL); }
  }
  for (const v of [33.2, 37.4, 40.35, 43.3, 47.4]) { rod(out, 'metal', F.P(v, 6.38, 0.1), F.P(v, 6.38, q - 0.1), 0.05, 0.05, STEEL); rod(out, 'metal', F.P(v, 5.35, 0.1), F.P(v, 6.34, q - 0.2), 0.045, 0.045, STEEL); if (d === 3) rod(out, 'metal', F.P(v, 5.3, 0.06), F.P(v, 6.4, 0.06), 0.045, 0.045, STEEL); }
  // Ramp along the end wall, its landing at the left arch.
  const [r0, r1, r2] = [31.5, 38, 53.2],
    G = shift(F, 2.6),
    up = 1.05;
  quad4(out, 'trim', G.P(r0, FOOT, 0), G.P(r1, FOOT, 0), G.P(r1, up, 0), G.P(r0, up, 0), rgb('c9c2b2'));
  quad4(out, 'trim', G.P(r1, FOOT, 0), G.P(r2, FOOT, 0), G.P(r2, 0.02, 0), G.P(r1, up, 0), rgb('c9c2b2'));
  quad4(out, 'trim', G.P(r0, up, 0), G.P(r1, up, 0), F.P(r1, up, 0), F.P(r0, up, 0), rgb('b8b2a4'));
  quad4(out, 'trim', G.P(r1, up, 0), G.P(r2, 0.02, 0), F.P(r2, 0.02, 0), F.P(r1, up, 0), rgb('b8b2a4'));
  quad4(out, 'trim', F.P(r0, FOOT, 0), G.P(r0, FOOT, 0), G.P(r0, up, 0), F.P(r0, up, 0), rgb('c9c2b2'));
  if (d === 3) {
    const h = (v) => (v < r1 ? up : mix(up, 0.02, (v - r1) / (r2 - r1)));
    for (const i of range(16)) { const v = mix(r0, r2, i / 15); flat(out, 'metal', G, v - 0.02, v + 0.02, h(v), h(v) + 1, 0.01, PIPE); }
    for (const t of [0.35, 0.65, 0.98]) for (const [m, n] of [[r0, r1], [r1, r2]]) dash(out, 'metal', G, [m, h(m) + t], [n, h(n) + t], 0.02, 0.015, PIPE);
  }
}

function build(out, d) {
  for (const S of walls()) facade(out, S, d);
  portico(out, d);
  belts(out, d);
  roofs(out, d);
  raised(out, d);
  terraces(out, d);
  lowRange(out, d);
  annex(out, d);
  balcony(out, d);
  if (d > 1) {
    sign(out, looking.front(73.2), 'ASIAN CIVILISATIONS MUSEUM', -10, 0.9, 14.9, 0.38, 0.24, d);
    sign(out, looking.left(-25.75), 'ASIAN CIVILISATIONS MUSEUM', -14.4, -1.7, PARAPET + 0.12, 0.95, -0.1, d);
  }
}

const wrap = (d, maxTriangles) => layered(outward((out) => build(out, d), { maxTriangles }), { over: ['flat', 'wall', 'trim', 'roof', 'door', 'glass', 'white', 'metal'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
