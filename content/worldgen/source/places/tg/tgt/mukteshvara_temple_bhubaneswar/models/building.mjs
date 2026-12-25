/**
 * Mukteshvara Temple in Bhubaneswar, about AD 950: the curved tower with its great ribbed disc, the low hall under
 * eleven stone slabs, the carved wall round the court and the arched gateway on two thick pillars before it.
 *
 * Sizes come from cameras solved together on three photographs (side, front, gateway) with the published height of
 * 10.5 m; the length and width that gives agree with the mapped outline. Z runs out of the door toward the gateway
 * (west by a little north), X to the south; the origin is the middle of the temple.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { facade, fan, fbox, outwardRing, quad4, rgb, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { amalaka, beast, box, coursed, figure, flat, kalash, kudu, lid, mould, offset, pennant, pick, pilaster, plan, rect, rod, shikhara, sides, skin, spirelet, sq, studs, tiers, turn } from './indic.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.95 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.9 },
  paving: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.95 },
  cloth: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.8 },
};
const STONE = rgb('9c6343'),
  LIGHT = rgb('b5835a'),
  WARM = rgb('87503a'),
  SLAB = rgb('ab7f5c'),
  RECESS = rgb('5f3a28'),
  COPING = rgb('c6986c'),
  GREY = rgb('b3a48f'),
  DARK = rgb('20130d'),
  FACE = rgb('55301f'),
  PAVING = rgb('b39c81'),
  FLAG = rgb('e8552c'),
  IRON = rgb('4b4642');

/** Middles of the tower and the hall. */
const T = [0, -5],
  H = [0, 1.9];

/** The tower's half-width at its corners, from the outline against the sky. */
const OUTLINE = [[2.76, 2.26], [3.86, 2.2], [5, 2.09], [5.94, 1.95], [6.65, 1.8], [7.26, 1.64], [7.8, 1.46], [8.02, 1.32], [8.22, 1.16]];
const half = (y) => {
  const i = Math.max(1, OUTLINE.findIndex(([Y]) => Y >= y));
  const [[a, h], [b, k]] = [OUTLINE[i - 1], OUTLINE[i]];
  return h + ((k - h) * (y - a)) / (b - a);
};

/** Five vertical bands on every side: corner piers (their edge rounded off), lattice bands and the bolder middle. */
const BANDS = [[-0.93, 1], [-0.72, 1], [-0.71, 0.93], [-0.67, 0.93], [-0.66, 1], [-0.37, 1], [-0.36, 0.95], [-0.33, 0.95], [-0.32, 1.12], [0.32, 1.12], [0.33, 0.95], [0.36, 0.95], [0.37, 1], [0.66, 1], [0.67, 0.93], [0.71, 0.93], [0.72, 1], [0.93, 1]];
const PLAIN = [[-1, 1], [-0.7, 1], [-0.69, 0.94], [-0.34, 0.96], [-0.32, 1.12], [0.32, 1.12], [0.34, 0.96], [0.69, 0.94], [0.7, 1]];
const FEW = [[-1, 1], [-0.32, 1.02], [-0.32, 1.12], [0.32, 1.12], [0.32, 1.02]];

function tower(out, d) {
  const side = pick(d, [[-1, 1]], FEW, PLAIN, BANDS);
  const at = (h) => plan(T, h, side);
  // Base mouldings, wall and the band under the spire.
  const wall = pick(
    d,
    [[2.36, -1.2], [2.24, 2.8]],
    [[2.4, -1.2], [2.4, 0.5], [2.24, 0.8], [2.22, 2.8]],
    [[2.42, -1.2], [2.42, 0.25], [2.33, 0.3], [2.38, 0.5], [2.24, 0.85], [2.22, 2.4], [2.32, 2.5], [2.32, 2.72], [2.22, 2.78]],
    [[2.44, -1.2], [2.44, 0.16], [2.38, 0.2], [2.38, 0.3], [2.43, 0.34], [2.43, 0.46], [2.31, 0.52], [2.31, 0.6], [2.39, 0.66], [2.39, 0.78], [2.24, 0.88], [2.22, 2.36], [2.29, 2.42], [2.29, 2.52], [2.2, 2.56], [2.2, 2.62], [2.32, 2.68], [2.32, 2.8], [2.2, 2.84]],
  );
  skin(out, 'stone', wall.map(([h, y], i) => [at(h), y, d > 1 && i % 4 === 1 ? LIGHT : STONE]), STONE);
  const n = pick(d, 3, 5, 9, 25),
    rows = Array.from({ length: n + 1 }, (_, j) => 2.78 + ((8.22 - 2.78) * j) / n).map((y) => [y, half(Math.max(2.77, y))]);
  shikhara(out, 'stone', T, d === 3 ? coursed(rows, 0.045, 0.26) : rows, side, [STONE, WARM], { reveal: 0.12 });
  if (d) {
    // The heavier middle on the hall's side, and the block that joins the two buildings.
    const F = facade([T[0], T[1]], [1, 0]);
    fbox(out, 'stone', F, -1.25, 1.25, -1.2, 3.82, 1.9, 3.95, WARM);
    fbox(out, 'stone', F, -0.82, 0.82, 3.7, 4.56, 1.9, 3.14, STONE);
    const front = [[4.54, 2.83], [5.34, 2.74], [6.04, 2.62], [6.74, 2.43], [7.38, 2.23], [7.76, 2.05]];
    for (let i = 0; i + 1 < front.length; i++) {
      const [[a, p], [b, q]] = [front[i], front[i + 1]],
        w = 0.78 - i * 0.05,
        v = 0.73 - i * 0.05;
      quad4(out, 'stone', F.P(-w, a, p), F.P(w, a, p), F.P(v, b, q), F.P(-v, b, q), STONE);
      quad4(out, 'stone', F.P(w, a, p), F.P(w, a, 1.4), F.P(v, b, 1.4), F.P(v, b, q), WARM);
      quad4(out, 'stone', F.P(-w, a, 1.4), F.P(-w, a, p), F.P(-v, b, q), F.P(-v, b, 1.4), WARM);
      if (d === 3) for (let k = 0; k < 3; k++) fbox(out, 'stone', F, -w * 0.98, w * 0.98, a + 0.08 + (k * (b - a)) / 3, a + 0.08 + Math.min(0.16, (b - a) / 3 - 0.02) + (k * (b - a)) / 3, q - 0.1, p + 0.03, k % 2 ? LIGHT : STONE, { bottom: true });
    }
    quad4(out, 'stone', F.P(-0.48, 7.76, 2.05), F.P(0.48, 7.76, 2.05), F.P(0.48, 7.76, 1.2), F.P(-0.48, 7.76, 1.2), LIGHT);
    if (d > 1) {
      kudu(out, 'stone', F, 0, 5.3, 0.36, 2.4, 2.86, d, [LIGHT, FACE]);
      // A lion over the joint, looking down on the hall's roof.
      const G = facade([0, T[1] + 2.85], [0, 1]);
      beast(out, 'stone', G, 0, 4.56, 0.64, 0, LIGHT, d);
    }
  }
  if (d > 1)
    for (const [i, F] of sides(T, 0).entries()) {
      const wallAt = 2.22;
      // Ribbed cushions stacked up the corners.
      for (const y of [3.8, 4.92, 5.98, 6.98, 7.84]) {
        const h = half(y),
          q = F.P(h * 0.855, 0, h * 0.855);
        amalaka(out, 'stone', [q[0], q[2]], y, h * 0.225, 0.17, 7, d, [LIGHT, WARM]);
      }
      if (d === 3) {
        for (const s of [-1, 1]) {
          studs(out, 'stone', F, (y) => [s * half(y) * 0.515 - half(y) * 0.13, s * half(y) * 0.515 + half(y) * 0.13, half(y) - 0.02], 2.9, 8.1, 2, 25, 0, 1, LIGHT);
          studs(out, 'stone', F, () => [s * wallAt * 0.515 - 0.27, s * wallAt * 0.515 + 0.27], 1.35, 2.32, 3, 7, wallAt, 1, WARM);
          // Corner pier: base figure and panels; miniature shrine under the lattice.
          fbox(out, 'stone', F, s * 1.85 - 0.2, s * 1.85 + 0.2, 0.86, 2.4, wallAt - 0.05, wallAt + 0.05, STONE);
          figure(out, 'stone', F, s * 1.85, 1.0, 0.52, wallAt + 0.05, LIGHT, d, 0.18, s < 0);
          fbox(out, 'stone', F, s * 1.85 - 0.15, s * 1.85 + 0.15, 1.9, 2.02, wallAt, wallAt + 0.1, LIGHT, { bottom: true });
          fbox(out, 'stone', F, s * 1.85 - 0.15, s * 1.85 + 0.15, 2.12, 2.24, wallAt, wallAt + 0.1, LIGHT, { bottom: true });
          fbox(out, 'stone', F, s * 1.14 - 0.24, s * 1.14 + 0.24, 0.88, 1.3, wallAt - 0.05, wallAt + 0.07, STONE);
          flat(out, 'dark', F, s * 1.14 - 0.08, s * 1.14 + 0.08, 0.92, 1.18, wallAt + 0.08, DARK);
        }
      }
      if (i === 0) continue;
      // The middle: niche between slim piers, stepped shelves, the great roundel with two attendants, lattice above.
      const m = 1.12 * wallAt;
      for (const s of [-1, 1]) fbox(out, 'stone', F, s * 0.6 - 0.13, s * 0.6 + 0.13, 0.86, 2.5, m - 0.05, m + 0.14, LIGHT);
      flat(out, 'dark', F, -0.2, 0.2, 0.9, 1.6, m + 0.02, DARK);
      fbox(out, 'stone', F, -0.3, 0.3, 1.6, 1.72, m - 0.05, m + 0.14, LIGHT, { bottom: true });
      fbox(out, 'stone', F, -0.26, 0.26, 1.86, 2, m - 0.05, m + 0.1, STONE, { bottom: true });
      fbox(out, 'stone', F, -0.22, 0.22, 2.14, 2.28, m - 0.05, m + 0.1, STONE, { bottom: true });
      fbox(out, 'stone', F, -0.78, 0.78, 2.66, 2.86, m - 0.1, m + 0.2, LIGHT, { bottom: true });
      for (const [y, w, e] of d === 3 ? [[3.02, 0.7, 0.12], [3.3, 0.68, 0.1], [3.56, 0.66, 0.08], [3.84, 0.64, 0.1]] : [[3.1, 0.7, 0.12], [3.7, 0.64, 0.1]]) fbox(out, 'stone', F, -w, w, y, y + (d === 3 ? 0.18 : 0.36), m - 0.25, m + e, STONE, { bottom: true });
      fbox(out, 'stone', F, -0.24, 0.24, 3.0, 4.25, m - 0.25, m + 0.18, WARM);
      kudu(out, 'stone', F, 0, 4.28, 0.38, m - 0.4, m + 0.12, d, [LIGHT, FACE]);
      if (d === 3) {
        kudu(out, 'stone', F, 0, 4.92, 0.2, m - 0.4, m + 0.08, d, [LIGHT, RECESS]);
        for (const s of [-1, 1]) figure(out, 'stone', F, s * 0.5, 4.2, 0.95, m - 0.12, LIGHT, d, 0.2, s < 0);
        fbox(out, 'stone', F, -0.62, 0.62, 5.36, 5.48, m - 0.4, m + 0.02, LIGHT, { bottom: true });
        figure(out, 'stone', F, 0, 5.62, 0.55, m - 0.18, LIGHT, d, 0.2);
        studs(out, 'stone', F, (y) => [-half(y) * 0.29, half(y) * 0.29, half(y) * 1.12 - 0.02], 5.55, 8.1, 4, 13, 0, 1, LIGHT);
      }
    }
  // Crown: slab, neck, the great ribbed disc, its cap and the pot, with trident and flag.
  if (d) mould(out, 'stone', sq(T, 1.34), [[0, 8.02], [0.03, 8.05], [0.02, 8.22], [-0.2, 8.28]].slice(d > 1 ? 0 : 1), LIGHT, { top: true });
  if (d) turn(out, 'stone', T, [[8.2, 1.08], [8.7, 1]], pick(d, 4, 8, 10, 16), WARM);
  const ribs = pick(d, 6, 10, 16, 42);
  if (d < 2) turn(out, 'stone', T, [[8.4, 1.1], [8.76, 1.52], [9.08, 1.5], [9.44, 0.7]], ribs, SLAB, { capBottom: true });
  else {
    const prof = pick(d, [], [], [[8.5, 1.02], [8.64, 1.4], [8.88, 1.54], [9.16, 1.44], [9.4, 0.86]], [[8.5, 1.02], [8.58, 1.3], [8.72, 1.48], [8.9, 1.54], [9.08, 1.5], [9.24, 1.34], [9.36, 1.08], [9.4, 0.86]]),
      m = ribs * 2;
    const P = ([y, r], i) => {
      const a = (i / m) * Math.PI * 2,
        R = r * (i % 2 ? 0.945 : 1);
      return [T[0] + R * Math.cos(a), y, T[1] + R * Math.sin(a)];
    };
    for (let j = 0; j + 1 < prof.length; j++)
      for (let i = 0; i < m; i++) quad4(out, 'stone', P(prof[j], i + 1), P(prof[j], i), P(prof[j + 1], i), P(prof[j + 1], i + 1), (i >> 1) % 2 ? SLAB : LIGHT);
    turn(out, 'stone', T, [[9.38, 0.88], [9.43, 0.8], [9.47, 0.5], [9.5, 0.2]], ribs, SLAB);
  }
  kalash(out, 'stone', T, 9.44, 1.06, d, GREY, 0.27);
  if (!d) return;
  rod(out, 'cloth', [0, 10.4, T[1]], [0, 12.4, T[1]], 0.03, 0.02, IRON, d === 3 ? 5 : 3);
  pennant(out, 'cloth', [0, 12.35, T[1]], [0.5, -0.86], 0.8, 0.55, FLAG);
  if (d === 3)
    for (const s of [-1, 1]) {
      rod(out, 'cloth', [0, 10.55, T[1]], [s * 0.17, 10.68, T[1]], 0.022, 0.022, IRON);
      rod(out, 'cloth', [s * 0.17, 10.66, T[1]], [s * 0.15, 11.0, T[1]], 0.022, 0.004, IRON);
    }
}

/** A standing lion for a roof: body, legs, maned head. `F` runs along the beast, its front toward +u. */
const lion = (out, F, y, l, d) => beast(out, 'stone', F, 0, y, l, 0, LIGHT, d);

/** A projecting bay of the hall under its ribbed eave and carved crest, on facade F with the wall at 0. */
function porch(out, F, w, e, d, kind) {
  const E = 2.71;
  fbox(out, 'stone', F, -w, w, -1.2, 2.56, -0.4, e - 0.12, WARM);
  fbox(out, 'stone', F, -w - 0.06, w + 0.06, -1.2, 0.55, -0.4, e, STONE);
  for (const s of [-1, 1]) {
    const u = s * (w - 0.18);
    fbox(out, 'stone', F, u - 0.19, u + 0.19, 0.5, 2.56, -0.3, e + 0.02, LIGHT);
    if (d < 3) continue;
    fbox(out, 'stone', F, u - 0.23, u + 0.23, 0.5, 0.64, -0.3, e + 0.09, STONE);
    fbox(out, 'stone', F, u - 0.23, u + 0.23, 0.72, 0.84, -0.3, e + 0.08, STONE, { bottom: true });
    figure(out, 'stone', F, u, 0.95, 0.52, e + 0.02, SLAB, d, 0.18, s < 0);
    fbox(out, 'stone', F, u - 0.17, u + 0.17, 1.66, 1.78, e, e + 0.07, STONE, { bottom: true });
    fbox(out, 'stone', F, u - 0.17, u + 0.17, 2.0, 2.12, e, e + 0.07, STONE, { bottom: true });
    fbox(out, 'stone', F, u - 0.21, u + 0.21, 2.34, 2.56, e, e + 0.1, LIGHT, { bottom: true });
  }
  // The latticed window or the door in its stepped frame.
  const [ow, oy, oY] = kind === 'door' ? [0.4, 0.48, 2.07] : [0.5, 0.58, 1.42];
  flat(out, 'dark', F, -ow, ow, oy, oY, e - 0.1, DARK);
  if (d > 1) {
    for (const s of [-1, 1]) fbox(out, 'stone', F, s * (ow + 0.11) - 0.11, s * (ow + 0.11) + 0.11, 0.5, oY + 0.16, e - 0.14, e - 0.04, STONE);
    fbox(out, 'stone', F, -ow - 0.25, ow + 0.25, oY, oY + 0.2, e - 0.14, e - 0.02, LIGHT, { bottom: true });
    fbox(out, 'stone', F, -w + 0.4, w - 0.4, oY + 0.3, oY + 0.42, e - 0.14, e - 0.02, LIGHT, { bottom: true });
  }
  if (d === 3 && kind === 'window') {
    // Diagonal stone lattice.
    const n = 7,
      k = (oY - oy) / (2 * ow);
    for (let i = -n + 1; i < n; i++)
      for (const s of [-1, 1]) {
        const c = (i / n) * ow * 2,
          a = Math.max(-ow, c - ow),
          b = Math.min(ow, c + ow);
        const q = (u) => F.P(s * u, oy + (u - c + ow) * k, e - 0.075);
        rod(out, 'stone', q(a), q(b), 0.022, 0.022, STONE, 3);
      }
    for (const s of [-1, 1]) figure(out, 'stone', F, s * 0.36, 1.95, 0.48, e - 0.12, LIGHT, d, 0.16, s < 0);
  }
  if (kind === 'door') {
    fbox(out, 'stone', F, -w * 0.72, w * 0.72, -1.2, 0.3, e, e + 0.22, SLAB);
    if (d > 1) {
      const c = F.P(0, 0, e + 0.22);
      turn(out, 'stone', [c[0], c[2]], [[-0.5, 0.6], [0.16, 0.6]], d === 3 ? 18 : 10, LIGHT, { capTop: true });
    }
    if (d === 3) for (const s of [-1, 1]) figure(out, 'stone', F, s * 0.62, 0.55, 0.5, e - 0.04, LIGHT, d, 0.16, s < 0);
  }
  // Ribbed eave slab, then the crest: a base course, two shoulders, a scrolled top and the lion's block.
  const P = F.P,
    w1 = w + 0.28,
    o = e + 0.3;
  quad4(out, 'stone', P(-w1, E - 0.1, o), P(w1, E - 0.1, o), P(w1 - 0.18, E + 0.12, e - 0.1), P(-w1 + 0.18, E + 0.12, e - 0.1), SLAB);
  for (const s of [-1, 1]) {
    const q = [P(s * w1, E - 0.1, o), P(s * w1, E - 0.1, -0.35), P(s * (w1 - 0.18), E + 0.12, -0.35), P(s * (w1 - 0.18), E + 0.12, e - 0.1)];
    quad4(out, 'stone', ...(s > 0 ? q : q.reverse()), SLAB);
  }
  quad4(out, 'stone', P(-w1 + 0.18, E + 0.12, e - 0.1), P(w1 - 0.18, E + 0.12, e - 0.1), P(w1 - 0.18, E + 0.12, -0.35), P(-w1 + 0.18, E + 0.12, -0.35), SLAB);
  fbox(out, 'stone', F, -w1, w1, E - 0.2, E - 0.1, -0.35, o, LIGHT, { bottom: true });
  if (d === 3)
    for (let i = 0; i < 17; i++) {
      const u = -w1 + 0.12 + (i * (2 * w1 - 0.24)) / 16;
      rod(out, 'stone', P(u, E - 0.09, o - 0.01), P(u * 0.93, E + 0.115, e - 0.08), 0.035, 0.035, LIGHT, 4);
    }
  const c0 = -0.45,
    c1 = e - 0.1,
    Y = (y) => E + (y - E) * (kind === 'door' ? 0.87 : 1);
  fbox(out, 'stone', F, -w * 1.02, w * 1.02, E, Y(3.24), c0, c1 - 0.08, STONE);
  fbox(out, 'stone', F, -w * 0.76, w * 0.76, E, Y(3.16), c0, c1, SLAB);
  fbox(out, 'stone', F, -w * 0.75, w * 0.75, Y(3.22), Y(3.62), c0, c1 - 0.08, STONE);
  fbox(out, 'stone', F, -w * 0.59, w * 0.59, Y(3.6), Y(3.88), c0 - 0.2, c1 - 0.08, STONE);
  fbox(out, 'stone', F, -w * 0.24, w * 0.24, Y(3.86), Y(4.32), c0 - 0.4, c1 - 0.06, GREY);
  fbox(out, 'stone', F, -0.32, 0.32, Y(4.3), Y(4.44), c0 - 0.43, c1, LIGHT, { bottom: true });
  if (d < 2) return;
  for (const s of [-1, 1]) {
    // Scrolls falling from the top to the shoulders.
    rod(out, 'stone', P(s * w * 0.2, Y(4.24), c1 - 0.2), P(s * w * 0.38, Y(4.14), c1 - 0.2), 0.08, 0.07, GREY, d === 3 ? 6 : 4);
    rod(out, 'stone', P(s * w * 0.37, Y(4.17), c1 - 0.2), P(s * w * 0.55, Y(3.88), c1 - 0.2), 0.07, 0.05, GREY, d === 3 ? 6 : 4);
    if (d === 3) for (const k of [0.45, 0.88]) kudu(out, 'stone', F, s * w * k, Y(k > 0.8 ? 2.86 : 3.26), 0.13, c1 - 0.2, c1 - (k > 0.8 ? 0.04 : -0.02), d, [LIGHT, RECESS]);
  }
  kudu(out, 'stone', F, 0, Y(3.2), d === 3 ? 0.17 : 0.22, c1 - 0.2, c1 + 0.03, d, [LIGHT, RECESS]);
  if (d === 3) kudu(out, 'stone', F, 0, Y(3.92), 0.13, c1 - 0.2, c1 + 0.02, d, [GREY, RECESS]);
}

/** The hall: carved walls, eleven sloping slabs and a stone pot, a latticed bay north and south and the door to the west. */
function hall(out, d) {
  const [a, b] = [2.9, 3.8],
    ring = rect(H[0] - a, H[1] - b, H[0] + a, H[1] + b);
  mould(
    out,
    'stone',
    ring,
    pick(d, [[0, -1.2], [0, 2.9]], [[0.12, -1.2], [0.12, 0.6], [0, 0.8], [0, 2.85]], [[0.16, -1.2], [0.16, 0.4], [0.06, 0.46], [0.12, 0.7], [0, 0.82], [0, 2.4], [0.14, 2.5], [0.14, 2.88]], [[0.2, -1.2], [0.2, 0.18], [0.12, 0.22], [0.17, 0.3], [0.17, 0.44], [0.06, 0.5], [0.13, 0.6], [0.13, 0.72], [0, 0.82], [0, 2.38], [0.1, 2.44, LIGHT], [0.1, 2.54, LIGHT], [0.06, 2.6], [0.16, 2.68], [0.16, 2.88]]),
    WARM,
  );
  const roof = rect(H[0] - 3.2, H[1] - 4.15, H[0] + 3.2, H[1] + 4.15);
  const n = pick(d, 1, 4, 11, 11);
  if (d) skin(out, 'stone', [[ring, 2.8], [roof, 2.88]], RECESS);
  tiers(out, 'stone', roof, H, 2.86, 5.28, n, Math.min(d, 2), [SLAB, LIGHT, RECESS], { last: 0.12, power: d ? 1.22 : 1, lip: 0.42 });
  if (d < 2) turn(out, 'stone', H, [[5.25, 0.16], [5.75, 0.2], [6.14, 0]], 4, GREY);
  else {
    box(out, 'stone', H[0] - 0.3, 5.26, H[1] - 0.3, H[0] + 0.3, 5.36, H[1] + 0.3, LIGHT);
    turn(out, 'stone', H, [[5.34, 0.15], [5.42, 0.11], [5.54, 0.17], [5.74, 0.205], [5.88, 0.2], [5.95, 0.17], [5.97, 0.1], [6.14, 0]], d === 3 ? 14 : 8, GREY);
  }
  if (d === 3)
    for (let i = 0; i < n - 1; i++) {
      const s = 1 - 0.88 * Math.pow(i / n, 1.22),
        y = 2.86 + (2.42 * (i + 0.42)) / n;
      for (const [k, F] of sides(H, 3.2 * s, 4.15 * s).entries()) {
        const w = (k % 2 ? 4.15 : 3.2) * s;
        for (const u of w > 1.6 ? [-0.72, -0.38, 0.38, 0.72] : [-0.5, 0.5]) tri(out, 'stone', F.P(u * w - 0.09, y, -0.02), F.P(u * w + 0.09, y, -0.02), F.P(u * w, y + 0.15, -0.09), LIGHT);
      }
    }
  const S = sides(H, a, b);
  if (d > 1)
    for (const [k, F] of S.entries()) {
      const w = k % 2 ? b : a,
        inner = k % 2 ? 1.62 : k ? 1.35 : 1.2;
      for (const s of [-1, 1]) {
        // Corner pier with its figure, then tapering latticed shrines between slim shafts.
        fbox(out, 'stone', F, s * (w - 0.23) - 0.25, s * (w - 0.23) + 0.25, 0.8, 2.42, -0.05, 0.1, LIGHT);
        if (d === 3) {
          figure(out, 'stone', F, s * (w - 0.24), 0.98, 0.56, 0.1, SLAB, d, 0.18, s < 0);
          for (const y of [1.72, 1.98, 2.24]) fbox(out, 'stone', F, s * (w - 0.24) - 0.2, s * (w - 0.24) + 0.2, y, y + 0.12, 0, 0.15, STONE, { bottom: true });
        }
        const m = k === 2 ? 1 : 2,
          room = w - 0.55 - inner;
        for (let i = 0; i < m; i++) {
          const u = s * (inner + ((i + 0.5) * room) / m),
            g = (room / m) * 0.36;
          fbox(out, 'stone', F, u - g, u + g, 0.8, 1.34, -0.05, 0.12, STONE);
          flat(out, 'dark', F, u - g * 0.35, u + g * 0.35, 0.88, 1.16, 0.13, DARK);
          const Q = F.P;
          quad4(out, 'stone', Q(u - g, 1.34, 0.12), Q(u + g, 1.34, 0.12), Q(u + g * 0.72, 2.38, 0.06), Q(u - g * 0.72, 2.38, 0.06), SLAB);
          quad4(out, 'stone', Q(u + g, 1.34, 0.12), Q(u + g, 1.34, -0.02), Q(u + g * 0.72, 2.38, -0.02), Q(u + g * 0.72, 2.38, 0.06), STONE);
          quad4(out, 'stone', Q(u - g, 1.34, -0.02), Q(u - g, 1.34, 0.12), Q(u - g * 0.72, 2.38, 0.06), Q(u - g * 0.72, 2.38, -0.02), STONE);
          if (d === 3) {
            for (let j = 0; j < 7; j++) {
              const t = (j + 0.2) / 7,
                y = 1.36 + t * 1.0,
                v = g * (1 - 0.28 * t);
              fbox(out, 'stone', F, u - v, u + v, y, y + 0.09, 0, 0.17 - 0.06 * t, j % 2 ? STONE : LIGHT, { bottom: true });
            }
            for (const e of [-1, 1]) {
              const c = F.P(u + e * g * 1.32, 0, 0.05);
              turn(out, 'stone', [c[0], c[2]], [[0.8, 0.07], [1.0, 0.08], [1.05, 0.05], [1.9, 0.05], [2.0, 0.08], [2.4, 0.06]], 6, WARM);
            }
          }
        }
      }
    }
  porch(out, S[1], 1.52, 0.96, d, 'window');
  porch(out, S[3], 1.52, 0.96, d, 'window');
  porch(out, S[0], 1.12, 1.2, d, 'door');
  if (d) {
    lion(out, facade([a + 0.14, H[1]], [1, 0]), 4.44, 0.54, d);
    lion(out, facade([-a - 0.14, H[1]], [-1, 0]), 4.44, 0.54, d);
    lion(out, facade([0, H[1] + b + 0.68], [0, 1]), 4.21, 0.66, d);
  }
}

/** The carved wall round the court: stepped corners, an opening behind the gateway, rounded coping stones. */
const COURT = [[1.02, 7.74], [3.61, 7.74], [3.61, 6.7], [6.5, 6.7], [6.5, -1.85], [6.08, -1.85], [6.08, -7.3], [5.3, -7.3], [5.3, -8.7], [3.4, -8.7], [3.4, -9.2]];

function court(out, d) {
  const outer = [...COURT, ...COURT.map(([x, z]) => [-x, z]).reverse()],
    k = 0.42;
  // Inner face: the same line moved in; the two ends close at the opening.
  const n = outer.length,
    closed = outwardRing(outer);
  lid(out, 'paving', closed, 0.05, PAVING);
  box(out, 'paving', -1.9, -0.5, 7.7, 1.9, 0.06, 11.4, PAVING);
  const N = outer.map((p, i) => {
    const seg = (a, b) => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
    };
    const e = i > 0 ? seg(outer[i - 1], p) : null,
      f = i + 1 < n ? seg(p, outer[i + 1]) : null,
      a = e ?? f,
      b = f ?? e,
      s = 1 / (1 + a[0] * b[0] + a[1] * b[1]);
    return [(a[0] + b[0]) * s, (a[1] + b[1]) * s];
  });
  const at = (o) => outer.map((p, i) => [p[0] + N[i][0] * o, p[1] + N[i][1] * o]);
  const strip = (rows) => {
    for (let j = 0; j + 1 < rows.length; j++) {
      const [o, y] = rows[j],
        [O, Y, c = STONE] = rows[j + 1],
        p = at(o),
        q = at(O);
      for (let i = 0; i + 1 < n; i++) quad4(out, 'stone', [p[i][0], y, p[i][1]], [p[i + 1][0], y, p[i + 1][1]], [q[i + 1][0], Y, q[i + 1][1]], [q[i][0], Y, q[i][1]], c);
      for (const [i, s] of [[0, 1], [n - 1, -1]]) {
        if (Math.abs(Y - y) < 0.01) continue;
        const e = [[p[i][0], y, p[i][1]], [q[i][0], Y, q[i][1]], [q[i][0] - N[i][0] * (O + k), Y, q[i][1] - N[i][1] * (O + k)], [p[i][0] - N[i][0] * (o + k), y, p[i][1] - N[i][1] * (o + k)]];
        if (O >= -0.01) quad4(out, 'stone', ...(s > 0 ? e : e.reverse()), c);
      }
    }
  };
  // Signs: the outline runs so that a positive offset is outside.
  strip(pick(d, [[0, -0.8], [0, 1.3, COPING], [-k, 1.3, COPING], [-k, 0]], [[0.05, -0.8], [0.05, 0.3], [0, 0.32], [0, 0.95], [0.06, 1.0, LIGHT], [0, 1.3, COPING], [-k, 1.3, COPING], [-k, 0]], [[0.08, -0.8], [0.08, 0.26], [-0.04, 0.3], [-0.04, 0.82], [0.08, 0.88, LIGHT], [0.08, 0.98, LIGHT], [-0.06, 1.06, LIGHT], [-0.06, d === 3 ? 1.08 : 1.34, COPING], [-k + 0.04, d === 3 ? 1.08 : 1.34, COPING], [-k, 1.06], [-k, 0]], [[0.1, -0.8], [0.1, 0.12], [0.06, 0.14], [0.06, 0.26, LIGHT], [-0.05, 0.3], [-0.05, 0.8, WARM], [0.03, 0.84], [0.1, 0.9, LIGHT], [0.1, 0.98, LIGHT], [-0.04, 1.06, LIGHT], [-0.04, 1.08, COPING], [-k + 0.04, 1.08, COPING], [-k, 1.06], [-k, 0]]));
  if (d < 2) return;
  for (let i = 0; i + 1 < n; i++) {
    const F = wallFace(outer[i], outer[i + 1]);
    const m = Math.max(1, Math.round(F.length / (d === 3 ? 0.56 : 1.1)));
    for (let j = 0; j < m; j++) {
      const u = ((j + 0.5) * F.length) / m;
      // Niche shrine with its gable.
      fbox(out, 'stone', F, u - 0.17, u + 0.17, 0.3, 0.6, -0.06, 0.04, LIGHT);
      if (d === 3) {
        flat(out, 'dark', F, u - 0.07, u + 0.07, 0.34, 0.54, 0.05, RECESS);
        fbox(out, 'stone', F, u - 0.2, u + 0.2, 0.58, 0.63, -0.06, 0.07, LIGHT, { bottom: true });
        tri(out, 'stone', F.P(u - 0.17, 0.63, 0.04), F.P(u + 0.17, 0.63, 0.04), F.P(u, 0.84, 0.0), LIGHT);
      }
    }
    if (d < 3) continue;
    // Rounded coping stones.
    const c = Math.max(1, Math.round(F.length / 0.36));
    for (let j = 0; j < c; j++) {
      const u0 = (j * F.length) / c + 0.015,
        u1 = ((j + 1) * F.length) / c - 0.015,
        r = (u1 - u0) * 0.22,
        o = [-0.06, -k + 0.06];
      const p = [[u0, 1.07], [u0, 1.28], [u0 + r, 1.36], [u1 - r, 1.36], [u1, 1.28], [u1, 1.07]];
      fan(out, 'stone', p.map(([u, y]) => F.P(u, y, o[0])).reverse(), COPING);
      fan(out, 'stone', p.map(([u, y]) => F.P(u, y, o[1])), COPING);
      for (let q = 0; q + 1 < p.length; q++) quad4(out, 'stone', F.P(...p[q + 1], o[0]), F.P(...p[q + 1], o[1]), F.P(...p[q], o[1]), F.P(...p[q], o[0]), COPING);
    }
  }
}

/** The gateway: two sixteen-sided pillars on a plinth and the thick carved arch between makara heads. */
function gateway(out, d) {
  const Z = 9.9,
    D = 0.42;
  const F = facade([0, Z], [1, 0]),
    G = facade([0, Z], [-1, 0]);
  box(out, 'stone', -1.58, -0.8, Z - 0.75, 1.58, 0.29, Z + 0.72, LIGHT);
  for (const s of [-1, 1]) {
    const c = [s * 1.1, Z];
    const n = pick(d, 4, 8, 16, 16),
      R = Math.PI / n;
    box(out, 'stone', c[0] - 0.45, 0.25, Z - 0.45, c[0] + 0.45, 1.17, Z + 0.45, STONE);
    if (d < 2) turn(out, 'stone', c, d ? [[1.1, 0.41], [3.02, 0.4], [3.22, 0.8], [3.36, 0.76]] : [[1.1, 0.5], [3, 0.5], [3.36, 0.95]], n, d ? STONE : WARM, { rotation: R, capTop: true });
    else {
      turn(out, 'stone', c, [[1.16, 0.41], [2.2, 0.395]], n, STONE, { rotation: R });
      turn(out, 'stone', c, [[2.18, 0.41], [2.2, 0.44], [2.58, 0.425], [2.62, 0.47], [2.7, 0.47], [2.74, 0.38]], n, LIGHT, { rotation: R, capBottom: true });
      amalaka(out, 'stone', c, 2.72, 0.46, 0.2, 14, d, [LIGHT, WARM]);
      turn(out, 'stone', c, [[2.9, 0.37], [2.98, 0.4], [3.03, 0.42]], n, STONE, { rotation: R });
      if (s < 0) turn(out, 'stone', c, [[3.02, 0.42], [3.1, 0.62], [3.24, 0.81], [3.3, 0.83], [3.36, 0.76]], n, LIGHT, { rotation: R, capTop: true });
      else {
        turn(out, 'stone', c, [[3.02, 0.42], [3.1, 0.6], [3.17, 0.68]], n, WARM, { rotation: R });
        amalaka(out, 'stone', c, 3.13, 0.85, 0.24, 12, d, [LIGHT, STONE]);
      }
      // Miniature shrine on every face of the square base, crouching beasts on its corners.
      for (const Q of sides(c, 0.45)) {
        fbox(out, 'stone', Q, -0.24, 0.24, 0.3, 0.56, 0, 0.06, LIGHT);
        fbox(out, 'stone', Q, -0.27, 0.27, 0.6, 0.72, 0, 0.1, LIGHT, { bottom: true });
        if (d < 3) continue;
        for (const u of [-0.15, 0, 0.15]) fbox(out, 'stone', Q, u - 0.04, u + 0.04, 0.34, 0.52, 0.05, 0.1, SLAB);
        fbox(out, 'stone', Q, -0.23, 0.23, 0.76, 0.85, 0, 0.09, STONE, { bottom: true });
        fbox(out, 'stone', Q, -0.19, 0.19, 0.89, 0.98, 0, 0.08, LIGHT, { bottom: true });
        const q = Q.P(0, 0, 0.02);
        turn(out, 'stone', [q[0], q[2]], [[1.0, 0.13], [1.06, 0.2], [1.14, 0.18], [1.2, 0.06], [1.3, 0]], 8, LIGHT);
        const v = Q.P(0.36, 0, -0.09);
        turn(out, 'stone', [v[0], v[2]], [[1.16, 0.13], [1.26, 0.15], [1.36, 0.08], [1.42, 0]], 6, LIGHT);
      }
      if (d === 3)
        for (let i = 0; i < 8; i++) {
          // Swags of the jewelled band.
          const a = ((i + 0.5) / 8) * Math.PI * 2,
            K = facade([c[0] + 0.42 * Math.cos(a), Z + 0.42 * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
          tri(out, 'stone', K.P(-0.11, 2.22, 0.02), K.P(0, 2.08, 0.02), K.P(0.11, 2.22, 0.02), LIGHT);
        }
    }
  }
  // Arch: outer curve and stepped hollow, the same on both faces.
  const m = pick(d, 2, 4, 8, 18) * 2;
  const outer = [[1.7, 3.35], [1.7, 3.58]],
    N = m + 5;
  for (let i = 0; i <= m; i++) {
    const a = (i / m) * Math.PI;
    outer.push([1.66 * Math.cos(a), 3.6 + 1.32 * Math.sin(a)]);
  }
  outer.push([-1.7, 3.58], [-1.7, 3.35]);
  const inner = (r, cy) =>
    Array.from({ length: N }, (_, i) => {
      const a = Math.PI * (i < 2 ? i * 0.05 : i > N - 3 ? 1 - (N - 1 - i) * 0.05 : 0.1 + (0.8 * (i - 2)) / m);
      return [r * Math.cos(a), cy + r * Math.sin(a)];
    });
  const A = inner(0.82, 3.34),
    B = d > 1 ? inner(0.64, 3.26) : null,
    C = inner(d > 1 ? 0.43 : 0.6, 3.12);
  const both = (p, q, dp, dq, color) => {
    for (const E of [F, G]) for (let i = 0; i + 1 < N; i++) quad4(out, 'stone', E.P(...p[i], dp), E.P(...p[i + 1], dp), E.P(...q[i + 1], dq), E.P(...q[i], dq), color);
  };
  both(outer, A, D, D, LIGHT);
  if (B) {
    both(A, A, D, D - 0.14, STONE);
    both(A, B, D - 0.14, D - 0.14, STONE);
    both(B, B, D - 0.14, 0.14, WARM);
    both(B, C, 0.14, 0.14, WARM);
    both(C, C, 0.14, 0, RECESS);
  } else {
    both(A, C, D, 0.1, WARM);
    both(C, C, 0.1, 0, RECESS);
  }
  for (let i = 0; i + 1 < N; i++) quad4(out, 'stone', F.P(...outer[i], D), F.P(...outer[i], -D), F.P(...outer[i + 1], -D), F.P(...outer[i + 1], D), i === 0 || i === N - 2 ? STONE : SLAB);
  for (const s of [-1, 1]) quad4(out, 'stone', ...((q) => (s > 0 ? q : q.reverse()))([F.P(s * 0.82, 3.35, -D), F.P(s * 1.7, 3.35, -D), F.P(s * 1.7, 3.35, D), F.P(s * 0.82, 3.35, D)]), RECESS);
  if (d < 2) return turn(out, 'stone', [0, Z], [[4.86, 0.13], [5.35, 0]], 4, GREY);
  for (const [k, E] of [F, G].entries()) {
    fbox(out, 'stone', E, -1.8, -0.9, 3.35, 3.44, D - 0.05, D + 0.07, SLAB);
    fbox(out, 'stone', E, 0.9, 1.8, 3.35, 3.44, D - 0.05, D + 0.07, SLAB);
    // Beaded band round the hollow and scroll band along the outer edge.
    const band = (r0, r1, cy, e) => {
      const [p, q] = [inner(r0, cy), inner(r1, cy)];
      for (let i = 0; i + 1 < N; i++) {
        quad4(out, 'stone', E.P(...q[i], e), E.P(...q[i + 1], e), E.P(...p[i + 1], e), E.P(...p[i], e), SLAB);
        quad4(out, 'stone', E.P(...q[i], D), E.P(...q[i + 1], D), E.P(...q[i + 1], e), E.P(...q[i], e), SLAB);
      }
    };
    band(0.82, 0.93, 3.34, D + 0.05);
    kudu(out, 'stone', E, 0, 4.3, 0.21, D - 0.05, D + 0.1, d, [LIGHT, FACE]);
    for (const s of [-1, 1]) kudu(out, 'stone', E, s * 1.25, 3.46, 0.17, D - 0.05, D + 0.1, d, [LIGHT, FACE]);
    if (d === 3)
      for (const [u, y] of [[0, 4.41], [-1.25, 3.545], [1.25, 3.545]]) {
        const h = E.P(u, 0, D + 0.12);
        turn(out, 'stone', [h[0], h[2]], [[y - 0.06, 0.015], [y - 0.01, 0.045], [y + 0.05, 0.045], [y + 0.08, 0]], 6, SLAB);
      }
    fbox(out, 'stone', E, -0.13, 0.13, 4.7, 4.92, D - 0.1, D + 0.08, LIGHT, { bottom: true });
    if (d === 3)
      for (const s of [-1, 1]) {
        // The reclining woman on the shoulder of the arch: legs, body, arms and head.
        const Q = (u, y, e = 0.09) => E.P(s * u, y, D + e);
        const L = (p, q, a, b, n = 6) => rod(out, 'stone', p, q, a, b, k ? LIGHT : GREY, n);
        L(Q(1.08, 3.92), Q(0.92, 4.1), 0.035, 0.05);
        L(Q(1.14, 3.98), Q(0.96, 4.12), 0.035, 0.05);
        L(Q(0.95, 4.09), Q(0.7, 4.3), 0.085, 0.075, 7);
        L(Q(0.72, 4.28), Q(0.6, 4.36), 0.075, 0.095, 7);
        L(Q(0.62, 4.36), Q(0.36, 4.42), 0.03, 0.022);
        L(Q(0.64, 4.4), Q(0.86, 4.28), 0.03, 0.024);
        const h = Q(0.55, 0, 0.08);
        turn(out, 'stone', [h[0], h[2]], [[4.39, 0.04], [4.44, 0.075], [4.52, 0.08], [4.58, 0.03]], 7, k ? LIGHT : GREY);
        figure(out, 'stone', E, s * 1.4, 3.72, 0.32, D - 0.02, GREY, d, 0.24, s < 0);
      }
  }
  // Crest of small teeth, makara heads and the pot on top.
  if (d === 3)
    for (let i = 2; i + 3 < N; i++) {
      const [p, q] = [outer[i], outer[i + 1]],
        c = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]),
        nx = (q[1] - p[1]) / l,
        ny = -(q[0] - p[0]) / l;
      const t = [c[0] + nx * 0.035, c[1] + ny * 0.035];
      for (const [E, s] of [[F, 1], [G, -1]]) tri(out, 'stone', E.P(s * p[0], p[1], D), E.P(s * t[0], t[1], D), E.P(s * q[0], q[1], D), LIGHT);
      quad4(out, 'stone', F.P(...p, D), F.P(...p, -D), F.P(...t, -D), F.P(...t, D), SLAB);
      quad4(out, 'stone', F.P(...t, D), F.P(...t, -D), F.P(...q, -D), F.P(...q, D), SLAB);
    }
  for (const s of [-1, 1]) {
    fbox(out, 'stone', F, s > 0 ? 1.7 : -2.05, s > 0 ? 2.05 : -1.7, 3.36, 3.62, -0.2, 0.2, GREY, { bottom: true });
    rod(out, 'stone', F.P(s * 2.0, 3.45, 0), F.P(s * 2.26, 3.5, 0), 0.15, 0.09, GREY, d === 3 ? 7 : 4);
    rod(out, 'stone', F.P(s * 2.2, 3.47, 0), F.P(s * 2.24, 3.76, 0), 0.09, 0.06, GREY, d === 3 ? 7 : 4);
    if (d === 3) rod(out, 'stone', F.P(s * 2.25, 3.72, 0), F.P(s * 2.12, 3.8, 0), 0.06, 0.05, GREY, 6);
  }
  box(out, 'stone', -0.2, 4.88, Z - 0.2, 0.2, 4.97, Z + 0.2, LIGHT);
  kalash(out, 'stone', [0, Z], 4.97, 0.4, d, GREY, 0.36);
}

function draw(out, d) {
  court(out, d);
  tower(out, d);
  hall(out, d);
  gateway(out, d);
}

const build = (detail, maxTriangles) =>
  layered(outward((out) => draw(out, detail), { maxTriangles }), { over: ['paving', 'stone', 'dark', 'cloth'] });
export const buildSkyline = build(0, 1000);
export const buildDistrict = build(1, 4000);
export const buildStreet = build(2, 16000);
export const buildCloseup = build(3, 64000);
