/**
 * Dwarkadhish Temple (Jagat Mandir) at Dwarka: the sanctum under its tall clustered spire with the great flag,
 * the open many-storeyed hall under a stepped roof of stone bells, and the small spired shrine north-west of it.
 *
 * Heights and offsets come from cameras solved on four photographs taken from the northern street, scaled by the
 * published plan of 29 by 23 m: the finial stands about 40 m above the street. X runs west along the axis from the
 * tower to the hall, Z north to the street; the origin is the middle of the temple and Y = 0 the street's level.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { fbox, outwardRing, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { amalaka, beast, bells, box, coursed, curve, flat, kalash, lid, mould, offset, pick, plan, rod, shikhara, sides, skin, spirelet, sq, star, stepped, tiers, turn } from './indic.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.95 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.85 },
  paving: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.95 },
  cloth: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.8 },
};
const STONE = rgb('b79c78'),
  LIGHT = rgb('c9b08b'),
  WARM = rgb('a78a63'),
  GROOVE = rgb('8a7252'),
  RECESS = rgb('6f5a40'),
  DARK = rgb('2b2219'),
  PAVING = rgb('b8a98f'),
  POLE = rgb('4a4038'),
  RED = rgb('d6402a'),
  WHITE = rgb('f0e9e6');
const SHADES = [STONE, GROOVE, LIGHT];

/** Middle of the tower and of the hall on the axis. */
const T = [-7.8, 0],
  H = [3.05, 0];
/** Top of the tower's walls, where the spire starts; its neck and finial. */
const TOP = 25.7,
  NECK = 37.1;
/** Undersides of the eaves that ring the tower at every storey. */
const EAVES = [8.2, 12.6, 16.2, 18.7, 21.2, 23.6];

/** A window bay standing out of a wall: parapet, corner posts, dark opening behind and an eave. */
function bay(out, F, u, w, d0, d1, y0, y1, d) {
  const sill = y0 + (y1 - y0) * 0.36,
    head = y1 - (y1 - y0) * 0.16;
  fbox(out, 'stone', F, u - w, u + w, y0, sill, d0, d1, LIGHT, { bottom: true });
  flat(out, 'dark', F, u - w * 0.9, u + w * 0.9, sill, head, d0 + (d1 - d0) * 0.35, DARK);
  for (const s of [-1, 1]) fbox(out, 'stone', F, u + s * w * 0.8 - w * 0.2, u + s * w * 0.8 + w * 0.2, sill, head, d0, d1, STONE);
  fbox(out, 'stone', F, u - w, u + w, head, y1, d0, d1, STONE, { bottom: true });
  if (d === 3) {
    for (const s of [-1, 1]) fbox(out, 'stone', F, u + s * w * 0.8 - w * 0.27, u + s * w * 0.8 + w * 0.27, head - 0.22, head, d0, d1 + 0.07, LIGHT, { bottom: true });
    for (const s of [-0.5, 0, 0.5]) fbox(out, 'stone', F, u + s * w - w * 0.13, u + s * w + w * 0.13, y0 + 0.16, sill - 0.14, d1, d1 + 0.06, WARM);
  }
}

/** A sloping eave slab across a bay, with teeth under its lip close up. */
function eave(out, F, u, w, y, d0, d1, d, color = LIGHT) {
  const P = F.P,
    t = 0.14,
    drop = (d1 - d0) * 0.3;
  const [a, b] = [u - w, u + w];
  quad4(out, 'stone', P(a, y - drop, d1), P(b, y - drop, d1), P(b, y + t, d0), P(a, y + t, d0), color);
  quad4(out, 'stone', P(a, y - drop - t, d1), P(b, y - drop - t, d1), P(b, y - drop, d1), P(a, y - drop, d1), color);
  quad4(out, 'stone', P(b, y - drop - t, d1), P(a, y - drop - t, d1), P(a, y - t, d0), P(b, y - t, d0), RECESS);
  for (const [e, s] of [[a, 1], [b, -1]]) {
    const q = [P(e, y - drop - t, d1), P(e, y - drop, d1), P(e, y + t, d0), P(e, y - t, d0)];
    if (s > 0) q.reverse();
    quad4(out, 'stone', ...q.reverse(), color);
  }
  if (d === 3) {
    const n = Math.max(3, Math.round((2 * w) / 0.42));
    for (let i = 0; i < n; i++) {
      const m = a + ((i + 0.5) * 2 * w) / n;
      fbox(out, 'stone', F, m - 0.07, m + 0.07, y - drop - t - 0.14, y - drop - t + 0.01, d1 - 0.12, d1, WARM, { bottom: true });
    }
  }
}

/** Two beasts and a kneeling figure on a block: the group over every window stack. */
function group(out, F, y, d0, d) {
  if (d < 1) return;
  fbox(out, 'stone', F, -0.95, 0.95, y - 0.1, y + 0.25, d0 - 0.45, d0 + 0.25, LIGHT);
  if (d < 2) return fbox(out, 'stone', F, -0.7, 0.7, y + 0.2, y + 1, d0 - 0.2, d0 + 0.05, STONE);
  beast(out, 'stone', F, 0.62, y + 0.25, 0.85, d0 - 0.05, STONE, d);
  const G = { P: (u, v, e) => F.P(-u, v, e) };
  if (d === 3) fbox(out, 'stone', F, -0.86, -0.4, y + 0.25, y + 1.05, d0 - 0.17, d0 + 0.07, STONE);
  else fbox(out, 'stone', F, -0.86, -0.4, y + 0.25, y + 1, d0 - 0.15, d0 + 0.05, STONE);
  turn(out, 'stone', [G.P(0.1, 0, d0)[0], G.P(0.1, 0, d0)[2]], [[y + 0.2, 0.2], [y + 0.75, 0.22], [y + 1.05, 0.1], [y + 1.25, 0.13], [y + 1.4, 0]], d === 3 ? 7 : 4, LIGHT);
}

/** Disc and pot on one of the nested spires, whose neck is W wide at y. */
function smallCrown(out, at, y, W, d) {
  if (d < 3) return turn(out, 'stone', at, [[y - 0.05, W * 0.9], [y + W * 0.25, W * 1.3], [y + W * 1.7, 0]], 5, LIGHT);
  turn(out, 'stone', at, [[y - 0.05, W * 0.9], [y + W * 0.14, W * 1.32], [y + W * 0.36, W * 1.3], [y + W * 0.52, W * 0.55], [y + W * 0.8, W * 0.62], [y + W * 1.7, 0]], 8, LIGHT);
}

/** The sanctum: a stepped plan with an eave at every storey, window bays up the middle of each side and rows of small spires. */
function tower(out, d) {
  const side = pick(d, [[-1, 1]], [[-0.84, 0.84], [-0.3, 0.97], [0.3, 0.97]], [[-0.8, 0.8], [-0.58, 0.8], [-0.58, 0.9], [-0.27, 0.9], [-0.27, 1], [0.27, 1], [0.27, 0.9], [0.58, 0.9], [0.58, 0.8]], [[-0.8, 0.8], [-0.58, 0.8], [-0.58, 0.9], [-0.27, 0.9], [-0.27, 1], [0.27, 1], [0.27, 0.9], [0.58, 0.9], [0.58, 0.8]]);
  const ring = plan(T, d ? 5.35 : 5, side);
  const rows = [[d ? 0.25 : 0, -3]];
  if (d) rows.push([0.25, 1.4], [0.05, 1.7]);
  if (d === 3) rows.push([0.05, 2.5], [0.17, 2.6, LIGHT], [0.17, 2.95, LIGHT], [0, 3.1], [0, 4.6], [0.14, 4.7, LIGHT], [0.14, 4.95, LIGHT], [0, 5.1]);
  if (d > 1)
    for (const y of EAVES) {
      rows.push([0, y - 0.25, STONE], [0.17, y, RECESS]);
      if (d === 3) rows.push([0.17, y + 0.16, LIGHT]);
      rows.push([-0.02, y + 0.42, LIGHT]);
      if (d === 3 && y > 12) rows.push([-0.02, y + 1.2, STONE], [0.09, y + 1.28, WARM], [-0.02, y + 1.46, LIGHT]);
    }
  rows.push([0, TOP]);
  mould(out, 'stone', ring, rows, STONE, { top: true, topColor: WARM });

  // The spire proper, one nested in front of the other on every side.
  const fine = [[-0.8, 0.8], [-0.6, 0.8], [-0.58, 0.9], [-0.33, 0.9], [-0.31, 1], [0.31, 1], [0.33, 0.9], [0.58, 0.9], [0.6, 0.8]];
  const core = curve(TOP - 0.1, NECK, d ? 3.8 : 4.4, 1.2, 1.2, pick(d, 3, 5, 6, 12));
  shikhara(out, 'stone', T, d === 3 ? coursed(core, 0.04) : core, d > 1 ? fine : pick(d, [[-0.9, 0.9]], [[-0.84, 0.84], [-0.3, 1], [0.3, 1]]), [STONE, GROOVE]);
  const step = d === 3 ? [[-0.82, 0.82], [-0.45, 0.84], [-0.42, 1], [0.42, 1], [0.45, 0.84]] : [[-0.84, 0.84], [-0.42, 1], [0.42, 1]];
  if (d)
    for (const F of sides(T, 0))
      for (const [e, y0, y1, w, W] of d === 1 ? [[2.5, TOP, 31.4, 1.6, 0.6], [1.7, TOP, 34, 1.5, 0.6]] : [[3.45, TOP, 28.4, 0.95, 0.42], [2.8, TOP, 30.4, 1.25, 0.5], [2.15, 27.4, 32.6, 1.42, 0.56], [1.4, 29.2, 34.7, 1.5, 0.62]]) {
        const [x, , z] = F.P(0, 0, e),
          c = curve(y0, y1, w, W, 1.35, pick(d, 0, 2, 3, 4)),
          front = F.P(0, 0, 1).map((v, k) => v - F.P(0, 0, 0)[k]).filter((_, k) => k !== 1);
        shikhara(out, 'stone', [x, z], d === 3 ? coursed(c, 0.05) : c, d > 1 ? step : [[-1, 1]], [d === 3 ? LIGHT : STONE, GROOVE], { front });
        if (d > 1) smallCrown(out, [x, z], y1, W, d);
      }
  // Small spires climbing the corners and standing in rows on the storeys.
  const small = (u, e, y, w, h, F) => {
    const [x, , z] = F.P(u, 0, e);
    spirelet(out, 'stone', [x, z], y, w, h, d, SHADES, F.P(0, 0, 1).map((v, k) => v - F.P(0, 0, 0)[k]).filter((_, k) => k !== 1));
  };
  for (const [side4, F] of sides(T, 0).entries()) {
    if (d === 1) for (const [u, y, h] of [[3.7, TOP - 0.1, 3], [2.75, TOP + 0.6, 5.4]]) small(u, u, y, 0.95, h, F);
    if (d < 2) continue;
    for (const [u, y, w, h] of [[3.85, TOP - 0.1, 0.55, 2], [3.15, TOP - 0.1, 0.62, 3.3], [2.62, TOP + 0.6, 0.62, 4.7], [2.12, TOP + 3, 0.55, 4.7], [1.68, TOP + 6, 0.45, 3.9]]) small(u, u, y, w, h, F);
    for (const s of [-1, 1]) {
      for (const [u, e, y, w, h] of [[2.5, 4.1, TOP - 0.1, 0.5, 2.1], [1.55, 4.35, TOP - 0.1, 0.48, 1.8], [2, 3.2, TOP + 1, 0.55, 3.9], [1.4, 2.8, TOP + 2.6, 0.46, 4.4], [1.12, 2.15, TOP + 5.6, 0.38, 3.7]].slice(0, d === 3 ? 5 : 3)) small(s * u, e, y, w, h, F);
      for (const y of [16.5, 19, 21.5, 23.9]) {
        if (side4 === 1 && y < 20) continue;
        for (const [u, e, h] of [[2.85, 4.6, 1.85], [1.85, 4.95, 2.0]].slice(0, d - 1)) small(s * u, e, y, 0.42, h, F);
        if (s > 0) small(3.95, 4.15, y, 0.46, 1.95, F);
      }
    }
  }
  for (const F of sides(T, 5.35)) {
    if (d < 1) continue;
    if (d === 1) {
      for (const y of [17.1, 19.7, 22.2]) flat(out, 'dark', F, -0.7, 0.7, y, y + 1.5, 0.03, DARK);
    } else
      for (const [y0, y1] of [[17, 19.6], [19.9, 22.1], [22.4, 24.5]]) {
        bay(out, F, 0, 1.12, -0.1, 0.5, y0, y1, d);
        eave(out, F, 0, 1.36, y1 + 0.16, 0, 0.82, d);
      }
    fbox(out, 'stone', F, -0.95, 0.95, d > 1 ? 24.55 : TOP - 0.4, 26.1, -1.2, 0.35, STONE);
    group(out, F, 26.1, -0.05, d);
    if (d < 2) continue;
    // The deep balcony under the window stack.
    fbox(out, 'stone', F, -1.6, 1.6, 12.95, 14.1, -0.1, 1.05, LIGHT, { bottom: true });
    for (const s of [-1, 1]) {
      fbox(out, 'stone', F, s * 1.38 - 0.2, s * 1.38 + 0.2, 14.1, 16, 0.6, 1, STONE);
      fbox(out, 'stone', F, s * 0.9 - 0.3, s * 0.9 + 0.3, 11.6, 12.95, 0, 0.7, WARM, { bottom: true });
      if (d === 3) fbox(out, 'stone', F, s * 1.38 - 0.36, s * 1.38 + 0.36, 15.6, 16, 0.5, 1.12, LIGHT, { bottom: true });
    }
    flat(out, 'dark', F, -1.2, 1.2, 14.1, 16, 0.04, DARK);
    fbox(out, 'stone', F, -1.6, 1.6, 15.98, 16.35, -0.1, 1.05, STONE, { bottom: true });
    eave(out, F, 0, 2.05, 16.45, 0, 1.5, d);
  }

  // Crown: neck, ribbed disc dressed in red cloth, a smaller disc and the pot.
  if (d < 1) return turn(out, 'stone', T, [[NECK - 0.1, 1.5], [NECK + 1.4, 1.2], [40.3, 0]], 6, STONE);
  turn(out, 'stone', T, [[NECK - 0.2, 1.3], [NECK + 0.05, 1.3], [NECK + 0.12, 1.05], [NECK + 0.4, 1.05]].slice(d > 1 ? 0 : 2), pick(d, 6, 8, 8, 16), WARM);
  amalaka(out, 'stone', T, NECK + 0.2, 1.62, 0.95, 14, d, [LIGHT, GROOVE]);
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * Math.PI * 2;
    if (d > 1) turn(out, 'cloth', [T[0] + 1.45 * Math.cos(a), T[1] + 1.45 * Math.sin(a)], [[NECK + 0.05, 0.1], [NECK + 0.35, 0.36], [NECK + 0.85, 0.33], [NECK + 1.1, 0.06]], d === 3 ? 7 : 4, RED);
  }
  if (d === 1) turn(out, 'cloth', T, [[NECK + 0.2, 1.55], [NECK + 0.75, 1.72], [NECK + 0.95, 1.4]], 8, RED);
  turn(out, 'stone', T, [[NECK + 1.1, 1.18], [NECK + 1.3, 1.2], [NECK + 1.6, 0.8], [NECK + 1.7, 0.92], [NECK + 1.85, 0.6], [NECK + 2, 0.4]], pick(d, 4, 6, 8, 14), STONE);
  kalash(out, 'stone', T, NECK + 1.95, 1.4, d, LIGHT, 0.4);
}

/** The flagpole in its stone box on the spire's eastern shoulder, and the great flag. */
function flag(out, d) {
  const [x, z] = [T[0] - 2.25, 0.35];
  if (d) {
    box(out, 'stone', x - 0.75, 33.3, z - 0.55, x + 0.7, 35.9, z + 0.55, WARM, true);
    if (d > 1) box(out, 'stone', x - 0.88, 35.85, z - 0.68, x + 0.83, 36.1, z + 0.68, LIGHT, true);
  }
  const top = 43;
  rod(out, 'cloth', [x, 33, z], [x, top, z], pick(d, 0.2, 0.17, 0.14, 0.13), 0.09, POLE, d === 3 ? 7 : 4);
  if (d > 1) {
    rod(out, 'cloth', [x, 39.4, z], [T[0] - 0.4, 38.9, 0], 0.07, 0.07, POLE);
    rod(out, 'cloth', [x, 40.2, z], [T[0] - 0.9, 38.5, 0], 0.05, 0.05, POLE);
    turn(out, 'cloth', [x, z], [[top - 1, 0.12], [top - 0.85, 0.32], [top - 0.1, 0.36], [top, 0.1]], d === 3 ? 8 : 4, POLE);
    rod(out, 'cloth', [x, top - 0.1, z], [x + 0.25, top + 4.8, z], 0.07, 0.04, POLE);
  }
  // Hoist, then points along the flag: it streams east, sagging and folding a little.
  const n = pick(d, 1, 2, 5, 9),
    at = (t, v) => {
      const h = 4.6 * (1 - t);
      return [x + 0.12 + v * 0.2 - 10.6 * t, top + 0.05 - 1.1 * t + 1.1 * t * t + h * v, z + 0.15 + (d > 1 ? 0.5 * Math.sin(t * 7) * t : 0) + 1.6 * t];
    };
  const strip = (a, b, color) => {
    for (let i = 0; i < n; i++) {
      const [t, s] = [i / n, (i + 1) / n],
        q = [at(t, a), at(s, a), at(s, b), at(t, b)];
      if (i === n - 1) {
        tri(out, 'cloth', q[0], q[1], q[3], color);
        tri(out, 'cloth', q[0], q[3], q[1], color);
      } else {
        quad4(out, 'cloth', ...q, color);
        quad4(out, 'cloth', q[1], q[0], q[3], q[2], color);
      }
    }
  };
  if (d < 2) return strip(0, 1, WHITE);
  strip(0, 0.08, RED);
  strip(0.08, 0.92, WHITE);
  strip(0.92, 1, RED);
}

/** A round pillar with base, capital and four brackets. */
function pillar(out, [x, z], y0, y1, r, d) {
  const h = y1 - y0;
  if (d < 3) return box(out, 'stone', x - r, y0, z - r, x + r, y1, z + r, STONE);
  box(out, 'stone', x - r * 1.25, y0, z - r * 1.25, x + r * 1.25, y0 + h * 0.16, z + r * 1.25, LIGHT);
  turn(out, 'stone', [x, z], [[y0 + h * 0.16, r * 1.1], [y0 + h * 0.46, r], [y0 + h * 0.5, r * 1.25], [y0 + h * 0.56, r * 0.95], [y0 + h * 0.82, r * 1.3]], 6, STONE);
  box(out, 'stone', x - r * 1.3, y0 + h * 0.81, z - r * 1.3, x + r * 1.3, y0 + h * 0.9, z + r * 1.3, LIGHT, true);
  box(out, 'stone', x - r * 2.4, y0 + h * 0.88, z - r * 0.6, x + r * 2.4, y1, z + r * 0.6, WARM, true);
  box(out, 'stone', x - r * 0.6, y0 + h * 0.88, z - r * 2.4, x + r * 0.6, y1, z + r * 2.4, WARM, true);
}

/** The hall: a stepped diamond of open storeys with balustrades and eaves, closed at the top under its bell-covered roof. */
function hall(out, d) {
  const n = pick(d, 1, 3, 3, 3),
    ring = stepped(H, 11, 2.55, n);
  const R = (e) => offset(ring, e);
  if (d === 0) {
    skin(out, 'stone', [[ring, -3], [ring, 16.6], [R(0.7), 16.7], [ring, 17.1], [ring, 19.1]], STONE);
    tiers(out, 'stone', ring, H, 19.1, 24.1, 1, 0, [LIGHT, STONE, RECESS], { last: 0.17 });
    return turn(out, 'stone', H, [[24, 1.9], [24.9, 1.6], [26.3, 0]], 6, STONE);
  }
  mould(out, 'stone', ring, d === 3 ? [[0.35, -3], [0.35, 0.8], [0.15, 1], [0.15, 1.35], [0.3, 1.45], [0.3, 1.65], [0, 1.8], [0, 2]] : [[0.35, -3], [0.35, 0.9], [0, 1.2], [0, 2]], WARM);
  // Open storeys: floor and balustrade, dark interior behind, pillars at every corner, eave above.
  for (const [y0, y1] of [[2, 7.6], [8.3, 12.2], [12.9, 16.3]]) {
    const rail = y0 + 1.15;
    skin(out, 'stone', [[R(0.12), y0], [R(0.12), y0 + 0.12, LIGHT], [ring, y0 + 0.16], [ring, rail - 0.14, WARM], [R(0.1), rail - 0.1, LIGHT], [R(0.1), rail, LIGHT], [R(-0.5), rail, LIGHT]].filter((_, i) => d === 3 || [1, 5, 6].includes(i)), STONE);
    skin(out, 'dark', [[R(d === 1 ? -0.45 : -1.05), y0], [R(d === 1 ? -0.45 : -1.05), y1]], DARK);
    if (d > 1) for (const p of offset(ring, -0.42)) if (p[0] > -2.6) pillar(out, p, rail - 0.05, y1 + 0.05, 0.27, d);
    // Beam, sloping eave and the band above it.
    skin(out, 'stone', [[R(-1.1), y1, RECESS], [R(0.02), y1, RECESS], [R(0.02), y1 + 0.3, STONE], [R(0.95), y1 + 0.05, RECESS], [R(0.95), y1 + 0.2, LIGHT], [R(0.02), y1 + 0.62, LIGHT], [R(0.12), y1 + 0.7, STONE]].filter((_, i) => d === 3 || (i > 1 && i !== 6)), STONE);
  }
  // The closed top storey, a window box on each porch, then the roof.
  mould(out, 'stone', ring, d === 3 ? [[0.12, 17], [0, 17.05], [0, 17.4], [0.08, 17.45, LIGHT], [0.08, 17.6, LIGHT], [0, 17.7], [0, 18.5], [0.3, 18.75, RECESS], [0.3, 18.9, LIGHT], [0, 19.15, LIGHT]] : [[0, 17], [0, 18.55], [0.3, 18.8, RECESS], [0, 19.15, LIGHT]], STONE);
  const tier = pick(d, 1, 3, 7, 10),
    roof = { last: 0.17, power: 0.92 };
  tiers(out, 'stone', ring, H, 19.1, 24.1, tier, d, [LIGHT, STONE, RECESS], roof);
  if (d > 1) bells(out, 'stone', ring, H, 19.1, 24.1, tier, d === 3 ? 1.2 : 2.1, d === 3 ? [0.32, 0.54] : [0.42, 0.55], d === 3 ? 4 : 3, LIGHT, { ...roof, upTo: tier - 1, keep: (x) => x > -2.2 });
  for (const [i, F] of sides(H, 0).entries()) {
    if (i === 3) continue;
    const at = F.P(0, 0, 9.55),
      c = [at[0], at[2]],
      e = 1.98;
    if (d > 1) {
      const G = sides(c, e);
      mould(out, 'stone', sq(c, e - 0.5), [[0, 17], [0, 20.2]], RECESS);
      for (const Q of G) {
        fbox(out, 'stone', Q, -e, e, 17, 17.65, -0.5, 0, LIGHT);
        for (const s of [-1, 1]) fbox(out, 'stone', Q, s * 1.33 - 0.65, s * 1.33 + 0.65, 17.65, 19, -0.5, 0, STONE);
        fbox(out, 'stone', Q, -e, e, 18.98, 19.4, -0.5, 0, STONE, { bottom: true });
        flat(out, 'dark', Q, -0.7, 0.7, 17.65, 19, -0.46, DARK);
        if (d === 3) for (const s of [-1, 1]) for (const k of [0.95, 1.4, 1.85]) fbox(out, 'stone', Q, s * k - 0.09, s * k + 0.09, 17.6, 19.1, 0, 0.09, LIGHT);
      }
      mould(out, 'stone', sq(c, e), [[0, 19.35], [0.42, 19.3, RECESS], [0.42, 19.45, LIGHT], [0, 19.75, LIGHT]], STONE);
    } else mould(out, 'stone', sq(c, e), [[0, 17], [0, 19.6]], STONE);
    const lid0 = sq(c, e * 0.98);
    tiers(out, 'stone', lid0, c, d > 1 ? 19.75 : 19.6, 21, d > 1 ? 4 : 1, d, [LIGHT, STONE, RECESS], { last: 0.2 });
    if (d > 1) bells(out, 'stone', lid0, c, 19.75, 21, 4, 0.8, [0.2, 0.36], d === 3 ? 4 : 3, LIGHT, { last: 0.2, upTo: 3 });
    kalash(out, 'stone', c, 20.95, 0.9, d, LIGHT, 0.32);
    if (d === 3) beast(out, 'stone', F, -0.9, 20.05, 0.8, 9.55 + 1.55, STONE, d);
  }
  // Dome: disc in red cloth, cap and pot; the slim pillar beside it.
  turn(out, 'stone', H, [[24, 2.02], [24.25, 2.05], [24.3, 1.6], [24.5, 1.55]].slice(d > 1 ? 0 : 1), pick(d, 6, 8, 10, 20), LIGHT);
  amalaka(out, 'stone', H, 24.4, 1.75, 0.5, 14, d, [LIGHT, GROOVE]);
  if (d > 1)
    for (let i = 0; i < 6; i++) {
      const a = ((i + 0.5) / 6) * Math.PI * 2;
      turn(out, 'cloth', [H[0] + 1.6 * Math.cos(a), 1.6 * Math.sin(a)], [[24.3, 0.08], [24.5, 0.27], [24.8, 0.25], [24.95, 0.05]], d === 3 ? 6 : 4, RED);
    }
  turn(out, 'stone', H, [[24.85, 1.3], [25.05, 1.1], [25.2, 0.7], [25.3, 0.45]], pick(d, 4, 6, 8, 14), STONE);
  kalash(out, 'stone', H, 25.25, 1.1, d, LIGHT, 0.38);
  if (d > 1) {
    turn(out, 'stone', [0.66, 0.2], [[22, 0.18], [24.5, 0.17], [24.55, 0.28], [24.8, 0.3], [24.85, 0.15]], d === 3 ? 8 : 4, RECESS);
    pennon(out, [H[0] + 0.1, 25.4, 0.1], 2.1, 1.7, d);
  }
}

/** A small red banner on a leaning stick. */
function pennon(out, [x, y, z], h, l, d) {
  const top = [x + 0.5, y + h, z];
  rod(out, 'cloth', [x, y, z], top, 0.045, 0.03, POLE);
  const n = d === 3 ? 4 : 2,
    at = (t, v) => [top[0] - 0.25 * (1 - v) * (1 - t) - l * t, top[1] - 0.9 * (1 - v) * (1 - t * 0.85) - 0.55 * t, z + 0.18 * Math.sin(t * 6)];
  for (let i = 0; i < n; i++) {
    const q = [at(i / n, 0), at((i + 1) / n, 0), at((i + 1) / n, 1), at(i / n, 1)];
    quad4(out, 'cloth', ...q, RED);
    quad4(out, 'cloth', q[1], q[0], q[3], q[2], RED);
  }
}

/** The shrine north-west of the temple: a cube under a curved spire with smaller spires on its sides. */
function shrine(out, d) {
  const at = [12.9, 18],
    h = 3.75;
  const side = pick(d, [[-0.92, 0.92]], [[-0.84, 0.84], [-0.4, 1], [0.4, 1]], [[-0.84, 0.84], [-0.62, 0.84], [-0.6, 0.92], [-0.34, 0.92], [-0.32, 1], [0.32, 1], [0.34, 0.92], [0.6, 0.92], [0.62, 0.84]]);
  const ring = plan(at, h, side ?? []);
  const body = d === 3 ? plan(at, h, pick(2, 0, 0, [[-0.84, 0.84], [-0.62, 0.84], [-0.6, 0.92], [-0.34, 0.92], [-0.32, 1], [0.32, 1], [0.34, 0.92], [0.6, 0.92], [0.62, 0.84]])) : ring;
  mould(out, 'stone', body, pick(d, [[0, -3], [0, 7.5]], [[0.25, -3], [0.25, 1], [0, 1.3], [0, 7.4]], [[0.25, -3], [0.25, 1], [0, 1.3], [0, 6.4], [0.25, 6.7, RECESS], [0, 7.1, LIGHT], [0, 7.4]], [[0.25, -3], [0.25, 0.7], [0.1, 0.9], [0.1, 1.4], [0.22, 1.5, LIGHT], [0.22, 1.75, LIGHT], [0, 1.9], [0, 4], [0.12, 4.1, LIGHT], [0.12, 4.3, LIGHT], [0, 4.45], [0, 6.3], [0.26, 6.6, RECESS], [0.26, 6.75, LIGHT], [0, 7.1, LIGHT], [0, 7.4]]), STONE, { top: true });
  const fine = [[-0.84, 0.84], [-0.62, 0.84], [-0.6, 0.92], [-0.34, 0.92], [-0.32, 1], [0.32, 1], [0.34, 0.92], [0.6, 0.92], [0.62, 0.84]];
  const c = curve(7.3, 17.2, h * (d ? 0.94 : 1), 1.3, 1.55, pick(d, 2, 4, 5, 9));
  shikhara(out, 'stone', at, d === 3 ? coursed(c, 0.045) : c, d > 1 ? fine : side, [STONE, GROOVE]);
  if (d)
    for (const F of sides(at, 0)) {
      for (const [e, y1, w, W] of d === 1 ? [[2.5, 13.4, 1.4, 0.6]] : [[3.1, 11.2, 0.85, 0.4], [2.45, 14.2, 1.2, 0.5]]) {
        const [x, , z] = F.P(0, 0, e),
          k = curve(7.3, y1, w, W, 1.5, pick(d, 0, 2, 3, 3)),
          front = F.P(0, 0, 1).map((v, i) => v - F.P(0, 0, 0)[i]).filter((_, i) => i !== 1);
        shikhara(out, 'stone', [x, z], d === 3 ? coursed(k, 0.05) : k, pick(d, [], [[-1, 1]], [[-0.84, 0.84], [-0.42, 1], [0.42, 1]], [[-0.82, 0.82], [-0.45, 0.84], [-0.42, 1], [0.42, 1], [0.45, 0.84]]), [d > 1 ? LIGHT : STONE, GROOVE], { front });
        if (d > 1) {
          smallCrown(out, [x, z], y1, W, d);
        }
      }
      if (d < 2) continue;
      for (const [u, y, w, g] of [[2.95, 7.35, 0.6, 3], [2.6, 9.4, 0.5, 3], [2.2, 12, 0.42, 2.8]]) {
        const [x, , z] = F.P(u, 0, u);
        spirelet(out, 'stone', [x, z], y, w, g, d, SHADES);
      }
    }
  if (!d) return turn(out, 'stone', at, [[17.1, 1.5], [17.9, 1.3], [19.1, 0]], 5, STONE);
  turn(out, 'stone', at, [[17.05, 1.32], [17.2, 1.32], [17.25, 1.05], [17.45, 1.05]].slice(d > 1 ? 0 : 2), pick(d, 6, 6, 8, 14), WARM);
  amalaka(out, 'stone', at, 17.35, 1.55, 0.6, 12, d, [LIGHT, GROOVE]);
  turn(out, 'stone', at, [[17.9, 1], [18.05, 0.9], [18.2, 0.45]], pick(d, 4, 5, 8, 12), STONE);
  kalash(out, 'stone', at, 18.1, 1.05, d, LIGHT, 0.36);
  if (d > 1) pennon(out, [at[0] - 0.2, 17.6, at[1] - 0.7], 3, 2, d);
  // Doorway to the court on the south side, toward the hall.
  if (d) flat(out, 'dark', sides(at, h)[2], -0.75, 0.75, 1.3, 4, 0.28, DARK);
}

/** The paved court on the precinct's mapped outline. */
const COURT = [[-16, 3], [-16, -4], [-24.5, -7], [-22.4, -12.5], [-8, -14.6], [-4, -20], [4, -21.6], [9.6, -20.8], [16, -8], [23.5, -10], [27, -3], [28, 4], [21.5, 8], [24.5, 13], [24, 20], [18.5, 23.6], [9, 23], [-6, 18], [-14, 9]];

function draw(out, d) {
  const court = outwardRing(COURT);
  skin(out, 'paving', [[court, -3], [court, 0.18]], PAVING);
  lid(out, 'paving', court, 0.18, PAVING);
  tower(out, d);
  hall(out, d);
  shrine(out, d);
  flag(out, d);
}

const build = (detail, maxTriangles) =>
  layered(outward((out) => draw(out, detail), { maxTriangles }), { over: ['paving', 'stone', 'dark', 'cloth'] });
export const buildSkyline = build(0, 1000);
export const buildDistrict = build(1, 4000);
export const buildStreet = build(2, 16000);
export const buildCloseup = build(3, 64000);
