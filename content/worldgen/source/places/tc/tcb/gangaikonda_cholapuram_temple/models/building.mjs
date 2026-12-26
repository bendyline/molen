/**
 * Brihadisvara Temple, Gangaikonda Cholapuram, about 1035: the Chola tower whose sides bend inward as they
 * rise, two upright storeys and seven receding ones of little shrines under a domed crown, with the long
 * pillared hall before it, the hall's stair, and the small Kailasa shrine beside the tower.
 *
 * Frame (footprint.json): origin in the middle of the mapped plan, +Z east along the axis to the entrance, +X
 * north; Y = 0 is the lawn. The published 55 m and 30.5 m width fix the scale; the heights and half-widths of
 * the storeys come from cameras solved on two photographs against that plan. Levels: 0 skyline … 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { facade, fan, fbox, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, figure, flat, kudu, kuta, lid, mould, offset, pick, pilaster, plan, rect, shala, sides, sq, stairs, turn } from './indic.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.95 },
  tower: { slot: 'roof', graph: 'stone_granite', roughness: 0.95 },
  ashlar: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.95 },
  plaster: { slot: 'trim', graph: 'plaster_lime', roughness: 0.95 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.9 },
};
const STONE = rgb('ab8a68'),
  WARM = rgb('a07a55'),
  LEDGE = rgb('8a7260'),
  TOWER = rgb('ad8a72'),
  PINK = rgb('ba9680'),
  SHADE = rgb('8f7261'),
  WALL = rgb('ad8f69'),
  PALE = rgb('c2ae96'),
  GREY = rgb('776a5d'),
  NICHE = rgb('6d5344'),
  RECESS = rgb('5a493b'),
  DARK = rgb('2f2620'),
  BRONZE = rgb('3d372f'),
  SHRINE = rgb('c09a7c');

const V = [0, -29.6], // middle of the tower
  H = 15.24; // half its width
/** Underside of a storey's eave and the tower's half-width there: two upright storeys, seven receding. */
const EAVES = [[8.6, 16.1], [14.7, 16.1], [22, 13], [27.7, 10.6], [32.5, 8.8], [36.5, 7], [40, 5.8], [43, 4.9], [45.6, 3.9]];
/** How far out from the axis the row of little shrines under each receding eave stands. */
const ROWS = [0, 0, 14.5, 11.3, 9, 7.4, 6, 5];

/** Five bays a side, the corner bays square and the middle one widest, with recesses between. */
const BAYS = [[-1, 1], [-0.72, 1], [-0.72, 0.945], [-0.6, 0.945], [-0.6, 1], [-0.32, 1], [-0.32, 0.945], [-0.2, 0.945], [-0.2, 1.02], [0.2, 1.02], [0.2, 0.945], [0.32, 0.945], [0.32, 1], [0.6, 1], [0.6, 0.945], [0.72, 0.945], [0.72, 1]];
const SPANS = [[-0.86, 0.13, 1], [-0.46, 0.13, 1], [0, 0.19, 1.02], [0.46, 0.13, 1], [0.86, 0.13, 1]];

/** A rounded stone eave whose lower lip is at y. */
const eave = (out, slot, ring, y, d, color, reach = 1, back = 0) =>
  mould(out, slot, ring, d > 1 ? [[-back, y - 0.35], [reach * 0.55, y - 0.15], [reach, y], [reach * 0.92, y + 0.45], [reach * 0.45, y + 0.8], [0, y + 0.95]] : [[0, y - 0.35], [reach, y], [reach * 0.8, y + 0.55], [0, y + 0.95]], color);

function walls(out, d) {
  const body = d > 1 ? plan(V, H, BAYS) : sq(V, H);
  if (!d) {
    mould(out, 'stone', sq(V, H + 1), [[0.8, -6], [0.8, 1], [0, 1.2], [0, 8.8]], STONE);
    mould(out, 'stone', sq(V, H + 0.6), [[0, 8.8], [0, 15.6]], WARM, { top: true });
    return;
  }
  // platform and the rounded mouldings of the base
  mould(out, 'ashlar', sq(V, 17.2), [[0, -6], [0, 0.7], [-1.4, 0.8]], WARM);
  mould(out, 'stone', body, d === 3 ? [[0.84, 0.7], [0.84, 1.15], [0.55, 1.25], [0.55, 1.5], [0.74, 1.6], [0.8, 1.8], [0.74, 2.02], [0.55, 2.12], [0.3, 2.2], [0.3, 2.42], [0.52, 2.46], [0.52, 2.78], [0.05, 2.86], [0, 2.9], [0, 8.4]] : d === 2 ? [[0.84, 0.7], [0.84, 1.3], [0.55, 1.5], [0.78, 1.85], [0.3, 2.2], [0.5, 2.7], [0, 2.86], [0, 8.4]] : [[1, 0.7], [1, 1.9], [0, 2.7], [0, 8.4]], STONE);
  eave(out, 'stone', sq(V, H), 8.6, d, LEDGE, 1, 0.9);
  mould(out, 'stone', body, d > 1 ? [[0, 9.5], [0.35, 9.55], [0.35, 10.2], [0, 10.3], [0, 14.5]] : [[0, 9.5], [0, 14.5]], STONE);
  eave(out, 'stone', sq(V, H), 14.7, d, LEDGE, 1, 0.9);
  lid(out, 'tower', sq(V, H), 15.65, SHADE);
  for (const [y0, y1] of [[2.88, 8.3], [10.3, 14.4]])
    for (const F of sides(V, H)) {
      if (d === 1) {
        for (const [u, w] of SPANS) flat(out, 'dark', F, (u + w) * H + 0.35, (u + w) * H + 1.35, y0, y1, 0.06, SHADE);
        continue;
      }
      for (const [u, w, k] of SPANS) {
        const G = facade(F.P(u * H, 0, (k - 1) * H).filter((_, i) => i !== 1), F.along);
        for (const s of [-1, 1]) pilaster(out, 'stone', G, s * (w * H - 0.4), y0, y1, 0.27, 0.22, STONE, d);
        const n = 0.62,
          top = y0 + (y1 - y0) * 0.66;
        flat(out, 'dark', G, -n, n, y0 + 0.35, top, 0.04, SHADE);
        if (d === 3) for (const s of [-1, 1]) fbox(out, 'stone', G, s * (n + 0.12) - 0.13, s * (n + 0.12) + 0.13, y0 + 0.2, top + 0.1, 0, 0.3, WARM);
        fbox(out, 'stone', G, -n - 0.5, n + 0.5, top, top + 0.25, 0, 0.42, WARM, { bottom: true });
        figure(out, 'stone', G, 0, y0 + 0.4, (top - y0) * 0.86, 0.04, WALL, d, 0.1);
        if (d === 3) kudu(out, 'stone', G, 0, top + 0.25, 0.52, 0, 0.25, 2, [WARM, SHADE]);
      }
      // the round pilasters standing in the shaded recesses
      for (const [a, b] of [[0.6, 0.72], [0.2, 0.32]]) for (const s of [-1, 1]) flat(out, 'dark', F, Math.min(s * a, s * b) * H, Math.max(s * a, s * b) * H, y0, y1 + 0.1, -0.055 * H + 0.03, RECESS);
      // and in the upper storey the floor of each recess, over the eave
      if (y0 > 9) for (const [a, b] of [[-0.72, -0.6], [-0.32, -0.2], [0.2, 0.32], [0.6, 0.72]]) quad4(out, 'stone', F.P(a * H, 9.53, 0.02), F.P(b * H, 9.53, 0.02), F.P(b * H, 9.53, -0.06 * H), F.P(a * H, 9.53, -0.06 * H), LEDGE);
      for (const u of [-0.66, -0.26, 0.26, 0.66]) pilaster(out, 'stone', F, u * H, y0, y1, 0.25, -0.055 * H + 0.55, STONE, d);
      if (d === 3) for (const u of [-0.98, -0.72, -0.46, -0.13, 0.13, 0.46, 0.72, 0.98]) kudu(out, 'stone', F, u * H, y1 + 0.35, 0.42, 0.4, 0.98, 2, [STONE, SHADE]);
    }
}

/** One receding storey: its wall, its eave, and the row of little shrines standing on the eave below. */
function storey(out, i, d) {
  const [y0] = EAVES[i - 1],
    [y1, h1] = EAVES[i],
    foot = y0 + 0.9,
    H1 = y1 - foot,
    wall = h1 - (i < 5 ? 1 : 0.6),
    last = i === EAVES.length - 1;
  mould(out, 'tower', sq(V, wall), [[0, foot - 0.1], [0, y1]], TOWER);
  eave(out, 'tower', sq(V, wall), y1, d === 3 ? 2 : 1, d ? TOWER : SHADE, h1 - wall);
  if (d === 3 && i < 7) for (const F of sides(V, wall)) for (let k = 0, m = 12 - i; k < m; k++) kudu(out, 'tower', F, (((k + 0.5) / m) * 2 - 1) * wall, y1 + 0.28, 0.36, 0.3, h1 - wall + 0.03, 1, [PINK, SHADE]);
  lid(out, 'tower', sq(V, wall), y1 + 0.95, SHADE);
  if (last) return;
  const edge = ROWS[i],
    colors = [PINK, TOWER, SHADE],
    tall = H1 * (i < 4 ? 1.02 : 1.1),
    k = edge * 0.13;
  for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) kuta(out, 'tower', [V[0] + a * (edge - k), V[1] + b * (edge - k)], foot - 0.1, k * 1.08, tall, d, colors);
  const deep = Math.min(1.7, edge - wall + 0.2);
  for (const F of sides(V, edge)) {
    if (d < 2) {
      shala(out, 'tower', F, 0, foot - 0.1, edge * 0.2, -deep, 0.1, tall, 0, colors);
      for (const s of [-1, 1]) shala(out, 'tower', F, s * edge * 0.5, foot - 0.1, edge * 0.15, -deep, 0, tall * 0.92, 0, colors);
      continue;
    }
    const fine = d === 3 && i < 5 ? 3 : d === 3 || i < 4 ? 2 : 1;
    shala(out, 'tower', F, 0, foot - 0.1, edge * 0.17, -deep, 0.15, tall, fine, colors);
    kudu(out, 'tower', F, 0, foot + tall * 0.44, tall * 0.2, 0, 0.42, fine, [PINK, NICHE]);
    for (const s of [-1, 1]) {
      shala(out, 'tower', F, s * edge * 0.47, foot - 0.1, edge * 0.13, -deep, 0, tall * 0.92, fine, colors);
      if (i < 5) kudu(out, 'tower', F, s * edge * 0.47, foot + tall * 0.42, tall * 0.17, 0, 0.25, fine, [PINK, NICHE]);
      // the narrow shrines between, each a tall horseshoe on a pillared niche
      for (const u of i < 6 ? [0.25, 0.67] : [0.67]) {
        const w = edge * 0.052;
        fbox(out, 'tower', F, s * edge * u - w, s * edge * u + w, foot - 0.1, foot + tall * 0.48, -deep, -0.12, PINK);
        kudu(out, 'tower', F, s * edge * u, foot + tall * 0.44, tall * 0.23, -deep, 0.1, fine, [TOWER, NICHE]);
      }
    }
  }
}

function crown(out, d) {
  const n = pick(d, 6, 8, 12, 20),
    q = pick(d, 1.05, 1.02, 1, 1);
  if (!d) return turn(out, 'tower', V, [[46, 2.4], [49, 3.4], [51.2, 3], [53.4, 0.5], [55, 0]], 6, TOWER);
  turn(out, 'tower', V, [[46.4, 2.5 * q], [48.9, 2.35 * q]], n, SHADE);
  turn(out, 'tower', V, (d > 1 ? [[48.7, 2.3], [48.6, 2.95], [49.1, 3.08], [49.9, 3.05], [50.8, 2.75], [51.8, 2.1], [52.7, 1.22], [53.3, 0.55]] : [[48.6, 3], [49.9, 3.08], [51.6, 2.25], [53.3, 0.5]]).map(([y, r]) => [y, r * q]), n, PINK);
  turn(out, 'dark', V, d > 1 ? [[53.2, 0.4], [53.5, 0.42], [53.7, 0.2], [54, 0.5], [54.3, 0.42], [54.5, 0.16], [55, 0]] : [[53.2, 0.4], [54.1, 0.5], [55, 0]], d > 1 ? 8 : 4, BRONZE);
  for (const F of sides(V, 0)) kudu(out, 'tower', F, 0, 48.35, 1.25, 2, 4, Math.max(d, 1), [PINK, NICHE]);
  if (d < 2) return;
  for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    // the seated bulls at the corners of the platform under the dome
    const [x, z] = [V[0] + a * 2.75, V[1] + b * 2.75];
    box(out, 'tower', x - 0.5, 46.4, z - 0.5, x + 0.5, 47.3, z + 0.5, PINK);
    turn(out, 'tower', [x + a * 0.35, z + b * 0.35], [[47.1, 0.32], [47.7, 0.36], [48, 0.12]], 5, PINK);
  }
}

const Z0 = -6.4, // west end of the hall
  Z1 = 44.4, // its front
  X = 14.9,
  FLOOR = 3.5,
  TOP = 8.6;
/** The long low hall and the taller, half-ruined block that joins it to the tower. */
function hall(out, d) {
  const long = rect(-X, Z0, X, Z1),
    neck = rect(-9.6, -15, 9.6, Z0 + 0.5);
  mould(out, 'ashlar', neck, [[0, -6], [0, 14.6]], WARM, { top: true, topColor: GREY });
  if (!d) {
    mould(out, 'ashlar', long, [[2, -7], [2, 0.7], [0.4, 2.8], [0, 3.1], [0, TOP]], WALL, { top: true, topColor: GREY });
    box(out, 'plaster', -7.8, 14, -13.2, 7.8, 22, -3.4, PALE);
    box(out, 'plaster', -12.8, TOP - 0.1, Z0, 12.8, 15.4, 2, GREY);
    return;
  }
  mould(out, 'ashlar', long, d === 3 ? [[2.4, -7], [2.4, 0.7], [1.5, 0.8], [1.5, 1.15], [1.1, 1.25], [1.1, 1.5], [1.35, 1.6], [1.45, 1.85], [1.35, 2.1], [1, 2.2], [0.6, 2.25], [0.6, 2.42], [0.8, 2.46], [0.8, 2.82], [0.1, 2.86], [0, 2.95], [0, TOP]] : d === 2 ? [[2.4, -7], [2.4, 0.7], [1.5, 0.8], [1.1, 1.4], [1.4, 1.85], [0.6, 2.25], [0.8, 2.75], [0, 2.95], [0, TOP]] : [[2.2, -7], [2.2, 0.7], [1, 1.4], [0, 2.85], [0, TOP]], WALL, { top: true, topColor: GREY });
  // the coping that survives over the front and round its corners
  for (const [x0, x1, z0, z1] of [[-X - 0.3, X + 0.3, Z1 - 0.9, Z1 + 0.35]]) mould(out, 'ashlar', rect(x0, z0, x1, z1), [[-0.25, TOP - 0.6], [0.15, TOP - 0.4], [0.15, TOP - 0.05], [-0.2, TOP + 0.3]], PALE, { top: true });
  if (d > 1) for (const s of [-1, 1]) {
    // lion frieze under the wall, spouts, and the figures in the western part of the wall
    const F = s < 0 ? facade([-X, 0], [0, 1]) : facade([X, 0], [0, -1]);
    const at = (z) => (s < 0 ? z : -z);
    const m = pick(d, 0, 0, 24, 58);
    for (let i = 0; i < m; i++) {
      const z = Z0 + 1 + ((Z1 - Z0 - 2) * (i + 0.5)) / m,
        w = d === 3 ? 0.27 : 0.6;
      fbox(out, 'ashlar', F, at(z) - w, at(z) + w, 2.8, 3.25, 0, 0.55, WARM);
    }
    for (let i = 0; i < 7; i++) {
      const z = 6.6 + i * 2.3 + (i === 6 ? 2 : 0);
      flat(out, 'dark', F, at(z) - 0.32, at(z) + 0.32, 3.5, 5.75, 0.03, DARK);
      figure(out, 'ashlar', F, at(z), 3.55, 1.75, 0.03, WALL, d === 3 ? 3 : 2, 0.1);
    }
    for (let i = 0; i < 8; i++) {
      const z = -5.6 + i * 1.25;
      pilaster(out, 'ashlar', F, at(z), 3.3, 7.4, 0.17, 0.25, WARM, d);
    }
    fbox(out, 'ashlar', F, Math.min(at(-6.2), at(4)), Math.max(at(-6.2), at(4)), 7.4, 7.9, 0, 0.55, WARM, { bottom: true });
    if (d === 3) for (let i = 0; i < 6; i++) fbox(out, 'ashlar', F, at(14 + i * 5.4) - 0.12, at(14 + i * 5.4) + 0.12, 4.3, 4.55, 0, 0.75, WARM, { bottom: true });
    // steps up to the side door between tower and hall
    stairs(out, 'ashlar', s < 0 ? facade([-9.6, 0], [0, 1]) : facade([9.6, 0], [0, -1]), Math.min(at(-12.4), at(-8.8)), Math.max(at(-12.4), at(-8.8)), 0, FLOOR, 1, 6.6, pick(d, 1, 1, 6, 12), WALL, -6);
    const N = s < 0 ? facade([-9.6, 0], [0, 1]) : facade([9.6, 0], [0, -1]);
    fbox(out, 'ashlar', N, Math.min(at(-13), at(-8.2)), Math.max(at(-13), at(-8.2)), -6, FLOOR, 0, 1.1, WALL);
    flat(out, 'dark', N, at(-10.6) - 1, at(-10.6) + 1, FLOOR, 6.8, 0.06, DARK);
    // the broken western pier of the second storey
    const [a, b] = [Math.min(s * 11.2, s * 14.6), Math.max(s * 11.2, s * 14.6)];
    mould(out, 'stone', rect(a, Z0 + 0.1, b, Z0 + 2.9), [[0.3, TOP - 0.2], [0.3, TOP + 0.5], [0, TOP + 0.7], [0, 13.2]], WARM, { top: true });
    eave(out, 'stone', rect(a, Z0 + 0.1, b, Z0 + 2.9), 13.3, 1, LEDGE, 0.55);
    box(out, 'stone', a + 0.3, 13.6, Z0 + 0.3, b - 0.3, 16.6, Z0 + 1.9, GREY);
    box(out, 'stone', a + 0.7, 16.5, Z0 + 0.4, b - 1, 17.7, Z0 + 1.4, GREY);
  }
  // the plastered second storey and the box on top of it
  mould(out, 'plaster', rect(-12.6, Z0 + 0.2, 12.6, 1.8), [[0, TOP - 0.1], [0, 14.7], [0.5, 14.8], [0.5, 15.1], [0, 15.3], [0, 15.6]], rgb('8d8073'), { top: true, topColor: GREY });
  const upper = rect(-7.7, -13.2, 7.7, -3.3);
  mould(out, 'plaster', upper, [[0, 14.5], [0, 20.6], [1, 20.8], [1, 21.05], [0.2, 21.4]], PALE, { top: true, topColor: GREY });
  mould(out, 'plaster', upper, [[0.12, 21.3], [0.12, 21.9], [-0.2, 21.9], [-0.2, 21.3]], PINK);
  const E = facade([0, -3.3], [1, 0]);
  flat(out, 'dark', E, -0.8, 0.8, 15.6, 20, 0.05, DARK);
  if (d > 1) {
    const G = facade([0, 1.8], [1, 0]);
    for (const u of [-9, 0, 9]) flat(out, 'dark', G, u - 0.7, u + 0.7, 9, 12.6, 0.05, DARK);
    for (const s of [-1, 1]) {
      const S = s < 0 ? facade([-12.6, -2], [0, 1]) : facade([12.6, -2], [0, -1]);
      for (const u of [-1.6, 1.8]) flat(out, 'dark', S, u - 0.6, u + 0.6, 9.4, 12.6, 0.05, DARK);
    }
    // the lamp room over the door
    mould(out, 'plaster', rect(1.4, 40.6, 5.2, 43.4), [[0, TOP - 0.1], [0, 10.4], [0.25, 10.5], [0.25, 10.7]], GREY, { top: true });
  }
  front(out, d);
}

/** The front wall: a tall door between two guardians, and stairs from both sides up to its landing. */
function front(out, d) {
  const F = facade([0, Z1], [1, 0]);
  fbox(out, 'dark', F, -1.55, 1.55, FLOOR, 7.8, -0.2, 0.06, DARK);
  if (d > 1) {
    for (const s of [-1, 1]) {
      fbox(out, 'ashlar', F, s * 1.85 - 0.3, s * 1.85 + 0.3, FLOOR, 8, 0, 0.3, WALL);
      figure(out, 'ashlar', F, s * 4.9, FLOOR + 0.35, 4.3, 0, WARM, d, 0.16, s > 0);
    }
    fbox(out, 'ashlar', F, -2.15, 2.15, 7.75, 8.15, 0, 0.35, WALL, { bottom: true });
  }
  fbox(out, 'ashlar', F, -3, 3, -7, FLOOR, 0, 5.4, WALL);
  for (const s of [-1, 1]) {
    const S = s < 0 ? facade([-3, Z1], [0, 1]) : facade([3, Z1], [0, -1]);
    const u = (a, b) => (s < 0 ? [a, b] : [-b, -a]);
    stairs(out, 'ashlar', S, ...u(0.4, 4.6), 0, FLOOR, 0, 9, pick(d, 1, 3, 9, 17), WALL, -7);
    if (d > 1)
      // the outer wall of the stair steps down with it
      for (let i = 0; i < 5; i++) fbox(out, 'ashlar', S, ...u(4.6, 5.4), -7, FLOOR + 0.75 - i * 0.85, i * 1.85, (i + 1) * 1.85, WARM);
  }
  if (d > 1) fbox(out, 'ashlar', F, -3, 3, FLOOR, FLOOR + 0.8, 4.7, 5.4, WARM);
}

/** The southern Kailasa shrine beside the tower: a square sanctum under a heavy dome, and its plain fore-hall. */
function kailasa(full, d) {
  // drawn at first with taller walls and dome: the photograph gives eaves at 4.15 m and a dome of 8.8 m
  const low = ([x, y, z]) => [x, y < 4.8 ? y * 0.865 : 4.152 + (y - 4.8) * 0.7, z];
  const out = {
    addTriangle: (slot, _ref, p, _n, _uv, color) => tri(full, slot, ...p.map(low), color),
    addQuad: (slot, _ref, p, _n, _uv, color) => quad4(full, slot, ...p.map(low), color),
    addConvexPolygon: (slot, _ref, p, _n, _uv, color) => fan(full, slot, p.map(low), color),
    addCap: (slot, ref, ring, holes, height, ...rest) => full.addCap(slot, ref, ring, holes, (...at) => low([0, height(...at), 0])[1], ...rest),
  };
  const [x, z0, z1] = [-28.1, -55.2, -39.3],
    c = [x, z0 + 3.4], // middle of the dome
    mid = [x, z0 + 4.1];
  const cella = rect(x - 3.4, z0 + 0.7, x + 3.4, z0 + 7.6),
    neck = rect(x - 3.3, z0 + 7.3, x + 3.3, z0 + 10.2),
    fore = rect(x - 3.6, z0 + 9.8, x + 3.6, z1 - 0.7);
  const base = d > 1 ? [[0.9, -5], [0.9, 0.55], [0.55, 0.65], [0.5, 1.1], [0.6, 1.4], [0.2, 1.7], [0.3, 2.1], [0, 2.2], [0, 4.7]] : [[0.8, -5], [0.8, 0.7], [0, 1.8], [0, 4.7]];
  mould(out, 'stone', cella, base, STONE);
  mould(out, 'stone', neck, base.map(([o, y]) => [o * 0.95, y]), STONE);
  mould(out, 'stone', fore, base.map(([o, y]) => [o * 0.95, y]), WALL);
  if (!d) {
    lid(out, 'stone', cella, 4.7, STONE);
    lid(out, 'stone', neck, 4.7, WARM);
    lid(out, 'stone', fore, 4.7, PALE);
    return turn(out, 'plaster', c, [[4.6, 2.9], [7.8, 3.1], [9.6, 2.8], [11.5, 0]], 4, SHRINE, { rotation: Math.PI / 4 });
  }
  eave(out, 'stone', cella, 4.8, d, WARM, 0.5);
  eave(out, 'stone', offset(fore, -0.05), 4.8, d, PALE, 0.45);
  eave(out, 'stone', neck, 4.8, d, WARM, 0.5);
  lid(out, 'stone', cella, 5.7, WARM);
  lid(out, 'stone', neck, 5.7, WARM);
  lid(out, 'stone', fore, 5.7, PALE);
  const q = Math.SQRT2;
  mould(out, 'plaster', sq(c, 1.75), d > 1 ? [[0.35, 5.6], [0.35, 6], [0, 6.1], [0, 7.7], [0.6, 7.6], [0.65, 7.8], [0.2, 8.4]] : [[0, 5.6], [0, 7.6], [0.65, 7.7], [0.2, 8.4]], SHRINE);
  turn(out, 'plaster', c, (d > 1 ? [[8.3, 1.9], [8.7, 2.1], [9.4, 2.1], [10.2, 1.85], [10.9, 1.3], [11.3, 0.7], [11.5, 0]] : [[8.3, 1.95], [9.3, 2.1], [10.5, 1.6], [11.5, 0]]).map(([y, r]) => [y, r * q]), 4, SHRINE, { rotation: Math.PI / 4 });
  if (d < 2) return;
  for (const F of sides(c, 1.75)) {
    kudu(out, 'plaster', F, 0, 8.2, 0.55, -0.4, 0.5, d, [SHRINE, SHADE]);
    figure(out, 'plaster', F, 0, 5.7, 1.5, 0.3, SHRINE, d, 0.25);
    for (const s of [-1, 1]) figure(out, 'plaster', F, s * 0.75, 5.7, 1.1, 0.3, SHRINE, 2, 0.25);
  }
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    box(out, 'plaster', mid[0] + a * 3 - 0.5, 5.6, mid[1] + b * 3 - 0.5, mid[0] + a * 3 + 0.5, 6.4, mid[1] + b * 3 + 0.5, SHRINE);
    turn(out, 'plaster', [mid[0] + a * 3.3, mid[1] + b * 3.3], [[6.2, 0.3], [6.8, 0.33], [7.1, 0.1]], 5, SHRINE);
  }
  for (const F of [facade([x - 3.4, z0 + 4.1], [0, 1]), facade([x, z0 + 0.7], [-1, 0]), facade([x + 3.4, z0 + 4.1], [0, -1])]) {
    for (const u of [-3.2, -1.9, -0.95, 0.95, 1.9, 3.2]) pilaster(out, 'stone', F, u, 2.2, 4.6, 0.17, 0.22, STONE, d);
    flat(out, 'dark', F, -0.4, 0.4, 2.4, 3.9, 0.03, SHADE);
    figure(out, 'stone', F, 0, 2.4, 1.4, 0.03, PALE, 2, 0.1);
  }
  for (const [px, a] of [[x - 3.4, 1], [x + 3.4, -1]]) {
    const F = facade([px + Math.sign(px - x) * 0.2, z0 + 12.4], [0, a]);
    for (const u of [-1.9, -0.9, 0.9, 1.9]) pilaster(out, 'stone', F, u, 2.2, 4.6, 0.17, 0.2, WALL, d);
    flat(out, 'dark', F, -0.4, 0.4, 2.4, 3.8, 0.03, SHADE);
  }
}

function build(out, d) {
  walls(out, d);
  if (!d) {
    // the receding storeys as three frusta that keep the inward bend
    for (const [a, b] of [[1, 3], [3, 5], [5, 8]]) mould(out, 'tower', sq(V, 0.01), [[EAVES[a][1] - 1.6, EAVES[a][0] + 0.8], [EAVES[b][1] - 0.6, EAVES[b][0] + 0.9]].map(([h, y]) => [h, y]), TOWER);
    for (let i = 2; i < 8; i++) eave(out, 'tower', sq(V, EAVES[i][1] - 1), EAVES[i][0], 1, SHADE, 1);
    lid(out, 'tower', sq(V, 3.4), 46.5, SHADE);
  } else for (let i = 2; i < EAVES.length; i++) storey(out, i, d);
  crown(out, d);
  hall(out, d);
  kailasa(out, d);
}

const wrap = (d, maxTriangles) => layered(outward((out) => build(out, d), { maxTriangles }), { over: ['ashlar', 'stone', 'tower', 'plaster', 'dark'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
