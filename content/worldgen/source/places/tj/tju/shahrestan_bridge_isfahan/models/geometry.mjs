/** Brick bridge with a bend and a hump: pointed arches on rubble piers, flood vents and a gatehouse. */
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { axisZ, deckY, ends, northLanding, pedestalY, planeBend } from './plan.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.94 },
  rubble: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.98 },
  trim: { slot: 'trim', graph: 'brick_stack', roughness: 0.91 },
  paved: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.95 },
};
const brick = rgb('b9966b');
const rubble = rgb('a79c86');
const edge = rgb('c5a983');
const cope = rgb('bf9f76');
const pavers = rgb('a9a59b');
const inner = rgb('a98962');
const shade = rgb('4d3a28');
const timber = rgb('8a6a45');

const wall = 2.44;
// Heights below the deck, measured in the photographs from the top of the parapet.
const pierTop = -2.4;
const crownLow = -1.05;
const ventCrown = -0.72;
const parapet = 0.75;
// Openings from the south bank to the gatehouse: middle and width.
const main = [
  [-47.2, 4.2],
  [-39, 4.7],
  [-31.6, 4.2],
  [-23.7, 4.4],
  [-15.5, 5],
  [-8, 3.8],
  [-0.7, 3.8],
  [7.4, 4.8],
  [17.5, 4.5],
  [25, 4.6],
  [32.3, 3.5],
];
const vents = [
  [-27.6, 2.5],
  [-19.7, 1.9],
  [-11.4, 1.3],
  [-4.4, 1.8],
  [3.1, 1.9],
  [12.4, 3],
  [21.1, 1.2],
  [28.7, 1.3],
];
// Gatehouse and the paved terrace behind it.
const gate = { x0: 35.55, x1: 44.6, half: 4.72, top: 5.75, stone: -0.85 };
const mid = (gate.x0 + gate.x1) / 2;
const floor = 0.85;
const water = { half: 1.5, spring: -1.7, crown: 0.15 };

const P = (x, y, z) => [x, y, axisZ(x) + z];
const D = (x, y, z) => P(x, deckY(x) + y, z);

/** Points of a pointed arch from left to right. */
function curve(half, spring, crown, n) {
  return Array.from({ length: 2 * n + 1 }, (_, i) => {
    const t = i / n - 1;
    const s = Math.abs(t);
    return [half * t, spring + (crown - spring) * (1 - 0.5 * s - 0.5 * s ** 4)];
  });
}
/** Stretch of the bridge body between two stations, with heights relative to the deck. */
function block(out, slot, a, b, y0, y1, z0, z1, color, { top = true, bottom = true, endsToo = true } = {}) {
  const q = (...p) => quad4(out, slot, ...p, color);
  q(D(a, y0, z1), D(b, y0, z1), D(b, y1, z1), D(a, y1, z1));
  q(D(b, y0, z0), D(a, y0, z0), D(a, y1, z0), D(b, y1, z0));
  if (top) q(D(a, y1, z1), D(b, y1, z1), D(b, y1, z0), D(a, y1, z0));
  if (bottom) q(D(a, y0, z0), D(b, y0, z0), D(b, y0, z1), D(a, y0, z1));
  if (!endsToo) return;
  q(D(a, y0, z0), D(a, y0, z1), D(a, y1, z1), D(a, y1, z0));
  q(D(b, y0, z1), D(b, y0, z0), D(b, y1, z0), D(b, y1, z1));
}
/** Opening through the body: both faces above the arch, a rim of larger bricks and the vault. */
function span(out, level, x, width, spring, crown, rim) {
  const n = [2, 3, 5, 7][level];
  const p = curve(width / 2, spring, crown, n);
  for (let i = 0; i + 1 < p.length; i++) {
    const [[a, ya], [b, yb]] = [p[i], p[i + 1]];
    const r = level > 1 ? rim : 0;
    for (const s of [-1, 1]) {
      const face = (slot, y0, y1, y2, y3, color) => {
        const list = [D(x + a, y0, s * wall), D(x + b, y1, s * wall), D(x + b, y2, s * wall), D(x + a, y3, s * wall)];
        quad4(out, slot, ...(s > 0 ? list : list.reverse()), color);
      };
      if (r) face('trim', ya, yb, Math.min(yb + r, -0.2), Math.min(ya + r, -0.2), edge);
      face('brick', ya + r, yb + r, -0.15, -0.15, brick);
    }
    if (level) quad4(out, 'brick', D(x + a, ya, -wall), D(x + b, yb, -wall), D(x + b, yb, wall), D(x + a, ya, wall), inner);
  }
}
/** Rubble pier with rounded ends that spreads toward the river bed. */
function pier(out, level, a, b) {
  const x = (a + b) / 2;
  const top = deckY(x) + pierTop;
  const ring = (y, spread, nose) => {
    const w = (b - a) / 2 + spread;
    const z = wall + nose;
    const c = level ? Math.min(w * 0.62, 1.15) : 0;
    const list = level
      ? [[w, z - c], [w - c, z], [c - w, z], [-w, z - c], [-w, c - z], [c - w, -z], [w - c, -z], [w, c - z]]
      : [[w, z], [-w, z], [-w, -z], [w, -z]];
    return list.map(([u, v]) => P(x + u, y, v));
  };
  const high = ring(top, 0, 0.55);
  const low = ring(pedestalY, 0.32, 1.35);
  for (let i = 0; i < high.length; i++) {
    const j = (i + 1) % high.length;
    quad4(out, 'rubble', low[j], low[i], high[i], high[j], rubble);
  }
  for (let i = 1; i + 1 < high.length; i++) tri(out, 'rubble', high[0], high[i + 1], high[i], rubble);
}
function body(out, level) {
  let previous = ends[0];
  const stop = gate.x0 + 0.02;
  for (const [i, [x, w]] of [...main, [stop + 1, 2]].entries()) {
    const a = x - w / 2;
    if (i === 0) block(out, 'rubble', previous, a, pedestalY - deckY(previous), pierTop, -wall - 0.3, wall + 0.3, rubble, { bottom: false });
    else if (i < main.length) pier(out, level, previous, a);
    const vent = vents.find(([v]) => v > previous && v < a);
    if (vent) {
      const [v, u] = vent;
      block(out, 'brick', previous, v - u / 2, pierTop, -0.15, -wall, wall, brick, { top: false, bottom: false });
      block(out, 'brick', v + u / 2, a, pierTop, -0.15, -wall, wall, brick, { top: false, bottom: false });
      span(out, level, v, u, pierTop + Math.min(0.7, u * 0.35), ventCrown, 0.22);
    } else block(out, 'brick', previous, a, pierTop, -0.15, -wall, wall, brick, { top: false, bottom: false });
    if (i < main.length) span(out, level, x, w, pierTop, crownLow + (i % 3) * 0.06, 0.34);
    previous = x + w / 2;
  }
  // Pier under the front of the gatehouse.
  block(out, 'rubble', main.at(-1)[0] + main.at(-1)[1] / 2, stop, pedestalY - deckY(gate.x0), pierTop, -wall - 0.3, wall + 0.3, rubble, { bottom: false });
}
function deck(out, level) {
  const n = [8, 14, 26, 40][level];
  const total = ends[1] - ends[0];
  const list = [...Array.from({ length: n + 1 }, (_, i) => ends[0] + (total * i) / n), planeBend[0], gate.x0, gate.x1]
    .sort((a, b) => a - b)
    .filter((x, i, all) => i === 0 || x - all[i - 1] > 0.02);
  for (let i = 1; i < list.length; i++) {
    const [a, b] = [list[i - 1], list[i]];
    if (b <= gate.x0 + 0.01) {
      block(out, 'paved', a, b, -0.24, 0, -wall + 0.02, wall - 0.02, pavers, { endsToo: false, bottom: false });
      for (const s of [-1, 1]) {
        // Parapet: a band of bricks on edge with a ridge on top.
        const [o, m, k] = [s * (wall + 0.07), s * (wall - 0.17), s * (wall - 0.42)];
        const q = (slot, color, ...p) => quad4(out, slot, ...(s > 0 ? p : p.reverse()), color);
        q('trim', cope, D(a, -0.15, o), D(b, -0.15, o), D(b, parapet - 0.1, o), D(a, parapet - 0.1, o));
        q('trim', cope, D(a, parapet - 0.1, o), D(b, parapet - 0.1, o), D(b, parapet, m), D(a, parapet, m));
        q('trim', cope, D(a, parapet, m), D(b, parapet, m), D(b, parapet - 0.1, k), D(a, parapet - 0.1, k));
        q('brick', brick, D(b, 0, k), D(a, 0, k), D(a, parapet - 0.1, k), D(b, parapet - 0.1, k));
        if (level) q('trim', cope, D(b, -0.15, o), D(a, -0.15, o), D(a, -0.15, s * (wall - 0.02)), D(b, -0.15, s * (wall - 0.02)));
        if (i === 1) {
          q('trim', cope, D(a, -0.15, k), D(a, -0.15, o), D(a, parapet - 0.1, o), D(a, parapet - 0.1, k));
          const p = [D(a, parapet - 0.1, k), D(a, parapet - 0.1, o), D(a, parapet, m)];
          tri(out, 'trim', ...(s > 0 ? p : p.reverse()), cope);
        }
      }
    } else if (a >= gate.x1 - 0.01) {
      // Terrace on the north bank with low walls.
      block(out, 'paved', a, b, -0.24, 0, -gate.half, gate.half, pavers, { endsToo: false, bottom: false });
      block(out, 'rubble', a, b, pedestalY, -0.24, -gate.half, gate.half, rubble, { top: false, bottom: false, endsToo: i === list.length - 1 });
      if (level)
        for (const s of [-1, 1])
          block(out, 'brick', a, b, 0, 0.72, Math.min(s * gate.half, s * (gate.half - 0.36)), Math.max(s * gate.half, s * (gate.half - 0.36)), brick, { bottom: false, endsToo: i === list.length - 1 });
    }
  }
  const { start, end, endY, halfWidth } = northLanding;
  const y = deckY(ends[1]);
  const q = (...p) => quad4(out, 'paved', ...p, pavers);
  q(P(start, y, halfWidth), P(end, endY, halfWidth), P(end, endY, -halfWidth), P(start, y, -halfWidth));
  for (const s of [-1, 1]) {
    const p = [P(start, y - 0.6, s * halfWidth), P(end, endY - 1.6, s * halfWidth), P(end, endY, s * halfWidth), P(start, y, s * halfWidth)];
    q(...(s > 0 ? p : p.reverse()));
  }
  q(P(end, endY - 1.6, halfWidth), P(end, endY - 1.6, -halfWidth), P(end, endY, -halfWidth), P(end, endY, halfWidth));
}

/** Front of the gatehouse with arched holes; every hole reaches up from its own floor. */
function front(out, F, u0, u1, y0, y1, holes, n, rim) {
  const q = (slot, a, b, c, e, color) => {
    if (c - a > 1e-6 && e - b > 1e-6) quad4(out, slot, F.P(a, b, 0), F.P(c, b, 0), F.P(c, e, 0), F.P(a, e, 0), color);
  };
  let at = u0;
  for (const h of holes) {
    q('brick', at, y0, h.u - h.half, y1, brick);
    q('brick', h.u - h.half, y0, h.u + h.half, h.y0, brick);
    const p = curve(h.half, h.spring, h.crown, n);
    for (let i = 0; i + 1 < p.length; i++) {
      const [[a, ya], [b, yb]] = [p[i], p[i + 1]];
      quad4(out, 'brick', F.P(h.u + a, ya, 0), F.P(h.u + b, yb, 0), F.P(h.u + b, y1, 0), F.P(h.u + a, y1, 0), brick);
      if (rim) {
        const w = 1 + 0.26 / h.half;
        const c = (x, y, d) => F.P(h.u + x, y, d);
        quad4(out, 'trim', c(a, ya, 0.05), c(b, yb, 0.05), c(b * w, h.spring + (yb - h.spring) * w + 0.02, 0.05), c(a * w, h.spring + (ya - h.spring) * w + 0.02, 0.05), edge);
      }
    }
    at = h.u + h.half;
  }
  q('brick', at, y0, u1, y1, brick);
}
/** Vault and walls of an opening of depth d behind its front. */
function reveal(out, F, h, d, n, color, low = h.y0) {
  const p = [[-h.half, low], ...curve(h.half, h.spring, h.crown, n), [h.half, low]];
  for (let i = 0; i + 1 < p.length; i++) {
    const [a, b] = [p[i], p[i + 1]];
    quad4(out, 'brick', F.P(h.u + a[0], a[1], -d), F.P(h.u + b[0], b[1], -d), F.P(h.u + b[0], b[1], 0), F.P(h.u + a[0], a[1], 0), color);
  }
}
/** Blind niche: a dark pointed panel with a raised rim. */
function niche(out, level, F, u, y0, y1, width, d = 0, color = shade) {
  const n = level > 1 ? 4 : 1;
  const half = width / 2;
  const spring = y1 - width * 0.75;
  const p = [[-half, y0], ...curve(half, spring, y1, n), [half, y0]];
  const c = F.P(u, spring, d + 0.05);
  for (let i = 0; i < p.length; i++) {
    const [a, b] = [p[i], p[(i + 1) % p.length]];
    tri(out, 'brick', c, F.P(u + b[0], b[1], d + 0.05), F.P(u + a[0], a[1], d + 0.05), color);
  }
  if (level < 2) return;
  const grow = ([x, y]) => [x + Math.sign(x) * 0.11, y > spring ? y + 0.12 : y];
  for (let i = 0; i + 1 < p.length; i++) {
    const [a, b, e, f] = [p[i], p[i + 1], grow(p[i + 1]), grow(p[i])];
    quad4(out, 'trim', F.P(u + a[0], a[1], d + 0.09), F.P(u + b[0], b[1], d + 0.09), F.P(u + e[0], e[1], d + 0.09), F.P(u + f[0], f[1], d + 0.09), edge);
  }
}
function gatehouse(out, level) {
  const { x0, x1, half, top, stone } = gate;
  const n = [2, 3, 5, 7][level];
  const [z0, z1] = [axisZ(x0), axisZ(x1)];
  const length = Math.hypot(x1 - x0, z1 - z0);
  const t = [(x1 - x0) / length, (z1 - z0) / length];
  const [zm, xm] = [(z0 + z1) / 2, mid];
  const arch = (x) => ({ u: 0, half: 1.75, y0: deckY(x), spring: 3.1, crown: 4.95 });
  const south = facade([x0, z0], [0, 1]);
  const north = facade([x1, z1], [0, -1]);
  front(out, south, -half, half, stone, top, [arch(x0)], n, level > 0);
  front(out, north, -half, half, stone, top, [arch(x1)], n, level > 0);
  // Passage from front to front.
  const p = [[-1.75, 0], ...curve(1.75, 3.1, 4.95, n), [1.75, 0]];
  for (let i = 0; i + 1 < p.length; i++) {
    const y = (k, x) => (p[k][1] || deckY(x));
    const a = [x0, y(i, x0), z0 + p[i][0]];
    const b = [x0, y(i + 1, x0), z0 + p[i + 1][0]];
    const c = [x1, y(i + 1, x1), z1 + p[i + 1][0]];
    const d = [x1, y(i, x1), z1 + p[i][0]];
    quad4(out, 'brick', a, b, c, d, inner);
  }
  quad4(out, 'paved', [x0, deckY(x0), z0 + 1.75], [x1, deckY(x1), z1 + 1.75], [x1, deckY(x1), z1 - 1.75], [x0, deckY(x0), z0 - 1.75], pavers);
  const iwan = { u: 0, half: 1.85, y0: floor, spring: 2.9, crown: 4.85 };
  for (const s of [-1, 1]) {
    const F = facade([xm, zm + s * half], [s * t[0], s * t[1]]);
    const L = length / 2;
    front(out, F, -L, L, 0.5, top, level ? [iwan] : [], n, level > 0);
    front(out, F, -L, -water.half, stone, 0.5, [], n, false);
    front(out, F, water.half, L, stone, 0.5, [], n, false);
    if (level) {
      reveal(out, F, iwan, 2.4, n, inner);
      quad4(out, 'paved', F.P(-1.85, floor, 0), F.P(1.85, floor, 0), F.P(1.85, floor, -2.4), F.P(-1.85, floor, -2.4), pavers);
      const q = curve(1.85, 2.9, 4.85, n);
      const c = F.P(0, 2.9, -2.4);
      const ring = [[-1.85, floor], ...q, [1.85, floor]];
      for (let i = 0; i < ring.length; i++) {
        const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
        tri(out, 'brick', c, F.P(b[0], b[1], -2.4), F.P(a[0], a[1], -2.4), inner);
      }
      niche(out, level, F, 0, floor + 0.1, 2.75, 1.3, -2.4);
      niche(out, level, F, 0, 3.1, 4.3, 1.1, -2.4, rgb('8e714f'));
    } else niche(out, 0, F, 0, floor, 4.85, 3.7);
    if (level > 1) {
      const bar = (a, b, w) => {
        const [u, y] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        const [du, dy] = [Math.abs(b[0] - a[0]) / 2 + w, Math.abs(b[1] - a[1]) / 2 + w];
        for (const [d, flip] of [[-0.06, false], [-0.16, true]]) {
          const list = [F.P(u - du, y - dy, d), F.P(u + du, y - dy, d), F.P(u + du, y + dy, d), F.P(u - du, y + dy, d)];
          quad4(out, 'trim', ...(flip ? list.reverse() : list), timber);
        }
        quad4(out, 'trim', F.P(u - du, y + dy, -0.06), F.P(u + du, y + dy, -0.06), F.P(u + du, y + dy, -0.16), F.P(u - du, y + dy, -0.16), timber);
      };
      for (const y of [floor + 0.12, floor + 0.5, floor + 0.88]) bar([-1.8, y], [1.8, y], 0.03);
      for (let i = 0; i <= 6; i++) bar([-1.8 + i * 0.6, floor + 0.1], [-1.8 + i * 0.6, floor + 0.9], 0.035);
    }
    if (level)
      for (const u of [-3.35, 3.35]) {
        niche(out, level, F, u, 3.2, 5.28, 1);
        niche(out, level, F, u, 1, 2.75, 1);
      }
  }
  if (level)
    for (const F of [south, north])
      for (const u of [-3.45, 3.45]) {
        niche(out, level, F, u, 3.2, 5.28, 1);
        niche(out, level, F, u, 1, 2.75, 1);
      }
  // Roof with a brick edge.
  const corner = (x, z, y, o) => [x, y, axisZ(x) + z + o];
  const e = 0.1;
  const ring = (y) => [corner(x0 - e, half + e, y, 0), corner(x1 + e, half + e, y, 0), corner(x1 + e, -half - e, y, 0), corner(x0 - e, -half - e, y, 0)];
  const [low, high] = [ring(top - 0.12), ring(top + 0.1)];
  quad4(out, 'trim', ...high, cope);
  for (let i = 0; i < 4; i++) quad4(out, 'trim', low[i], low[(i + 1) % 4], high[(i + 1) % 4], high[i], cope);
  if (level) quad4(out, 'trim', ...low.slice().reverse(), cope);
  // Rubble base with the arch that lets the river through below.
  for (const [a, b] of [[x0, mid - water.half], [mid + water.half, x1]]) {
    const lowY = pedestalY;
    const box = (y0, y1, g, slot, color, cap) => {
      const c = (x, y, z) => P(x, y, z);
      quad4(out, slot, c(a, y0, half + g), c(b, y0, half + g), c(b, y1, half + g), c(a, y1, half + g), color);
      quad4(out, slot, c(b, y0, -half - g), c(a, y0, -half - g), c(a, y1, -half - g), c(b, y1, -half - g), color);
      quad4(out, slot, c(a, y0, -half - g), c(a, y0, half + g), c(a, y1, half + g), c(a, y1, -half - g), color);
      quad4(out, slot, c(b, y0, half + g), c(b, y0, -half - g), c(b, y1, -half - g), c(b, y1, half + g), color);
      if (cap) quad4(out, slot, c(a, y1, half + g), c(b, y1, half + g), c(b, y1, -half - g), c(a, y1, -half - g), color);
    };
    box(lowY, stone, 0.12, 'rubble', rubble, true);
  }
  // The brick over the river arch closes down to the crown.
  const w = curve(water.half, water.spring, water.crown, n);
  for (let i = 0; i + 1 < w.length; i++) {
    const [[a, ya], [b, yb]] = [w[i], w[i + 1]];
    for (const s of [-1, 1]) {
      const z = s * (half + 0.12);
      const list = [P(mid + a, ya, z), P(mid + b, yb, z), P(mid + b, 0.5, z), P(mid + a, 0.5, z)];
      quad4(out, 'brick', ...(s > 0 ? list : list.reverse()), brick);
    }
    quad4(out, 'brick', P(mid + a, ya, -half - 0.12), P(mid + b, yb, -half - 0.12), P(mid + b, yb, half + 0.12), P(mid + a, ya, half + 0.12), inner);
  }
  for (const s of [-1, 1]) {
    const list = [P(mid - water.half, 0.5, s * (half + 0.12)), P(mid + water.half, 0.5, s * (half + 0.12)), P(mid + water.half, 0.5, s * half - s * 0.01), P(mid - water.half, 0.5, s * half - s * 0.01)];
    quad4(out, 'brick', ...(s > 0 ? list : list.reverse()), edge);
    for (const k of [-1, 1]) {
      const x = mid + k * water.half;
      const side = [P(x, stone, s * half), P(x, stone, s * (half + 0.12)), P(x, 0.5, s * (half + 0.12)), P(x, 0.5, s * half)];
      quad4(out, 'brick', ...(s * k < 0 ? side : side.reverse()), brick);
    }
  }
}
function model(out, level) {
  body(out, level);
  deck(out, level);
  gatehouse(out, level);
}
export const buildSkyline = outward((out) => model(out, 0), { grade: -6, maxTriangles: 1000 });
export const buildDistrict = outward((out) => model(out, 1), { grade: -6 });
export const buildStreet = outward((out) => model(out, 2), { grade: -6 });
export const buildCloseup = outward((out) => model(out, 3), { grade: -6 });
