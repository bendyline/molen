/**
 * Kiyosu Castle, the concrete keep of 1989 on the Gojo river: a high base of tan stones with the way in cut
 * into its front, two black-boarded storeys under white eaves, broad white gables on all four sides, a low
 * gabled bay at both ends, and a slim lookout with a red railing under a red-brown gabled roof.
 *
 * Frame (footprint.json): the origin is the middle of the mapped keep, +Z faces its front and garden (about
 * west), +X runs south. Y = 0 is the garden court before the front; the park behind lies about 2 m lower.
 * The mapped outline gives the plan of the stone foot. All heights, the storeys, gables and windows were
 * measured by fitting the cameras of two photographs of the front, one of the rear and north side and one of
 * the rear and south side, scaled by a man standing in the garden. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { balcony, boxOn, box, face, frame, gable, irimoya, opening, pent, pick, quad4, rgb, sideOf, skirt, steps, stones, storey, style, tint } from './keep.mjs';

export const surfaces = {
  stone: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.95 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.88 },
  under: { slot: 'wall', graph: 'plaster_lime', roughness: 0.88 }, // ceilings over the open air, seen from below only
  boards: { slot: 'trim', graph: 'wood_plain', roughness: 0.85 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.8 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.72 },
  rows: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.72 }, // the round tiles on it, hollow underneath
  paint: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.5 },
};

const WHITE = rgb('f0efea'),
  BLACK = rgb('3a3637'),
  BATTEN = rgb('47423f'),
  RED = rgb('d3202a'),
  BROWN = rgb('7a4a3b'),
  DOOR = rgb('b06a35'),
  DARK = rgb('1d1c1d'),
  GOLD = rgb('c79a45');
const ROOF = { rowSlot: 'rows', tile: rgb('666663'), rib: rgb('979690'), ridge: rgb('53534f'), ridgeTop: rgb('73736e'), edge: rgb('3b3b3a'), dot: rgb('8b8b86') };
const st = style({ ...ROOF, wall: ['plaster', WHITE], boardUnder: ['under', rgb('d9d6cb')], boards: ['boards', BLACK], batten: ['boards', BATTEN], bar: ['boards', rgb('2a292c')] });
/** The lookout: white panels between red-brown timbers. */
const top = style({
  ...ROOF,
  dot: rgb('a39468'),
  wall: ['plaster', WHITE],
  boards: ['wood', BROWN],
  fascia: ['wood', rgb('673f34')],
  soffit: ['wood', rgb('6a4539')],
  rafter: ['wood', rgb('7e5344')],
  board: ['wood', rgb('804c3d')],
  boardUnder: ['wood', rgb('5b3a30')],
  face: ['wood', rgb('6d4030')],
  faceMean: rgb('87523f'),
  pendant: ['wood', rgb('8d4b38')],
  bar: ['wood', BROWN],
  fish: ['paint', GOLD],
});

const f = frame();
const TOP = 5.7,
  W1 = [7.19, 6.52],
  W2 = [7.1, 6.57],
  LOOK = [2.66, 3.5],
  FLOOR = 16.38;

function base(out, detail) {
  const tones = [rgb('c6b08e'), rgb('baa588'), rgb('ccb999'), rgb('b3a28a'), rgb('c3a888'), rgb('b5a994')],
    grey = [rgb('8e877a'), rgb('857e71'), rgb('989182'), rgb('898274'), rgb('9c9484')];
  const look = { tones, joint: rgb('5f574b'), quoin: rgb('c6aa86'), size: 0.86, y0: -3, y1: TOP, sweep: 1.25, rough: 0.5, foot: { to: 0.68, tones: grey } };
  const [X, Z] = [7.4, 6.7],
    B = 3.35;
  if (detail < 2) {
    stones(out, f, [[-X, Z], [X, Z], [X, -Z], [-X, -Z]], { ...look, batter: B }, detail);
    face(out, ['wood', rgb('6b4a35')], sideOf(f, 0), -2.3, 2.3, -0.6, 3.6, 8.62);
    if (detail) pent(out, sideOf(f, 0), { u0: -3, u1: 3, yE: 3.62, yT: 5.05, d0: 8.95, d1: 6.6 }, detail, st);
    return;
  }
  const deep = 5.35;
  stones(out, f, [[-X, Z], [-3, Z], [-3, deep], [3, deep], [3, Z], [X, Z], [X, -Z], [-X, -Z]], { ...look, batter: [B, 1.45, 0, 1.45, B, B, B, B], skip: [2] }, detail);
  // The way in: a pent roof before black boards, posts, brown boards and lattice doors, three steps.
  const F = sideOf(f, 0),
    wood = ['wood', rgb('7a5238')],
    post = ['wood', rgb('5b4031')];
  face(out, st.boards, F, -3.05, 3.05, 4.6, TOP + 0.05, Z - 0.04);
  boxOn(out, st.batten, F, -3.05, 3.05, 5.32, 5.42, Z - 0.04, Z + 0.03, true);
  quad4(out, 'boards', F.P(-3, 4.6, deep), F.P(3, 4.6, deep), F.P(3, 4.6, Z), F.P(-3, 4.6, Z), DARK);
  pent(out, F, { u0: -3, u1: 3, yE: 3.72, yT: 5.0, d0: 8.35, d1: Z - 0.03, wall: 7.6, edge: 0.14, band: 0.18, rafters: 0.62 }, detail, st);
  boxOn(out, ['plaster', WHITE], F, -2.75, 2.75, 3.3, 3.42, 7.5, 7.72, true);
  face(out, wood, F, -3, 3, -0.6, 4.6, deep + 0.02);
  // Boarded sides follow the slope of the stones.
  for (const s of [-1, 1]) {
    const p = (y, d, o = 0) => F.P(s * (3 - ((TOP - y) / TOP) * 0.83 - o), y, d),
      q = [p(0, deep, 0.06), p(0, 7.6, 0.06), p(3.4, 7.6, 0.06), p(3.4, deep, 0.06)];
    quad4(out, 'wood', ...(s > 0 ? q : q.reverse()), wood[1]);
    if (detail === 3) for (let y = 0.5; y < 3.3; y += 0.42) { const v = [p(y, deep, 0.075), p(y, 7.6, 0.075), p(y + 0.03, 7.6, 0.075), p(y + 0.03, deep, 0.075)]; quad4(out, 'wood', ...(s > 0 ? v : v.reverse()), DARK); }
    boxOn(out, post, F, s * 1.86 - 0.12, s * 1.86 + 0.12, 0.5, 3.3, 7.45, 7.69);
    boxOn(out, post, F, s * 1.5 - 0.1, s * 1.5 + 0.1, 0.8, 3.3, deep, deep + 0.22);
  }
  boxOn(out, post, F, -2.4, 2.4, 3.12, 3.32, deep, deep + 0.24, true);
  for (const [a, b] of [[-1.38, -0.03], [0.03, 1.38]]) {
    face(out, ['wood', DOOR], F, a, b, 0.85, 3.1, deep + 0.06);
    face(out, ['paint', DARK], F, a + 0.1, b - 0.1, 1.95, 3.0, deep + 0.075);
    const n = pick(detail, 0, 0, 4, 9);
    for (let i = 0; i < n; i++) { const u = a + 0.1 + ((b - a - 0.2) * (i + 0.5)) / n; face(out, ['wood', DOOR], F, u - 0.035, u + 0.035, 1.95, 3.0, deep + 0.1); }
    if (detail === 3) for (const y of [2.2, 2.45, 2.72]) face(out, ['wood', DOOR], F, a + 0.1, b - 0.1, y - 0.03, y + 0.03, deep + 0.11);
  }
  const step = ['stone', rgb('a89f8e')];
  box(out, step, f, [-2.4, -1, deep], [2.4, 0.8, 8.1]);
  steps(out, step, F, -2.35, 2.35, 8.1, 0.8, 9.1, 0, 3, detail, { foot: 1 });
}

const prop = (u, y = 7.06, w = 0.75, h = 1.1) => ({ u, y, w, h, kind: 'prop', bars: 3, open: 0.62, reach: 0.42, leaf: ['boards', rgb('4e494a')], bar: ['plaster', rgb('8d8c88')] });
const hole = (u, y) => ({ u, y, w: 0.2, h: 0.42, kind: 'hole', reveal: ['boards', BATTEN] });

/** A run of close bars before the dark, some panes with pale bars and the others with black ones. */
function bars(out, F, [a, b, y0, y1], d, n, pale, detail) {
  const w = (b - a) / n,
    m = pick(detail, 0, 0, 3, 4),
    r = pick(detail, 0, 0, 0.075, 0.055);
  face(out, ['paint', rgb('232326')], F, a, b, y0, y1, d + 0.02);
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const c = a + i * w + (w * (j + 0.5)) / m;
      face(out, ['boards', pale(i) ? rgb('97a3ad') : rgb('46434a')], F, c - r, c + r, y0, y1, d + 0.06);
    }
}

/** The long barred window before the first storey, under its own narrow roof. */
function longWindow(out, F, detail) {
  const [a, b, y0, y1, d] = [-3.98, 4.02, 6.78, 8.16, 7.03];
  boxOn(out, st.boards, F, a - 0.12, b + 0.12, y0 - 0.14, 8.35, W1[1], d, true);
  pent(out, F, { u0: a - 0.32, u1: b + 0.32, yE: 8.46, yT: 9.08, d0: 7.78, d1: 6.55, wall: d - 0.02, edge: 0.12, band: 0.12, rafters: 0.56 }, detail, st);
  if (!detail) return;
  if (detail === 1) return void face(out, ['paint', rgb('55575b')], F, a, b, y0, y1, d + 0.03);
  bars(out, F, [a, b, y0, y1], d, 9, (i) => i % 2 === 1, detail);
  for (const y of [y0 - 0.1, y1]) boxOn(out, st.batten, F, a - 0.06, b + 0.06, y, y + 0.1, d, d + 0.09, true);
}

/** A boarded bay at the end of the keep, hanging a little over the stone on beam ends, with a gable of its own. */
function sideBay(out, s, detail) {
  const Z = 0.3, // its middle, toward the front of the keep's own middle
    walls = [3, 3.7],
    [low, eaves] = [6.12, 8.35],
    g = frame(s * 5, Z, 0, 0),
    k = s > 0 ? 1 : 3,
    F = sideOf(g, k);
  storey(out, g, { walls, y0: low, y1: eaves + 0.02, sides: [0, 2, k], skirtTop: eaves }, detail, st);
  const foot = (y, m) => [[2, y, -walls[1] - m], [5 + walls[0] + m, y, -walls[1] - m], [5 + walls[0] + m, y, walls[1] + m], [2, y, walls[1] + m]].map(([x, h, z]) => f.p(s * x, h, z + Z));
  const q = foot(low, 0.09);
  quad4(out, 'boards', ...(s > 0 ? q : q.reverse()), DARK);
  if (detail > 1) for (const z of [-3.6, -1.8, 0, 1.8, 3.6]) boxOn(out, st.batten, F, z - 0.13, z + 0.13, low - 0.26, low, 1.6, walls[0] + 0.22, true);
  if (detail) {
    // One barred window along the whole bay, every other pane with pale bars, over a ledge.
    const d = walls[0] + 0.09,
      box4 = [-3.5, 3.5, 7.15, 7.98];
    if (detail === 1) face(out, ['paint', rgb('404145')], F, ...box4, d + 0.03);
    else {
      bars(out, F, box4, d, 8, (i) => i % 2 === (s > 0 ? 1 : 0), detail);
      boxOn(out, st.batten, F, -3.68, 3.68, 7.0, 7.15, d, d + 0.14, true);
      boxOn(out, st.batten, F, -3.82, 3.82, low, low + 0.14, d, d + 0.12, true);
    }
  }
  irimoya(out, g, { eave: [walls[0] + 0.92, walls[1] + 0.95], wall: walls, yE: eaves, yR: 10.6, gable: [2.92, 3.4], verge: 0.42, lift: 0.28, sag: 0.2, under: 0.12, edge: 0.15, band: 0.16, sides: [0, 2, k], only: [k], ends: { boardHeight: 0.28, pendant: 0.5 }, ridge: { high: 0.3, wide: 0.32, fish: 0 } }, detail, st);
}

function hall(out, detail) {
  const o1 = [prop(-4.93), prop(5.02), hole(-6.43, 7.25), hole(6.43, 7.25)];
  storey(out, f, { walls: W1, y0: TOP - 0.02, y1: 9.62, skirtTop: 8.28, openings: [o1, [prop(-5.3), prop(5.1)], o1, [prop(5.3), prop(-5.1)]] }, detail, st);
  for (const k of [0, 2]) longWindow(out, sideOf(f, k), detail);
  for (const s of [-1, 1]) sideBay(out, s, detail);
  skirt(out, f, { eave: [W1[0] + 1.33, W1[1] + 1.33], wall: W1, top: W2, yE: 9.72, yT: 10.3, lift: 0.3, sag: 0.1, under: 0.1, edge: 0.15, band: 0.17 }, detail, st);
  const o2 = [-4.98, -2.65, 2.65, 4.98].map((u) => prop(u, 10.36, 0.8, 0.92)),
    ends = [-4.2, -1.4, 1.4, 4.2].map((u) => prop(u, 10.36, 0.8, 0.92));
  storey(out, f, { walls: W2, y0: 10.2, y1: 12.1, skirtTop: 11.52, openings: [o2, ends, o2, ends] }, detail, st);
  if (detail > 1)
    // White beam ends that carry the eaves.
    for (const [w, y] of [[W1, 9.3], [W2, 11.78]]) for (let k = 0; k < 4; k++) {
      const F = sideOf(f, k),
        [a, d] = k % 2 ? [w[1], w[0]] : [w[0], w[1]];
      for (let i = 0; i <= 6; i++) { const u = -a + 0.16 + ((2 * a - 0.32) * i) / 6; if (detail === 3 || i % 2 === 0) boxOn(out, st.wall, F, u - 0.1, u + 0.1, y - 0.12, y + 0.1, d, d + 0.75, true); }
    }
  // The great roof, its ridge from north to south, and the white gables before and behind.
  irimoya(out, f, { eave: [W2[0] + 1.26, W2[1] + 1.26], wall: W2, yE: 12.2, yR: 16.6, gable: [4.7, 5.3], verge: 0.5, lift: 0.36, sag: 0.24, under: 0.1, edge: 0.16, band: 0.18, ends: { boardHeight: 0.4, pendant: 0.8 }, ridge: { high: 0.42, wide: 0.42, fish: 0 } }, detail, st);
  // A barred window in each gable: seven openings before and behind, six in the wider gables at the ends.
  const barred = (F, n, h, y0, y1, d) => {
    if (detail) face(out, detail > 1 ? st.dark : ['paint', rgb('6a6a6a')], F, -h, h, y0, y1, d + 0.03);
    if (detail < 2) return;
    for (let i = 0; i <= n; i++) { const u = -h + (2 * h * i) / n, w = i % n ? 0.075 : 0.14; boxOn(out, st.wall, F, u - w, u + w, y0 - 0.12, y1 + 0.02, d, d + 0.12); }
    for (const y of [y0 - 0.12, y1]) boxOn(out, st.wall, F, -h - 0.14, h + 0.14, y, y + 0.13, d, d + 0.16, true);
  };
  for (const k of [1, 3]) barred(sideOf(f, k), 6, 0.94, 14.05, 14.95, 4.7);
  for (const k of [0, 2]) {
    const F = sideOf(f, k);
    gable(out, F, { half: 3.95, y0: 13.72, yR: 16.42, back: 2.5, wall: 4.78, over: 1.5, base: 13.2, boardHeight: 0.42, pendant: 0.75, sag: 0.3, flare: 0.16 }, detail, st);
    barred(F, 7, 1.06, 13.72, 14.72, 4.78);
    if (detail > 1) for (const s of [-1, 1]) {
      boxOn(out, st.wall, F, s * 1.88 - 0.36, s * 1.88 + 0.36, 13.66, 14.44, 4.78, 4.9, true);
      face(out, st.dark, F, s * 1.88 - 0.2, s * 1.88 + 0.2, 13.98, 14.24, 4.93);
      boxOn(out, st.wall, F, s * 2.55 - 0.08, s * 2.55 + 0.08, 13.3, 14.5, 4.78, 4.88);
    }
  }
}

function lookout(out, detail) {
  const [X, Z] = LOOK;
  storey(out, f, { walls: LOOK, y0: 13.6, y1: 18.95, openings: [] }, detail, top);
  balcony(out, f, { walls: LOOK, out: 1.18, y: FLOOR, rail: 0.62, thick: 0.29, posts: 1.1, look: ['paint', RED], floor: ['plaster', WHITE], joists: false }, detail, top);
  if (!detail) return;
  for (let k = 0; k < 4; k++) {
    const F = sideOf(f, k),
      [w, d] = k % 2 ? [Z, X] : [X, Z],
      P = ['wood', BROWN];
    // A door in the middle and a bell-shaped window at each side.
    face(out, ['wood', rgb('8f4a30')], F, -0.8, 0.8, FLOOR, 18.2, d + 0.04);
    if (detail > 1) {
      face(out, st.dark, F, 0.04, 0.72, FLOOR + 0.1, 18.1, d + 0.06);
      for (const u of [-w + 0.09, -0.92, 0.92, w - 0.09]) boxOn(out, P, F, u - 0.1, u + 0.1, FLOOR, 18.85, d, d + 0.1);
      for (const [y, h] of [[18.2, 0.16], [17.98, 0.1], [18.72, 0.16]]) boxOn(out, P, F, h === 0.1 ? -w : -w, w, y, y + h, d, d + 0.08, true);
    }
    const u = k % 2 ? 2.0 : 1.78;
    for (const s of [-1, 1]) {
      if (detail === 1) { face(out, ['paint', rgb('4a4a4c')], F, s * u - 0.36, s * u + 0.36, 17.2, 18.0, d + 0.04); continue; }
      opening(out, F, d, { u: s * u, y: 17.1, w: 0.86, h: 0.96, kind: 'kato', frame: ['boards', rgb('2e2d30')], grid: ['boards', rgb('2e2d30')], pane: ['plaster', rgb('a9adb0')] }, detail, top);
    }
    if (detail < 2) continue;
    // White corbels in two tiers under the balcony, and the thin wire above its railing.
    for (const e of [-w + 0.25, w - 0.25, ...(detail === 3 ? [0] : [])]) {
      boxOn(out, st.wall, F, e - 0.17, e + 0.17, FLOOR - 0.68, FLOOR - 0.28, d, d + 1.02, true);
      boxOn(out, st.wall, F, e - 0.17, e + 0.17, FLOOR - 1.05, FLOOR - 0.66, d, d + 0.55, true);
    }
    const [m, o] = [w + 1.08, d + 1.08];
    const wire = ['paint', rgb('3a2d2c')];
    boxOn(out, wire, F, -m, m, FLOOR + 0.98, FLOOR + 1.02, o - 0.02, o + 0.02, true);
    if (detail === 3) {
      const n = Math.round(m / 0.7);
      for (let i = 0; i <= n; i++) { const c = -m + (2 * m * i) / n; boxOn(out, wire, F, c - 0.02, c + 0.02, FLOOR + 0.6, FLOOR + 1.0, o - 0.02, o + 0.02); }
    }
  }
}

function crown(out, detail) {
  const t = frame(0, 0, 0, 1),
    E = [LOOK[1] + 1.57, LOOK[0] + 1.57],
    yE = 18.98;
  irimoya(out, t, { eave: E, wall: [LOOK[1], LOOK[0]], yE, yR: 21.5, gable: [3.3, 2.5], verge: 0.68, lift: 0.42, sag: 0.34, under: 0.12, edge: 0.15, band: 0.13, rafters: 0.36, ends: { lattice: ['wood', rgb('9b6c5a')], boardHeight: 0.24, pendant: 0.5 }, ridge: { high: 0.4, wide: 0.36, fish: 0.95 } }, detail, top);
  if (detail < 2) return;
  // The rafters end in white.
  for (let k = 0; k < 4; k++) {
    const F = sideOf(t, k),
      [w, d] = k % 2 ? [E[1], E[0]] : [E[0], E[1]],
      n = Math.round((2 * w) / (detail === 3 ? 0.36 : 0.72));
    for (let i = 1; i < n; i++) {
      const u = -w + (2 * w * i) / n,
        y = yE - 0.36 + 0.42 * Math.pow(Math.abs(u / w), 5);
      face(out, ['plaster', WHITE], F, u - 0.06, u + 0.06, y - 0.06, y + 0.06, d - 0.03);
    }
  }
}

function build(out, detail) {
  base(out, detail);
  hall(out, detail);
  lookout(out, detail);
  crown(out, detail);
}

const wrap = (detail, maxTriangles) => layered(outward((out) => build(out, detail), { maxTriangles, ground: ['under', 'rows'] }), { over: ['stone', 'under', 'plaster', 'boards', 'wood', 'paint', 'tile', 'rows'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
