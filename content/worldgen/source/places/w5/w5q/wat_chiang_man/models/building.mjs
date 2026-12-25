/**
 * Wat Chiang Man, the oldest temple of Chiang Mai: the Chedi Chang Lom, a gilded stupa carried by the
 * front halves of fifteen elephants; the great wihan before it; the ordination hall in its walled court;
 * and the scripture library on its white brick base.
 *
 * Frame (footprint.json): the origin is under the tip of the chedi, +X runs along the great wihan to its
 * front, which faces east, and +Z to the ordination hall in the south. The chedi was measured in one
 * photograph with a solved camera, the halls are the mapped plans with heights read from their fronts. One
 * recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup. Roofs and gables are in lanna.mjs.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { facade, fbox, lathe, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { PLANS, board, endFrame, heightAt, horn, lannaRoof, scallop, stack, stations } from './lanna.mjs';

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  gold: { slot: 'trim', graph: 'metal_painted', roughness: 0.42, metallic: 0.25 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.85 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.8 },
  stone: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.95 },
};

const GROUND = -1.5;
const BLACK = rgb('55524c'),
  GREY = rgb('77736a'),
  PALE = rgb('c9c3b5'),
  WHITE = rgb('e9e6dd'),
  GOLD = rgb('d0a03c'),
  SHADE = rgb('a87c30'),
  LEAF = rgb('b8913c'),
  PAVING = rgb('b9ad9b');
const barge = { bargeSlot: 'plaster', barge: rgb('b4a88c'), flame: rgb('c4b798'), board: [-0.24, 0.12, 0.2, 0.3] };
const L = {
  dark: { tile: rgb('5b524b'), ridge: rgb('8f8a80'), under: rgb('612a22'), eave: rgb('6d3027'), ...barge },
  gilt: { tile: rgb('5a4a42'), ridge: rgb('857a6c'), under: rgb('6a2a20'), eave: rgb('7c3022'), bargeSlot: 'gold', barge: rgb('d3b061'), flame: rgb('e0c37a'), board: [-0.2, 0.1, 0.15, 0.16] },
  old: { tile: rgb('6a6054'), ridge: rgb('8f8a80'), under: rgb('5b2621'), eave: rgb('7a3029'), ...barge, board: [-0.2, 0.08, 0.1, 0.16] },
};

// ---------------------------------------------------------------------------------- the Elephant Chedi

function chedi(out, d) {
  const O = [0, 0],
    body = d > 1 ? PLANS.grooved : PLANS.plain,
    square = PLANS.plain;
  // The low terrace, the core behind the elephants, its sloping top and the black moulded base.
  stack(out, 'stone', O, square, d > 1 ? [[GROUND, 6.35, GREY], [0.3, 6.35, GREY], [0.36, 6.2, GREY], [1.32, 6.1, GREY], [1.5, 6.22, BLACK]] : [[GROUND, 6.2, GREY], [1.5, 6.2, BLACK]]);
  stack(out, 'stone', O, square, d > 0 ? [[1.5, 4.35, PALE], [3.65, 4.25, BLACK], [4.3, 3.6, BLACK]] : [[1.5, 5, BLACK], [4.3, 3.7, BLACK]], false);
  const base = d > 1 ? [[4.3, 3.62, BLACK], [4.62, 3.24, PALE], [4.75, 3.36, PALE], [4.95, 3.24, BLACK], [5.05, 3.44, BLACK], [5.3, 3.46, BLACK], [5.4, 3.3, BLACK], [5.95, 3.06, BLACK], [6.1, 3.08, BLACK]] : [[4.3, 3.62, BLACK], [5.3, 3.44, BLACK], [6.1, 3.06, BLACK]];
  stack(out, 'stone', O, body, base);
  stack(out, 'plaster', O, body, [[6.1, 2.95, PALE], [8.55, 2.95, PALE]], false);
  // The gilded tiers.
  const gold =
    d > 1
      ? [[8.55, 2.98, SHADE], [8.75, 3.02, GOLD], [8.95, 2.94, SHADE], [9.2, 3.18, GOLD], [9.43, 3.2, GOLD], [9.6, 2.98, GOLD], [10.42, 2.5, GOLD], [10.55, 2.66, SHADE], [10.79, 2.78, GOLD], [10.92, 2.56, GOLD], [11.62, 2.12, GOLD], [11.72, 2.24, SHADE], [11.93, 2.36, GOLD], [12.05, 2.02, GOLD]]
      : d === 1
        ? [[8.55, 2.98, SHADE], [9.43, 3.2, GOLD], [10.42, 2.5, GOLD], [10.79, 2.78, GOLD], [11.62, 2.12, GOLD], [11.93, 2.36, GOLD]]
        : [[8.55, 2.98, GOLD], [9.43, 3.2, GOLD]];
  stack(out, 'gold', O, body, gold, d > 0);
  const steps = [[12.05, 2.24, 12.73, 2.18], [12.73, 2.04, 13.31, 1.98], [13.31, 1.8, 13.92, 1.74], [13.92, 1.54, 14.62, 1.47]];
  if (d < 2) stack(out, 'gold', O, body, d ? [[11.93, 2, GOLD], [12.73, 1.72, GOLD], [14.62, 1.12, GOLD]] : [[9.43, 3, GOLD], [14.62, 1.12, GOLD]]);
  else for (const [y, w, Y, W] of steps) stack(out, 'gold', O, PLANS.cut, d > 2 ? [[y, w, GOLD], [Y - 0.3, W * 0.97, GOLD], [Y - 0.2, W * 1.05, SHADE], [Y, W * 1.03, GOLD]] : [[y, w, GOLD], [Y, W, GOLD]]);
  // Bell, throne, rings and needle.
  const n = [4, 6, 8, 16][d];
  const rows =
    d > 1
      ? [[14.62, 1.16], [14.95, 1.16], [15.05, 1.42], [15.25, 1.46], [15.4, 1.18], [15.62, 1.08], [16.1, 1.02], [16.42, 0.92], [16.62, 0.76], [16.85, 0.54]]
      : [[14.62, 1.16], [15.25, 1.4], [16.1, 1.02], [16.85, 0.54]];
  if (d > 0) lathe(out, 'gold', O, rows.map(([y, r]) => [y, r, r]), n, GOLD, { capTop: false });
  else stack(out, 'gold', O, square, [[14.62, 1.12, GOLD], [16.85, 0.6, GOLD], [22.6, 0, GOLD]]);
  if (d < 1) return;
  if (d > 1) stack(out, 'gold', O, d > 2 ? PLANS.grooved : square, [[16.8, 0.56, GOLD], [17.05, 0.6, GOLD], [17.2, 0.72, SHADE], [17.35, 0.62, GOLD], [17.55, 0.66, GOLD]]);
  const rings = [];
  const k = d > 2 ? 11 : 0;
  for (let i = 0; i < k; i++) {
    const y = 18.05 + (i * 1.8) / k,
      r = 0.47 - (i * 0.25) / k;
    rings.push([y, r * 0.86], [y + 0.05, r], [y + 0.11, r]);
  }
  if (!k) rings.push([18.05, 0.45], [19.85, 0.22]);
  lathe(out, 'gold', O, [[17.5, 0.5], [17.78, 0.68], [17.98, 0.64], ...rings, [19.88, 0.25], [20.1, 0.17], [20.6, 0.17], [21.9, 0.045], ...(d > 2 ? [[21.95, 0.1], [22.05, 0.1], [22.1, 0.035]] : []), [22.6, 0]].map(([y, r]) => [y, r, r]), d > 1 ? n : 4, GOLD, { capTop: false });
  if (d > 1) niches(out, d);
  if (d > 1) {
    // Small horns on the corners of the three wide eaves.
    for (const [y, w] of [[9.4, 3.1], [10.76, 2.68], [11.9, 2.28]]) for (const [a, b] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) horn(out, 'gold', [a * w, y, b * w], [a * Math.SQRT1_2, 0, b * Math.SQRT1_2], 0.6, GOLD, d, 0.2);
  }
  elephants(out, d);
  stairs(out, d);
}

/** Three niches with pointed gables on every side of the white body. */
function niches(out, d) {
  const dark = rgb('dcd7ca'),
    post = rgb('a09a8d');
  for (const q of [0, 1, 2, 3]) {
    const c = [[0, 1], [1, 0], [0, -1], [-1, 0]][q],
      F = facade([c[0] * 2.95, c[1] * 2.95], [c[1], -c[0]]);
    for (const [u, w, y, tall] of [[0, 0.72, 8.1, 9.05], [-1.62, 0.5, 7.75, 8.62], [1.62, 0.5, 7.75, 8.62]]) {
      const big = u === 0,
        D = big ? 0.34 : 0.22;
      quad4(out, 'plaster', F.P(u - w * 0.5, 5.85, D + 0.04), F.P(u + w * 0.5, 5.85, D + 0.04), F.P(u + w * 0.5, y - 0.1, D + 0.04), F.P(u - w * 0.5, y - 0.1, D + 0.04), dark);
      for (const s of [1, -1]) {
        fbox(out, 'stone', F, u + s * w * 0.78 - w * 0.25, u + s * w * 0.78 + w * 0.25, 5.9, y, 0, D + 0.08, post);
        if (d > 2) for (const [Y, h] of [[6.1, 0.14], [6.75, 0.09], [y - 0.42, 0.1], [y - 0.14, 0.16]]) fbox(out, 'stone', F, u + s * w * 0.78 - w * 0.34, u + s * w * 0.78 + w * 0.34, Y, Y + h, 0, D + 0.16, BLACK, { bottom: true });
      }
      // The pointed gable, twice on the middle niche.
      for (const r of big ? [0, 0.18] : [0]) {
        const o = [[-1.05, y], [-0.95, y + (tall - y) * 0.45], [-0.4, y + (tall - y) * 0.72], [0, tall], [0.4, y + (tall - y) * 0.72], [0.95, y + (tall - y) * 0.45], [1.05, y]];
        const c = o.map(([a, h]) => F.P(u + a * w * (1 - r), h - r, D + 0.12 + r));
        for (let i = 1; i + 1 < c.length; i++) tri(out, 'plaster', c[0], c[i], c[i + 1], r ? WHITE : PALE);
        if (d > 2 && r === (big ? 0.18 : 0)) {
          const h = (tall - y) * 0.42;
          tri(out, 'plaster', F.P(u - w * 0.42, y - r, D + 0.15 + r), F.P(u + w * 0.42, y - r, D + 0.15 + r), F.P(u, y - r + h, D + 0.15 + r), rgb('7d776b'));
        }
      }
    }
  }
}

/** Fifteen elephants with their forelegs on the terrace; the stairs take the place of one in the east. */
function elephants(out, d) {
  if (d < 1) return;
  const spots = [];
  for (const [c, skip] of [[[0, 1], 0], [[1, 0], 1], [[0, -1], 0], [[-1, 0], 0]]) {
    for (const t of [-2.35, 0, 2.35]) if (!(skip && t === 0)) spots.push([c[0] * 4.15 + c[1] * t, c[1] * 4.15 - c[0] * t, c[0], c[1]]);
    spots.push([(c[0] + c[1]) * 4.1, (c[1] - c[0]) * 4.1, (c[0] + c[1]) * Math.SQRT1_2, (c[1] - c[0]) * Math.SQRT1_2]);
  }
  const skin = rgb('5d5a54'),
    light = rgb('b5afa2'),
    ear = rgb('8b867c');
  for (const [x, z, a, b] of spots) {
    const F = facade([x, z], [b, -a]);
    if (d === 1) {
      fbox(out, 'stone', F, -0.62, 0.62, 1.5, 3.7, -0.3, 1.25, skin);
      continue;
    }
    // Chest and shoulders out of the wall, head, trunk to the ground.
    const loft = (rows) => {
      for (let i = 1; i < rows.length; i++) {
        const box = ([D, y, Y, w, k]) => [[-w, y], [w, y], [w * k, Y], [-w * k, Y]].map(([u, h]) => F.P(u, h, D));
        const [p, q] = [box(rows[i - 1]), box(rows[i])];
        for (let j = 0; j < 4; j++) {
          const m = (j + 1) % 4;
          tri(out, 'stone', q[j], q[m], p[m], j === 0 ? light : skin);
          tri(out, 'stone', q[j], p[m], p[j], j === 0 ? light : skin);
        }
        if (i === rows.length - 1) quad4(out, 'stone', q[0], q[1], q[2], q[3], skin);
      }
    };
    loft([[-0.3, 2.3, 3.75, 0.66, 0.6], [0.55, 2.35, 3.6, 0.62, 0.6]]);
    loft([[0.5, 2.7, 3.72, 0.46, 0.7], [0.95, 2.6, 3.85, 0.42, 0.7], [1.25, 2.65, 3.6, 0.3, 0.7]]);
    const trunk = d > 2 ? [[1.2, 3.3, 0.22], [1.42, 2.8, 0.19], [1.46, 2.2, 0.14], [1.42, 1.7, 0.11], [1.5, 1.52, 0.09]] : [[1.2, 3.3, 0.24], [1.46, 1.52, 0.1]];
    for (let i = 1; i < trunk.length; i++) {
      const c = ([D, y, r]) => [[-r, D + r], [r, D + r], [r, D - r], [-r, D - r]].map(([u, e]) => F.P(u, y, e));
      const [p, q] = [c(trunk[i - 1]), c(trunk[i])];
      for (let j = 0; j < 4; j++) {
        const m = (j + 1) % 4;
        tri(out, 'stone', q[j], q[m], p[m], skin);
        tri(out, 'stone', q[j], p[m], p[j], skin);
      }
    }
    for (const s of [1, -1]) {
      const leg = F.P(s * 0.4, 0, 0.42);
      lathe(out, 'stone', [leg[0], leg[2]], [[1.5, 0.25, 0.25], [1.62, 0.2, 0.2], [2.5, 0.22, 0.22]], d > 2 ? 6 : 4, light, { capTop: false });
      // The ear stands off the head; the tusk points forward.
      const e = [[0.36, 3.55], [0.62, 3.78], [0.92, 3.6], [0.95, 3.2], [0.72, 2.85], [0.42, 2.95]].map(([u, y]) => F.P(s * u, y, 0.62 - (u - 0.36) * 0.35));
      const near = d > 2 ? [1, 2, 3, 4] : [1, 3];
      for (const i of near) {
        const t = d > 2 ? [e[0], e[i], e[i + 1]] : i === 1 ? [e[0], e[1], e[3]] : [e[0], e[3], e[4]];
        tri(out, 'stone', ...(s > 0 ? t : t.reverse()), ear);
      }
      if (d > 2) {
        const t = [F.P(s * 0.3, 2.95, 1.15), F.P(s * 0.18, 3, 1.18), F.P(s * 0.3, 2.62, 1.72)];
        tri(out, 'plaster', ...(s > 0 ? t : t.reverse()), WHITE);
      }
    }
  }
}

/** The steep stairs up the east side between sloping walls. */
function stairs(out, d) {
  const F = facade([0, 0], [0, -1]),
    [foot, head, Y] = [9.6, 4.1, 4.35],
    n = d > 2 ? 18 : 1;
  for (let i = 0; i < n; i++) {
    const [p, q] = [foot + ((head - foot) * i) / n, foot + ((head - foot) * (i + 1)) / n],
      [y, h] = [(Y * i) / n, (Y * (i + 1)) / n];
    if (n > 1) {
      quad4(out, 'stone', F.P(-1.35, y, p), F.P(1.35, y, p), F.P(1.35, h, p), F.P(-1.35, h, p), GREY);
      quad4(out, 'stone', F.P(-1.35, h, p), F.P(1.35, h, p), F.P(1.35, h, q), F.P(-1.35, h, q), GREY);
    } else quad4(out, 'stone', F.P(-1.35, 0, foot), F.P(1.35, 0, foot), F.P(1.35, Y, head), F.P(-1.35, Y, head), GREY);
  }
  for (const s of [1, -1]) {
    const line = [[10, GROUND], [10, 0.55], [9.7, 0.75], [4.05, 4.95], [3.4, 4.95], [3.4, GROUND]],
      side = (u, flip, c) => {
        for (let i = 1; i + 1 < line.length; i++) {
          const t = [line[0], line[i], line[i + 1]].map(([D, y]) => F.P(u, y, D));
          tri(out, 'plaster', ...(flip ? t.reverse() : t), c);
        }
      };
    side(s * 1.85, s > 0, rgb('8b867b'));
    side(s * 1.35, s < 0, rgb('8b867b'));
    for (let i = 1; i < 5; i++) {
      const [p, q] = [line[i - 1], line[i]],
        [l, r] = s > 0 ? [1.35, 1.85] : [-1.85, -1.35];
      quad4(out, 'stone', F.P(l, p[1], p[0]), F.P(r, p[1], p[0]), F.P(r, q[1], q[0]), F.P(l, q[1], q[0]), i > 1 ? BLACK : GREY);
    }
    if (d > 1) horn(out, 'stone', F.P(s * 1.6, 0.5, 9.9), [1, 0, 0], 1.3, BLACK, d, 0.35);
  }
}

// ---------------------------------------------------------------------------------- the halls

const raise = (tiers, y, w = 0) => tiers.map((t) => t.map(([v, h]) => [v && v + w, h + y]));

/** A close field of gilded leaves over the rectangle [a, b, y, Y], as far as `fits` allows. */
function leaves(out, G, across, [a, b, y, Y], size, look, fits) {
  const e = size * 0.42,
    n = Math.round((b - a) / size);
  for (let r = 0; y + e + (r * size) / 2 < Y - e * 0.8; r++)
    for (let k = 0; k <= n; k++) {
      const v = a + (k + (r % 2 ? 0 : 0.5)) * size,
        h = y + e + (r * size) / 2;
      if (v - a < e * 0.9 || b - v < e * 0.9 || !fits(v, h, e)) continue;
      // Each leaf leans its own way, left and right by turns, so that the field reads as foliage.
      const c = across(v),
        lean = ((r + k) % 2 ? 1 : -1) * (0.35 + 0.18 * ((r * 5 + k * 3) % 4)),
        [cos, sin] = [Math.cos(lean), Math.sin(lean)],
        p = [[0, 1.35], [-0.72, 0.1], [0, -1.05], [0.72, 0.1]].map(([x, y]) => G.P(c + e * (x * cos - y * sin), h + e * (x * sin + y * cos), 0.08));
      quad4(out, 'gold', ...p, look.gilt);
    }
}

/** Carved gable over the bays of a front: `posts` across the hall, one lower edge per bay. */
function gable(out, F, u, o, posts, edges, tiers, look, d) {
  const G = endFrame(F, u, o),
    across = (v) => (o > 0 ? -v : v);
  posts.slice(1).forEach((b, i) => {
    const a = posts[i],
      [y, depth] = edges[i];
    board(out, 'wood', F, u, o, [a, b], d > 2 ? scallop(a, b, y, depth, b - a > look.wide ? 2 : 1) : () => y - depth * 0.45, tiers, look.panel, { cuts: d > 2 ? stations(a, b, 10) : [] });
    if (d < 2) return;
    // The gilded edge that follows the scallops.
    const lower = scallop(a, b, y, depth, b - a > look.wide ? 2 : 1),
      cuts = d > 2 ? [a, ...stations(a, b, 10), b] : [a, b];
    for (let i = 1; i < cuts.length; i++) {
      const [p, q] = [cuts[i - 1], cuts[i]],
        low = d > 2 ? lower : () => y - depth * 0.45,
        c = [G.P(across(p), low(p), 0.06), G.P(across(q), low(q), 0.06), G.P(across(q), y + look.edge, 0.06), G.P(across(p), y + look.edge, 0.06)];
      quad4(out, 'gold', ...(o > 0 ? c.reverse() : c), look.gilt);
    }
    if (look.reliefs) return;
    // Gilded carving over the whole board: a close field of leaves, with bands between the panels.
    const size = d > 2 ? look.leaf : look.leaf * 2.4,
      n = Math.max(1, Math.round((b - a) / size)),
      top = Math.max(heightAt(tiers, a), heightAt(tiers, b), a < 0 && b > 0 ? heightAt(tiers, 0) : 0);
    leaves(out, G, across, [a, b, y + look.edge, top], (b - a) / n, look, (v, h, e) => heightAt(tiers, Math.abs(v) + e) > h + e + 0.2);
  });
  if (d < 2) return;
  // Framed reliefs [v from, v to, foot, head], drawn on both halves of the gable.
  for (const [p, q, y, Y] of look.reliefs ?? [])
    for (const s of p < 0 ? [1] : [1, -1]) {
      const [a, b] = s > 0 ? [p, q] : [-q, -p],
        rect = (g, D, slot, color) => quad4(out, slot, G.P(a - g, y - g, D), G.P(b + g, y - g, D), G.P(b + g, Y + g, D), G.P(a - g, Y + g, D), color);
      rect(0.1, 0.03, 'gold', look.line);
      rect(0.06, 0.05, 'wood', look.dark);
      if (d > 2) leaves(out, G, (v) => v, [a, b, y, Y], 0.16, look, () => true);
      else rect(0, 0.07, 'gold', look.gilt);
    }
  for (const y of look.bands) {
    // As wide as the bay, or as the roof at that height.
    let w = posts.at(-1 - look.inner);
    while (heightAt(tiers, w) < y + look.band + 0.15) w -= 0.05;
    quad4(out, 'gold', G.P(-w, y, 0.08), G.P(w, y, 0.08), G.P(w, y + look.band, 0.08), G.P(-w, y + look.band, 0.08), look.gilt);
  }
}

function post(out, F, u, v, y, Y, r, look, d) {
  const p = F.P(u, 0, v);
  if (d < 2) return fbox(out, 'wood', F, u - r, u + r, y, Y, v - r, v + r, look.shaft);
  lathe(out, 'wood', [p[0], p[2]], [[y, r, r], [Y, r * 0.9, r * 0.9]], d > 2 ? 10 : 6, look.shaft, { capTop: false });
  lathe(out, 'gold', [p[0], p[2]], [[Y - 0.5, r * 0.98, r * 0.98], [Y - 0.38, r * 1.25, r * 1.25], [Y, r * 1.3, r * 1.3]], d > 2 ? 10 : 6, look.gilt, { capTop: false });
  if (d > 2) lathe(out, 'gold', [p[0], p[2]], [[y, r * 1.35, r * 1.35], [y + 0.12, r * 1.35, r * 1.35], [y + 0.3, r * 1.02, r * 1.02]], 10, look.gilt, { capTop: false });
}

/** A door or window with a gilded frame and a pointed carved crown. */
function portal(out, W, u, y, w, h, look, d, crown = 0.9) {
  quad4(out, 'wood', W.P(u - w / 2, y, 0.05), W.P(u + w / 2, y, 0.05), W.P(u + w / 2, y + h, 0.05), W.P(u - w / 2, y + h, 0.05), look.leaves);
  if (d < 2) return;
  for (const s of [1, -1]) fbox(out, 'gold', W, u + s * (w / 2 + 0.1) - 0.1, u + s * (w / 2 + 0.1) + 0.1, y, y + h + 0.1, 0, 0.13, look.gilt);
  const o = [[-0.75, 0], [0.75, 0], [0.68, 0.42], [0.25, 0.68], [0, 1.1], [-0.25, 0.68], [-0.68, 0.42]].map(([a, b]) => W.P(u + a * w, y + h + b * crown, 0.1));
  for (let i = 1; i + 1 < o.length; i++) tri(out, 'gold', o[0], o[i], o[i + 1], look.gilt);
  if (d < 3) return;
  const q = [[-0.45, 0.14], [0.45, 0.14], [0.3, 0.45], [0, 0.6], [-0.3, 0.45]].map(([a, b]) => W.P(u + a * w, y + h + b * crown, 0.14));
  for (let i = 1; i + 1 < q.length; i++) tri(out, 'wood', q[0], q[i], q[i + 1], look.panel);
  quad4(out, 'gold', W.P(u - 0.03, y, 0.08), W.P(u + 0.03, y, 0.08), W.P(u + 0.03, y + h, 0.08), W.P(u - 0.03, y + h, 0.08), look.gilt);
}

/**
 * A hall whose roof steps up from a lower length at the front (and at the back) to a higher one in the
 * middle. `hall` = {F, back, b, f, front, tiers, up, floor, wall, posts, edges, porch, windows …}.
 */
function hall(out, h, look, d) {
  const { F, tiers, up, floor, wall } = h,
    high = raise(tiers, up);
  const roofLook = look.roof;
  lannaRoof(out, F, h.f - 0.6, h.front, tiers, roofLook, d, { ends: [false, true], chofa: h.chofa, naga: h.naga });
  lannaRoof(out, F, h.back, h.b + 0.6, tiers, roofLook, d, { ends: [true, false], chofa: h.chofa, naga: h.naga });
  lannaRoof(out, F, h.b, h.f, high, roofLook, d, { chofa: h.chofa, naga: h.naga });
  // Ends of the high roof over the low ones.
  for (const [u, o] of [[h.f - 0.5, 1], [h.b + 0.5, -1]]) board(out, 'wood', F, u, o, [-high.at(-1).at(-1)[0] + 0.05, high.at(-1).at(-1)[0] - 0.05], (v) => heightAt(tiers, v) - 0.4, high, look.panel);
  // Base and walls. The porch at the front stays open.
  const e = h.front - h.over,
    r = h.back + h.over,
    inner = e - h.porch,
    side = tiers.at(-1).at(-1)[1] - 0.1;
  fbox(out, 'plaster', F, r - 0.3, e + 0.3, GROUND, floor, -wall - 0.3, wall + 0.3, look.base);
  if (d > 1) fbox(out, 'plaster', F, r - 0.42, e + 0.42, floor - 0.28, floor - 0.02, -wall - 0.42, wall + 0.42, look.base, { bottom: true });
  for (const s of [1, -1]) {
    const W = facade((([x, , z]) => [x, z])(F.P(0, 0, s * wall)), s > 0 ? F.along : F.along.map((c) => -c)),
      q = (a, b, y, Y, D, c, slot = 'plaster') => quad4(out, slot, ...((p) => (s > 0 ? p : [p[1], p[0], p[3], p[2]]))([W.P(s * a, y, D), W.P(s * b, y, D), W.P(s * b, Y, D), W.P(s * a, Y, D)]), c);
    q(r, inner, floor, side + 0.35, 0, look.wall);
    q(h.b + 0.4, h.f - 0.4, side + 0.35, side + up + 0.35, 0, look.wall);
    if (d > 0) for (let k = 0; k < h.windows; k++) portal(out, W, s * (r + 1.4 + ((inner - r - 2.8) * (k + 0.5)) / h.windows), floor + h.sill, h.pane[0], h.pane[1], look, d, h.crown);
  }
  const G = endFrame(F, inner, 1);
  // Front wall behind the porch, and the back wall, up to the roof.
  board(out, 'plaster', F, inner, 1, [-wall, wall], () => floor, tiers, look.wall);
  board(out, 'plaster', F, r, -1, [-wall, wall], () => floor, tiers, look.wall);
  for (const [v, w, H, c] of h.doors) portal(out, G, v, floor + 0.05, w, H, look, d, c);
  gable(out, F, e, 1, h.posts, h.edges, tiers, look, d);
  if (d < 1) return;
  h.posts.forEach((v, i) => {
    const near = i < h.posts.length / 2 ? h.edges[i] : h.edges[i - 1],
      Y = i === 0 || i === h.posts.length - 1 ? near[0] + 0.05 : Math.max(near[0], h.edges[Math.min(i, h.edges.length - 1)][0]) + 0.05;
    post(out, F, e - 0.05, v, floor + h.plinth, Y, h.r, look, d);
    if (d > 1 && h.plinth > 0.1) fbox(out, 'plaster', F, e - 0.05 - h.r * 1.5, e - 0.05 + h.r * 1.5, floor, floor + h.plinth, v - h.r * 1.5, v + h.r * 1.5, WHITE);
  });
  if (d < 2) return;
  // Low walls of the porch between the outer posts and along its sides.
  for (const s of [1, -1]) {
    fbox(out, 'plaster', F, inner, e - 0.1, floor, floor + 0.75, s * wall - 0.08, s * wall + 0.08, look.rail);
    const [a, b] = s > 0 ? [h.posts.at(-1 - h.stair), wall] : [-wall, h.posts[h.stair]];
    fbox(out, 'plaster', F, e - 0.16, e, floor, floor + 0.75, Math.min(a, b), Math.max(a, b), look.rail);
  }
}

function wihan(out, d) {
  const F = facade([0, -1.05], [1, 0]);
  const tiers = [
    [[0, 14], [1.25, 11.6], [2.75, 9.6]],
    [[2.45, 9.25], [3.9, 7.95], [5.45, 6.95]],
    [[5.1, 6.6], [6.4, 5.5], [7.85, 4.55]],
  ];
  const look = { roof: L.dark, wall: rgb('e7e2d4'), base: WHITE, panel: rgb('4e4a42'), gilt: LEAF, leaf: 0.36, edge: 0.18, wide: 4.4, band: 0.22, bands: [9.35, 11.2], inner: 1, shaft: rgb('7b4a3a'), leaves: rgb('5d2620'), rail: rgb('dcc98f') };
  const h = {
    F, tiers, up: 1.1, back: 12.9, b: 19.4, f: 45, front: 51.6, over: 0.95, porch: 3.4, floor: 1.85, wall: 6.75, chofa: 2, naga: 1.35, plinth: 0.85, r: 0.3,
    posts: [-6.7, -2.55, 2.55, 6.7], edges: [[4.75, 0.7], [7.4, 1.5], [4.75, 0.7]], stair: 1,
    windows: 7, sill: 0.95, pane: [1.05, 1.75], crown: 0.42, doors: [[0, 1.9, 3.1, 1.5], [-4.7, 1.1, 2.1, 1.1], [4.7, 1.1, 2.1, 1.1]],
  };
  hall(out, h, look, d);
  // Broad front stairs with naga rails, and the bell under its arch.
  const E = facade([50.95, -1.05], [0, -1]),
    n = d > 2 ? 11 : 1;
  for (let i = 0; i < n; i++) {
    const [p, q] = [3.6 * (1 - i / n), 3.6 * (1 - (i + 1) / n)],
      [y, Y] = [(1.85 * i) / n, (1.85 * (i + 1)) / n];
    if (n > 1) {
      quad4(out, 'stone', E.P(-2.5, y, p), E.P(2.5, y, p), E.P(2.5, Y, p), E.P(-2.5, Y, p), PAVING);
      quad4(out, 'stone', E.P(-2.5, Y, p), E.P(2.5, Y, p), E.P(2.5, Y, q), E.P(-2.5, Y, q), PAVING);
    } else if (d > 0) quad4(out, 'stone', E.P(-2.5, 0, p), E.P(2.5, 0, p), E.P(2.5, 1.85, 0), E.P(-2.5, 1.85, 0), PAVING);
  }
  if (d < 1) return;
  for (const s of [1, -1]) {
    const [l, r] = s > 0 ? [2.5, 2.95] : [-2.95, -2.5],
      line = [[3.9, GROUND], [3.9, 0.6], [0, 2.6], [-0.3, 2.6], [-0.3, GROUND]];
    for (const [u, flip] of [[r, true], [l, false]])
      for (let i = 1; i + 1 < line.length; i++) {
        const t = [line[0], line[i], line[i + 1]].map(([D, y]) => E.P(u, y, D));
        tri(out, 'plaster', ...(flip ? t.reverse() : t), WHITE);
      }
    for (let i = 1; i < 4; i++) quad4(out, 'plaster', E.P(l, line[i - 1][1], line[i - 1][0]), E.P(r, line[i - 1][1], line[i - 1][0]), E.P(r, line[i][1], line[i][0]), E.P(l, line[i][1], line[i][0]), WHITE);
    if (d > 1) horn(out, 'gold', E.P((l + r) / 2, 0.55, 3.75), [1, 0, 0], 1.7, LEAF, d, 0.32);
  }
  if (d < 2) return;
  const A = facade([54.6, 5.4], [0, -1]);
  for (const s of [1, -1]) fbox(out, 'plaster', A, s > 0 ? 0.62 : -0.95, s > 0 ? 0.95 : -0.62, GROUND, 2.6, -0.5, 0.5, WHITE);
  // A round arch joins the two piers.
  const m = d > 2 ? 12 : 6,
    arc = (i, r, D) => A.P(r * Math.cos((Math.PI * i) / m), 2.6 + r * Math.sin((Math.PI * i) / m), D);
  for (let i = 0; i < m; i++) {
    quad4(out, 'plaster', arc(i, 0.62, 0.5), arc(i, 0.95, 0.5), arc(i + 1, 0.95, 0.5), arc(i + 1, 0.62, 0.5), WHITE);
    quad4(out, 'plaster', arc(i, 0.95, -0.5), arc(i, 0.62, -0.5), arc(i + 1, 0.62, -0.5), arc(i + 1, 0.95, -0.5), WHITE);
    quad4(out, 'plaster', arc(i, 0.95, 0.5), arc(i, 0.95, -0.5), arc(i + 1, 0.95, -0.5), arc(i + 1, 0.95, 0.5), WHITE);
    quad4(out, 'plaster', arc(i, 0.62, -0.5), arc(i, 0.62, 0.5), arc(i + 1, 0.62, 0.5), arc(i + 1, 0.62, -0.5), WHITE);
  }
  lathe(out, 'plaster', [54.6, 5.4], [[1.3, 0.48, 0.48], [1.42, 0.42, 0.42], [1.8, 0.36, 0.36], [2.2, 0.31, 0.31], [2.4, 0.16, 0.16], [2.5, 0.07, 0.07], [3.24, 0.05, 0.05]], d > 2 ? 12 : 6, rgb('66706a'), { capTop: false });
}

function ubosot(out, d) {
  const F = facade([3.7, 27], [0.992, 0.1263]);
  const tiers = [
    [[0, 7.65], [0.95, 5.95], [2.08, 4.5]],
    [[1.75, 4.25], [2.85, 3], [4.12, 2.05]],
  ];
  const look = { roof: L.gilt, wall: WHITE, base: WHITE, panel: rgb('8a4128'), gilt: rgb('c9a044'), edge: 0.12, wide: 2.4, band: 0.1, bands: [3.72, 4.62, 5.35], inner: 1, line: rgb('b98c3a'), dark: rgb('3f4438'),
    reliefs: [[-1.2, 1.2, 3.92, 4.4], [0.16, 0.9, 4.84, 5.18], [-0.4, 0.4, 5.6, 5.96], [1.8, 2.62, 2.5, 2.7], [1.76, 2.1, 2.98, 3.16]], shaft: rgb('8c3a26'), leaves: rgb('9c3a22'), rail: WHITE };
  hall(
    out,
    {
      F, tiers, up: 1.12, back: -12.7, b: -8.4, f: 7.6, front: 12.75, over: 0.75, porch: 2.6, floor: 0.6, wall: 3.45, chofa: 1.15, naga: 0.75, plinth: 0.3, r: 0.17,
      posts: [-3.35, -1.42, 1.42, 3.35], edges: [[2.05, 0.25], [3.35, 0.5], [2.05, 0.25]], stair: 1, windows: 4, sill: 0.55, pane: [0.65, 1.0], crown: 0.2, doors: [[0, 1.25, 2.2, 0.75]],
    },
    look,
    d,
  );
  if (d < 1) return;
  // The white wall round the court, with a gate before the porch, and the stone of 1581.
  const [a, b] = [14.9, 6];
  const run = (u0, u1, v0, v1) => {
    fbox(out, 'plaster', F, u0, u1, GROUND, 0.8, v0, v1, rgb('d5d1c6'));
    if (d > 2) fbox(out, 'plaster', F, u0 - 0.06, u1 + 0.06, 0.8, 0.94, v0 - 0.06, v1 + 0.06, WHITE, { bottom: true });
  };
  run(-a, a, b, b + 0.3);
  run(-a, a, -b - 0.3, -b);
  run(-a - 0.3, -a, -b - 0.3, b + 0.3);
  run(a, a + 0.3, 1.1, b + 0.3);
  run(a, a + 0.3, -b - 0.3, -1.1);
  if (d < 2) return;
  for (const s of [1, -1]) fbox(out, 'plaster', F, a - 0.12, a + 0.42, GROUND, 1.35, s * 1.35 - 0.27, s * 1.35 + 0.27, WHITE);
  const g = F.P(a + 1.6, 0, -3);
  // The marble plate leans back on its foot.
  const S = facade([g[0], g[2]], [F.along[1], -F.along[0]]);
  fbox(out, 'plaster', S, -0.75, 0.75, GROUND, 0.2, -0.3, 0.3, WHITE);
  const slab = (D, y) => [S.P(-0.72, y, D), S.P(0.72, y, D)],
    [lo, hi, back] = [slab(0.26, 0.2), slab(-0.12, 0.72), slab(-0.26, 0.2)];
  quad4(out, 'plaster', lo[0], lo[1], hi[1], hi[0], rgb('a9b0b8'));
  quad4(out, 'plaster', back[1], back[0], hi[0], hi[1], rgb('a9b0b8'));
  tri(out, 'plaster', back[0], lo[0], hi[0], rgb('a9b0b8'));
  tri(out, 'plaster', lo[1], back[1], hi[1], rgb('a9b0b8'));
}

function library(out, d) {
  const F = facade([5.2, 15.8], [1, 0.02]),
    base = 3.35;
  const tiers = [
    [[0, 9.1], [0.8, 7.95], [1.75, 6.95]],
    [[1.35, 6.75], [2.2, 5.95], [3.2, 5.3]],
  ];
  const wood = rgb('7a3e38'),
    gilt = rgb('b08d42');
  fbox(out, 'plaster', F, -3.7, 3.1, GROUND, base, -2.65, 2.65, WHITE);
  if (d > 1) fbox(out, 'plaster', F, -3.9, 3.3, base - 0.22, base, -2.85, 2.85, WHITE, { bottom: true });
  if (d > 2) fbox(out, 'plaster', F, -3.78, 3.18, base - 0.48, base - 0.22, -2.73, 2.73, WHITE, { bottom: true });
  // The closed room, the gallery round it, posts, carved gables.
  fbox(out, 'wood', F, -2.7, 1.9, base, 6.7, -1.25, 1.25, wood);
  lannaRoof(out, F, -4.2, 3.6, tiers, L.old, d, { chofa: 1.35, naga: 0.7 });
  const look = { panel: rgb('55586a'), gilt, leaf: 0.24, edge: 0.1, wide: 2, band: 0.1, bands: [6.84, 7.3], inner: 1, shaft: wood, leaves: rgb('6b2f28') };
  const posts = [-2.45, -1.25, 1.25, 2.45],
    edges = [[5.5, 0.35], [6.2, 0.55], [5.5, 0.35]];
  for (const [u, o] of [[2.95, 1], [-3.55, -1]]) gable(out, F, u, o, posts, edges, tiers, look, d);
  if (d < 1) return;
  const W = endFrame(F, 1.9, 1),
    D = endFrame(F, 3.1, 1);
  quad4(out, 'wood', D.P(-0.5, 0.3, 0.05), D.P(0.5, 0.3, 0.05), D.P(0.5, 2.5, 0.05), D.P(-0.5, 2.5, 0.05), rgb('7d4841'));
  if (d > 2) {
    // Two leaves of three panels.
    const dark = rgb('5d322d');
    quad4(out, 'wood', D.P(-0.015, 0.3, 0.07), D.P(0.015, 0.3, 0.07), D.P(0.015, 2.5, 0.07), D.P(-0.015, 2.5, 0.07), dark);
    for (const s of [1, -1]) for (const [y, Y] of [[0.42, 1], [1.12, 1.62], [1.74, 2.36]]) quad4(out, 'wood', D.P(s * 0.26 - 0.17, y, 0.07), D.P(s * 0.26 + 0.17, y, 0.07), D.P(s * 0.26 + 0.17, Y, 0.07), D.P(s * 0.26 - 0.17, Y, 0.07), dark);
  }
  if (d < 2) return;
  for (const u of d > 2 ? [2.9, 0.8, -1.4, -3.5] : [2.9, -3.5]) for (const v of posts) if (u > 2 || u < -3 || Math.abs(v) > 2) post(out, F, u, v, base, Math.abs(v) > 2 ? 5.45 : 6.1, 0.09, { shaft: wood, gilt }, 2);
  // Railings, open in the middle of the front.
  const rail = rgb('8c4a40');
  for (const s of [1, -1]) {
    fbox(out, 'wood', F, -3.55, 2.95, base, base + 0.95, s * 2.45 - 0.05, s * 2.45 + 0.05, rail);
    fbox(out, 'wood', F, 2.9, 3, base, base + 0.95, s > 0 ? 1.25 : -2.45, s > 0 ? 2.45 : -1.25, rail);
  }
  fbox(out, 'wood', F, -3.6, -3.5, base, base + 0.95, -2.45, 2.45, rail);
  // Two round steps before the door.
  for (const [r, y, Y] of [[1.14, GROUND, 0.15], [0.76, 0.15, 0.3]]) {
    const p = F.P(3.08, 0, 0);
    lathe(out, 'plaster', [p[0], p[2]], [[y, r, r], [Y, r, r]], d > 2 ? 24 : 10, PAVING);
  }
  quad4(out, 'gold', W.P(-0.42, base + 0.05, 0.05), W.P(0.42, base + 0.05, 0.05), W.P(0.42, base + 2, 0.05), W.P(-0.42, base + 2, 0.05), gilt);
  quad4(out, 'wood', W.P(-0.34, base + 0.1, 0.08), W.P(0.34, base + 0.1, 0.08), W.P(0.34, base + 1.9, 0.08), W.P(-0.34, base + 1.9, 0.08), look.leaves);
  if (d < 3) return;
  // Gilded leaves on the maroon panels either side of the door.
  for (const s of [1, -1]) for (const v of [0.66, 1.02]) for (let i = 0; i < 6; i++) {
    const [u, y] = [s * v, base + 0.22 + i * 0.44 + (v > 1 ? 0.12 : 0)],
      o = [[0, 0], [0.09, 0.08], [0.07, 0.17], [0, 0.29], [-0.07, 0.17], [-0.09, 0.08]].map(([a, b]) => W.P(u + a, y + b, 0.04));
    for (let k = 1; k + 1 < o.length; k++) tri(out, 'gold', o[0], o[k], o[k + 1], gilt);
  }
}

function draw(out, d) {
  chedi(out, d);
  wihan(out, d);
  ubosot(out, d);
  library(out, d);
}

const over = ['stone', 'plaster', 'wood', 'tile', 'gold'];
export const buildSkyline = layered(outward((out) => draw(out, 0), { maxTriangles: 990 }), { over });
export const buildDistrict = layered(outward((out) => draw(out, 1), { maxTriangles: 3900 }), { over });
export const buildStreet = layered(outward((out) => draw(out, 2), { maxTriangles: 15800 }), { over });
export const buildCloseup = layered(outward((out) => draw(out, 3), { maxTriangles: 60000 }), { over });
