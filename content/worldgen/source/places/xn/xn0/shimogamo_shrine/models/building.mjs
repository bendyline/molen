/**
 * Shimogamo Shrine (Kamomioya Jinja), Kyoto: the court of the shrine as it stands since the rebuilding of
 * 1629. The vermilion torii and rail fences on the forest approach, the two-storeyed vermilion tower gate with
 * its corridors, the open dance stage and the hall that bridges the stream, the middle gate and the court of
 * the seven small zodiac shrines, the hall of offerings, and behind it the two main sanctuaries of 1863 side
 * by side under long flowing roofs. West of them the three shrines of Mitsui, east the arched vermilion bridge
 * and the little shrine over the Mitarashi spring.
 *
 * Frame (footprint.json): origin in the middle of the white gravel court, the front faces +Z, south; Y = 0 is
 * the court. Plans follow the mapped roofs; the tower gate's 13 m are published, other heights are estimates
 * from the photographs and the plans. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { kit } from './halls.mjs';
import { hall, paperLantern, pickets, railFence, sanctuary, stage, stoneLantern } from './precinct.mjs';
import { around, box, flat, frame, irimoya, lathe, myojin, pick, post, quad, railing, rgb, sectionRoof, side, slab, waveSection } from './wa.mjs';

export const surfaces = {
  bark: { slot: 'roof', graph: 'shingle_cedar', roughness: 0.95 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.6 },
  wood: { slot: 'wall', graph: 'wood_plain', roughness: 0.85 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.93 },
  rubble: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.95 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.6 },
};

const RED = rgb('d3431f'),
  DEEP = rgb('a9321d'),
  WHITE = rgb('efe9dd'),
  GREEN = rgb('3b6b5c'),
  BARK = rgb('786a61'),
  EDGE = rgb('6d4a36'),
  TILE = rgb('7d7f7f'),
  CAP = rgb('63676a'),
  TIMBER = rgb('54402f'),
  DARK = rgb('36291f'),
  FLOOR = rgb('8a7763'),
  GREY = rgb('8d857a'),
  REED = rgb('a8683a'),
  VALANCE = rgb('b03a30'),
  TEAL = rgb('8fb8a6'),
  STONE = rgb('b3ada0'),
  PAVE = rgb('c9c4b7'),
  GRAVEL = rgb('dcd8cd'),
  WATER = rgb('3c4a42'),
  GOLD = rgb('c79a3a'),
  EAST = -0.9, // the ground east of the court, beside the stream
  SPRING = -2.1, // the ground of the Mitarashi spring
  SOUTH = -0.6; // the approach

const common = { farWall: rgb('8d8275'), roof: ['bark', BARK, EDGE, EDGE], ridge: [TILE, CAP, rgb('a5a7a5')], crest: { slot: 'tile' }, stone: ['stone', STONE, PAVE] };
/** Vermilion timber and white plaster. */
const R = kit({ ...common, post: ['paint', RED], wall: ['plaster', WHITE], under: ['paint', DEEP, RED], dark: ['paint', GREEN], door: ['paint', DEEP], bars: rgb('5d8a7a') });
/** Dark unpainted timber, white plaster above the shutters, laths in the gables. */
const D = kit({ ...common, gable: ['wood', DARK], grille: ['wood', rgb('86583a')], post: ['wood', TIMBER], wall: ['plaster', WHITE], under: ['wood', TIMBER, rgb('8d7257')], dark: ['wood', DARK], door: ['wood', rgb('45352a')], bars: rgb('6b5442') });
/** The sanctuaries: lighter cypress, board walls. */
const C = kit({ ...common, post: ['wood', rgb('7a5f47')], wall: ['wood', rgb('6b523d')], under: ['wood', rgb('6e553f'), rgb('b69a78')], dark: ['wood', DARK], door: ['wood', rgb('4a382b')], bars: rgb('8d7257') });
/** Low modern roofs of pale ribbed metal over the counters in front of the middle gate. */
const P = kit({ ...common, roof: ['paint', rgb('a9a8a4'), rgb('77736e'), rgb('77736e')], post: ['wood', TIMBER], wall: ['plaster', WHITE], under: ['wood', TIMBER, TIMBER], dark: ['wood', DARK], door: ['wood', TIMBER], bars: TIMBER, crest: { slot: 'paint' } });

/**
 * The tower gate: three bays between round posts, the middle one open, white curtains under the beam, a balcony, a low
 * upper storey behind its railing and a deep belt of brackets under one great roof.
 */
function romon(out, detail) {
  const f = frame(0.3, 27.6, 0),
    X = 3.8,
    I = 1.75,
    Z = 2.7,
    F = 0.28,
    T = 4.14,
    x = 3.7,
    z = 2.42;
  if (!detail) {
    for (const s of [-1, 1]) box(out, 'plaster', f, [s * 2.8 - 1.1, -1.4, -Z], [s * 2.8 + 1.1, 5.2, Z], RED, { top: false });
    box(out, 'plaster', f, [-4.4, 4.6, -2.9], [4.4, 8.1, 2.9], rgb('cf5a3c'), { bottom: true, top: false });
    return R.far(out, f, 7.15, 5.55, 5.6, 7.7, 8, 12.6, 4.1, 2.3, rgb('cf5a3c'));
  }
  R.base(out, f, 5, 3.9, -1.4, F);
  const n = pick(detail, 0, 5, 8, 14);
  for (const px of [-X, -I, I, X]) for (const pz of detail > 1 ? [-Z, 0, Z] : [-Z, Z]) post(out, 'paint', f, px, pz, F - 0.05, T + 0.1, 0.23, n, RED);
  for (const pz of detail > 1 ? [-Z, 0, Z] : [Z, -Z]) {
    const S = side(f, [-X, pz], [X, pz]);
    slab(out, 'paint', S, 0, 2 * X, T - 0.32, T, -0.13, 0.13, RED);
    if (!pz) {
      // The wall of the doors: a lintel over all three bays and white boards above it.
      slab(out, 'paint', S, 0, 2 * X, 2.62, 2.84, -0.13, 0.13, RED);
      box(out, 'plaster', f, [-X, 2.8, -0.04], [X, T - 0.3, 0.04], WHITE, { top: false });
    } else for (const [a, b] of [[0.26, X - I - 0.26], [X - I + 0.26, X + I - 0.26], [X + I + 0.26, 2 * X - 0.26]]) {
      // Curtains with dark bands.
      const m = Math.round((b - a) / 0.85);
      for (const W of [S, side(f, [X, pz], [-X, pz])]) {
        const u = W === S ? [a, b] : [2 * X - b, 2 * X - a];
        flat(out, 'plaster', W, ...u, 2.82, T - 0.3, 0.03, WHITE);
        if (detail === 3) for (let i = 1; i < m; i++) flat(out, 'paint', W, u[0] + ((u[1] - u[0]) * i) / m - 0.035, u[0] + ((u[1] - u[0]) * i) / m + 0.035, 2.82, T - 0.3, 0.045, rgb('3a2c48'));
      }
    }
  }
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-X, -I] : [I, X];
    box(out, 'plaster', f, [s * X - 0.08, F, -Z], [s * X + 0.08, T, Z], WHITE, { top: false });
    if (detail > 1) for (const y of [F, 1.25, 2.6]) box(out, 'paint', f, [s * X - 0.15, y, -Z], [s * X + 0.15, y + 0.24, Z], RED, { bottom: true });
    const S = side(f, [a, 0], [b, 0]);
    if (detail === 1) box(out, 'paint', f, [a, F, -0.05], [b, 2.3, 0.05], RED);
    else {
      // Lattice screens in the end bays and the open leaves of the doors.
      const m = detail === 3 ? 7 : 4;
      for (const y of [F + 0.05, 0.85, 1.4, 2.05]) slab(out, 'paint', S, 0, b - a, y, y + 0.12, -0.06, 0.06, RED, { ends: false });
      for (let i = 1; i < m; i++) slab(out, 'paint', S, ((b - a) * i) / m - 0.045, ((b - a) * i) / m + 0.045, F, 2.15, -0.045, 0.045, RED, { top: false, bottom: false });
      box(out, 'paint', f, [s * (I - 0.1) - 0.05, F, -1.75], [s * (I - 0.1) + 0.05, 2.62, -0.1], DEEP);
    }
  }
  box(out, 'paint', f, [-X, T - 0.02, -Z], [X, T + 0.12, Z], DEEP, { bottom: true });
  box(out, 'plaster', f, [-X + 0.05, T, -Z + 0.05], [X - 0.05, 5.1, Z - 0.05], WHITE, { top: false });
  R.arms(out, f, X, Z, T + 0.06, 5.02, 1, detail, { step: 1.27 });
  // The balcony all round and its railing.
  box(out, 'paint', f, [-5.02, 5, -3.75], [5.02, 5.24, 3.75], DEEP, { bottom: true });
  if (detail > 1) for (const S of around(f, 5.02, 3.75)) flat(out, 'plaster', S, 0, S.length, 5.12, 5.2, 0.02, WHITE);
  const r = [4.9, 3.62];
  railing(out, f, detail > 1 ? [[-r[0], r[1]], [r[0], r[1]], [r[0], -r[1]], [-r[0], -r[1]], [-r[0], r[1]]] : [[-r[0], r[1]], [r[0], r[1]]], 5.24, detail, { color: RED, slot: 'paint', h: 0.54, caps: false, gap: 1.25 });
  R.walls(out, f, x, z, 5.22, 6.72, 8.6, 3, 2, [(i) => (i === 1 ? 'door' : 'window'), 'beams', (i) => (i === 1 ? 'door' : 'window'), 'beams'], detail, { width: 0.32 });
  // Two steps of brackets; the upper one stands before a red board.
  box(out, 'paint', f, [-x - 0.05, 7.32, -z - 0.05], [x + 0.05, 9, z + 0.05], DEEP, { top: false });
  R.arms(out, f, x, z, 6.72, 7.4, 0.8, detail, { step: 1.23 });
  R.arms(out, f, x, z, 7.32, 8.1, 1.45, detail, { step: 2.46, strut: false });
  irimoya(out, 'bark', f, { hx: 7.15, hz: 5.55, yE: 8.29, yR: 12, gx: 5.4, gable: 0.68, sag: 0.32, lift: 0.7, verge: 0.45 }, detail, R.look([x + 0.1, z + 0.1, 0.6], { thick: 0.38, rafters: 0.34, face: ['paint', DEEP], board: DEEP, ornament: GOLD }));
  R.top(out, f, 5.8, 11.95, 0.5, 0.5, detail);
}

/** The middle gate: a four-legged gate of dark timber under a gabled roof, a white curtain in its opening. */
function chumon(out, detail) {
  const f = frame(2.65, -13.1, 0),
    P0 = 2.2;
  if (!detail) return D.far(out, f, 4.2, 3.9, 4.1, -1.4, 4.1, 6.9, 3.3, 1.8, rgb('8d8275'));
  D.base(out, f, 3.9, 2.9, -1.4, 0.25);
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-3.6, -P0] : [P0, 3.6];
    box(out, 'plaster', f, [a, 2.3, -0.1], [b, 4.5, 0.1], WHITE, { top: false });
    box(out, 'wood', f, [a, 0.2, -0.12], [b, 2.35, 0.12], DARK, { top: false });
    post(out, 'wood', f, s * P0, 0, 0.2, 4.7, 0.28, pick(detail, 0, 4, 6, 10), TIMBER);
    post(out, 'wood', f, s * 3.55, 0, 0.2, 4.7, 0.16, 4, TIMBER);
    for (const z of [-2.1, 2.1]) post(out, 'wood', f, s * P0, z, 0.2, 4.2, 0.2, 4, TIMBER);
    if (detail > 1) {
      for (const y of [0.25, 1.3, 2.3]) box(out, 'wood', f, [a, y, -0.17], [b, y + 0.18, 0.17], TIMBER, { bottom: true });
      box(out, 'wood', f, [s * (P0 - 0.12) - 0.05, 0.25, -2], [s * (P0 - 0.12) + 0.05, 3.3, -0.1], rgb('45352a'));
      box(out, 'wood', f, [s * P0 - 0.1, 3.4, -2.3], [s * P0 + 0.1, 3.75, 2.3], TIMBER, { bottom: true });
    }
  }
  box(out, 'wood', f, [-3.6, 3.4, -0.18], [3.6, 3.85, 0.18], TIMBER, { bottom: true });
  for (const z of [-2.1, 2.1]) box(out, 'wood', f, [-2.8, 3.8, z - 0.13], [2.8, 4.15, z + 0.13], TIMBER, { bottom: true });
  if (detail > 1) for (const s of [1, -1]) flat(out, 'plaster', side(f, [-s * 1.9, 0.2 * s], [s * 1.9, 0.2 * s]), 0, 3.8, 2.45, 3.42, 0, WHITE);
  irimoya(out, 'bark', f, { hx: 4.25, hz: 3.9, yE: 4.3, yR: 6.65, gx: 4, gable: 1, sag: 0.3, lift: 0.2, verge: 0.25 }, detail, D.look([3.4, 2.3, 0.35, 4.15], { thick: 0.42, rafters: 0.45, ornament: GOLD }));
  D.top(out, f, 4.15, 6.6, 0.42, 0.45, detail);
}

const lattice = (i) => (i % 3 === 1 ? 'door' : 'shutter');
// Closed halls: the plans follow the mapped roofs.
const HALLS = [
  // The hall of sacred robes, west of the dance stage, its long front to the court.
  [D, { at: [-21.9, 3.95], dir: [1, 0], hx: 7.05, hz: 5.9, X: 5.3, Z: 4.1, F: 0.75, T: 3.8, yE: 4.2, yR: 8.1, bays: [5, 4], kinds: [lattice, 'shutter', 'beams', 'shutter'], stairs: [[0, 1.2]] }],
  // The hall west of the middle gate.
  [D, { at: [-21.15, -14.6], hx: 6.95, hz: 4.3, X: 5.4, Z: 2.9, F: 0.5, T: 3.3, yE: 3.65, yR: 6.55, bays: [5, 3], kinds: [lattice, 'beams', 'beams', 'beams'] }],
  // The hall where offerings were prepared.
  [D, { at: [-48.05, -0.05], hx: 9.45, hz: 3.9, X: 8, Z: 2.6, F: 0.6, T: 3.25, yE: 3.6, yR: 6.25, bays: [7, 3], kinds: [lattice, 'beams', lattice, 'beams'] }],
  // The hall of offerings before the sanctuaries, open doors to the inner court.
  [D, { at: [1.9, -28.4], hx: 10.1, hz: 4.1, X: 8.7, Z: 2.75, F: 0.75, T: 3.8, yE: 4.2, yR: 7, bays: [7, 2], kinds: ['door', 'beams', 'door', 'beams'], stairs: [[0, 1.6]] }],
  [D, { at: [-13.6, -26.7], hx: 6.1, hz: 1.8, X: 5.7, Z: 1.05, F: 0.5, T: 2.7, yE: 2.95, yR: 4.2, gable: 1, gx: 5.9, bays: [5, 1], kinds: ['shutter', 'white', 'shutter', 'white'], thick: 0.32 }],
  // The halls at both sides of it.
  [D, { at: [-23.55, -30.1], dir: [1, 0], hx: 5.9, hz: 4.45, X: 4.6, Z: 3, F: 0.7, T: 3.35, yE: 3.7, yR: 6.7, bays: [4, 3], kinds: [lattice, 'beams', 'beams', 'beams'] }],
  [D, { at: [21.45, -28.9], dir: [-1, 0], hx: 6, hz: 5.15, X: 4.7, Z: 3.6, F: 0.7, T: 3.1, yE: 3.45, yR: 6.3, bays: [4, 3], kinds: [lattice, 'beams', 'beams', 'beams'] }],
  // The log storehouse behind.
  [C, { at: [-18.05, -47.9], hx: 4.05, hz: 4.1, X: 2.7, Z: 2.7, F: 1.2, T: 4, yE: 4.3, yR: 7, gx: 2.6, bays: [3, 3], kinds: ['beams', 'beams', 'beams', 'beams'] }],
  // The worship hall of Mitsui and its gate range.
  [D, { at: [-34.6, -23.35], hx: 3.7, hz: 3.05, X: 2.6, Z: 1.9, F: 0.5, T: 2.8, yE: 3.1, yR: 5.6, gx: 2.6, bays: [3, 2], kinds: ['shutter', 'shutter', 'shutter', 'shutter'], thick: 0.36 }],
  [P, { at: [-34.2, -16.05], hx: 5.4, hz: 1.75, X: 4.8, Z: 0.95, F: 0.3, T: 2.6, yE: 2.85, yR: 4.1, gable: 1, gx: 5.2, bays: [4, 1], kinds: ['beams', 'white', 'beams', 'white'], thick: 0.28 }],
  // The range north of the forecourt, and its porch.
  [D, { at: [-37.85, -12.1], hx: 9.5, hz: 1.7, X: 9, Z: 0.95, F: 0.4, T: 2.7, yE: 2.95, yR: 4.4, gable: 1, gx: 9.3, bays: [8, 1], kinds: ['shutter', 'white', 'white', 'white'], thick: 0.32 }],
  // Counters for amulets before the corridors, under low metal roofs.
  [P, { at: [-14.65, -7.45], hx: 8.05, hz: 2.25, X: 7.3, Z: 1.45, F: 0.15, T: 2.05, yE: 2.15, yR: 2.7, gable: 1, gx: 7.9, bays: [6, 1], kinds: [(i) => (i % 2 ? 'dark' : 'white'), 'white', 'white', 'white'], thick: 0.14, crest: [0.14, 0.24], look: { barge: 0.2 } }],
  [P, { at: [15.9, -7.6], hx: 2.95, hz: 2.45, X: 2.4, Z: 1.6, F: 0.15, T: 2.05, yE: 2.15, yR: 2.75, gable: 1, gx: 2.8, bays: [3, 1], kinds: [(i) => (i % 2 ? 'dark' : 'white'), 'white', 'white', 'white'], thick: 0.14, crest: [0.14, 0.24], look: { barge: 0.2 } }],
  [P, { at: [10, -8.25], hx: 3.1, hz: 1.5, X: 2.7, Z: 0.95, F: 0.1, T: 1.95, yE: 2, yR: 2.45, gable: 1, gx: 3, bays: [3, 1], kinds: ['dark', 'dark', 'dark', 'dark'], thick: 0.12, crest: [0.08, 0.2], look: { barge: 0.2 } }],
];
// Corridors: vermilion beside the tower gate, dark timber round the inner court, higher next to the middle gate.
const CORRIDORS = [
  [R, [-33, 27.7, -3.6, 32.3], { h: 2.95, rise: 1.05, eave: 1.05, front: 'window', back: 'panel', step: 1.85 }],
  [R, [4.2, 26.6, 35.5, 31.7], { h: 2.95, rise: 1.08, eave: 1.15, front: 'window', back: 'panel', step: 1.85 }],
  [D, [-8.1, -15, -1, -10.4], { h: 3, rise: 1.45, eave: 1, front: 'koshi', back: 'open', step: 2.2 }],
  [D, [6.3, -14.6, 11.1, -10], { h: 3, rise: 1.45, eave: 1, front: 'koshi', back: 'open', step: 2.2 }],
  [D, [-14.4, -14.8, -7.9, -10.6], { h: 2.5, rise: 0.9, eave: 0.9, front: 'koshi', back: 'open', step: 2.2 }],
  [D, [10.9, -14.4, 23.5, -10.2], { h: 2.5, rise: 0.9, eave: 0.9, front: 'koshi', back: 'open', step: 2.2 }],
  [D, [19.4, -23.2, 23.5, -12.2], { h: 2.5, rise: 0.9, eave: 0.9, front: 'koshi', back: 'open', step: 2.2 }],
];
// The two main sanctuaries, west and east, and the smaller shrines under the same kind of roof.
const MAIN = [[-3.75, 3.85], [8.45, 4.25]].map(([x, hx]) => ({ at: [x, -44.1], hx, back: 3.95, front: 7, X: hx - 1.1, z0: -2.4, z1: 1.7, porch: 4.9, F: 1.35, T: 4.5, yR: 8.4, yB: 5.1, yE: 3.95, thick: 0.5, rim: 0.85, posts: 4, plate: GOLD, floor: rgb('7d6650') }));
const MITSUI = [-39.65, -34.75, -30.05].map((x) => ({ at: [x, -36], hx: 2, back: 2, front: 3.2, X: 1.35, z0: -1.1, z1: 0.9, porch: 2.3, F: 0.85, T: 2.5, yR: 4.6, yB: 2.9, yE: 2.3, thick: 0.28, bays: 1, post: 0.18, crestH: 0.28, crestW: 0.28, railH: 0.4, floor: GREY }));
/** A small one-bay shrine; `dir` is the way it faces. */
const small = (x, z, dir, k = 1, y = 0) => ({ at: [x, z], dir, y, hx: 1.12 * k, back: 0.95 * k, front: 1.5 * k, X: 0.72 * k, z0: -0.5 * k, z1: 0.45 * k, porch: 1.1 * k, F: 0.75 * k, T: 1.62 * k, yR: 2.75 * k, yB: 1.85 * k, yE: 1.5 * k, thick: 0.17, bays: 1, post: 0.12, crestH: 0.18, crestW: 0.2, rail: false, steps: 0.4 * k, lift: 0.04, below: 1.2 });
// The seven zodiac shrines of the inner court, then three small shrines west of Mitsui's.
const ZODIAC = [[-12, -21, [1, 0]], [-12, -18.45, [1, 0]], [-12, -16.05, [1, 0]], [-1.35, -20.5, [0, 1]], [5.05, -20.4, [0, 1]], [15.15, -20.4, [-1, 0]], [15.15, -17.6, [-1, 0]]].map((a) => small(...a));
const WEST = [[-43.2, -27.9, [1, 0]], [-43.2, -24.8, [1, 0]], [-43.2, -22, [1, 0]]].map((a) => small(...a, 1.05));

/** The arched bridge: a grey bow on one pair of posts, vermilion railings that follow it. */
function archedBridge(out, detail) {
  const a = [25.2, -7.7],
    b = [31.5, -5.1],
    l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
    f = frame((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, EAST, [-t[1], t[0]]),
    L = l / 2 + 0.2,
    W = 1.05,
    n = pick(detail, 2, 3, 6, 14),
    y = (u) => 0.15 + 1.55 * (1 - Math.pow(Math.abs(u) / L, 2.1));
  const strip = (slot, z0, z1, h0, h1, color, underside = color) => {
    for (let i = 0; i < n; i++) {
      const u = -L + (2 * L * i) / n,
        v = -L + (2 * L * (i + 1)) / n;
      quad(out, slot, f, [u, y(u) + h1, z1], [v, y(v) + h1, z1], [v, y(v) + h1, z0], [u, y(u) + h1, z0], color);
      quad(out, slot, f, [u, y(u) + h0, z1], [v, y(v) + h0, z1], [v, y(v) + h1, z1], [u, y(u) + h1, z1], color);
      quad(out, slot, f, [v, y(v) + h0, z0], [u, y(u) + h0, z0], [u, y(u) + h1, z0], [v, y(v) + h1, z0], color);
      quad(out, slot, f, [u, y(u) + h0, z0], [v, y(v) + h0, z0], [v, y(v) + h0, z1], [u, y(u) + h0, z1], underside);
    }
  };
  strip('wood', -W, W, -0.58, 0, rgb('8f867b'), rgb('5d5349'));
  for (const s of [-1, 1]) {
    const z = s * (W - 0.08);
    strip('paint', z - 0.07, z + 0.07, 0.04, 0.22, RED);
    strip('paint', z - 0.07, z + 0.07, 0.9, 1.03, RED);
    if (detail > 1) strip('paint', z - 0.05, z + 0.05, 0.5, 0.62, RED);
    const m = detail === 3 ? 8 : detail === 2 ? 5 : 1;
    if (detail) for (let i = 0; i <= m; i++) {
      const u = (-L + (2 * L * i) / m) * 0.99,
        w = i === 0 || i === m ? 0.12 : 0.07;
      box(out, 'paint', f, [u - w, y(u) - 0.1, z - w], [u + w, y(u) + (w > 0.1 ? 1.24 : 0.92), z + w], RED);
    }
    if (detail > 1) {
      box(out, 'stone', f, [-0.17, -0.9, s * 0.84 - 0.17], [0.17, 1.2, s * 0.84 + 0.17], rgb('a59d92'), { top: false });
      // The white pattern along the bow, as a row of short strokes.
      if (detail === 3) for (let i = 0; i < 26; i++) {
        const u = -L * 0.93 + (2 * L * 0.93 * i) / 25,
          S = side(f, [-s * L, s * W], [s * L, s * W]);
        flat(out, 'paint', S, L + s * u - 0.05, L + s * u + 0.05, y(u) - 0.52, y(u) - 0.26, 0.02, WHITE);
      }
    }
  }
  for (const s of [-1, 1]) box(out, 'rubble', f, [s * (L + 0.1) - 0.5, -1.4, -1.4], [s * (L + 0.1) + 0.5, 0.14, 1.4], STONE);
}

/** The stream as a dark band between low stone banks, from the spring under the bridging hall and out by the corridor. */
function stream(out, detail) {
  const pts = [[38.9, -19.3], [34.8, -16.9], [29.6, -10], [26.6, 1.1], [26.3, 7.9], [26.4, 18.2], [27.8, 22.5], [33, 25]],
    f = frame(0, 0, EAST);
  if (!detail) return;
  for (const [w, y0, y1, slot, color] of [[1.75, -1.2, 0.12, 'rubble', STONE], [1.35, 0.1, 0.15, 'paint', WATER]]) {
    // Mitred at every bend.
    const edge = (s) => pts.map((p, i) => {
      const a = pts[Math.max(0, i - 1)],
        b = pts[Math.min(pts.length - 1, i + 1)],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return [p[0] - ((b[1] - a[1]) / l) * w * s, p[1] + ((b[0] - a[0]) / l) * w * s];
    });
    const P0 = edge(1),
      P1 = edge(-1);
    for (let i = 0; i + 1 < pts.length; i++) {
      quad(out, slot, f, [P0[i][0], y1, P0[i][1]], [P0[i + 1][0], y1, P0[i + 1][1]], [P1[i + 1][0], y1, P1[i + 1][1]], [P1[i][0], y1, P1[i][1]], color);
      if (slot === 'paint') continue;
      quad(out, slot, f, [P0[i][0], y0, P0[i][1]], [P0[i + 1][0], y0, P0[i + 1][1]], [P0[i + 1][0], y1, P0[i + 1][1]], [P0[i][0], y1, P0[i][1]], color);
      quad(out, slot, f, [P1[i + 1][0], y0, P1[i + 1][1]], [P1[i][0], y0, P1[i][1]], [P1[i][0], y1, P1[i][1]], [P1[i + 1][0], y1, P1[i + 1][1]], color);
    }
  }
}

/** The shrine of the Mitarashi spring: a wave-shaped gable, stone fences, a red-railed stone slab over the pond's edge. */
function spring(out, detail) {
  const c = [49.3, -24.1],
    n = [-0.915, 0.404],
    f = frame(c[0], c[1], SPRING, n), // +Z looks over the pond
    r = frame(...f.xz(0, -0.15), SPRING, [-n[1], n[0]]), // +X looks over the pond, for the roof
    C2 = kit({ ...common, post: ['wood', rgb('8a5f3f')], wall: ['wood', rgb('8a5f3f')], under: ['wood', rgb('70492f'), rgb('b08a63')], dark: ['wood', DARK], door: ['paint', RED], bars: RED });
  sectionRoof(out, 'bark', r, waveSection(2.26, 2.92, 0.86, detail, 0.08), 2.49, detail, { color: BARK, edge: EDGE, thick: 0.24, under: ['wood', rgb('70492f')], board: ['wood', rgb('8a4f30')], lift: 0 });
  C2.top(out, r, 2.35, 3.72, 0.34, 0.34, detail);
  C2.base(out, f, 1.9, 1.9, -1, 0.35);
  for (const s of [-1, 1]) for (const z of [-1.3, 1.3]) post(out, 'wood', f, s * 1.2, z * 1.2 - 0.1, 0.3, 2.9, 0.13, 4, rgb('8a5f3f'));
  // The sanctuary under the roof, a red lattice before it.
  box(out, 'stone', f, [-0.8, 0.3, -1.4], [0.8, 0.95, -0.1], rgb('a49c8d'), { top: false });
  box(out, 'wood', f, [-1, 0.9, -1.6], [1, 3.05, 0.1], rgb('6f4a32'), { bottom: true });
  if (detail) {
    flat(out, 'paint', side(f, [-1, 0.1], [1, 0.1]), 0, 2, 1.5, 2.1, 0.03, RED);
    for (const z of [-1.3, 1.3]) box(out, 'wood', f, [-1.75, 2.66, z * 1.2 - 0.2], [1.75, 2.88, z * 1.2], rgb('9a6238'), { bottom: true });
  }
  if (detail > 1) for (const s of [-1, 1]) {
    // White paper lanterns hang from the beam.
    const at = f.xz(s * 1.12, 1.95),
      m = detail === 3 ? 10 : 6;
    lathe(out, 'paint', at, [[SPRING + 1.68, 0.17, 0.17], [SPRING + 1.8, 0.27, 0.27], [SPRING + 2.28, 0.27, 0.27], [SPRING + 2.42, 0.17, 0.17]], m, WHITE);
    lathe(out, 'paint', at, [[SPRING + 2.41, 0.18, 0.18], [SPRING + 2.5, 0.16, 0.16], [SPRING + 2.52, 0.03, 0.03], [SPRING + 2.9, 0.03, 0.03]], 4, rgb('3a3330'));
  }
  // The stone fence, lower in front, with the red gate in its middle.
  const G = rgb('bdb6a6');
  const stoneFence = (a, b, y, h) => {
    const S = side(f, a, b),
      m = Math.max(1, Math.round(S.length / 0.42));
    slab(out, 'stone', S, -0.12, S.length + 0.12, y + h - 0.2, y + h, -0.14, 0.14, G);
    if (detail < 2) return slab(out, 'stone', S, 0, S.length, y, y + h - 0.2, -0.05, 0.05, G);
    slab(out, 'stone', S, 0, S.length, y + h * 0.42, y + h * 0.42 + 0.14, -0.06, 0.06, G, { ends: false });
    for (let i = 0; i <= m; i++) slab(out, 'stone', S, (S.length * i) / m - 0.09, (S.length * i) / m + 0.09, y - 0.3, y + h - 0.15, -0.09, 0.09, G, { top: false, bottom: false });
  };
  if (detail) {
    for (const s of [-1, 1]) {
      const p = (x, z) => [s * x, z],
        run = (a, b, y, h) => (s > 0 ? stoneFence(a, b, y, h) : stoneFence(b, a, y, h));
      run(p(1.35, 2.35), p(2.45, 2.35), 0.05, 1.17);
      run(p(2.55, 2.35), p(4.34, 2.35), 0.05, 2.25);
      if (detail > 1) run(p(4.34, 2.3), p(4.34, -2.85), 1, 1.3);
      // Rubble below, vermilion pickets beyond.
      box(out, 'rubble', f, [Math.min(s * 3, s * 8), -0.9, 1.9], [Math.max(s * 3, s * 8), 0.98, 2.52], rgb('b8ad9b'));
      pickets(out, f, p(s > 0 ? 4.5 : 7.9, 2.1), p(s > 0 ? 7.9 : 4.5, 2.1), 0.96, 0.9, RED, rgb('2f2a27'), detail);
    }
    for (const y of detail > 1 ? [0.14, 0.38, 0.72] : [0.14, 0.72]) slab(out, 'paint', side(f, [-1.23, 2.35], [1.23, 2.35]), 0, 2.46, y, y + 0.12, -0.04, 0.04, RED);
    if (detail > 1) for (let i = 0; i <= 10; i++) slab(out, 'paint', side(f, [-1.23, 2.35], [1.23, 2.35]), 0.246 * i - 0.03, 0.246 * i + 0.03, 0.08, i % 10 ? 0.84 : 1.05, -0.03, 0.03, RED);
  }
  // The slab bridge and its one red railing on the side of the pond.
  box(out, 'stone', f, [-3, -0.3, 2.2], [4.3, 0.08, 5.8], rgb('c4bcae'), { bottom: true });
  for (const x of [-0.05, 1.8]) box(out, 'stone', f, [x - 0.3, -1, 3.6], [x + 0.3, -0.28, 5.75], STONE, { top: false });
  if (detail) railFence(out, f, [[-2.5, 5.54], [3.5, 5.54]], 0.08, 0.77, [0.94, 0.5], RED, detail, { gap: 1.2 });
  // The pond, paved with pebbles at its edge.
  const g = frame(0, 0, SPRING),
    pond = (k, y, slot, color) => {
      const o = [42.85, -20.9],
        q = [[38.8, -22], [40.9, -17.2], [46.9, -19.8], [44.8, -24.6]].map(([x, z]) => [o[0] + (x - o[0]) * k, y, o[1] + (z - o[1]) * k]);
      quad(out, slot, g, ...q, color);
    };
  pond(1.12, 0.03, 'rubble', rgb('cfc6b2'));
  pond(0.88, 0.07, 'paint', WATER);
  if (detail) {
    // Broad steps go up from the slab's two ends.
    const X1 = [f.xz(1, 0)[0] - f.xz(0, 0)[0], f.xz(1, 0)[1] - f.xz(0, 0)[1]];
    D.stairs(out, ...f.xz(-5.2, 4.7), SPRING, X1, 2.3, 1.15, 2.2, 8, detail);
    D.stairs(out, ...f.xz(6.9, 4.7), SPRING, [-X1[0], -X1[1]], 2.3, 1, 2.6, 6, detail);
  }
  // The white striped wall under a tiled coping behind.
  const w = frame(0, 0, EAST),
    S = side(w, [55.4, -17.1], [48.8, -34.1]);
  slab(out, 'plaster', S, 0, S.length, -1.9, 2.2, -0.2, 0.2, WHITE, { bottom: false, top: false });
  if (detail === 3) for (let i = 0; i < 14; i++) flat(out, 'paint', side(w, [48.8, -34.1], [55.4, -17.1]), 0, S.length, 0.3 + i * 0.13, 0.325 + i * 0.13, 0.23, rgb('8d8578'));
  for (const s of [1, -1]) {
    const q = [S.q(-0.2, 2.2, s * 0.5), S.q(S.length + 0.2, 2.2, s * 0.5), S.q(S.length + 0.2, 2.7, 0), S.q(-0.2, 2.7, 0)],
      e = [S.q(-0.2, 2.15, 0), S.q(S.length + 0.2, 2.15, 0), S.q(S.length + 0.2, 2.2, s * 0.5), S.q(-0.2, 2.2, s * 0.5)];
    if (s < 0) for (const l of [q, e]) l.reverse();
    quad(out, 'tile', w, ...q, TILE);
    quad(out, 'tile', w, ...e, CAP);
  }
}

/** The great torii of the approach with its rail fences, paper lanterns and stone lanterns. */
function approach(out, detail) {
  const f = frame(-4.4, 61, SOUTH, [-0.22, 0.975]);
  myojin(out, f, { half: 2.4, h: 6.6, r: 0.3, color: RED, cap: rgb('8f9694'), capSlot: 'paint', shoe: null, lift: 0.22, lean: 0.15, reach: 1.7, tie: 1.45, tieAt: 0.725 }, detail);
  if (!detail) return;
  for (const s of [-1, 1]) {
    railFence(out, f, s > 0 ? [[2.75, 0.1], [9, 0.1]] : [[-9, 0.1], [-2.75, 0.1]], 0, 1.15, [0.9, 0.55, 0.2], RED, detail, { gap: 1.95, w: 0.2 });
    box(out, 'stone', f, [s * 2.4 - 0.6, -0.7, -0.6], [s * 2.4 + 0.6, 0.1, 0.6], STONE);
    paperLantern(out, f.xz(s * 2.75, 0.95), SOUTH, 2.75, [rgb('5d5044'), WHITE], detail);
    stoneLantern(out, 'stone', f.xz(s * 4.3, 5.2), SOUTH, 2.6, rgb('8f8d83'), detail);
  }
}

function build(out, detail) {
  // The white gravel of the court and of the inner courts.
  const g = frame(0, 0, 0);
  for (const [x0, z0, x1, z1] of [[-15.6, -4.9, 18.6, 27.4], [-12.6, -24.4, 19, -14.4], [-13, -52, 16, -31.5]]) box(out, 'stone', g, [x0, -1.2, z0], [x1, 0.06, z1], GRAVEL);
  // Low ranges are drawn a level plainer than the great roofs.
  for (const [K, o] of HALLS) hall(out, K, o, o.hz < 2.5 ? Math.max(0, detail - 1) : detail);
  for (const [K, r, o] of CORRIDORS) {
    if (detail) K.gallery(out, r, 0, { ends: 'gable', floor: 0.35, ...o }, detail);
    else {
      const along = r[2] - r[0] > r[3] - r[1],
        hx = (along ? r[2] - r[0] : r[3] - r[1]) / 2,
        hz = (along ? r[3] - r[1] : r[2] - r[0]) / 2;
      K.far(out, frame((r[0] + r[2]) / 2, (r[1] + r[3]) / 2, 0, along ? [0, 1] : [1, 0]), hx, hz, hx - 0.2, -1.2, o.h - 0.1, o.h + o.rise + 0.4, hx - 0.4, hz - 1, K === R ? rgb('d98a72') : D.farWall);
    }
  }
  romon(out, detail);
  chumon(out, detail);
  stage(out, D, { at: [1.8, 5.75], dir: [1, 0], hx: 6.35, hz: 5.3, X: 4.1, Z: 3.08, F: 0.88, T: 3.3, yE: 4.46, yR: 7.85, crest: [0.42, 0.3], nx: 4, nz: 3, veranda: 1.15, floor: FLOOR, blind: REED, valance: VALANCE, rail: GREY, open: 'x' }, detail);
  if (detail > 1) for (const s of [-1, 1]) {
    // The covered steps at the north and the south end.
    const e = frame(1.8, 5.75 + s * 5.2, 0, [0, s]);
    for (let i = 0; i < 5; i++) box(out, 'wood', e, [-1.15, 0, 0], [1.15, 0.8 - i * 0.16, 0.3 + i * 0.26], GREY);
    for (const x of [-1.3, 1.3]) {
      post(out, 'wood', e, x, 0.95, 0, 1.1, 0.12, 6, rgb('a58a66'));
      post(out, 'paint', e, x, 0.95, 1.1, 1.45, 0.14, 6, rgb('2f2d2b'));
    }
  }
  // The hall that bridges the stream, and the long hall beside it.
  stage(out, D, { at: [26.55, 13.1], hx: 7.75, hz: 5.3, X: 5.5, Z: 3.1, F: 0.6, T: 3.05, yE: 4.5, yR: 8.1, nx: 4, nz: 3, rows: 2, veranda: 0.95, foot: EAST + 0.05, below: 2, floor: FLOOR, blind: REED, valance: TEAL, rail: GREY }, detail);
  hall(out, D, { at: [42.8, 7.2], y: EAST, dir: [-1, 0], hx: 7.2, hz: 4.3, X: 5.7, Z: 2.9, F: 0.7, T: 3.4, yE: 3.75, yR: 6.7, bays: [5, 3], kinds: [lattice, 'beams', 'beams', 'beams'], stairs: [[0, 1]] }, detail);
  for (const o of MAIN) sanctuary(out, C, o, detail);
  // The prayer hall between them, its ridge running to the sanctuaries.
  hall(out, D, { at: [2.2, -36.3], dir: [1, 0], hx: 3.9, hz: 2.1, X: 3.6, Z: 1.35, F: 0.6, T: 2.9, yE: 3.15, yR: 5.2, gable: 1, gx: 3.7, bays: [3, 1], kinds: ['shutter', 'white', 'shutter', 'white'], thick: 0.34 }, Math.min(detail, 2) - (detail === 2 ? 1 : 0));
  for (const o of MITSUI) sanctuary(out, C, o, detail);
  for (const o of [...ZODIAC, ...WEST]) if (detail > 1) sanctuary(out, C, o, detail - 1);
  else if (detail) sanctuary(out, C, o, 0);
  archedBridge(out, detail);
  stream(out, detail);
  spring(out, detail);
  approach(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'rubble', 'plaster', 'wood', 'bark', 'tile', 'paint'] });
export const raw = { skyline: (out) => build(out, 0), district: (out) => build(out, 1), street: (out) => build(out, 2), closeup: (out) => build(out, 3) };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
