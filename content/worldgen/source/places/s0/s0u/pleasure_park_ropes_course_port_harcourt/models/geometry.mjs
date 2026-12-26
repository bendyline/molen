/**
 * Ropes course in the Port Harcourt Pleasure Park: two hexagons of tall steel poles that share an
 * edge, with three storeys of hanging obstacles, small hexagonal stands on every pole, and a wide
 * railed deck on top of one hexagon that an outside stair reaches.
 * Frame: +X runs from the open hexagon to the deck, +Z faces the park road, y = 0 is the ground.
 */
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { abox, fan, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  footing: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  pole: { slot: 'wall', graph: 'metal_painted', roughness: 0.6 },
  board: { slot: 'roof', graph: 'wood_plain', roughness: 0.85 },
  cable: { slot: 'trim', localRef: 'palette:#ffffff', name: 'ropes and painted parts', roughness: 0.75 },
};
const steel = rgb('8d9497'),
  steelDark = rgb('747b7e'),
  wood = rgb('6d5a48'),
  woodDark = rgb('4d4138'),
  picket = rgb('a3937d'),
  rope = rgb('56524c'),
  pad = rgb('a6a69e'),
  blue = rgb('2387bd'),
  yellow = rgb('e0a224'),
  tyre = rgb('2c2c2c'),
  teal = rgb('4d7d73');

/** Pole spacing, storeys, deck floor and pole tops. */
const R = 6.2,
  STOREYS = [1.6, 6.3, 11],
  DECK = 13.6,
  TOP = 14.5,
  DEEP = -2.2;
const H = (R * Math.sqrt(3)) / 2;
const ring = (cx) => [
  [cx + H, R / 2],
  [cx + H, -R / 2],
  [cx, -R],
  [cx - H, -R / 2],
  [cx - H, R / 2],
  [cx, R],
];
const open = ring(-H),
  decked = ring(H);
const poles = [];
for (const p of [...decked, ...open, [-H, 0], [H, 0]])
  if (!poles.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.1)) poles.push(p);
/** Edges between neighbouring poles, the spokes included. */
const edges = [];
poles.forEach((a, i) =>
  poles.forEach((b, j) => {
    if (j > i && Math.abs(Math.hypot(a[0] - b[0], a[1] - b[1]) - R) < 0.05) edges.push([a, b]);
  }),
);
const mid = (a, b, f, y) => [a[0] + (b[0] - a[0]) * f, y, a[1] + (b[1] - a[1]) * f];

/** Hexagonal slab. */
function hexagon(out, slot, [cx, cz], y, r, thick, color, under = color, turn = 0) {
  const p = (i, h) => {
    const a = (-i * Math.PI) / 3 + turn;
    return [cx + r * Math.cos(a), h, cz + r * Math.sin(a)];
  };
  const six = [0, 1, 2, 3, 4, 5];
  fan(out, slot, six.map((i) => p(i, y)), color);
  fan(out, slot, six.map((i) => p(-i, y - thick)), under);
  for (const i of six) quad4(out, slot, p(i, y - thick), p(i + 1, y - thick), p(i + 1, y), p(i, y), color);
}
/** Railing with a hand rail, a foot rail and pickets. */
function railing(out, a, b, tier) {
  const up = (p, h) => [p[0], p[1] + h, p[2]];
  const length = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  if (tier === 0) {
    quad4(out, 'cable', a, b, up(b, 1.2), up(a, 1.2), picket);
    return;
  }
  beam(out, 'pole', up(a, 1.2), up(b, 1.2), 0.1, 0.1, steel);
  beam(out, 'pole', up(a, 0.15), up(b, 0.15), 0.07, 0.07, steel);
  const posts = Math.max(1, Math.round(length / (tier > 1 ? 1.6 : 3.2)));
  for (let i = 0; i <= posts; i++) {
    const p = a.map((v, k) => v + ((b[k] - v) * i) / posts);
    beam(out, 'pole', p, up(p, 1.2), 0.09, 0.09, steel);
  }
  const n = Math.round(length / (tier > 1 ? 0.3 : 0.8));
  const flat = [(b[0] - a[0]) / length, (b[2] - a[2]) / length];
  const w = tier > 1 ? 0.05 : 0.09;
  for (let i = 0; i < n; i++) {
    const p = a.map((v, k) => v + ((b[k] - v) * (i + 0.5)) / n);
    const l = [p[0] - flat[0] * w, p[1] + 0.15, p[2] - flat[1] * w],
      r = [p[0] + flat[0] * w, p[1] + 0.15, p[2] + flat[1] * w];
    quad4(out, 'cable', l, r, up(r, 1.05), up(l, 1.05), picket);
  }
}

function frame(out, tier) {
  if (tier === 0) {
    for (const [x, z] of poles)
      tube(out, 'pole', [x, DEEP, z], [x, Math.abs(x - H) < 0.1 && z === 0 ? DECK - 0.3 : TOP, z], 0.22, steel, 3, false);
    // One flat band for each beam and each hanging walk.
    const band = (a, b, y, h, slot, color) => quad4(out, slot, mid(a, b, 0, y), mid(a, b, 1, y), mid(a, b, 1, y + h), mid(a, b, 0, y + h), color);
    for (const [a, b] of edges) {
      band(a, b, 8.95, 0.3, 'pole', steelDark);
      for (const y of STOREYS) band(a, b, y - 0.3, 0.5, 'board', woodDark);
    }
    return;
  }
  const wide = 0.3;
  for (const [x, z] of poles) {
    const top = Math.abs(x - H) < 0.1 && z === 0 ? DECK - 0.3 : TOP;
    beam(out, 'pole', [x, DEEP, z], [x, top, z], wide, wide, steel);
    abox(out, 'footing', [x - 0.6, DEEP, z - 0.6], [x + 0.6, 0.12, z + 0.6], pad, { bottom: false });
  }
  for (const [a, b] of edges) {
    for (const y of [4.4, 9.1, 13.3]) beam(out, 'pole', mid(a, b, 0, y), mid(a, b, 1, y), 0.16, 0.16, steelDark);
  }
  // Diagonal braces and wires over the open hexagon.
  open.forEach((p, i) => {
    const q = open[(i + 1) % 6];
    if (p[0] > -0.1 && q[0] > -0.1) return;
    beam(out, 'cable', [p[0], TOP - 0.1, p[1]], [-H, TOP - 0.1, 0], 0.05, 0.05, rope);
    beam(out, 'cable', [p[0], TOP - 0.1, p[1]], [q[0], TOP - 0.1, q[1]], 0.05, 0.05, rope);
  });
}

/** Stands round the poles on every storey; a second, lower one on some poles. */
function stands(out, tier) {
  poles.forEach((p, i) => {
    STOREYS.forEach((y, s) => {
      if (tier === 0) {
        const corner = (_, k) => [p[0] + 1.05 * Math.cos((-k * Math.PI) / 3), y, p[1] + 1.05 * Math.sin((-k * Math.PI) / 3)];
        fan(out, 'board', Array.from({ length: 6 }, corner), wood);
        return;
      }
      hexagon(out, 'board', p, y, 1.05, 0.16, wood, woodDark, Math.PI / 6);
      if (tier > 1 && (i + s) % 3 === 0 && s > 0) hexagon(out, 'board', p, y - 1.5, 0.8, 0.14, wood, woodDark, 0);
    });
  });
}

/** What hangs between two poles: steps, planks, tyres, nets of rope. */
function obstacles(out, tier) {
  edges.forEach(([a, b], e) => {
    STOREYS.forEach((y, s) => {
      const beamY = [4.4, 9.1, 13.3][s] - 0.08;
      const has = (p) => Math.hypot(a[0] - p[0], a[1] - p[1]) < 0.1 || Math.hypot(b[0] - p[0], b[1] - p[1]) < 0.1;
      // The rickshaw stands on a timber walk, and tyres hang on the lowest storey only.
      const toy = has(open[4]) && has(open[5]);
      if (toy && s === 2) return;
      let kind = (e * 5 + s * 3) % 7;
      if (kind === 5 && s > 0) kind = 3;
      if (toy && s === 1) kind = 0;
      const from = 1.15 / R,
        span = 1 - 2 * from;
      const at = (f, h) => mid(a, b, from + span * f, h);
      if (tier < 2) {
        // Far away the hanging parts read as one thin band.
        beam(out, 'board', at(0, y), at(1, y), 0.3, 0.12, woodDark);
        return;
      }
      for (const h of [y + 1.15]) beam(out, 'cable', at(-0.1, h), at(1.1, h), 0.035, 0.035, rope);
      const hang = (f, low, off = 0) => {
        const p = at(f, low),
          q = at(f, beamY);
        const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const side = [(-(b[1] - a[1]) / d) * off, ((b[0] - a[0]) / d) * off];
        beam(out, 'cable', [p[0] + side[0], low, p[2] + side[1]], [q[0] + side[0], beamY, q[2] + side[1]], 0.03, 0.03, rope);
      };
      if (kind === 0 || kind === 4) {
        // Solid timber walk.
        beam(out, 'board', at(-0.05, y), at(1.05, y), 0.5, 0.14, wood);
        for (const f of [0.2, 0.8]) hang(f, y);
      } else if (kind === 5) {
        // Four tyres in a row, their openings toward the side.
        const u = [(b[0] - a[0]) / R, (b[1] - a[1]) / R];
        for (let i = 0; i < 4; i++) {
          const f = (i + 0.5) / 4;
          const c = at(f, y + 0.1);
          const T = (g, r, w) => [c[0] + u[0] * r * Math.cos(g) - u[1] * w, c[1] + r * Math.sin(g), c[2] + u[1] * r * Math.cos(g) + u[0] * w];
          for (let k = 0; k < 6; k++) {
            const [g, h] = [(k * Math.PI) / 3, ((k + 1) * Math.PI) / 3];
            for (const w of [-0.12, 0.12]) quad4(out, 'cable', T(g, 0.24, w), T(g, 0.42, w), T(h, 0.42, w), T(h, 0.24, w), tyre);
            quad4(out, 'cable', T(g, 0.42, -0.12), T(g, 0.42, 0.12), T(h, 0.42, 0.12), T(h, 0.42, -0.12), tyre);
          }
          hang(f, y + 0.5);
        }
      } else {
        // Separate steps on two ropes, at heights that swing a little.
        const n = kind === 2 ? 5 : 8;
        for (let i = 0; i < n; i++) {
          const f = (i + 0.5) / n;
          const drop = kind === 3 ? (i % 2) * 0.35 : kind === 6 ? 0.25 * Math.sin(f * Math.PI) : 0;
          const w = 0.28 / R;
          beam(out, 'board', at(f - w, y - drop), at(f + w, y - drop), kind === 2 ? 0.7 : 0.2, 0.1, wood);
          hang(f, y - drop);
        }
      }
    });
  });
}

/** Parts that make this course easy to know: rickshaw, boat and a wall of loose boards. */
function toys(out, tier) {
  const [a, b] = [open[5], open[4]];
  const mix = (f, y) => mid(a, b, f, y);
  // Yellow rickshaw on a hanging walk of the middle storey.
  const c = mix(0.5, STOREYS[1]);
  abox(out, 'cable', [c[0] - 1, c[1] + 0.35, c[2] - 0.5], [c[0] + 1, c[1] + 0.85, c[2] + 0.5], yellow);
  abox(out, 'cable', [c[0] - 0.95, c[1] + 1.35, c[2] - 0.5], [c[0] + 0.6, c[1] + 1.6, c[2] + 0.5], tyre);
  abox(out, 'cable', [c[0] - 0.95, c[1] + 0.8, c[2] - 0.45], [c[0] - 0.75, c[1] + 1.4, c[2] + 0.45], yellow);
  if (tier > 1) {
    for (const z of [-0.42, 0.42]) beam(out, 'cable', [c[0] + 0.85, c[1] + 0.8, c[2] + z], [c[0] + 0.5, c[1] + 1.4, c[2] + z], 0.07, 0.07, yellow);
    abox(out, 'cable', [c[0] + 0.7, c[1] + 0.1, c[2] - 0.08], [c[0] + 1.1, c[1] + 0.5, c[2] + 0.08], tyre);
    for (const z of [-0.56, 0.42]) abox(out, 'cable', [c[0] - 0.8, c[1] + 0.08, c[2] + z], [c[0] - 0.35, c[1] + 0.5, c[2] + z + 0.14], tyre);
  }
  // Boards hung like a curtain on the top storey.
  for (let i = 0; i < 6; i++) {
    const p = mix(0.2 + i * 0.12, 0);
    abox(out, 'cable', [p[0] - 0.24, STOREYS[2] - 0.2, p[2] - 0.05], [p[0] + 0.24, STOREYS[2] + 1.9, p[2] + 0.05], i % 2 ? teal : wood);
  }
  // Blue boat under the deck.
  const [d, e] = [decked[5], decked[0]];
  const m = mid(d, e, 0.45, STOREYS[2] + 0.2);
  const u = [(e[0] - d[0]) / R, (e[1] - d[1]) / R];
  const P = (l, w, h) => [m[0] + u[0] * l - u[1] * w, m[1] + h, m[2] + u[1] * l + u[0] * w];
  for (const s of [-1, 1]) {
    quad4(out, 'cable', P(-1.7, 0, 0.5), P(-0.9, s * 0.45, 0.42), P(0.9, s * 0.45, 0.42), P(1.7, 0, 0.5), blue);
    tri(out, 'cable', P(-1.7, 0, 0.5), P(-0.8, 0, 0), P(-0.9, s * 0.45, 0.42), blue);
    quad4(out, 'cable', P(-0.9, s * 0.45, 0.42), P(-0.8, 0, 0), P(0.8, 0, 0), P(0.9, s * 0.45, 0.42), blue);
    tri(out, 'cable', P(0.9, s * 0.45, 0.42), P(0.8, 0, 0), P(1.7, 0, 0.5), blue);
  }
  if (tier > 1) for (const l of [-0.9, 0.9]) beam(out, 'cable', P(l, 0, 0.4), P(l, 0, 2), 0.03, 0.03, rope);
}

/** Wide railed deck on the second hexagon, on radial steel beams. */
function deck(out, tier) {
  const r = R + 0.55;
  hexagon(out, 'board', [H, 0], DECK, r, 0.22, wood, woodDark, Math.PI / 6);
  const corner = (i) => {
    const a = (-i * Math.PI) / 3 + Math.PI / 6;
    return [H + r * Math.cos(a), DECK, r * Math.sin(a)];
  };
  for (let i = 0; i < 6; i++) {
    const [p, q] = [corner(i), corner(i + 1)];
    if (tier) {
      beam(out, 'pole', [H, DECK - 0.45, 0], [p[0], DECK - 0.4, p[2]], 0.16, 0.34, steelDark);
      beam(out, 'pole', [p[0], DECK - 0.36, p[2]], [q[0], DECK - 0.36, q[2]], 0.12, 0.28, steelDark);
      if (tier > 1)
        for (const f of [0.35, 0.68])
          beam(out, 'pole', [H + (p[0] - H) * f, DECK - 0.38, p[2] * f], [H + (q[0] - H) * f, DECK - 0.38, q[2] * f], 0.08, 0.2, steelDark);
    }
    // The opening for the stair is at the front corner of the east side.
    if (i === 0) {
      const gap = q.map((v, k) => v + ((p[k] - v) * (R - 1.4)) / R);
      railing(out, gap, q, tier);
    } else railing(out, p, q, tier);
  }
}

/** Outside stair: a landing below the deck, a long flight along the east side, a short one back. */
function stair(out, tier) {
  const x0 = 2 * H + 1.1,
    x1 = x0 + 1.5;
  const flight = (a, b, w, steps) => {
    // a is the upper end, b the lower; w points to the second stringer.
    const o = (p, s, h = 0) => [p[0] + w[0] * s, p[1] + h, p[2] + w[1] * s];
    for (const s of [0, 1]) {
      beam(out, 'pole', o(a, s, -0.1), o(b, s, -0.1), 0.1, 0.32, steelDark);
      railing(out, o(a, s), o(b, s), tier);
    }
    if (tier === 0) quad4(out, 'board', o(a, 0), o(b, 0), o(b, 1), o(a, 1), woodDark);
    for (let i = 0; i < (tier ? steps : 0); i++) {
      const p = a.map((v, k) => v + ((b[k] - v) * (i + 0.5)) / steps);
      const d = [(b[0] - a[0]) / Math.hypot(b[0] - a[0], b[2] - a[2]), (b[2] - a[2]) / Math.hypot(b[0] - a[0], b[2] - a[2])];
      const c = (l, s) => [p[0] + d[0] * l + w[0] * s, p[1], p[2] + d[1] * l + w[1] * s];
      quad4(out, 'board', c(-0.15, 0), c(0.15, 0), c(0.15, 1), c(-0.15, 1), wood);
    }
  };
  const landing = (x, z, y) => abox(out, 'board', [x, y - 0.2, z], [x + 1.5, y, z + 1.6], wood);
  const z0 = 3.4,
    y1 = 11.6,
    y2 = 4.6;
  // Short flight from the deck to the first landing.
  flight([2 * H + 0.3, DECK, 1.6], [2 * H + 0.3, y1, 4.6], [0.8, 0], 10);
  abox(out, 'board', [2 * H + 0.2, y1 - 0.2, 4.6], [x1, y1, 6.2], wood);
  railing(out, [2 * H + 0.2, y1, 6.2], [x1, y1, 6.2], tier);
  railing(out, [x1, y1, 6.2], [x1, y1, 4.6], tier);
  // Long flight along the side.
  flight([x0 + 0.1, y1, 4.6], [x0 + 0.1, y2, -4.6], [1.4, 0], tier > 1 ? 34 : 17);
  landing(x0, -6.2, y2);
  railing(out, [x1, y2, -4.6], [x1, y2, -6.2], tier);
  railing(out, [x1, y2, -6.2], [x0, y2, -6.2], tier);
  // Last flight back toward the frame.
  flight([x0, y2, -6.1], [x0 - 6.2, 0.05, -6.1], [0, -1.3], tier > 1 ? 22 : 11);
  for (const [x, z, y] of [[x1 - 0.1, 6, y1], [x1 - 0.1, 4.7, y1], [x1 - 0.1, -4.7, y2], [x1 - 0.1, -6.1, y2]])
    beam(out, 'pole', [x, DEEP, z], [x, y, z], 0.18, 0.18, steel);
  return z0;
}
function build(out, tier) {
  frame(out, tier);
  stands(out, tier);
  deck(out, tier);
  stair(out, tier);
  if (tier) {
    obstacles(out, tier);
    toys(out, tier);
  }
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 2), { maxTriangles: 32000 });
