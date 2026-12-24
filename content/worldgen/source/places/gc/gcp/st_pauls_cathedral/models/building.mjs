/**
 * St Paul's Cathedral: Wren's two storeys of paired pilasters under a balustrade, a screen that
 * stands in front of low aisle roofs and a hidden clerestory; the west front with its two-storey
 * portico of paired Corinthian columns, the pediment of St Paul's conversion and two baroque bell
 * towers with gilded pineapples; semicircular porches on the transepts; the apse; and over the
 * crossing the drum with its peristyle of thirty-two columns, the attic, the ribbed lead dome and
 * the stone lantern with its golden ball and cross.
 *
 * Frame (footprint.json): origin under the dome, +X east along the axis, +Z south; the west front is
 * at x = -84. The church is drawn symmetrical about both axes of the crossing. Plan from the mapped
 * outline; heights from published figures and the photographs in reference-observations.json. One
 * recipe draws three levels (1 district, 2 street, 3 closeup); the skyline has a function of its own.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { aedicule, archWindow, balustrade, beam, box, column, course, disc, facing, flat, pane, pick, pilaster, ringOf, rounded, statue, urn } from './orders.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.92 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.72, metallic: 0.1 },
  gilt: { slot: 'trim', graph: 'metal_painted', roughness: 0.35, metallic: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
};

// Portland stone, washed almost white; greyer low down, honey-colored in the drum's niches.
const STONE = rgb('d8d3c6'),
  LOW = rgb('cdc6b6'),
  TRIM = rgb('e4dfd3'),
  CARVED = rgb('dcd6c8'),
  SHADE = rgb('a49e93'),
  NICHE = rgb('b9b2a4'),
  HONEY = rgb('cdb27f');
const LEAD = rgb('9aa3a9'),
  RIB = rgb('b4bbbf'),
  ROOF = rgb('8f8a8b'),
  DARK_LEAD = rgb('6f777d');
const GLASS = rgb('38424a'),
  DARK = rgb('2b2b2c'),
  DOOR = rgb('4a3527'),
  GOLD = rgb('e0b044'),
  STEP = rgb('b3aea4');

const north = (z) => facade([0, z], [-1, 0]); // u = -x
const south = (z) => facade([0, z], [1, 0]); // u = x
const west = (x) => facade([x, 0], [0, 1]); // u = z
const east = (x) => facade([x, 0], [0, -1]); // u = -z

// Storeys: plinth, lower order, its entablature, pedestals, upper order, entablature, balustrade.
const H = { plinth: 2.4, low: [2.4, 14], entab: [14, 17], ped: 18.5, up: [18.5, 27.7], top: [27.7, 30.3], rail: 32.4 };
const WELL = 22; // roofs of the aisles, sunk behind the screen walls

const LOWER = [[-0.02, 14], [0.18, 14.7], [0.28, 14.75], [0.34, 15.5], [0.4, 15.9], [1.05, 16.2], [1.15, 16.75], [-0.02, 17.1]];
const UPPER = [[-0.02, 27.7], [0.2, 28.2], [0.3, 28.25], [0.34, 28.9], [0.7, 29.3], [1.25, 29.4], [1.4, 30], [-0.25, 30.4]];
const plain = (p, detail) => (detail > 2 ? p : detail === 2 ? [p[0], p[4], p[5], p[6], p[7]] : [p[0], p[6], p[7]]);

/**
 * One stretch of the church's wall: `pairs` are the middles of its paired pilasters, `wins` of its
 * full bays, `niches` of its narrow ones. `back` draws the inner face where the wall is a free screen.
 */
function wall(out, F, a, b, detail, { pairs = [], singles = [], wins = [], niches = [], ends = [1, 1], back = false, blind = true, rail = true, half = 0.72, gap = 1.22 } = {}) {
  flat(out, 'stone', F, a, b, -1.2, 14.2, 0, LOW);
  flat(out, 'stone', F, a, b, 14.2, H.rail - 2, 0, STONE);
  if (back) quad4(out, 'lead', F.P(a + ends[0] * 0.25, 30.4, -0.25), F.P(b - ends[1] * 0.25, 30.4, -0.25), F.P(b - ends[1] * 1.4, 30.4, -1.4), F.P(a + ends[0] * 1.4, 30.4, -1.4), ROOF);
  const [i, j] = [a + (ends[0] || -0.3) * 1.4, b - (ends[1] || -0.3) * 1.4]; // the inner face turns the corners too
  if (back) quad4(out, 'stone', F.P(j, WELL - 0.2, -1.4), F.P(i, WELL - 0.2, -1.4), F.P(i, 30.4, -1.4), F.P(j, 30.4, -1.4), SHADE);
  course(out, 'trim', F, a, b, plain(LOWER, detail), TRIM, ends);
  course(out, 'trim', F, a, b, plain(UPPER, detail), TRIM, ends);
  if (detail > 1) course(out, 'trim', F, a, b, detail > 2 ? [[0.45, -1.2], [0.45, 2.1], [0.2, 2.4]] : [[0.4, -1.2], [0.4, 2.3], [0, 2.4]], LOW, ends);
  if (detail > 1) course(out, 'trim', F, a, b, detail > 2 ? [[0.3, 17.05], [0.3, 18.2], [0.4, 18.25], [0.1, 18.5]] : [[0.3, 17.05], [0, 18.5]], STONE, ends);
  if (rail) balustrade(out, F, a, b, 30.35, H.rail, detail, TRIM, SHADE, { posts: pairs, half: gap + half, ends, d: -0.2 });
  for (const u of [...pairs.flatMap((p) => (detail < 2 ? [p] : [p - gap, p + gap])), ...singles]) {
    const h = detail < 2 ? gap + half - 0.2 : half;
    pilaster(out, F, u, h, ...H.low, 0.3, detail, LOW, TRIM);
    pilaster(out, F, u, h * 0.94, ...H.up, 0.28, detail, STONE, TRIM);
  }
  if (detail > 2)
    for (const p of [...pairs, ...singles]) {
      const w = singles.includes(p) ? half + 0.3 : gap + half + 0.3;
      // The courses break forward over the pilasters.
      fbox(out, 'trim', F, p - w, p + w, 14, 15.95, 0, 0.68, TRIM, { bottom: true });
      fbox(out, 'trim', F, p - w - 0.1, p + w + 0.1, 16.2, 16.85, 0, 1.42, TRIM, { bottom: true });
      fbox(out, 'trim', F, p - w, p + w, 27.7, 29, 0, 0.66, TRIM, { bottom: true });
      fbox(out, 'trim', F, p - w - 0.1, p + w + 0.1, 29.4, 30.08, 0, 1.68, TRIM, { bottom: true });
      fbox(out, 'trim', F, p - w, p + w, 17, 18.5, 0, 0.55, STONE);
      fbox(out, 'trim', F, p - w, p + w, -1.2, 2.4, 0, 0.62, LOW);
    }
  if (detail > 2) {
    const n = Math.round((b - a) / 1.05);
    for (let i = 0; i < n; i++) {
      const u = a + ((b - a) * (i + 0.5)) / n;
      if ([...pairs].every((p) => Math.abs(p - u) > gap + half + 0.5)) flat(out, 'glass', F, u - 0.2, u + 0.2, 28.95, 29.32, 0.76, SHADE);
    }
  }
  for (const u of wins) {
    archWindow(out, F, u, 1.45, 4.3, 9.3, detail, { glass: GLASS, stone: TRIM, bar: SHADE });
    if (detail > 2) {
      flat(out, 'trim', F, u - 2.4, u + 2.4, 12.4, 13.5, 0.14, CARVED); // festoons between the capitals
      for (const e of [-1.5, 0, 1.5]) disc(out, 'trim', F, u + e, 12.7, 0.62, 0.26, 6, TRIM, 0.7);
      flat(out, 'glass', F, u - 0.8, u + 0.8, 0.5, 1.6, 0.52, DARK);
    }
    aedicule(out, F, u, 2.15, [18.6, 20, 24.4, 27], detail, { stone: TRIM, cap: CARVED, fill: blind ? NICHE : GLASS });
    if (detail > 1 && blind) flat(out, 'glass', F, u - 0.55, u + 0.55, 18.75, 19.75, detail > 2 ? 0.36 : 0.32, DARK);
    if (detail > 2 && blind) ringOf(out, 'trim', F, u, 23.2, 1.05, 1.35, 0.14, 6, TRIM, 0, 0.5);
  }
  for (const u of niches) {
    if (detail < 2) continue;
    for (const [y, Y, h] of [[5.4, 9, 0.75], [20.2, 23.4, 0.72]]) archWindow(out, F, u, h, y, Y, Math.min(detail, 2), { glass: NICHE, stone: TRIM, frame: 0.28 });
    if (detail > 2) flat(out, 'trim', F, u - 0.9, u + 0.9, 11, 12.2, 0.12, CARVED);
  }
}

/** The screen walls all round, both sides of the axis at once. */
function walls(out, detail) {
  for (const s of [1, -1]) {
    const F = (z) => (s > 0 ? south(z) : north(-z));
    // Along x: `list` in model x, turned into the facade's own u.
    const run = (z, x0, x1, look) => {
      const m = (l = []) => l.map((x) => s * x);
      const e = look.ends ?? [1, 1];
      wall(out, F(z), ...(s > 0 ? [x0, x1] : [-x1, -x0]), detail, { ...look, pairs: m(look.pairs), wins: m(look.wins), niches: m(look.niches), singles: m(look.singles), ends: s > 0 ? e : [e[1], e[0]] });
    };
    const across = (x, t, z0, z1, look) => {
      const G = t > 0 ? east(x) : west(x),
        k = -t * s; // u = k * |z|
      const m = (l = []) => l.map((z) => k * z);
      const e = look.ends ?? [1, 1];
      wall(out, G, ...(k > 0 ? [z0, z1] : [-z1, -z0]), detail, { ...look, pairs: m(look.pairs), wins: m(look.wins), niches: m(look.niches), singles: m(look.singles), ends: k > 0 ? e : [e[1], e[0]] });
    };
    run(27.3, -84.3, -53.6, { pairs: [-82.2, -72.5, -55.6], wins: [-77.4, -63], niches: [-67.6, -58.9], blind: false });
    run(18.6, -53.6, -25.6, { pairs: [-45, -34.2], wins: [-50, -39.6, -29.2], singles: [-52.6, -26.5], ends: [-1, -1], back: true });
    run(25.5, -25.6, -18.9, { pairs: [-23.3], ends: [1, -1], back: true });
    run(37.2, -18.9, 18.9, { pairs: [-16.6, -8.6, 8.6, 16.6], wins: [-12.6, 12.6], back: true });
    run(25.5, 18.9, 25.6, { pairs: [23.3], ends: [-1, 1], back: true });
    run(18.6, 25.6, 63, { pairs: [34, 44.3, 54.6], wins: [29.2, 39.1, 49.4], singles: [26.5, 62], niches: [58.6], ends: [-1, 1], back: true });
    across(-84.3, -1, 13.6, 27.3, { pairs: [25.2, 15.7], wins: [20.45], ends: [0, 1], blind: false });
    across(-53.6, 1, 18.6, 27.3, { pairs: [25.2], ends: [-1, 1] });
    across(-25.6, -1, 18.6, 25.5, { pairs: [23.4], ends: [-1, 1], back: true });
    across(-18.9, -1, 25.5, 37.2, { pairs: [35], niches: [29.6], ends: [-1, 1], back: true });
    across(18.9, 1, 25.5, 37.2, { pairs: [35], niches: [29.6], ends: [-1, 1], back: true });
    across(25.6, 1, 18.6, 25.5, { pairs: [23.4], ends: [-1, 1], back: true });
    across(63, 1, 7.9, 18.6, { pairs: [16.2], niches: [11.9], ends: [0, 1], back: true });
    // Sunk aisle roofs, the clerestory behind the screen and its buttresses.
    const Z = (z) => s * z;
    const slab = (x0, x1, z0, z1, y, c = ROOF) => quad4(out, 'lead', ...(s > 0 ? [[x0, y, Z(z1)], [x1, y, Z(z1)], [x1, y, Z(z0)], [x0, y, Z(z0)]] : [[x0, y, Z(z0)], [x1, y, Z(z0)], [x1, y, Z(z1)], [x0, y, Z(z1)]]), c);
    slab(-53.8, -24, 8, 17.3, WELL);
    slab(24, 61.7, 8, 17.3, WELL);
    for (const x of [-1, 1]) slab(...(x < 0 ? [-17.6, -8.2] : [8.2, 17.6]), 24, 36, WELL);
    const C = F(8.1);
    const clere = (x0, x1, n) => {
      const [a, b] = s > 0 ? [x0, x1] : [-x1, -x0];
      flat(out, 'stone', C, a, b, WELL - 0.2, 31.4, 0, STONE);
      if (detail > 1) flat(out, 'trim', C, a, b, 30.6, 31.3, 0.16, TRIM);
      for (let i = 0; i < n && detail > 1; i++) {
        const u = a + ((b - a) * (i + 0.5)) / n;
        pane(out, 'glass', C, rounded(u, 1.5, 24.6, 27.2, pick(detail, 1, 1, 3, 6)), 0.06, GLASS);
        if (detail > 2) {
          const w = (b - a) / n;
          fbox(out, 'stone', C, u - w / 2 - 0.5, u - w / 2 + 0.5, WELL, 28.4, 0, 4, STONE);
          quad4(out, 'lead', C.P(u - w / 2 - 0.5, 28.42, 4), C.P(u - w / 2 + 0.5, 28.42, 4), C.P(u - w / 2 + 0.5, 30.4, 0), C.P(u - w / 2 - 0.5, 30.4, 0), ROOF);
        }
      }
    };
    clere(-53.6, -20, 3);
    flat(out, 'stone', F(8.4), ...(s > 0 ? [-84.6, -53.4] : [53.4, 84.6]), 30.4, 31.5, 0, STONE);
    clere(20, 62, 4);
    // Chapel blocks beside the towers with their own low lead roofs.
    const roof = (x0, x1, z0, z1, y, Y) => {
      const m = (z0 + z1) / 2;
      const q = (p) => (s > 0 ? p : p.slice().reverse());
      quad4(out, 'lead', ...q([[x0, y, Z(z1)], [x1, y, Z(z1)], [x1 - 3, Y, Z(m)], [x0 + 3, Y, Z(m)]]), ROOF);
      quad4(out, 'lead', ...q([[x1, y, Z(z0)], [x0, y, Z(z0)], [x0 + 3, Y, Z(m)], [x1 - 3, Y, Z(m)]]), ROOF);
      tri(out, 'lead', ...q([[x1, y, Z(z1)], [x1, y, Z(z0)], [x1 - 3, Y, Z(m)]]), ROOF);
      tri(out, 'lead', ...q([[x0, y, Z(z0)], [x0, y, Z(z1)], [x0 + 3, Y, Z(m)]]), ROOF);
    };
    slab(-71, -53.6, 8, 26.7, 30.7);
    slab(-84.4, -70.6, 8, 14.2, 31.2);
    slab(-84.4, -70.6, 26.8, 27.4, 31.2);
    slab(-84.4, -84, 13, 27.4, 31.2);
    // The chapel block's inner side over the sunken roof.
    flat(out, 'stone', east(-53.6), ...(s > 0 ? [-18.7, -8] : [8, 18.7]), WELL - 0.2, 30.8, 0, STONE);
    roof(-69.4, -55, 14.4, 26, 30.8, 32.6);
  }
}

/** High roofs of nave, choir and transepts, and the lead slopes that climb to the drum. */
function roofs(out, detail) {
  const n = pick(detail, 1, 1, 2, 4);
  // A shallow barrel of lead: height over the half-width.
  const barrel = (P, half, eave, ridge, L0, L1) => {
    for (let i = 0; i < 2 * n; i++) {
      const at = (k) => {
        const t = -1 + k / n;
        return [t * half, eave + (ridge - eave) * (1 - Math.pow(Math.abs(t), 1.7))];
      };
      const [a, y] = at(i),
        [b, Y] = at(i + 1);
      quad4(out, 'lead', P(L0, y, a), P(L0, Y, b), P(L1, Y, b), P(L1, y, a), ROOF);
    }
  };
  barrel((l, y, w) => [l, y, w], 8.6, 31.3, 35.2, -85, -18);
  barrel((l, y, w) => [l, y, w], 8.6, 31.3, 35.2, 18, 61.8);
  barrel((l, y, w) => [-w, y, l], 8.6, 31.3, 35.2, 18, 36.4);
  barrel((l, y, w) => [-w, y, l], 8.6, 31.3, 35.2, -36.4, -18);
  // The apse's half cone, then the transept arms under their roofs.
  const k = pick(detail, 4, 4, 6, 10);
  for (let i = 0; i < k; i++)
    for (let l = 0; l < n; l++) {
      const p = (j, q) => {
        const a = -Math.PI / 2 + (j / k) * Math.PI,
          t = 1 - q / n;
        return [61.75 + 8.6 * 0.92 * t * Math.cos(a), 31.3 + 3.9 * (1 - Math.pow(t, 1.7)), 8.6 * t * Math.sin(a)];
      };
      if (l === n - 1) tri(out, 'lead', p(i, l), p(i, n), p(i + 1, l), ROOF);
      else quad4(out, 'lead', p(i, l), p(i, l + 1), p(i + 1, l + 1), p(i + 1, l), ROOF);
    }
  for (const s of [1, -1]) for (const t of [1, -1]) {
    const F = t > 0 ? east(8.2) : west(-8.2);
    const [a, b] = t * s > 0 ? [-36.8, -20] : [20, 36.8];
    flat(out, 'stone', F, a, b, WELL - 0.2, 31.4, 0, STONE);
    if (detail > 1) pane(out, 'glass', F, rounded((a + b) / 2, 1.5, 24.6, 27.2, 3), 0.06, GLASS);
  }
  // The crossing: a square of walls to the wells and four leaden hips under the drum.
  const q = 24.2;
  for (const [F, ranges] of [[south(q), [[-24.2, -8], [8, 24.2]]], [north(-q), [[-24.2, -8], [8, 24.2]]], [east(q), [[-24.2, -8], [8, 24.2]]], [west(-q), [[-24.2, -8], [8, 24.2]]]]) for (const [a, b] of ranges) flat(out, 'stone', F, a, b, WELL - 0.2, 31.3, 0, STONE);
  const r = (h, y) => [[-h, y, -h], [h, y, -h], [h, y, h], [-h, y, h]];
  const lo = r(24.2, 31.3),
    hi = r(14.4, 36.6);
  for (let i = 0; i < 4; i++) quad4(out, 'lead', lo[(i + 1) % 4], lo[i], hi[i], hi[(i + 1) % 4], ROOF);
}

/** The apse: a half round of two storeys with three windows to each. */
function apse(out, detail) {
  const c = [61.8, 0],
    R = 8.2;
  const n = pick(detail, 6, 6, 9, 15);
  const band = (r0, y0, r1, y1, color, slot = 'trim') => {
    for (let i = 0; i < n; i++) {
      const at = (j, r, y) => {
        const a = Math.PI / 2 - (j / n) * Math.PI;
        return [c[0] + r * Math.cos(a), y, c[1] + r * Math.sin(a)];
      };
      quad4(out, slot, at(i, r0, y0), at(i + 1, r0, y0), at(i + 1, r1, y1), at(i, r1, y1), color);
    }
  };
  band(R, -1.2, R, 14.2, LOW, 'stone');
  band(R, 14.2, R, 33.6, STONE, 'stone');
  for (const p of [LOWER, UPPER]) {
    const q = plain(p, detail);
    for (let i = 0; i + 1 < q.length; i++) band(R + q[i][0], q[i][1], R + q[i + 1][0], q[i + 1][1], TRIM);
  }
  band(R + 0.3, 33.4, R + 0.3, 34.2, TRIM);
  band(R + 0.3, 34.2, R - 0.7, 34.2, TRIM);
  band(R - 0.7, 34.2, R - 0.7, 31, SHADE);
  if (detail > 1) band(R + 0.4, -1.2, R + 0.4, 2.3, LOW);
  if (detail > 1) band(R + 0.4, 2.3, R, 2.4, LOW);
  for (const a of [-0.92, 0, 0.92]) {
    const F = facing(c, [Math.cos(a), Math.sin(a)]);
    archWindow(out, F, 0, 1.4, 4.3, 9.3, detail, { glass: GLASS, stone: TRIM, bar: SHADE, d: R + 0.06, frame: 0.4 });
    archWindow(out, F, 0, 1.4, 19.6, 24.4, detail, { glass: GLASS, stone: TRIM, bar: SHADE, d: R + 0.06, frame: 0.4 });
  }
  for (const a of [-0.46, 0.46, -1.33, 1.33]) {
    const F = facing([c[0] + (R - 0.05) * Math.cos(a), c[1] + (R - 0.05) * Math.sin(a)], [Math.cos(a), Math.sin(a)]);
    for (const e of detail > 1 ? [-0.95, 0.95] : [0]) {
      pilaster(out, F, e, detail > 1 ? 0.62 : 1.4, ...H.low, 0.32, detail, LOW, TRIM);
      pilaster(out, F, e, detail > 1 ? 0.58 : 1.3, ...H.up, 0.32, detail, STONE, TRIM);
    }
  }
}

// ------------------------------------------------------------------------------------ west front

function westFront(out, detail) {
  const W = west(-84.3);
  // Flanks of the recessed porch, its back wall, floors and ceilings.
  for (const s of [1, -1]) {
    const [a, b] = s > 0 ? [9.8, 13.6] : [-13.6, -9.8];
    flat(out, 'stone', W, a, b, 2.4, 14.2, 0, LOW);
    flat(out, 'stone', W, a, b, 14.2, 31.3, 0, STONE);
    const u = (a + b) / 2;
    if (detail > 1) {
      archWindow(out, W, u, 0.85, 8.6, 11, detail, { glass: GLASS, stone: TRIM, bar: SHADE, frame: 0.3 });
      flat(out, 'glass', W, u - 1, u + 1, 2.4, 6.6, 0.08, DOOR);
      flat(out, 'trim', W, u - 1.3, u + 1.3, 6.6, 7.3, 0.3, TRIM);
      archWindow(out, W, u, 0.85, 20.2, 23.6, detail, { glass: GLASS, stone: TRIM, bar: SHADE, frame: 0.3 });
      flat(out, 'trim', W, u - 1, u + 1, 25.2, 27, 0.14, CARVED);
    }
    const S = s > 0 ? north(9.8) : south(-9.8);
    for (const [y, Y] of [[2.4, 14.1], [17.4, 27.8]]) flat(out, 'stone', S, ...(s > 0 ? [77.4, 84.3] : [-84.3, -77.4]), y, Y, 0, CARVED);
  }
  const Q = west(-77.4);
  flat(out, 'stone', Q, -9.8, 9.8, 2.4, 14.1, 0, LOW);
  flat(out, 'stone', Q, -9.8, 9.8, 17.4, 27.8, 0, CARVED);
  // Great west door and the smaller openings of the porch.
  flat(out, 'glass', Q, -1.7, 1.7, 2.4, 10.4, 0.08, DOOR);
  pane(out, 'glass', Q, rounded(0, 1.75, 17.6, 24, pick(detail, 2, 2, 4, 8)), 0.08, GLASS);
  if (detail > 1) {
    for (const e of [-1, 1]) flat(out, 'trim', Q, e * 2.05 - 0.35, e * 2.05 + 0.35, 2.4, 10.8, 0.3, TRIM);
    flat(out, 'trim', Q, -2.7, 2.7, 10.4, 11.3, 0.45, TRIM);
    flat(out, 'trim', Q, -2.4, 2.4, 11.5, 13.8, 0.2, CARVED);
    for (const e of [-1, 1]) {
      archWindow(out, Q, e * 6, 1, 4.4, 7.4, 2, { glass: SHADE, stone: TRIM, frame: 0.3 });
      flat(out, 'trim', Q, e * 6 - 1.2, e * 6 + 1.2, 9.4, 12, 0.14, TRIM);
      archWindow(out, Q, e * 6, 1.1, 19.4, 24, 2, { glass: SHADE, stone: TRIM, frame: 0.3 });
      for (const u of [e * 3.6, e * 8.6]) {
        pilaster(out, Q, u, 0.6, 2.4, 14, 0.24, detail, LOW, TRIM);
        pilaster(out, Q, u, 0.55, 17.4, 27.7, 0.24, detail, STONE, TRIM);
      }
    }
  }
  // Lower portico: floor, twelve columns in pairs, entablature and balcony.
  box(out, 'stone', [-87, -1.2, -17.2], [-77.2, 2.4, 17.2], LOW);
  steps(out, detail);
  const col = [2.25, 4.2, 8.3, 10.25, 14.3, 16.25];
  for (const s of [1, -1]) for (const z of detail > 1 ? col : [3.2, 9.3, 15.3]) column(out, [-85.75, s * z], detail > 1 ? 0.68 : 1.1, 2.4, 14, detail, LOW, detail > 2 ? 12 : undefined, TRIM);
  for (const [z, w, [y, Y], top] of [[17.2, 17.2, [14, 17], 17.4]]) {
    box(out, 'trim', [-86.7, y, -z], [-77.2, Y - 1.1, w], TRIM, true);
    box(out, 'trim', [-87.7, Y - 0.9, -z - 0.8], [-77.2, top - 0.1, w + 0.8], TRIM, true);
    if (detail > 1) flat(out, 'trim', west(-86.7), -z, w, 15.5, 15.9, 0.3, CARVED);
    if (detail > 1) box(out, 'trim', [-87.2, Y - 1.1, -z - 0.4], [-77.2, Y - 0.9, w + 0.4], TRIM, true);
  }
  box(out, 'trim', [-87, 17.2, -17.2], [-86.2, 18.5, 17.2], STONE);
  for (const s of [1, -1]) box(out, 'trim', [-86.4, 17.2, s > 0 ? 16.5 : -17.2], [-84.2, 18.5, s > 0 ? 17.2 : -16.5], STONE);
  // Upper portico: eight columns, entablature and the pediment.
  for (const s of [1, -1]) for (const z of detail > 1 ? col.slice(0, 4) : [3.2, 9.3]) {
    column(out, [-85.4, s * z], detail > 1 ? 0.6 : 1, 18.4, 27.7, detail, STONE, detail > 2 ? 12 : undefined, TRIM);
    if (detail > 1) box(out, 'trim', [-86.3, 17.2, s * z - 0.9], [-84.5, 18.4, s * z + 0.9], STONE);
  }
  box(out, 'trim', [-86.3, 27.7, -11.2], [-77.2, 29.2, 11.2], TRIM, true);
  box(out, 'trim', [-87.5, 29.4, -11.9], [-77.2, 30.3, 11.9], TRIM, true);
  if (detail > 1) box(out, 'trim', [-86.9, 29.2, -11.5], [-77.2, 29.4, 11.5], CARVED, true);
  if (detail > 2) for (let i = 0; i < 22; i++) flat(out, 'glass', west(-86.9), -11.2 + i * 1.02 + 0.3, -11.2 + i * 1.02 + 0.7, 28.75, 29.2, 0.05, SHADE);
  pediment(out, west(-86.2), 0, 11.9, 30.3, 36.4, 1.4, 5, detail);
  for (const [z, y, h] of [[0, 36.2, 4.4], [-11.2, 31.4, 4], [11.2, 31.4, 4]]) {
    box(out, 'trim', [-86.9, y - 1, z - 0.8], [-85.2, y + 0.3, z + 0.8], TRIM);
    statue(out, [-86, y + 0.3, z], h, detail, TRIM, 0);
  }
}

/** Raking gable on a facade: tympanum with its relief, cornices and lead behind. */
function pediment(out, F, u, half, y, top, proud, depth, detail) {
  tri(out, 'lead', F.P(u + half, y, -depth), F.P(u - half, y, -depth), F.P(u, top, -depth), ROOF);
  tri(out, 'trim', F.P(u - half + 0.5, y, 0.2), F.P(u + half - 0.5, y, 0.2), F.P(u, top - 0.9, 0.2), CARVED);
  for (const e of [-1, 1]) {
    const L = [u + e * half, y],
      P = [u, top];
    const q = (p, d, k) => F.P(p[0], p[1] + k, d);
    const face = [q(L, proud, 0), q(P, proud, -1), q(P, proud, 0), q(L, proud, 0.5)];
    quad4(out, 'trim', ...(e > 0 ? face.reverse() : face).slice(), TRIM);
    const under = [q(L, 0.2, 0), q(P, 0.2, -1), q(P, proud, -1), q(L, proud, 0)];
    quad4(out, 'trim', ...(e > 0 ? under.reverse() : under), SHADE);
    const over = [q(L, proud, 0.5), q(P, proud, 0), q(P, -depth, 0), q(L, -depth, 0.5)];
    quad4(out, 'lead', ...(e > 0 ? over.reverse() : over), ROOF);
    const end = [q(L, proud, 0), q(L, proud, 0.5), q(L, -depth, 0.5), q(L, -depth, 0)];
    quad4(out, 'trim', ...(e > 0 ? end.reverse() : end), TRIM);
  }
  if (detail < 3) return;
  // The relief: a crowd of low figures under rays.
  const N = Math.round(half * 1.1);
  for (let i = 0; i < N; i++) {
    const k = ((i + 0.5) / N) * 2 - 1,
      h = (top - y - 1.6) * (1 - Math.abs(k)) * 0.8;
    if (h < 0.6) continue;
    const x = u + k * (half - 1.2);
    disc(out, 'trim', F, x, y + 0.2 + h * 0.4, h * 0.42, 0.42, 6, TRIM, 1);
    disc(out, 'trim', F, x + (i % 2 ? 0.4 : -0.4), y + 0.3 + h * 0.82, 0.3, 0.5, 5, STONE);
  }
}

/** The broad flight before the west doors. */
function steps(out, detail) {
  const n = pick(detail, 2, 2, 5, 12);
  for (let i = 0; i < n; i++) {
    const Y = 2.4 * (1 - i / n) - (i ? 0 : 0.02),
      x = -87 - ((i + 1) / n) * 7.4;
    box(out, 'stone', [x, -1.2, -15.8], [-86.9 - (i / n) * 7.4, Y, 15.8], STEP);
  }
  for (const s of [1, -1]) box(out, 'stone', [-93.6, -1.2, s * 16.5 - 0.7], [-86.9, 1.9, s * 16.5 + 0.7], LOW);
}

/** One west tower: clock stage, belfry of clustered columns, scrolled lantern, lead cap, pineapple. */
function bellTower(out, s, detail) {
  const c = [-77.45, 20.45 * s];
  if (detail < 2) return bellTowerFar(out, c, s);
  const T = (h) => [[c[0] - h, c[1] - h], [c[0] + h, c[1] - h], [c[0] + h, c[1] + h], [c[0] - h, c[1] + h]];
  extrude(out, 'stone', T(6.7), 22, 31.6, STONE, { topSlot: 'lead', topColor: ROOF });
  // Clock stage with canted corners.
  const cant = (h, k) => [[-h, -k], [-k, -h], [k, -h], [h, -k], [h, k], [k, h], [-k, h], [-h, k]].map(([x, z]) => [c[0] + x, c[1] + z]);
  extrude(out, 'stone', cant(5.6, 4.2), 31, 41, STONE, { top: false });
  extrude(out, 'trim', cant(6.1, 4.5), 40.4, 41.4, TRIM, { bottom: true });
  if (detail > 1) extrude(out, 'trim', cant(5.9, 4.4), 31.2, 33, TRIM);
  for (const n of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const F = facing(c, n),
      d = 5.6,
      Y = 36.6;
    const k = pick(detail, 8, 8, 12, 24);
    disc(out, 'trim', F, 0, Y, 3.1, d + 0.12, k, TRIM);
    if (s > 0) {
      disc(out, 'glass', F, 0, Y, 2.55, d + 0.22, k, DARK);
      if (detail > 1) ringOf(out, 'gilt', F, 0, Y, 2.15, 2.45, d + 0.3, k, GOLD);
      if (detail > 2) {
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * 2 * Math.PI;
          const p = [1.55 * Math.cos(a), 1.55 * Math.sin(a)],
            q = [2.1 * Math.cos(a), 2.1 * Math.sin(a)];
          const w = [-0.09 * Math.sin(a), 0.09 * Math.cos(a)];
          quad4(out, 'gilt', F.P(p[0] - w[0], Y + p[1] - w[1], d + 0.32), F.P(q[0] - w[0], Y + q[1] - w[1], d + 0.32), F.P(q[0] + w[0], Y + q[1] + w[1], d + 0.32), F.P(p[0] + w[0], Y + p[1] + w[1], d + 0.32), GOLD);
        }
        for (const [a, L] of [[2.6, 1.3], [0.1, 1.95]]) {
          const [x, y] = [Math.cos(a), Math.sin(a)];
          quad4(out, 'gilt', F.P(0.1 * y, Y - 0.1 * x, d + 0.36), F.P(L * x + 0.05 * y, Y + L * y - 0.05 * x, d + 0.36), F.P(L * x - 0.05 * y, Y + L * y + 0.05 * x, d + 0.36), F.P(-0.1 * y, Y + 0.1 * x, d + 0.36), GOLD);
        }
      }
    } else {
      if (detail > 1) ringOf(out, 'trim', F, 0, Y, 2.5, 2.8, d + 0.24, k, CARVED);
      disc(out, 'glass', F, 0, Y, 1.35, d + 0.2, k, DARK);
    }
    // The cornice arches over the dial.
    if (detail > 1) {
      const m = detail > 2 ? 10 : 4;
      ringOf(out, 'trim', F, 0, Y, 3.6, 4.5, d + 0.75, m, TRIM, 0.08, 0.42);
      for (let i = 0; i < m; i++) {
        const a = (0.08 + (0.34 * i) / m) * 2 * Math.PI,
          b = (0.08 + (0.34 * (i + 1)) / m) * 2 * Math.PI;
        quad4(out, 'trim', F.P(4.5 * Math.cos(a), Y + 4.5 * Math.sin(a), d + 0.75), F.P(4.5 * Math.cos(a), Y + 4.5 * Math.sin(a), d - 1), F.P(4.5 * Math.cos(b), Y + 4.5 * Math.sin(b), d - 1), F.P(4.5 * Math.cos(b), Y + 4.5 * Math.sin(b), d + 0.75), TRIM);
      }
    }
  }
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    statue(out, [c[0] + x * 5.9, 31.6, c[1] + z * 5.9], 3.2, detail > 1 ? 2 : 1, TRIM);
    if (detail > 1) urn(out, [c[0] + x * 4.6, c[1] + z * 4.6], 41.3, 3, 0.85, detail, TRIM);
  }
  // Belfry: a round core with openings, columns standing in diagonal wings and in the hollows.
  const plan = (wing, mid, k) => {
    const r = [];
    for (let q = 0; q < 4; q++) {
      const a = (q * Math.PI) / 2,
        turn = ([x, z]) => [c[0] + x * Math.cos(a) - z * Math.sin(a), c[1] + x * Math.sin(a) + z * Math.cos(a)];
      const e = Math.SQRT1_2;
      const S = (mid - e * k) / e;
      r.push(turn([mid, e * S - e * k]), turn([e * wing + e * k, e * wing - e * k]), turn([e * wing - e * k, e * wing + e * k]), turn([e * S - e * k, mid]));
    }
    return r;
  };
  extrude(out, 'stone', plan(6.9, 4.9, 1.5), 41, 43.3, STONE, { top: true });
  lathe(out, 'stone', c, [[43, 3.6, 3.6], [50.4, 3.6, 3.6]], pick(detail, 6, 6, 8, 16), STONE, { rotation: Math.PI / 8, capTop: false, capBottom: false });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 2 * Math.PI,
      F = facing(c, [Math.cos(a), Math.sin(a)]);
    if (i % 2 === 0) pane(out, 'glass', F, rounded(0, 1.05, 43.6, 48.2, pick(detail, 1, 1, 2, 5)), 3.66, DARK);
    if (i % 2 === 0 && detail > 2) flat(out, 'trim', F, -1.05, 1.05, 45.9, 46.5, 3.74, TRIM);
    if (i % 2 === 0) for (const e of detail > 1 ? [-1.3, 1.3] : []) {
      const p = F.P(e, 0, 4.28);
      column(out, [p[0], p[2]], 0.42, 43.2, 50.2, detail, STONE, detail > 2 ? 8 : 4, TRIM, true);
    }
    if (i % 2) {
      for (const [e, d] of detail > 1 ? [[-0.86, 6.2], [0.86, 6.2], [0, 4.6]] : [[0, 6]]) {
        const p = F.P(e, 0, d);
        column(out, [p[0], p[2]], 0.45, 43.2, 50.2, detail, STONE, detail > 2 ? 8 : 4, TRIM, true, a);
      }
    }
  }
  extrude(out, 'trim', plan(6.9, 4.9, 1.5), 50.2, 51.7, TRIM, { bottom: true, top: detail < 2 });
  if (detail > 1) extrude(out, 'trim', plan(7.5, 5.5, 1.75), 51.7, 52.6, TRIM, { bottom: true });
  // Scrolls and urns round the upper lantern.
  const u = pick(detail, 6, 6, 8, 16);
  lathe(out, 'stone', c, [[52.4, 3.5, 3.5], [54, 2.9, 2.9], [57.2, 2.6, 2.6]], u, STONE, { rotation: Math.PI / 8, capTop: false });
  lathe(out, 'trim', c, [[57, 3.1, 3.1], [57.6, 3.1, 3.1], [57.7, 2.4, 2.4], [59, 2.3, 2.3], [59.1, 2.65, 2.65], [59.5, 2.65, 2.65]], u, TRIM, { rotation: Math.PI / 8, capBottom: true });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 2 * Math.PI,
      F = facing(c, [Math.cos(a), Math.sin(a)]);
    if (i % 2 === 0) pane(out, 'glass', F, rounded(0, 0.6, 53.9, 55.7, pick(detail, 1, 1, 2, 4)), 2.98, DARK);
    if (detail > 1) flat(out, 'glass', F, -0.35, 0.35, 57.9, 58.8, 2.46, SHADE);
    if (i % 2 && detail > 1) {
      for (const e of detail > 2 ? [-0.8, 0.8] : [0]) {
        const p = F.P(e, 0, 5.4);
        urn(out, [p[0], p[2]], 52.5, 2.9, 0.5, detail, TRIM);
      }
      const m = detail > 2 ? 5 : 2;
      for (let j = 0; j < m; j++) {
        const at = (k) => [4.6 - 1.8 * k, 52.6 + 4 * Math.sin((k * Math.PI) / 2)];
        const [d, y] = at(j / m),
          [D, Y] = at((j + 1) / m);
        quad4(out, 'trim', F.P(-0.35, y, d), F.P(0.35, y, d), F.P(0.35, Y, D), F.P(-0.35, Y, D), TRIM);
        quad4(out, 'trim', F.P(0.35, y, d), F.P(0.35, 52.5, d), F.P(0.35, 52.5, D), F.P(0.35, Y, D), STONE);
        quad4(out, 'trim', F.P(-0.35, 52.5, d), F.P(-0.35, y, d), F.P(-0.35, Y, D), F.P(-0.35, 52.5, D), STONE);
      }
    } else if (detail > 2) for (const e of [-1.2, 1.2]) {
      const p = F.P(e, 0, 4.3);
      urn(out, [p[0], p[2]], 52.5, 2.5, 0.45, detail, TRIM);
    }
  }
  lathe(out, 'lead', c, [[59.4, 2.5, 2.5], [60.2, 2.3, 2.3], [61.6, 1.55, 1.55], [62.8, 1.25, 1.25], [63.4, 0.7, 0.7]], pick(detail, 6, 6, 8, 16), DARK_LEAD, { capTop: true });
  lathe(out, 'gilt', c, detail > 1 ? [[63.2, 0.75, 0.75], [63.6, 0.5, 0.5], [64.4, 0.62, 0.62], [64.6, 0.95, 0.95], [65.7, 0.98, 0.98], [66.8, 0.6, 0.6], [67.4, 0.1, 0.1]] : [[63.2, 0.8, 0.8], [65.6, 1, 1], [67.4, 0, 0]], pick(detail, 4, 4, 6, 10), GOLD);
}

/** The same tower from a distance: canted stages, dark openings, cap and pineapple. */
function bellTowerFar(out, c, s, n = 8, far = false) {
  const o = { rotation: Math.PI / 8 };
  const k = 1 / Math.cos(Math.PI / 8);
  if (far) {
    lathe(out, 'stone', c, [[31, 6.6 * k, 6.6 * k], [41.4, 6.2 * k, 6.2 * k], [50.4, 5.4 * k, 5.4 * k]], 8, STONE, { ...o, capTop: false });
    lathe(out, 'trim', c, [[50.2, 6.3 * k, 6.3 * k], [52.6, 6.3 * k, 6.3 * k], [53, 4.4, 4.4], [59.4, 2.6, 2.6]], n, TRIM, { capTop: false, capBottom: true });
    lathe(out, 'lead', c, [[59.4, 2.6, 2.6], [63.4, 0.7, 0.7]], 6, DARK_LEAD);
    lathe(out, 'gilt', c, [[63, 1, 1], [65.4, 1.15, 1.15], [67.4, 0, 0]], 3, GOLD);
    for (const n of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const F = facing(c, n);
      disc(out, 'glass', F, 0, 36.6, s > 0 ? 2.5 : 1.6, 6.62, 6, DARK);
      flat(out, 'glass', F, -1.2, 1.2, 43.4, 50, 6.2, DARK);
    }
    return;
  }
  box(out, 'stone', [c[0] - 6.7, 30, c[1] - 6.7], [c[0] + 6.7, 31.6, c[1] + 6.7], TRIM);
  lathe(out, 'stone', c, [[31, 6 * k, 6 * k], [41.4, 6 * k, 6 * k], [41.4, 5.2 * k, 5.2 * k], [50.2, 5.2 * k, 5.2 * k]], n, STONE, { ...o, capTop: false });
  lathe(out, 'trim', c, [[50.2, 6 * k, 6 * k], [52.6, 6.2 * k, 6.2 * k], [52.6, 4.4, 4.4], [57.4, 2.9, 2.9], [59.4, 2.6, 2.6]], n, TRIM, { ...o, capTop: false, capBottom: true });
  lathe(out, 'lead', c, [[59.3, 2.95, 2.95], [61.6, 1.6, 1.6], [63.4, 0.7, 0.7]], 6, DARK_LEAD);
  lathe(out, 'gilt', c, [[63.1, 1.05, 1.05], [65.4, 1.05, 1.05], [67.4, 0, 0]], 4, GOLD);
  for (const n of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const F = facing(c, n);
    disc(out, 'glass', F, 0, 36.6, s > 0 ? 2.5 : 1.6, 6.15, 8, DARK);
    flat(out, 'glass', F, -1.1, 1.1, 43.6, 50, 5.35, DARK);
    flat(out, 'glass', F, -0.7, 0.7, 53.6, 56.4, 4.3, SHADE);
  }
}

// ------------------------------------------------------------------------------------ transept porches

function porch(out, s, detail) {
  const c = [0, 37.1 * s],
    n = pick(detail, 6, 6, 8, 16);
  // Half rings from east round to west on the outer side.
  const at = (j, r, y) => {
    const a = (j / n) * Math.PI;
    return [c[0] + r * Math.cos(a), y, c[1] + s * r * Math.sin(a)];
  };
  const ring = (r0, y0, r1, y1, color, slot = 'trim') => {
    for (let i = 0; i < n; i++) {
      const p = [at(i + 1, r0, y0), at(i, r0, y0), at(i, r1, y1), at(i + 1, r1, y1)];
      if (r1 < 0.01) tri(out, slot, ...(s > 0 ? p.slice(0, 3) : [p[1], p[0], p[2]]), color);
      else quad4(out, slot, ...(s > 0 ? p : [p[1], p[0], p[3], p[2]]), color);
    }
  };
  const disk = (r, y, up, color, slot) => {
    for (let i = 0; i < n; i++) {
      const p = [at(i, r, y), at(i + 1, r, y), [c[0], y, c[1]]];
      tri(out, slot, ...((s > 0) === up ? [p[1], p[0], p[2]] : p), color);
    }
  };
  // Landing and curved steps down to the churchyard.
  const m = pick(detail, 2, 2, 4, 9);
  for (let i = 0; i <= m; i++) {
    const y = 2.4 * (1 - i / (m + 1)),
      r = 7.4 + (i / m) * 3.4;
    ring(r, i === m ? -1.2 : y - 2.4 / (m + 1) - 0.02, r, y, STEP, 'stone');
    if (i) ring(r, y, r - 3.4 / m - 0.02, y, STEP, 'stone');
  }
  disk(7.4, 2.4, true, STEP, 'stone');
  for (let i = 0; i < 6; i++) {
    const a = ((i + 0.42 + (i > 2 ? 0.16 : 0)) / 6) * Math.PI;
    column(out, [c[0] + 6.15 * Math.cos(a), c[1] + s * 6.15 * Math.sin(a)], detail > 1 ? 0.62 : 0.8, 2.4, 14, detail, LOW, detail > 2 ? 10 : undefined, TRIM, false, s * a);
  }
  disk(7.13, 14, false, SHADE, 'trim');
  const profile = plain(LOWER, detail);
  for (let i = 0; i + 1 < profile.length; i++) ring(7.15 + profile[i][0], profile[i][1], 7.15 + profile[i + 1][0], profile[i + 1][1], TRIM);
  // Stepped stone half dome.
  const dome = detail > 2 ? [[7.1, 17], [7.1, 17.7], [6.3, 17.7], [6.3, 18.5], [5.5, 18.5], [5.5, 19.2], [4.6, 20.4], [3, 21.6], [1.4, 22.3], [0, 22.5]] : detail === 2 ? [[7.1, 17], [6.6, 18.2], [5.5, 19.2], [3, 21.6], [0, 22.5]] : [[7.1, 17], [5, 20], [0, 22.5]];
  for (let i = 0; i + 1 < dome.length; i++) ring(dome[i][0], dome[i][1], dome[i + 1][0], dome[i + 1][1], CARVED);
  const F = s > 0 ? south(37.2) : north(-37.2);
  flat(out, 'glass', F, -1.6, 1.6, 2.4, 9.4, 0.1, DOOR);
  if (detail > 1) flat(out, 'trim', F, -2.2, 2.2, 9.4, 10.2, 0.35, TRIM);
  // Great window over the porch between niches.
  archWindow(out, F, 0, 2, 20.6, 24.2, detail, { glass: GLASS, stone: TRIM, bar: SHADE, frame: 0.5, d: 0.1 });
  if (detail > 1) for (const e of [-4.7, 4.7]) archWindow(out, F, e, 0.75, 20.4, 23.6, 2, { glass: NICHE, stone: TRIM, frame: 0.3 });
  if (detail > 2) flat(out, 'trim', F, -2.6, 2.6, 26.9, 27.6, 0.4, CARVED);
  // Pediment with its three statues, and two on the corners.
  box(out, 'trim', [-9.9, 30, s > 0 ? 35.4 : -38.2], [9.9, 31, s > 0 ? 38.2 : -35.4], TRIM);
  pediment(out, s > 0 ? south(37.3) : north(-37.3), 0, 10, 31, 35.6, 1, 2.5, detail);
  for (const [x, y] of [[0, 35.4], [-9.4, 31.8], [9.4, 31.8], [-17.6, 32.4], [17.6, 32.4]]) statue(out, [x, y, s * 37], 3.4, detail, TRIM, s > 0 ? -Math.PI / 2 : Math.PI / 2);
}

// ------------------------------------------------------------------------------------ drum, dome, lantern

function dome(out, detail) {
  const c = [0, 0];
  const n = pick(detail, 16, 16, 32, 48);
  const L = (slot, p, color, o = {}) => lathe(out, slot, c, p.map(([r, y]) => [y, r, r]), n, color, { capTop: false, capBottom: false, ...o });
  // Podium and the core wall behind the columns.
  L('stone', detail > 1 ? [[21.3, 31], [21.3, 34.4], [20.9, 34.8], [20.9, 40.6]] : [[21, 31], [21, 41.4]], STONE);
  if (detail > 1) L('trim', [[20.9, 40.4], [21.3, 40.6], [21.3, 41.5], [16.8, 41.6]], TRIM);
  else L('trim', [[21, 41.4], [16.8, 41.5]], TRIM);
  L('stone', [[17, 41.4], [17, 51.4]], CARVED);
  const at = (a, r) => [r * Math.cos(a), r * Math.sin(a)];
  for (let i = 0; i < 32; i++) {
    const a = ((i + 0.5) / 32) * 2 * Math.PI;
    column(out, at(a, 19.7), detail > 1 ? 0.62 : 0.72, 41.5, 51.3, detail, TRIM, pick(detail, 3, 3, 6, 9), TRIM, detail === 2, a);
    const b = (i / 32) * 2 * Math.PI,
      F = facing(c, at(b, 1));
    if (i % 4 === 2) {
      // Every fourth bay is walled up and holds a niche.
      const w = 1.5;
      fbox(out, 'stone', F, -w, w, 41.5, 51.3, 16.9, 19.7, CARVED);
      pane(out, 'glass', F, rounded(0, 0.85, 43.6, 47.6, pick(detail, 1, 1, 3, 6)), 19.76, HONEY);
      if (detail > 2) {
        ringOf(out, 'trim', F, 0, 47.6, 0.85, 1.12, 19.86, 6, TRIM, 0, 0.5);
        flat(out, 'trim', F, -1.2, 1.2, 43.1, 43.6, 19.95, TRIM);
        flat(out, 'trim', F, -1, 1, 49.2, 50.4, 19.82, HONEY);
      }
    } else {
      const g = pick(detail, 1, 1, 1.1, 1.1);
      flat(out, 'glass', F, -g, g, 42.6, 48.4, 17.08, GLASS);
      if (detail > 1) flat(out, 'trim', F, -g - 0.35, g + 0.35, 48.4, 49.3, 17.2, TRIM);
      if (detail > 2) for (const e of [-1, 1]) flat(out, 'trim', F, e * (g + 0.17) - 0.17, e * (g + 0.17) + 0.17, 42.4, 48.4, 17.2, TRIM);
    }
  }
  // Entablature, cornice and the Stone Gallery's balustrade.
  L('trim', detail > 2 ? [[16.8, 51.3], [20.65, 51.3], [20.65, 51.9], [20.75, 51.95], [20.75, 52.7], [20.9, 52.9], [21.5, 53.1], [21.6, 53.6], [20.5, 53.8]] : detail === 2 ? [[16.8, 51.3], [20.7, 51.3], [20.8, 52.8], [21.5, 53.1], [21.6, 53.7], [20.5, 53.8]] : [[16.8, 51.3], [20.8, 51.3], [21.4, 53.6], [20.5, 53.8]], TRIM);
  L('trim', [[20.6, 53.7], [20.6, 55.9], [19.8, 55.9], [19.8, 53.5], [16.2, 53.6]], TRIM);
  if (detail > 1) for (let i = 0; i < (detail > 2 ? 192 : 32); i++) {
    const m = detail > 2 ? 192 : 32;
    if (detail > 2 && i % 6 === 0) continue;
    const F = facing(c, at((i / m) * 2 * Math.PI, 1));
    const w = detail > 2 ? 0.17 : 1.6;
    flat(out, 'glass', F, -w, w, 54.2, 55.5, detail > 2 ? 20.66 : 20.62, SHADE);
  }
  // Attic with its pilaster strips and square windows.
  L('stone', [[16.6, 53.4], [16.4, 54.6], [16.4, 64.35]], STONE);
  for (let i = 0; i < 32; i++) {
    const F = facing(c, at((i / 32) * 2 * Math.PI, 1));
    if (detail > 1 || i % 2 === 0) flat(out, 'glass', F, -0.72, 0.72, 60.3, 62.2, 16.5, DARK);
    if (detail < 2) continue;
    const G = facing(c, at(((i + 0.5) / 32) * 2 * Math.PI, 1));
    if (detail > 2) {
      fbox(out, 'trim', G, -0.42, 0.42, 54.8, 64.2, 16.2, 16.75, TRIM);
      for (const [y, Y] of [[59.9, 60.3], [62.2, 62.6]]) flat(out, 'trim', F, -1.05, 1.05, y, Y, 16.62, TRIM);
      for (const e of [-1, 1]) flat(out, 'trim', F, e * 0.88 - 0.16, e * 0.88 + 0.16, 60.3, 62.2, 16.62, TRIM);
      flat(out, 'trim', F, -0.95, 0.95, 55.6, 59, 16.5, CARVED);
    } else flat(out, 'trim', G, -0.42, 0.42, 54.8, 64.2, 16.62, TRIM);
  }
  L('trim', detail > 1 ? [[16.4, 64.1], [16.8, 64.4], [17.5, 65], [17.6, 65.7], [16.9, 65.9], [16.9, 66.6], [15.9, 67]] : [[16.4, 64.1], [17.5, 65.6], [15.6, 67.1]], TRIM);
  // Lead dome: thirty-two ribs over an ellipse a little taller than a half ball.
  const R = 16.5,
    base = 66.7,
    b = 19.2;
  const curve = (k) => {
    const top = Math.asin(Math.sqrt(1 - (4 / R) ** 2)); // stops at the lantern's foot
    const a = top * k;
    return [R * Math.cos(a), base + b * Math.sin(a)];
  };
  const m = pick(detail, 4, 4, 6, 14);
  const p = Array.from({ length: m + 1 }, (_, i) => curve(i / m));
  // Its facets meet under the ribs.
  lathe(out, 'lead', c, p.map(([r, y]) => [y, r, r]), detail > 1 ? 32 : 16, LEAD, { capTop: false, capBottom: false, rotation: Math.PI / 32 });
  if (detail > 1)
    for (let i = 0; i < 32; i++) {
      const G = facing(c, at(((i + 0.5) / 32) * 2 * Math.PI, 1));
      const k = detail > 2 ? 12 : m;
      const q = Array.from({ length: k + 1 }, (_, j) => curve(detail > 2 ? 0.01 + (0.93 * j) / k : j / k));
      for (let j = 0; j < k; j++) {
        const [r0, y0] = q[j],
          [r1, y1] = q[j + 1];
        const w0 = 0.1 + r0 * 0.019,
          w1 = 0.1 + r1 * 0.019,
          h = detail > 2 ? 0.26 : 0.1;
        const lift = (r, y) => [r * (1 + h / R) , y + h * ((y - base) / b)];
        const [a0, z0] = lift(r0, y0),
          [a1, z1] = lift(r1, y1);
        quad4(out, 'lead', G.P(-w0, z0, a0), G.P(w0, z0, a0), G.P(w1, z1, a1), G.P(-w1, z1, a1), RIB);
        if (detail < 3) continue;
        quad4(out, 'lead', G.P(w0, z0, a0), G.P(w0, y0, r0 - 0.2), G.P(w1, y1, r1 - 0.2), G.P(w1, z1, a1), LEAD);
        quad4(out, 'lead', G.P(-w0, y0, r0 - 0.2), G.P(-w0, z0, a0), G.P(-w1, z1, a1), G.P(-w1, y1, r1 - 0.2), LEAD);
      }
      if (detail > 2) {
        // Round foot of each lead panel.
        const F = facing(c, at((i / 32) * 2 * Math.PI, 1));
        const [r, y] = curve(0.05);
        ringOf(out, 'lead', F, 0, y + 0.5, 0.75, 1.05, r + 0.16, 6, RIB, 0.5, 1);
      }
    }
  lantern(out, detail);
}

function lantern(out, detail) {
  if (detail < 2) return lanternFar(out);
  const c = [0, 0],
    n = pick(detail, 6, 6, 8, 20);
  const L = (slot, p, color, k = n, o = {}) => lathe(out, slot, c, p.map(([r, y]) => [y, r, r]), k, color, { capTop: false, capBottom: false, ...o });
  // Golden Gallery.
  L('trim', [[3.9, 84.6], [4.5, 85], [4.6, 85.5], [3.2, 85.6]], TRIM);
  L('gilt', [[4.4, 85.5], [4.4, 86.6], [4.25, 86.6], [4.25, 85.5]], rgb('b9a06a'));
  if (detail > 2) ringGilt(out, 4.42, 86.5);
  L('stone', [[3.2, 85.4], [3.1, 88]], STONE);
  L('trim', [[3.1, 87.7], [3.5, 87.9], [3.5, 88.3], [2.3, 88.4]], TRIM);
  L('stone', [[2.2, 88.2], [2.2, 95]], CARVED, pick(detail, 4, 4, 8, 16));
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2,
      F = facing(c, [Math.cos(a), Math.sin(a)]);
    pane(out, 'glass', F, rounded(0, 0.7, 88.7, 92.6, pick(detail, 1, 1, 3, 6)), 2.28, DARK);
    for (const e of detail > 1 ? [-1.15, 1.15] : [0]) {
      const p = F.P(e, 0, 2.75);
      if (detail > 1) column(out, [p[0], p[2]], 0.3, 88.3, 94.6, detail, TRIM, detail > 2 ? 8 : 4, TRIM, true);
    }
    fbox(out, 'trim', F, -1.6, 1.6, 94.5, 95.7, 0, 3.2, TRIM, { bottom: true });
    if (detail > 1) fbox(out, 'trim', F, -1.85, 1.85, 95.7, 96.3, 0, 3.55, TRIM, { bottom: true });
    if (detail > 2) for (const e of [-1.4, 1.4]) {
      const p = F.P(e, 0, 3);
      urn(out, [p[0], p[2]], 96.2, 1.9, 0.34, detail, TRIM);
    }
    if (detail > 1) disc(out, 'glass', F, 0, 98.4, 0.55, 2.02, detail > 2 ? 10 : 6, DARK);
    if (detail > 2) ringOf(out, 'trim', F, 0, 98.4, 0.55, 0.8, 2.12, 10, TRIM);
  }
  L('stone', [[2.3, 96], [1.95, 97], [1.95, 99.8]], STONE);
  L('trim', [[1.95, 99.6], [2.4, 99.9], [2.4, 100.3], [2, 100.4]], TRIM);
  L('lead', [[2, 100.3], [1.85, 101.4], [1.3, 102.5], [0.7, 103.1]], DARK_LEAD);
  L('gilt', detail > 1 ? [[0.75, 103], [0.75, 103.3], [0.45, 103.6], [0.45, 104.6], [0.7, 104.9]] : [[0.75, 103], [0.6, 105]], GOLD, pick(detail, 4, 4, 6, 10));
  const k = pick(detail, 2, 3, 4, 7);
  L('gilt', Array.from({ length: k + 1 }, (_, i) => {
    const a = -Math.PI / 2 + (i / k) * Math.PI;
    return [Math.max(0.02, 0.95 * Math.cos(a)), 105.8 + 0.95 * Math.sin(a)];
  }), GOLD, pick(detail, 5, 5, 8, 12));
  const w = detail > 1 ? 0.3 : 0.42;
  beam(out, 'gilt', [0, 106.6, 0], [0, 111.3, 0], w, w, GOLD);
  beam(out, 'gilt', [0, 109.7, -1.5], [0, 109.7, 1.5], w, w, GOLD);
  if (detail > 2) for (const p of [[0, 111, 0], [0, 109.7, -1.5], [0, 109.7, 1.5]]) lathe(out, 'gilt', [p[0], p[2]], [[p[1] - 0.35, 0.1, 0.1], [p[1], 0.38, 0.38], [p[1] + 0.35, 0.1, 0.1]], 6, GOLD);
}
/** The lantern from a distance. */
function lanternFar(out, far = false) {
  const L = (slot, p, color, k = 6) => lathe(out, slot, [0, 0], p.map(([r, y]) => [y, r, r]), k, color, { capTop: false, capBottom: false });
  if (far) L('stone', [[4.9, 84.6], [3.1, 86.6], [3.2, 95.6], [2, 97], [1.9, 100.3]], TRIM);
  else L('stone', [[4.8, 84.4], [4.5, 86.4], [3, 86.4], [3, 94.6], [3.6, 94.6], [3.6, 96.4], [2, 97], [1.9, 100.3]], TRIM);
  for (let i = 0; i < 4 && !far; i++) {
    const a = (i / 2) * Math.PI;
    flat(out, 'glass', facing([0, 0], [Math.cos(a), Math.sin(a)]), -0.7, 0.7, 88.4, 93.4, 3.05, DARK);
  }
  L('lead', [[2, 100.3], [0.7, 103.1]], DARK_LEAD);
  L('gilt', far ? [[0.6, 103], [1.1, 105.8], [0.2, 106.9]] : [[0.7, 103], [0.6, 105], [1, 105.8], [0.2, 106.9]], GOLD, far ? 4 : 5);
  beam(out, 'gilt', [0, 106.6, 0], [0, 111.3, 0], 0.45, 0.45, GOLD);
  beam(out, 'gilt', [0, 109.7, -1.5], [0, 109.7, 1.5], 0.45, 0.45, GOLD);
}
function ringGilt(out, r, y) {
  lathe(out, 'gilt', [0, 0], [[y, r, r], [y + 0.18, r + 0.08, r + 0.08], [y + 0.25, r - 0.2, r - 0.2]], 24, GOLD, { capTop: false, capBottom: false });
}

function build(out, detail) {
  walls(out, detail);
  roofs(out, detail);
  apse(out, detail);
  westFront(out, detail);
  for (const s of [1, -1]) {
    bellTower(out, s, detail);
    porch(out, s, detail);
  }
  dome(out, detail);
}

/** From afar: the body with its dark windows, towers, shadowed peristyle, dome and lantern. */
function skyline(out) {
  const mass = (x0, z0, x1, z1) => extrude(out, 'stone', [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], -1.2, 31.6, STONE, { topSlot: 'lead', topColor: ROOF });
  mass(-84.3, -27.3, -53.6, 27.3);
  mass(-54, -18.6, 63, 18.6);
  mass(-25.6, -25.5, 25.6, 25.5);
  mass(-18.9, -37.2, 18.9, 37.2);
  lathe(out, 'stone', [61.8, 0], [[-1.2, 8.2, 8.2], [33.6, 8.2, 8.2]], 7, STONE);
  for (const [a, b, along] of [[-86, -20, true], [20, 62, true], [20, 37, false], [-37, -20, false]]) {
    const P = (l, y, w) => (along ? [l, y, w] : [-w, y, l]);
    quad4(out, 'lead', P(a, 31.5, -8.6), P(a, 35.4, 0), P(b, 35.4, 0), P(b, 31.5, -8.6), ROOF);
    quad4(out, 'lead', P(a, 35.4, 0), P(a, 31.5, 8.6), P(b, 31.5, 8.6), P(b, 35.4, 0), ROOF);
  }
  tri(out, 'lead', [62, 31.5, 8.6], [62, 31.5, -8.6], [62, 35.4, 0], ROOF);
  for (const s of [1, -1]) {
    const F = (z) => (s > 0 ? south(z) : north(-z));
    for (const [z, l] of [[27.3, [-77.4, -63]], [18.6, [-50, -39.6, -29.2, 29.2, 39.1, 49.4]], [37.2, [-12.6, 12.6]]])
      for (const x of l) for (const [y, Y, h, c] of [[4.3, 10.4, 1.5, GLASS], [19.6, 24.2, 1.4, z > 27.2 && z < 28 ? GLASS : NICHE]]) flat(out, 'glass', F(z), x * s - h, x * s + h, y, Y, 0.15, c);
    for (const [z, x0, x1] of [[27.3, -84.3, -53.6], [18.6, -53.6, -25.6], [37.2, -18.9, 18.9], [18.6, 25.6, 63]]) {
      const [a, b] = s > 0 ? [x0, x1] : [-x1, -x0];
      flat(out, 'trim', F(z), a, b, 16, 17, 0.16, TRIM);
      flat(out, 'trim', F(z), a, b, 29.3, 32.4, 0.16, TRIM);
      quad4(out, 'trim', F(z).P(a, 32.4, 0.16), F(z).P(b, 32.4, 0.16), F(z).P(b, 31.5, -1), F(z).P(a, 31.5, -1), SHADE);
    }
    halfRound(out, 'trim', s, [[9.6, -1.2], [7.4, 2.4], [6.4, 2.4], [6.4, 14], [7.4, 14]], NICHE);
    halfRound(out, 'trim', s, [[7.4, 14], [7.4, 17], [0, 22.4]], TRIM);
    bellTowerFar(out, [-77.45, 20.45 * s], s, 6, true);
  }
  // West portico: shadowed recess behind pale columns.
  const W = west(-84.3);
  for (const [y, Y] of [[2.4, 14], [17.4, 27.7]]) flat(out, 'glass', W, -10, 10, y, Y, 0.2, SHADE);
  for (const s of [1, -1]) {
    for (const z of [3.2, 9.3, 15.3]) flat(out, 'trim', W, s * z - 1.1, s * z + 1.1, 2.4, 14, 1.4, TRIM);
    for (const z of [3.2, 9.3]) flat(out, 'trim', W, s * z - 1.05, s * z + 1.05, 17.4, 27.7, 1.2, TRIM);
  }
  box(out, 'trim', [-87, 14, -17.4], [-84, 17.4, 17.4], TRIM, true);
  box(out, 'trim', [-87, 27.7, -11.6], [-84, 30.4, 11.6], TRIM, true);
  tri(out, 'trim', W.P(-11.9, 30.3, 2.6), W.P(11.9, 30.3, 2.6), W.P(0, 36.4, 2.6), TRIM);
  box(out, 'stone', [-94, -1.2, -16], [-84, 1.3, 16], STEP);
  // Drum, dome, lantern.
  const n = 12;
  const L = (slot, p, color, k = n) => lathe(out, slot, [0, 0], p.map(([r, y]) => [y, r, r]), k, color, { capTop: false, capBottom: false });
  L('stone', [[21.2, 31], [21.2, 41.5], [19.5, 41.5]], STONE);
  L('stone', [[19.5, 41.5], [19.5, 51.3]], SHADE);
  for (let i = 0; i < n * 2; i++) {
    const a = ((Math.floor(i / 2) + 0.5) / n) * 2 * Math.PI,
      e = i % 2 ? 2.5 : -2.5;
    flat(out, 'trim', facing([0, 0], [Math.cos(a), Math.sin(a)]), e - 0.95, e + 0.95, 41.5, 51.3, 18.98, TRIM);
  }
  L('trim', [[19.5, 51.3], [21.2, 51.3], [21.2, 55.9], [16.6, 55.9]], TRIM);
  L('stone', [[16.6, 55.9], [17, 66.4]], STONE);
  L('lead', [[17, 66.4], [15.3, 74.2], [11.2, 81], [4, 85.4]], LEAD);
  lanternFar(out, true);
}
/** A transept porch from a distance: half a drum against the front. */
function halfRound(out, slot, s, p, color, n = 4) {
  const at = (i, [r, y]) => {
    const a = (i / n) * Math.PI;
    return [r * Math.cos(a) * s, y, (37.1 + r * Math.sin(a)) * s];
  };
  for (let i = 0; i < n; i++)
    for (let j = 0; j + 1 < p.length; j++) {
      if (p[j + 1][0] > 0) quad4(out, slot, at(i + 1, p[j]), at(i, p[j]), at(i, p[j + 1]), at(i + 1, p[j + 1]), color);
      else tri(out, slot, at(i + 1, p[j]), at(i, p[j]), at(i, p[j + 1]), color);
    }
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: Object.keys(surfaces) });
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
