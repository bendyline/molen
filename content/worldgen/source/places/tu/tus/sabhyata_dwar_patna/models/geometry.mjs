/**
 * Sabhyata Dwar, Patna: a gate of cream stone with red sandstone bands, a great horseshoe arch on round
 * columns, a small arched room at each end, an attic, a stupa dome and a lion capital, on broad red steps.
 * +Z is the landward side with the words of Buddha and Ashoka; +X is the east end. Meters, y = 0 at the
 * foot of the steps. The plan follows OpenStreetMap way 875652132. Heights and details were measured on two
 * photographs (Nidhidahaliya and Posiedon2M39, both CC BY-SA 4.0) with the mapped length as scale; the top
 * then stands at the published 32 m.
 */
import {
  facade,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { profile } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  ashlar: { graph: 'stone_ashlar', slot: 'wall', roughness: 0.89, metallic: 0 },
  sandstone: { graph: 'stone_sandstone', slot: 'trim', roughness: 0.92, metallic: 0 },
  plain: { localRef: 'palette:#ffffff', slot: 'wall', roughness: 0.92 },
};
const stone = rgb('dccaa6'),
  shade = rgb('c4b08c'),
  cream = rgb('ead9b6'),
  red = rgb('ae5641'),
  deep = rgb('8f4434'),
  vault = rgb('bb5a36'),
  stair = rgb('a15a48'),
  dome = rgb('b57262'),
  bronze = rgb('6e5140'),
  letters = rgb('efe3cd'),
  dark = rgb('4c423b'),
  lion = rgb('5c5045');
/** Top of the steps above the plaza; all heights of the gate count from here. */
const BASE = 1.75,
  FOOT = -1.5;
const END = 12,
  HALF = 2.9,
  JOINT = 6.85,
  FRONT = 3.15;

const F = {
  south: (z) => facade([0, z], [1, 0]),
  north: (z) => facade([0, z], [-1, 0]),
  west: (x) => facade([x, 0], [0, 1]),
  east: (x) => facade([x, 0], [0, -1]),
};
const at = (f, u, y, d) => f.P(u, BASE + y, d);
const panel = (out, slot, f, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, at(f, u0, y0, d), at(f, u1, y0, d), at(f, u1, y1, d), at(f, u0, y1, d), color);
function block(out, slot, [x0, x1], [z0, z1], y0, y1, color, bottom = false) {
  panel(out, slot, F.south(z1), x0, x1, y0, y1, 0, color);
  panel(out, slot, F.north(z0), -x1, -x0, y0, y1, 0, color);
  panel(out, slot, F.west(x0), z0, z1, y0, y1, 0, color);
  panel(out, slot, F.east(x1), -z1, -z0, y0, y1, 0, color);
  const [low, high] = [BASE + y0, BASE + y1];
  quad4(out, slot, [x0, high, z1], [x1, high, z1], [x1, high, z0], [x0, high, z0], color);
  if (bottom) quad4(out, slot, [x0, low, z0], [x1, low, z0], [x1, low, z1], [x0, low, z1], color);
}

/** The two sizes of horseshoe arch: middle of the circle, radius, top of the capitals, size of the red ring. */
const GREAT = { cy: 13.9, r: 3.3, cap: 11.95, ring: 1, out: 0.42, column: 3.4, thick: 0.7, slab: [2.5, 5.55] };
const SMALL = { cy: 6.85, r: 1.28, cap: 6.15, ring: 1.12, out: 0.3, column: 1.6, thick: 0.42, slab: [1, 2.3] };
/** Outer edge of the red ring from the foot to the tip, in radii. */
const RING = [
  [1.55, -0.59],
  [1.38, -0.47],
  [1.27, -0.25],
  [1.28, 0.05],
  [1.22, 0.38],
  [1.05, 0.72],
  [0.78, 1],
  [0.45, 1.2],
  [0.2, 1.33],
  [0.08, 1.46],
  [0, 1.62],
];
function pick(line, s) {
  const k = Math.min(line.length - 1.000001, Math.max(0, s * (line.length - 1)));
  const i = Math.floor(k);
  return line[i].map((v, j) => v + (line[i + 1][j] - v) * (k - i));
}
/** Right half of the opening from the capital to the crown, `n` steps. */
function half({ cy, r, cap }, n) {
  const a0 = Math.asin((cap - cy) / r);
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = a0 + ((Math.PI / 2 - a0) * i) / n;
    return [i === n ? 0 : r * Math.cos(a), cy + r * Math.sin(a)];
  });
}
/** The whole opening from the left foot over the crown to the right foot. */
function opening(o, n, foot = 0) {
  const right = half(o, n);
  const left = right.map(([x, y]) => [-x, y]);
  return [[left[0][0], foot], ...left, ...right.slice(0, -1).reverse(), [right[0][0], foot]];
}
/** A wall with one arched opening in the middle `c`. */
function pierced(out, f, [u0, u1], y1, c, o, n, d = 0, tint = stone) {
  const right = half(o, n);
  const w = Math.max(...right.map(([x]) => x));
  panel(out, 'ashlar', f, u0, c - w, 0, y1, d, tint);
  panel(out, 'ashlar', f, c + w, u1, 0, y1, d, tint);
  const wide = right.findIndex(([x]) => x === w);
  for (const s of [-1, 1]) {
    const face = (...points) => {
      const q = points.map(([x, y]) => at(f, c + s * x, y, d));
      if (s < 0) q.reverse();
      if (q.length === 3) tri(out, 'ashlar', ...q, tint);
      else quad4(out, 'ashlar', ...q, tint);
    };
    face([right[0][0], 0], [w, 0], [w, o.cap], [right[0][0], o.cap]);
    for (let i = 1; i <= wide; i++) {
      const [a, b] = [right[i - 1], right[i]];
      if (i === wide) face(a, [w, a[1]], b);
      else face(a, [w, a[1]], [w, b[1]], b);
    }
    for (let i = wide + 1; i < right.length; i++) {
      const [a, b] = [right[i - 1], right[i]];
      face([b[0], b[1]], a, [a[0], y1], [b[0], y1]);
    }
  }
}
/** The lining of an opening, from the wall face inward. */
function lining(out, f, c, o, n, from, to, colors) {
  const line = opening(o, n);
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    const jamb = i === 1 || i === line.length - 1;
    const color = jamb ? shade : colors[i % colors.length];
    quad4(out, jamb ? 'ashlar' : 'sandstone', at(f, c + a[0], a[1], to), at(f, c + b[0], b[1], to), at(f, c + b[0], b[1], from), at(f, c + a[0], a[1], from), color);
  }
}
/** The raised red ring with its pale edges, the slabs under it and the two round columns. */
function frame(out, f, c, o, tier, d = 0) {
  const n = [4, 6, 10][tier];
  const inner = half(o, n);
  // The ring starts on the slab and ends in its tip.
  const rise = (o.cy + RING.at(-1)[1] * o.r * o.ring - o.cap) / (RING.at(-1)[1] - RING[0][1]);
  const outer = inner.map((_, i) => {
    const [x, y] = pick(RING, i / n);
    return [x * o.r * o.ring, o.cap + (y - RING[0][1]) * rise];
  });
  const top = d + o.out;
  const edge = tier === 2 ? 0.07 * Math.sqrt(o.r) : 0;
  const toward = (a, b, s) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [a[0] + ((b[0] - a[0]) * s) / l, a[1] + ((b[1] - a[1]) * s) / l];
  };
  for (const s of [-1, 1]) {
    const face = (points, color) => {
      const q = points.map(([x, y, e]) => at(f, c + s * x, y, e));
      if (s < 0) q.reverse();
      quad4(out, 'sandstone', ...q, color);
    };
    for (let i = 1; i <= n; i++) {
      const [a, b, p, q] = [inner[i - 1], inner[i], outer[i - 1], outer[i]];
      const lift = (v, e = top) => [v[0], v[1], e];
      if (edge) {
        const [a1, b1, p1, q1] = [toward(a, p, edge), toward(b, q, edge), toward(p, a, edge), toward(q, b, edge)];
        face([lift(a), lift(a1), lift(b1), lift(b)], cream);
        face([lift(a1), lift(p1), lift(q1), lift(b1)], red);
        face([lift(p1), lift(p), lift(q), lift(q1)], cream);
      } else face([lift(a), lift(p), lift(q), lift(b)], red);
      if (!tier) continue;
      face([lift(p), lift(p, d), lift(q, d), lift(q)], cream);
      face([lift(a, d), lift(a), lift(b), lift(b, d)], shade);
    }
    // Slab and column.
    const [s0, s1] = o.slab;
    const [u0, u1] = s > 0 ? [c + s0, c + s1] : [c - s1, c - s0];
    const h = o.thick * 0.42;
    const reach = o.thick * 1.45;
    const slab = (y0, y1, e) => {
      panel(out, 'ashlar', f, u0, u1, y0, y1, d + e, cream);
      quad4(out, 'ashlar', at(f, u0, y0, d), at(f, u0, y0, d + e), at(f, u0, y1, d + e), at(f, u0, y1, d), cream);
      quad4(out, 'ashlar', at(f, u1, y0, d + e), at(f, u1, y0, d), at(f, u1, y1, d), at(f, u1, y1, d + e), cream);
      quad4(out, 'ashlar', at(f, u0, y1, d + e), at(f, u1, y1, d + e), at(f, u1, y1, d), at(f, u0, y1, d), cream);
      quad4(out, 'ashlar', at(f, u0, y0, d), at(f, u1, y0, d), at(f, u1, y0, d + e), at(f, u0, y0, d + e), shade);
    };
    if (tier) slab(o.cap - h, o.cap, reach);
    const [x, , z] = f.P(c + s * o.column, 0, d + o.thick * 0.42);
    const t = o.thick;
    const y = (v) => BASE + v;
    const cap = o.cap - h;
    profile(
      out,
      tier === 2
        ? [
            [y(0), t * 1.3, t * 1.3],
            [y(t * 0.45), t * 1.26, t * 1.26, 'sandstone', deep],
            [y(t * 0.7), t * 1.02, t * 1.02, 'sandstone', red],
            [y(cap - t * 1.7), t * 0.92, t * 0.92, 'sandstone', red],
            [y(cap - t * 1.55), t * 1.12, t * 1.12, 'sandstone', deep],
            [y(cap - t * 1.2), t * 1.02, t * 1.02, 'sandstone', deep],
            [y(cap - t * 0.75), t * 1.28, t * 1.28, 'sandstone', red],
            [y(cap - t * 0.3), t * 1.3, t * 1.3, 'sandstone', red],
            [y(cap), t * 1.15, t * 1.15, 'sandstone', deep],
          ]
        : tier
          ? [
              [y(0), t, t],
              [y(cap - t * 1.6), t * 0.95, t * 0.95, 'sandstone', red],
              [y(cap - t * 0.7), t * 1.3, t * 1.3, 'sandstone', deep],
              [y(cap), t * 1.2, t * 1.2, 'sandstone', red],
            ]
          : [
              [y(0), t, t],
              [y(o.cap), t * 1.05, t * 1.05, 'sandstone', red],
            ],
      [4, 8, 14][tier],
      [x, z],
    );
  }
  // The pale rib over the crown.
  if (tier === 2) {
    const w = 0.055 * o.r;
    const [low, high] = [o.cy + o.r, outer[n][1]];
    panel(out, 'ashlar', f, c - w, c + w, low, high, top + 0.05, cream);
    for (const s of [-1, 1]) {
      const u = c + s * w;
      const q = [at(f, u, low, top + 0.05), at(f, u, low, top), at(f, u, high, top), at(f, u, high, top + 0.05)];
      quad4(out, 'ashlar', ...(s > 0 ? q : q.reverse()), cream);
    }
  }
}
/** A raised red panel; the lines of its inscription are only hinted at. */
function inscription(out, f, u0, u1, tier, text) {
  const [y0, y1] = [11.35, 17.95];
  const d = 0.08;
  panel(out, 'sandstone', f, u0, u1, y0, y1, d, red);
  if (tier < 2) return;
  const p = (u, y, e) => at(f, u, y, e);
  quad4(out, 'sandstone', p(u0, y1, d), p(u1, y1, d), p(u1, y1, 0), p(u0, y1, 0), deep);
  quad4(out, 'sandstone', p(u0, y0, 0), p(u0, y0, d), p(u0, y1, d), p(u0, y1, 0), deep);
  quad4(out, 'sandstone', p(u1, y0, d), p(u1, y0, 0), p(u1, y1, 0), p(u1, y1, d), deep);
  if (!text) return;
  const words = [
    [0.05, 0.2, 0.25, 0.52, 0.57, 0.95],
    [0.05, 0.38, 0.43, 0.6, 0.65, 0.92],
    [0.05, 0.16, 0.21, 0.55, 0.6, 0.95],
    [0.05, 0.45, 0.5, 0.72, 0.77, 0.94],
    [0.05, 0.28, 0.33, 0.62, 0.67, 0.9],
    [0.05, 0.34, 0.39, 0.58],
  ];
  const w = u1 - u0;
  const row = (y, marks, h) => {
    for (let i = 0; i < marks.length; i += 2)
      panel(out, 'plain', f, u0 + marks[i] * w, u0 + marks[i + 1] * w, y, y + h, d + 0.02, letters);
  };
  words.forEach((marks, i) => row(y1 - 0.85 - i * 0.62, marks, 0.24));
  row(y1 - 5.35, [0.42, 0.62, 0.66, 0.9], 0.28);
}
/** A layered red cornice round a block; the middle layer is a pale fret. */
function cornice(out, xs, zs, tier) {
  const grow = (g) => [
    [xs[0] - g, xs[1] + g],
    [zs[0] - g, zs[1] + g],
  ];
  block(out, 'sandstone', ...grow(0.32), 18.6, 19.1, red, true);
  block(out, 'ashlar', ...grow(0.12), 19.1, 19.8, cream);
  block(out, 'sandstone', ...grow(0.45), 19.75, 20.4, red, true);
  if (tier < 2) return;
  const [[x0, x1], [z0, z1]] = grow(0.12);
  for (const [f, u0, u1] of [
    [F.south(z1), x0, x1],
    [F.north(z0), -x1, -x0],
    [F.west(x0), z0, z1],
    [F.east(x1), -z1, -z0],
  ]) {
    const n = Math.round((u1 - u0) / 0.55);
    const step = (u1 - u0) / n;
    for (let i = 0; i < n; i++) panel(out, 'plain', f, u0 + step * (i + 0.2), u0 + step * (i + 0.8), 19.22, 19.6, 0.03, dark);
  }
}

/** One end of the gate: a small room open to three sides under a tall panelled wall. */
function wing(out, s, tier) {
  const n = [2, 4, 8][tier];
  const c = s * 9.35;
  const stripes = tier === 2 ? [cream, red] : [vault];
  const low = 9.9;
  const span = s > 0 ? [JOINT, END] : [-END, -JOINT];
  for (const [f, u, k] of [
    [F.south(HALF), span, 1],
    [F.north(-HALF), [-span[1], -span[0]], -1],
  ]) {
    pierced(out, f, u, low, k * c, SMALL, n);
    lining(out, f, k * c, SMALL, n, 0, -0.9, stripes);
    frame(out, f, k * c, SMALL, tier);
    panel(out, 'ashlar', f, ...u, low, 18.6, 0, stone);
    inscription(out, f, k * c - 1.82, k * c + 1.82, tier, true);
  }
  const f = s > 0 ? F.east(END) : F.west(-END);
  pierced(out, f, [-HALF, HALF], low, 0, SMALL, n);
  lining(out, f, 0, SMALL, n, 0, -0.9, stripes);
  frame(out, f, 0, SMALL, tier);
  panel(out, 'ashlar', f, -HALF, HALF, low, 18.6, 0, stone);
  inscription(out, f, -1.65, 1.65, tier, false);
  // The room: its closed side toward the great passage, and the ceiling.
  const [a, b] = [s * (JOINT + 0.75), s * (END - 0.9)];
  const inner = s > 0 ? F.east(a) : F.west(a);
  panel(out, 'ashlar', inner, -2, 2, 0, 8.6, 0, shade);
  const [x0, x1] = [Math.min(a, b), Math.max(a, b)];
  // The three pierced walls show their inner side through the arches opposite.
  pierced(out, F.north(HALF - 0.9), [-x1, -x0], 8.6, -c, SMALL, n, 0, shade);
  pierced(out, F.south(0.9 - HALF), [x0, x1], 8.6, c, SMALL, n, 0, shade);
  pierced(out, s > 0 ? F.west(b) : F.east(b), [0.9 - HALF, HALF - 0.9], 8.6, 0, SMALL, n, 0, shade);
  quad4(out, 'ashlar', [x0, BASE + 8.6, -2], [x1, BASE + 8.6, -2], [x1, BASE + 8.6, 2], [x0, BASE + 8.6, 2], shade);
  // Pale floor inside, a little above the steps.
  const xs = s > 0 ? [JOINT, END] : [-END, -JOINT];
  for (const [y0, y1, g] of tier
    ? [
        [9.9, 10.2, 0.2],
        [10.2, 10.65, 0.36],
      ]
    : [[9.9, 10.65, 0.3]])
    block(out, 'sandstone', s > 0 ? [xs[0], xs[1] + g] : [xs[0] - g, xs[1]], [-HALF - g, HALF + g], y0, y1, red, true);
  cornice(out, s > 0 ? [JOINT - 0.4, END] : [-END, -JOINT + 0.4], [-HALF, HALF], tier);
}

function middle(out, tier) {
  const n = [4, 6, 12][tier];
  for (const f of [F.south(FRONT), F.north(-FRONT)]) {
    pierced(out, f, [-JOINT, JOINT], 18.6, 0, GREAT, n);
    frame(out, f, 0, GREAT, tier);
    for (const s of [-1, 1]) {
      const m = [6, 10, 20][tier];
      const p = (i, d) => at(f, s * 5.2 + 0.82 * Math.cos((2 * Math.PI * i) / m), 17.55 + 0.82 * Math.sin((2 * Math.PI * i) / m), d);
      for (let i = 1; i + 1 < m; i++) tri(out, 'sandstone', p(0, 0.1), p(i, 0.1), p(i + 1, 0.1), red);
      if (tier === 2) for (let i = 0; i < m; i++) quad4(out, 'sandstone', p(i, 0), p(i + 1, 0), p(i + 1, 0.1), p(i, 0.1), deep);
    }
  }
  lining(out, F.south(FRONT), 0, GREAT, n, 0, -2 * FRONT, [vault]);
  for (const s of [-1, 1]) {
    // The narrow sides where the middle stands before the ends.
    for (const z of [
      [HALF, FRONT],
      [-FRONT, -HALF],
    ]) {
      const f = s > 0 ? F.east(JOINT) : F.west(-JOINT);
      panel(out, 'ashlar', f, ...(s > 0 ? [-z[1], -z[0]] : z), 0, 18.6, 0, stone);
    }
    // A bronze relief on each side of the passage.
    const jamb = half(GREAT, n)[0][0];
    const wall = s > 0 ? F.west(jamb) : F.east(-jamb);
    if (tier) panel(out, 'plain', wall, -1.7, 1.7, 0.7, 9.6, 0.06, bronze);
    if (tier === 2)
      for (let i = 0; i < 5; i++) panel(out, 'plain', wall, -1.5, 1.5, 1 + i * 1.7, 2.4 + i * 1.7, 0.09, rgb(i % 2 ? '7d5e4a' : '765743'));
  }
  cornice(out, [-JOINT - 0.05, JOINT + 0.05], [-FRONT - 0.05, FRONT + 0.05], tier);
  // Attic, dome and capital.
  block(out, 'ashlar', [-6.7, 6.7], [-2.95, 2.95], 20.4, 23.1, stone);
  block(out, 'sandstone', [-6.9, 6.9], [-3.15, 3.15], 23.05, 23.35, red, true);
  block(out, 'sandstone', [-7.05, 7.05], [-3.3, 3.3], 23.35, 23.75, red, true);
  const y = (v) => BASE + v;
  const m = [8, 12, 28][tier];
  const rings = [3, 4, 7][tier];
  const round = Array.from({ length: rings }, (_, i) => {
    const a = ((i + 1) / (rings + 0.35)) * (Math.PI / 2);
    return [y(24.65 + 2.75 * Math.sin(a)), 2.75 * Math.cos(a), 2.75 * Math.cos(a), 'sandstone', dome];
  });
  profile(out, [[y(23.75), 2.75, 2.75], [y(24.65), 2.75, 2.75, 'sandstone', dome], ...round, [y(27.42), 0.05, 0.05, 'sandstone', dome]], m, [0, 0]);
  if (!tier) {
    profile(out, [[y(27.2), 0.4, 0.4], [y(29), 0.7, 0.7, 'plain', lion], [y(30.25), 0.3, 0.3, 'plain', lion]], 4, [0, 0]);
    return;
  }
  profile(
    out,
    [
      [y(27.2), 0.62, 0.62],
      [y(27.55), 0.62, 0.62, 'sandstone', dome],
      [y(27.7), 0.34, 0.34, 'plain', lion],
      [y(28), 0.52, 0.52, 'plain', lion],
      [y(28.25), 0.4, 0.4, 'plain', lion],
      [y(28.3), 0.66, 0.66, 'plain', lion],
      [y(28.6), 0.66, 0.66, 'plain', lion],
      [y(28.62), 0.5, 0.5, 'plain', lion],
      [y(29.3), 0.46, 0.46, 'plain', lion],
      [y(29.65), 0.3, 0.3, 'plain', lion],
    ],
    tier === 2 ? 12 : 6,
    [0, 0],
  );
  if (tier < 2) {
    block(out, 'plain', [-0.36, 0.36], [-0.08, 0.08], 29.6, 30.25, lion);
    return;
  }
  // Four lions back to back, and the wheel above them.
  for (const [dx, dz] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]) {
    const box = (r0, r1, w, y0, y1) => {
      const xs = dx ? [Math.min(dx * r0, dx * r1), Math.max(dx * r0, dx * r1)] : [-w, w];
      const zs = dz ? [Math.min(dz * r0, dz * r1), Math.max(dz * r0, dz * r1)] : [-w, w];
      block(out, 'plain', xs, zs, y0, y1, lion, true);
    };
    box(0.3, 0.66, 0.24, 28.6, 29.2);
    box(0.25, 0.74, 0.28, 29.15, 29.68);
    box(0.7, 0.86, 0.14, 29.22, 29.42);
  }
  const wheel = Array.from({ length: 12 }, (_, i) => [0.4 * Math.cos((i * Math.PI) / 6), 29.85 + 0.4 * Math.sin((i * Math.PI) / 6)]);
  for (const f of [F.south(0.06), F.north(-0.06)])
    for (let i = 1; i < 11; i++) tri(out, 'plain', at(f, ...wheel[0], 0), at(f, ...wheel[i], 0), at(f, ...wheel[i + 1], 0), lion);
  wheel.forEach((a, i) => {
    const b = wheel[(i + 1) % 12];
    quad4(out, 'plain', [a[0], y(a[1]), 0.06], [a[0], y(a[1]), -0.06], [b[0], y(b[1]), -0.06], [b[0], y(b[1]), 0.06], lion);
  });
}

/** The terrace with broad steps on both long sides. */
function steps(out, tier) {
  const [x, z] = [14.8, 5.2];
  const n = [1, 3, 10][tier];
  const [rise, run] = [BASE / n, 3.2 / n];
  const top = (y, z0, z1, color) => {
    quad4(out, 'sandstone', [-x, y, z1], [x, y, z1], [x, y, z0], [-x, y, z0], color);
  };
  top(BASE, -z, z, stair);
  for (const s of [-1, 1]) {
    const f = s > 0 ? (d) => F.south(d) : (d) => F.north(-d);
    const face = (d, y0, y1, color) =>
      quad4(out, 'sandstone', f(d).P(-x, y0, 0), f(d).P(x, y0, 0), f(d).P(x, y1, 0), f(d).P(-x, y1, 0), color);
    if (!tier) {
      const q = [[-x, 0, s * (z + 3.2)], [x, 0, s * (z + 3.2)], [x, BASE, s * z], [-x, BASE, s * z]];
      quad4(out, 'sandstone', ...(s > 0 ? q : q.reverse()), stair);
      face(z + 3.2, FOOT, 0, stair);
      continue;
    }
    for (let i = 0; i < n; i++) {
      const y1 = BASE - i * rise;
      const d = z + i * run;
      face(d, i === n - 1 ? y1 - rise : y1 - rise, y1, i % 2 ? deep : stair);
      const [a, b] = [d, d + run];
      if (s > 0) top(y1 - rise, a, b, stair);
      else top(y1 - rise, -b, -a, stair);
    }
    face(z + 3.2, FOOT, 0, stair);
  }
  // The ends: stepped side walls drawn as one sloping field below the treads.
  for (const s of [-1, 1]) {
    const f = s > 0 ? F.east(x) : F.west(-x);
    const u = (v) => v;
    quad4(out, 'sandstone', f.P(u(-z), FOOT, 0), f.P(z, FOOT, 0), f.P(z, BASE, 0), f.P(-z, BASE, 0), stair);
    for (const k of [-1, 1])
      for (let i = 0; i < n; i++) {
        const [a, b] = [z + i * run, z + (i + 1) * run];
        const y = tier ? BASE - (i + 1) * rise : BASE;
        const q = tier ? [[a, FOOT], [b, FOOT], [b, y], [a, y]] : [[a, FOOT], [b, FOOT], [b, 0], [a, BASE]];
        const points = q.map(([v, h]) => f.P(k * v, h, 0));
        quad4(out, 'sandstone', ...(k > 0 ? points : points.reverse()), stair);
      }
  }
}

/** Far away the sandstone has no grain and the steps no shaded risers, so their colors are lowered to match. */
function toned(out) {
  const lower = (name) => (slot, ...rest) => {
    const color = rest.pop();
    const k = slot !== 'sandstone' ? 1 : color === stair ? 0.52 : 0.65;
    return out[name](slot, ...rest, k === 1 ? color : color.map((v) => v * k));
  };
  return {
    addQuad: lower('addQuad'),
    addTriangle: lower('addTriangle'),
    addConvexPolygon: lower('addConvexPolygon'),
  };
}

function build(target, tier) {
  const out = tier ? target : toned(target);
  steps(out, tier);
  middle(out, tier);
  for (const s of [-1, 1]) wing(out, s, tier);
}

export const buildMaster = outward((out) => build(out, 2), { maxTriangles: 16000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
