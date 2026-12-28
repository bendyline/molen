/**
 * Cathedral of Learning, Pittsburgh: the university's 163 m Gothic tower of 1937 in gray-gold limestone, stepping back over a wide low base.
 *
 * Frame (footprint.json): origin under the tower, +X toward the Stephen Foster Memorial (east-south-east), +Z toward Fifth Avenue's downhill
 * side, -Z the entrance on the lawn. Y = 0 is the ground at the lawn door (280.3 m); the site falls 5 m toward +X +Z, where the walls go deeper.
 * Plan: the map's building parts. Their heights are counted from the base's roof; `STEP` holds them from the ground, checked on three photographs.
 * Every wall is `wall()`: solid piers between sunk strips of windows that end in pointed heads.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  pointedArch,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const range = (n) => Array.from({ length: n }, (_, i) => i);

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.9 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.8 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};
const STONE = rgb('cbbfa8'),
  STONE2 = rgb('bdb199'),
  CAP = rgb('d5cab4'),
  ROOF = rgb('8f8b83'),
  DARK = rgb('3b3d40'),
  GLASS = rgb('46505a'),
  IRON = rgb('4a4c4e');
const FLOOR = 3.75,
  SINK = 0.75;
/** The steps of the tower: [x0, x1, z0, z1, top]. */
const STEP = {
  core: [-6.9, 10.2, -10.2, 6.9, 158.4],
  waist: [-11.6, 14.4, -15, 11.5, 129.8],
  south: [-6.5, 9.8, 11.5, 22.6, 102.5],
  foot: [-6.5, 9.8, 22.6, 33.1, 45],
  east: [14.4, 26, -9.9, 6.6, 67.7],
  west: [-22.7, -11.6, -9.9, 6.6, 67.7],
  north: [-6.7, 9.9, -25.4, -15, 50],
};
const LOW = 17,
  HIGH = 21;
/** The four walls of a block, seen from outside. */
const sides = ([a, b, c, d]) => ({ S: facade([a, d], [1, 0]), N: facade([b, c], [-1, 0]), E: facade([b, d], [0, -1]), W: facade([a, c], [0, 1]) });

/**
 * A wall `W` long from y0 to Y. Strips of windows: [center, width, lights, top of the pointed head, foot?].
 * Near: sunk behind the piers, stone bands at the floors, thin mullions. Far: dark stripes on a plain wall.
 */
function wall(out, detail, F, W, y0, Y, strips, { rib = 0, ribs = [] } = {}) {
  const S = strips.map(([u, w, n, top, foot = y0]) => ({ a: u - w / 2, b: u + w / 2, u, w, n, top, foot })).sort((p, q) => p.a - q.a);
  const plane = (slot, a, b, y, H, d, color) => quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, H, d), F.P(a, H, d), color);
  if (detail < 2) {
    plane('stone', 0, W, y0, Y, 0, STONE);
    for (const { a, b, u, w, n, top, foot } of S) {
      const spring = top - w * 0.7, f = Math.max(foot, y0 + 0.4);
      if (!detail) { plane('glass', a, b, f, top - w * 0.4, 0.14, rgb('6b6a66')); continue; }
      fan(out, 'glass', [F.P(a, f, 0.14), F.P(b, f, 0.14), F.P(b, spring, 0.14), F.P(u, top, 0.14), F.P(a, spring, 0.14)], GLASS);
      const m = Math.max(1, Math.round((spring - f) / FLOOR / 3));
      for (const i of range(m)) { const y = f + ((spring - f) * (i + 0.72)) / m; plane('stone', a, b, y, y + (spring - f) / m * 0.3, 0.27, STONE2); }
      if (n > 1 && w > 3) for (const i of range(n - 1)) plane('stone', a + (w * (i + 1)) / n - 0.25, a + (w * (i + 1)) / n + 0.25, f, spring, 0.36, STONE2);
    }
    return;
  }
  // Piers.
  let from = 0;
  for (const { a, b, u, w, n, top, foot } of [...S, { a: W, b: W }]) {
    plane('stone', from, a, y0, Y, 0, STONE);
    from = b;
    if (!w) continue;
    const h = w / 2,
      rise = h * 1.35,
      spring = top - rise,
      A = pointedArch(h, rise, detail > 2 ? 4 : 2).map(([x, y]) => [u + x, spring + y]),
      m = A.length - 1;
    if (foot > y0 + 0.1) { plane('stone', a, b, y0, foot, 0, STONE); quad4(out, 'stone', F.P(a, foot, 0), F.P(b, foot, 0), F.P(b, foot, -SINK), F.P(a, foot, -SINK), CAP); }
    // The wall over the head, and the head's own thickness.
    for (const i of range(m)) {
      const [p, q] = [A[i], A[i + 1]];
      quad4(out, 'stone', F.P(p[0], p[1], 0), F.P(q[0], q[1], 0), F.P(q[0], Y, 0), F.P(p[0], Y, 0), STONE);
      if (detail > 2) quad4(out, 'stone', F.P(p[0], p[1], -SINK), F.P(q[0], q[1], -SINK), F.P(q[0], q[1], 0), F.P(p[0], p[1], 0), STONE2);
    }
    quad4(out, 'stone', F.P(a, foot, 0), F.P(a, foot, -SINK), F.P(a, spring, -SINK), F.P(a, spring, 0), STONE2);
    quad4(out, 'stone', F.P(b, foot, -SINK), F.P(b, foot, 0), F.P(b, spring, 0), F.P(b, spring, -SINK), STONE2);
    fan(out, 'glass', [F.P(a, foot, -SINK), F.P(b, foot, -SINK), ...A.slice().reverse().map(([x, y]) => F.P(x, y, -SINK))], GLASS);
    // Bands at the floors.
    const k = Math.max(1, Math.round((spring - foot) / FLOOR)), s = (spring - foot) / k;
    for (const i of range(k)) if (i || foot > y0 + 0.1) plane('stone', a, b, foot + i * s - 0.65, foot + i * s + 0.75, -SINK + 0.12, STONE2);
    if (detail > 2 && s > 2) for (const i of range(k)) plane('stone', a, b, foot + i * s + 2.35, foot + i * s + 2.5, -SINK + 0.08, STONE2);
    // Mullions, up into the head.
    for (const i of range(n - 1)) {
      const x = a + (w * (i + 1)) / n, e = Math.abs(x - u) / h, H = spring + rise * Math.sqrt(Math.max(0, 1 - e)) * 0.96, r = detail > 2 ? 0.17 : 0.22;
      quad4(out, 'stone', F.P(x - r, foot, -0.3), F.P(x + r, foot, -0.3), F.P(x + r, H, -0.3), F.P(x - r, H, -0.3), STONE);
      if (detail > 2) for (const g of [-1, 1]) { const q = [F.P(x + g * r, foot, -SINK), F.P(x + g * r, foot, -0.3), F.P(x + g * r, H, -0.3), F.P(x + g * r, H, -SINK)]; quad4(out, 'stone', ...(g < 0 ? q : q.reverse()), STONE2); }
    }
  }
  // Ribs that step back as they rise, each with a pointed cap.
  if (rib) for (const [u, H, w = 0.9] of ribs) {
    fbox(out, 'stone', F, u - w / 2, u + w / 2, y0, H, -0.05, rib, STONE);
    if (detail > 2) {
      fbox(out, 'stone', F, u - w / 2 - 0.12, u + w / 2 + 0.12, y0, y0 + (H - y0) * 0.55, -0.05, rib + 0.3, STONE);
      const y = H, P = [F.P(u - w / 2, y, rib), F.P(u + w / 2, y, rib), F.P(u + w / 2, y, -0.05), F.P(u - w / 2, y, -0.05)], t = F.P(u, y + 2.2, rib / 2);
      for (const i of range(4)) tri(out, 'stone', P[i], P[(i + 1) % 4], t, CAP);
    }
  }
}
/** Flat roof and a parapet that rises over the piers. */
function crown(out, detail, [a, b, c, d], Y, { h = 1.1, merlon = 0, skip = '' } = {}) {
  if (detail < 2) { quad4(out, 'paint', [a, Y, d], [b, Y, d], [b, Y, c], [a, Y, c], ROOF); return; }
  quad4(out, 'paint', [a, Y - 0.4, d], [b, Y - 0.4, d], [b, Y - 0.4, c], [a, Y - 0.4, c], ROOF);
  for (const [k, F] of Object.entries(sides([a, b, c, d]))) {
    if (skip.includes(k)) continue;
    const W = k === 'S' || k === 'N' ? b - a : d - c;
    fbox(out, 'stone', F, 0, W, Y - 0.6, Y + h, -0.6, 0.12, CAP, { bottom: true });
    if (merlon && detail > 2) for (const [u, w] of [[merlon / 2, merlon], [W - merlon / 2, merlon], [W / 2, merlon * 0.8]]) fbox(out, 'stone', F, u - w / 2, u + w / 2, Y + h - 0.1, Y + h + 0.55, -0.7, 0.2, CAP);
  }
}
/** Buttresses that wrap the corners of a block and step back twice. */
function corners(out, detail, [a, b, c, d], y0, H, H2, skip = '') {
  if (detail < 2) return;
  const r = 1.5;
  for (const [x, z, k] of [[a, c, 'NW'], [b, c, 'NE'], [b, d, 'SE'], [a, d, 'SW']]) {
    if (skip.includes(k[0]) || skip.includes(k[1])) continue;
    const [sx, sz] = [x === a ? 1 : -1, z === c ? 1 : -1];
    for (const [y, Y, p, w] of [[y0, H, 0.8, r + 0.5], [H - 0.1, H2, 0.42, r]]) {
      const [x0, x1, z0, z1] = [x - sx * p, x + sx * w, z - sz * p, z + sz * w];
      extrude(out, 'stone', [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y, Y, STONE, { topSlot: 'stone', topColor: CAP });
    }
  }
}

function tower(out, detail) {
  const [y0, near] = [LOW - 1, detail > 1];
  const S = Object.fromEntries(Object.entries(STEP).map(([k, v]) => [k, sides(v)]));
  const W = (k) => STEP[k][1] - STEP[k][0], D = (k) => STEP[k][3] - STEP[k][2], top = (k) => STEP[k][4];
  // The waist, which carries the core: its long faces over the shoulders of the lower blocks.
  const w = W('waist'), q = D('waist'), Y = top('waist');
  const bay = 8.2, m = w / 2 + 0.25;
  const flank = (L, c, d = 6.6) => [[c - d, 2.5, 2, Y - 4], [c + d, 2.5, 2, Y - 4]];
  for (const k of ['S', 'N']) wall(out, detail, S.waist[k], w, y0, Y, flank(w, k === 'S' ? m : w - m), near ? { rib: 0.55, ribs: [[m - 4.6, 126], [m + 4.6, 126], [m - 9, 121, 0.6], [m + 9, 121, 0.6]].map(([u, H]) => [k === 'S' ? u : w - u, H]) } : {});
  for (const k of ['E', 'W']) wall(out, detail, S.waist[k], q, y0, Y, [[q / 2, 5, 3, Y - 3], [q / 2 - 7, 2.5, 2, Y - 8], [q / 2 + 7, 2.5, 2, Y - 8]], near ? { rib: 0.55, ribs: [[q / 2 - 4.2, 124], [q / 2 + 4.2, 124], [q / 2 - 9.4, 119, 0.6], [q / 2 + 9.4, 119, 0.6]] } : {});
  crown(out, detail, STEP.waist, Y, { merlon: 2.4 });
  corners(out, detail, STEP.waist, y0, 104, 121);
  corners(out, detail, STEP.south, y0, 80, 96, 'N');
  corners(out, detail, STEP.foot, y0, 31, 40, 'N');
  corners(out, detail, STEP.east, y0, 50, 62, 'W');
  corners(out, detail, STEP.west, y0, 50, 62, 'E');
  corners(out, detail, STEP.north, -5, 33, 44, 'S');
  // The tall middle bays north and south, in front of the waist's own wall, up to the crown.
  const mid = [m + STEP.waist[0] - bay / 2, m + STEP.waist[0] + bay / 2];
  for (const [k, z0, z1] of [['S', 6.9, 12.5], ['N', -16, -10.2]]) {
    const B = [mid[0], mid[1], z0, z1], f = sides(B), low = y0;
    wall(out, detail, f[k], bay, low, 153, [[bay / 2, 5.2, 3, 149.5]], near ? { rib: 0.45, ribs: [[0.7, 146, 1], [bay - 0.7, 146, 1]] } : {});
    for (const e of ['E', 'W']) wall(out, Math.min(detail, 1), f[e], z1 - z0, Y - 0.6, 153, []);
    crown(out, detail, B, 153, { merlon: 1.6, skip: k === 'S' ? 'N' : 'S' });
  }
  // The core and its four corner turrets.
  const [a, b, c, d, H] = STEP.core, g = b - a;
  for (const k of ['E', 'W', 'S', 'N']) wall(out, detail, S.core[k], g, Y - 0.6, H, 'EW'.includes(k) ? [[g / 2, 5, 3, 150]] : [], near && 'EW'.includes(k) ? { rib: 0.45, ribs: [[g / 2 - 3.6, 146], [g / 2 + 3.6, 146]] } : {});
  crown(out, detail, STEP.core, H, { h: 1.3 });
  for (const x of [a, b]) for (const z of [c, d]) {
    const t = 2.3, [X, Z] = [x + (x === a ? 1.7 : -1.7), z + (z === c ? 1.7 : -1.7)];
    const oct = (r) => range(8).map((i) => { const e = ((i + 0.5) / 8) * 2 * Math.PI; return [X + Math.cos(e) * r * 1.08, Z + Math.sin(e) * r * 1.08]; });
    if (detail < 1) { extrude(out, 'stone', [[X - t, Z - t], [X + t, Z - t], [X + t, Z + t], [X - t, Z + t]], Y, 163, STONE); continue; }
    extrude(out, 'stone', oct(t), Y - 0.6, 161.4, STONE);
    extrude(out, 'stone', oct(t - 0.35), 161.3, 163.1, CAP);
    if (detail > 2) { extrude(out, 'stone', oct(t + 0.18), 157.4, 158, CAP, { bottom: true }); extrude(out, 'stone', oct(t + 0.18), 160.9, 161.5, CAP, { bottom: true }); }
  }
  if (near) {
    // The open screens between the turrets, and the masts.
    for (const F of Object.values(S.core)) for (const i of range(3)) { const u = g / 2 + (i - 1) * 2.1; quad4(out, 'glass', F.P(u - 0.6, 154.6, 0.12), F.P(u + 0.6, 154.6, 0.12), F.P(u + 0.6, 157.4, 0.12), F.P(u - 0.6, 157.4, 0.12), DARK); }
    extrude(out, 'paint', [[-1, -5], [4.4, -5], [4.4, 1.6], [-1, 1.6]], H - 0.5, H + 3.4, rgb('b0a896'), { topSlot: 'paint', topColor: ROOF });
    const F = facade([1.65, -1.65], [1, 0]);
    fbox(out, 'paint', F, -0.13, 0.13, H + 3.3, 174, -0.13, 0.13, IRON);
    if (detail > 2) for (const [x, z] of [[-3.6, -7], [6.9, 3.6]]) fbox(out, 'paint', facade([x, z], [1, 0]), -0.08, 0.08, H, 167.5, -0.08, 0.08, IRON);
  }
  // The lower blocks: a wide arched bay in front, two arched strips on each flank.
  const front = (k, side, n, rows) => {
    const L = 'SN'.includes(side) ? W(k) : D(k), T = top(k);
    wall(out, detail, S[k][side], L, y0, T, rows === 2 ? [[L * 0.28, 2.6, 2, T - 3], [L * 0.72, 2.6, 2, T - 3]] : [[L / 2, 5, n, T - 3.2], [L / 2 - 5.6, 1.5, 1, T - 7], [L / 2 + 5.6, 1.5, 1, T - 7]],
      near ? { rib: 0.45, ribs: rows === 2 ? [[L / 2, T - 7]] : [[L / 2 - 3.6, T - 5], [L / 2 + 3.6, T - 5]] } : {});
  };
  front('south', 'S', 3, 1); front('south', 'E', 2, 2); front('south', 'W', 2, 2);
  front('foot', 'S', 3, 1); front('foot', 'E', 2, 2); front('foot', 'W', 2, 2);
  front('east', 'E', 3, 1); front('east', 'S', 2, 2); front('east', 'N', 2, 2);
  front('west', 'W', 3, 1); front('west', 'S', 2, 2); front('west', 'N', 2, 2);
  front('north', 'E', 2, 2); front('north', 'W', 2, 2);
  crown(out, detail, STEP.south, top('south'), { merlon: 2, skip: 'N' });
  crown(out, detail, STEP.foot, top('foot'), { merlon: 2, skip: 'N' });
  crown(out, detail, STEP.east, top('east'), { merlon: 2, skip: 'W' });
  crown(out, detail, STEP.west, top('west'), { merlon: 2, skip: 'E' });
  crown(out, detail, STEP.north, top('north'), { merlon: 2, skip: 'S' });
  // The lawn front runs down to the ground, with the great porch.
  const F = S.north.N, L = W('north'), c0 = L / 2;
  const G = -4;
  if (near) {
    wall(out, detail, F, L, 15.5, top('north'), [[c0, 5, 3, top('north') - 3.2, 21], [c0 - 5.6, 1.5, 1, top('north') - 7, 21], [c0 + 5.6, 1.5, 1, top('north') - 7, 21]], { rib: 0.45, ribs: [[c0 - 3.6, 45], [c0 + 3.6, 45]] });
    porch(out, detail, F, c0, L);
  } else wall(out, detail, F, L, G, top('north'), [[c0, 5, 3, top('north') - 3.2, 21], [c0, 5.4, 1, 13.4, 0]]);
}
/** The porch: a deep pointed arch between buttresses, a gallery over it. */
function porch(out, detail, F, c, L) {
  const h = 2.9, spring = 8, rise = 4.6, D = 3.2, y0 = -4, Y = 16;
  const A = pointedArch(h, rise, detail > 2 ? 6 : 3).map(([x, y]) => [c + x, spring + y]);
  const q = (a, b, y, H, d, color = STONE) => quad4(out, 'stone', F.P(a, y, d), F.P(b, y, d), F.P(b, H, d), F.P(a, H, d), color);
  for (const [a, b] of [[0, c - 4.6], [c + 4.6, L]]) {
    q(a, b, y0, 15.6, 0);
    const u = (a + b) / 2;
    for (const [y, H] of [[1.6, 5.2], [8.2, 12.4]]) { fbox(out, 'stone', F, u - 1.35, u + 1.35, y - 0.3, H + 0.3, 0, 0.12, CAP); quad4(out, 'glass', F.P(u - 1.05, y, 0.19), F.P(u + 1.05, y, 0.19), F.P(u + 1.05, H, 0.19), F.P(u - 1.05, H, 0.19), GLASS); }
  }
  for (const [a, b] of [[c - 4.6, c - h], [c + h, c + 4.6]]) fbox(out, 'stone', F, a, b, y0, spring, -1.2, D, STONE);
  for (const i of range(A.length - 1)) {
    const [p, r] = [A[i], A[i + 1]];
    quad4(out, 'stone', F.P(p[0], p[1], D), F.P(r[0], r[1], D), F.P(r[0], Y, D), F.P(p[0], Y, D), STONE);
    quad4(out, 'stone', F.P(p[0], p[1], -1.2), F.P(r[0], r[1], -1.2), F.P(r[0], r[1], D), F.P(p[0], p[1], D), STONE2);
  }
  for (const [a, b] of [[c - 4.6, c - h], [c + h, c + 4.6]]) q(a, b, spring, Y, D);
  for (const s of [-1, 1]) { const x = c + s * 4.6, k = [F.P(x, spring, 0), F.P(x, spring, D), F.P(x, Y, D), F.P(x, Y, 0)]; quad4(out, 'stone', ...(s < 0 ? k : k.reverse()), STONE); }
  quad4(out, 'stone', F.P(c - 4.6, Y, D), F.P(c + 4.6, Y, D), F.P(c + 4.6, Y, 0), F.P(c - 4.6, Y, 0), CAP);
  fbox(out, 'stone', F, c - 4.8, c + 4.8, Y - 0.5, Y + 0.9, D - 0.5, D + 0.25, CAP, { bottom: true });
  fan(out, 'stone', [F.P(c - h, y0, -1.2), F.P(c + h, y0, -1.2), ...A.slice().reverse().map(([x, y]) => F.P(x, y, -1.2))], rgb('6d675c'));
  quad4(out, 'glass', F.P(c - 1.9, 0.5, -1.05), F.P(c + 1.9, 0.5, -1.05), F.P(c + 1.9, 4, -1.05), F.P(c - 1.9, 4, -1.05), DARK);
  fbox(out, 'stone', F, c - h, c + h, y0, 0.45, -1.2, D, CAP);
  for (const s of [-1, 1]) {
    fbox(out, 'stone', F, c + s * 4 - 0.75, c + s * 4 + 0.75, y0, 12.5, D - 0.1, D + 0.9, STONE);
    fbox(out, 'stone', F, c + s * 4 - 0.5, c + s * 4 + 0.5, 12.4, 19, D - 0.3, D + 0.4, CAP);
  }
}

/** The base: four storeys round the tower's foot with bays, buttresses and small turrets. */
const PLAN = [[-48.5, -25.2], [-6.7, -25.2], [-6.7, -18], [9.9, -18], [9.9, -25.8], [51, -25.8], [51, -16], [35.3, -16], [35.3, 36.2], [34.5, 36.2], [34.5, 52.6], [21.3, 52.6], [21.3, 42.5], [-16.7, 42.5], [-16.7, 52.5], [-29.5, 52.5], [-29.5, 37], [-32, 37], [-32, -15.1], [-48.5, -15.1]];
/** The oriels on it: which edge, how far along. */
const ORIELS = [[0, 29], [4, 10.9], [5, 5], [7, 4.4], [7, 16], [7, 25.5], [7, 46], [10, 6.6], [12, 7], [12, 19], [12, 31], [14, 6.4], [17, 6.4], [17, 28], [17, 37.5], [17, 48.5], [19, 4.9]];
function base(out, detail) {
  const G = -7.5;
  extrude(out, 'stone', PLAN, G, LOW, STONE, { topSlot: 'paint', topColor: ROOF });
  if (!detail) return;
  extrude(out, 'stone', [[-28, -21], [-6.8, -21], [-6.8, -15], [10, -15], [10, -21], [31.3, -21], [31.3, 38], [-28, 38]], LOW - 0.2, HIGH, STONE, { topSlot: 'paint', topColor: ROOF });
  // `PLAN` runs with the outside on its left; each edge is read from its far end.
  PLAN.forEach((p, i) => {
    const r = PLAN[(i + 1) % PLAN.length], l = Math.hypot(r[0] - p[0], r[1] - p[1]);
    if (l < 6 || i === 1 || i === 2 || i === 3) return;
    const F = facade(r, [p[0] - r[0], p[1] - r[1]]), P = (slot, a, b, y, H, d, color) => quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, H, d), F.P(a, H, d), color);
    const at = ORIELS.filter(([e]) => e === i).map(([, u]) => l - u), n = Math.max(1, Math.round(l / 5.2)), w = l / n;
    if (detail > 1) { fbox(out, 'stone', F, 0, l, LOW - 0.6, LOW + 1, -0.5, 0.18, CAP, { bottom: true }); fbox(out, 'stone', F, 0, l, 5.4, 5.8, -0.1, 0.16, CAP, { bottom: true }); fbox(out, 'stone', F, 0, l, G, 0.5, -0.1, 0.3, STONE2); }
    for (const k of range(n)) {
      const u = w * (k + 0.5);
      if (at.some((x) => Math.abs(x - u) < 3.6)) continue;
      const e = Math.min(1.5, w / 2 - 0.9);
      for (const [y, H, head] of [[1.6, 4.6], [6.6, 11.6, 1], [13, 15.6]]) {
        if (detail < 2) { P('glass', u - e, u + e, y, H, 0.12, GLASS); continue; }
        P('stone', u - e - 0.25, u + e + 0.25, y - 0.25, H + 0.3, 0.06, CAP);
        if (head && detail > 2) for (const s of [-1, 1]) { const x = u + (s * e) / 2, t = e / 2 - 0.09; fan(out, 'glass', [F.P(x - t, y, 0.13), F.P(x + t, y, 0.13), F.P(x + t, H - 0.8, 0.13), F.P(x, H, 0.13), F.P(x - t, H - 0.8, 0.13)], GLASS); }
        else P('glass', u - e, u + e, y, H, 0.13, GLASS);
        if (detail > 2) { if (!head) P('stone', u - 0.09, u + 0.09, y, H, 0.2, CAP); P('stone', u - e, u + e, y + (H - y) * 0.6, y + (H - y) * 0.6 + 0.16, 0.26, CAP); }
      }
      if (detail > 1 && k) fbox(out, 'stone', F, w * k - 0.4, w * k + 0.4, G, 14.6, -0.05, 0.75, STONE);
    }
    for (const u of at) {
      if (detail < 2) { fbox(out, 'stone', F, u - 2.1, u + 2.1, G, LOW + 0.6, -0.05, 1.6, STONE); continue; }
      const ring = [[-2.3, 0], [2.3, 0], [2.3, 0.7], [1.3, 1.7], [-1.3, 1.7], [-2.3, 0.7]].map(([a, b]) => { const q = F.P(u + a, 0, b - 0.05); return [q[0], q[2]]; });
      extrude(out, 'stone', ring, G, LOW + 1.6, STONE, { topSlot: 'paint', topColor: ROOF });
      for (const [y, H] of [[1.6, 4.8], [6.6, 11.4], [12.8, 15.8]]) P('glass', u - 1.05, u + 1.05, y, H, 1.72, GLASS);
      if (detail > 2) for (const [y, H] of [[1.6, 4.8], [6.6, 11.4], [12.8, 15.8]]) P('stone', u - 0.1, u + 0.1, y, H, 1.8, CAP);
    }
  });
  if (detail < 2) return;
  // Windows and buttresses of the upper storey, plant on the roofs.
  for (const [F, l] of [[facade([31.3, 38], [0, -1]), 59], [facade([-28, -21], [0, 1]), 59], [facade([-28, 38], [1, 0]), 59.3]]) {
    fbox(out, 'stone', F, 0, l, HIGH - 0.5, HIGH + 0.7, -0.5, 0.15, CAP, { bottom: true });
    for (const k of range(11)) { const u = (l * (k + 0.5)) / 11; quad4(out, 'glass', F.P(u - 1.3, 18, 0.12), F.P(u + 1.3, 18, 0.12), F.P(u + 1.3, 20, 0.12), F.P(u - 1.3, 20, 0.12), GLASS); }
  }
  for (const [x, z, w, d, h] of [[17, 14, 5, 6, 2.4], [23, 24, 4, 4, 1.8], [-22, 14, 6, 5, 2.2], [-20, 27, 4, 6, 1.8]]) extrude(out, 'paint', [[x, z], [x + w, z], [x + w, z + d], [x, z + d]], HIGH - 0.1, HIGH + h, rgb('a7a49b'));
}

function build(out, detail) {
  base(out, detail);
  tower(out, detail);
}
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['paint', 'stone', 'glass'] });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
