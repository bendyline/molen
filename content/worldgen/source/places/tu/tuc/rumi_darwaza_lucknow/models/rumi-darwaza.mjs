/**
 * Rumi Darwaza, Lucknow: a great half dome open to the west behind a pointed arch edged with leaves and
 * flower stems, arcaded wings with galleries, an eight-sided tower at each end, and a stepped east side.
 * +Z is west, toward the Husainabad road; +X is south. Meters, y = 0 at the foot of the arch. The plan
 * follows OpenStreetMap way 45743889. Heights were measured on two photographs of the 1860s-70s in
 * the Metropolitan Museum of Art (CC0), scaled by the mapped plan. They came out 6 percent higher than
 * the 34.37 m of the National Monuments Authority, so `build` lowers them to it. Colors follow a
 * photograph of 2010 by Matt Stabile (CC BY 2.0).
 */
import {
  facade,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { prism, profile } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  masonry: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.92 },
  carving: { slot: 'trim', graph: 'plaster_lime', roughness: 0.89 },
  dome: { slot: 'roof', graph: 'stone_sandstone', roughness: 0.91 },
  recess: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.94 },
};
const lime = rgb('c6ad8c'),
  shade = rgb('b0927a'),
  trim = rgb('e2d3b6'),
  leaf = rgb('b9a48a'),
  leafPale = rgb('cbb89b'),
  rosy = rgb('b18d74'),
  roof = rgb('b3a084'),
  dark = rgb('54443a'),
  screen = rgb('97826a');
const FOOT = -3;

/** Half of a pointed arch, from the springing to the tip, as parts of the half width and the rise. */
const POINTED = [
  [1, 0],
  [0.98, 0.21],
  [0.92, 0.42],
  [0.78, 0.64],
  [0.57, 0.8],
  [0.31, 0.91],
  [0, 1],
];
function along(line, s) {
  const k = Math.min(line.length - 1.000001, Math.max(0, s * (line.length - 1)));
  const i = Math.floor(k);
  return line[i].map((v, j) => v + (line[i + 1][j] - v) * (k - i));
}
/** An arch from the left springing over the tip to the right springing. */
function arch(c, w, spring, peak, n) {
  return Array.from({ length: 2 * n + 1 }, (_, i) => {
    const side = i <= n ? -1 : 1;
    const [x, y] = along(POINTED, i <= n ? i / n : (2 * n - i) / n);
    return [c + side * w * x, spring + (peak - spring) * y];
  });
}

const panel = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
/** A block on a wall, from depth d0 to d1 in front of it, without its back. */
function bar(out, slot, F, u0, u1, y0, y1, d0, d1, color, back = false) {
  const p = (u, y, d) => F.P(u, y, d);
  panel(out, slot, F, u0, u1, y0, y1, d1, color);
  quad4(out, slot, p(u0, y0, d0), p(u0, y0, d1), p(u0, y1, d1), p(u0, y1, d0), color);
  quad4(out, slot, p(u1, y0, d1), p(u1, y0, d0), p(u1, y1, d0), p(u1, y1, d1), color);
  quad4(out, slot, p(u0, y1, d1), p(u1, y1, d1), p(u1, y1, d0), p(u0, y1, d0), color);
  quad4(out, slot, p(u0, y0, d0), p(u1, y0, d0), p(u1, y0, d1), p(u0, y0, d1), color);
  if (back) quad4(out, slot, p(u1, y0, d0), p(u0, y0, d0), p(u0, y1, d0), p(u1, y1, d0), color);
}

/** A stretch of wall with one arched opening: cut out and lined up close, a dark field farther away. */
function bay(out, F, [u0, u1], [y0, y1], o, tier) {
  const { c = (u0 + u1) / 2, w, sill = y0, spring, peak, depth = 1, fill = dark, through = false } = o;
  const tone = o.tone ?? lime;
  if (tier < 2 && !through) {
    panel(out, 'lime', F, u0, u1, y0, y1, 0, tone);
    const line = arch(c, w, spring, peak, tier ? 2 : 1).map(([u, y]) => F.P(u, y, 0.06));
    const foot = [F.P(c - w, sill, 0.06), F.P(c + w, sill, 0.06)];
    quad4(out, 'recess', foot[0], foot[1], line.at(-1), line[0], fill);
    for (let i = 1; i + 1 < line.length; i++)
      tri(out, 'recess', line[0], line[i + 1], line[i], fill);
    return;
  }
  const line = arch(c, w, spring, peak, tier === 2 ? 3 : 2);
  panel(out, 'lime', F, u0, c - w, y0, y1, 0, tone);
  panel(out, 'lime', F, c + w, u1, y0, y1, 0, tone);
  if (sill > y0) {
    panel(out, 'lime', F, c - w, c + w, y0, sill, 0, tone);
    quad4(out, 'lime', F.P(c - w, sill, 0), F.P(c + w, sill, 0), F.P(c + w, sill, -depth), F.P(c - w, sill, -depth), shade);
  }
  const lined = [[c - w, sill], ...line, [c + w, sill]];
  for (let i = 1; i < lined.length; i++) {
    const [a, b] = [lined[i - 1], lined[i]];
    if (i > 1 && i < lined.length - 1)
      quad4(out, 'lime', F.P(a[0], a[1], 0), F.P(b[0], b[1], 0), F.P(b[0], y1, 0), F.P(a[0], y1, 0), tone);
    quad4(out, 'lime', F.P(a[0], a[1], -depth), F.P(b[0], b[1], -depth), F.P(b[0], b[1], 0), F.P(a[0], a[1], 0), shade);
  }
  if (through) return;
  const at = ([u, y]) => F.P(u, y, -depth);
  quad4(out, 'recess', at(lined[0]), at(lined.at(-1)), at(line.at(-1)), at(line[0]), fill);
  for (let i = 1; i + 1 < line.length; i++) tri(out, 'recess', at(line[0]), at(line[i + 1]), at(line[i]), fill);
}

/** A row of small onion tops along a wall. */
function beads(out, F, u0, u1, y, d, n, tier) {
  if (tier < 2) return;
  for (let i = 0; i < n; i++) {
    const u = u0 + ((u1 - u0) * (i + 0.5)) / n;
    const ring = (r, h) =>
      [
        [-1, 0],
        [0, 1],
        [1, 0],
        [0, -1],
      ].map(([a, b]) => F.P(u + a * r, y + h, d + b * r));
    const [low, high] = [ring(0.34, 0), ring(0.3, 0.42)];
    const top = F.P(u, y + 0.95, d);
    for (let k = 0; k < 4; k++) {
      const m = (k + 1) % 4;
      quad4(out, 'carving', low[m], low[k], high[k], high[m], trim);
      tri(out, 'carving', high[m], high[k], top, trim);
    }
  }
}
/** A free-standing gallery wall one can see through: sill, posts and lintel. */
function gallery(out, F, u0, u1, [y0, y1], n, tier, thick = 0.55) {
  if (tier < 2) {
    bar(out, 'lime', F, u0, u1, y0, y1, -thick, 0, lime, true);
    const step = (u1 - u0) / n;
    const m = tier ? n : 1;
    const w = tier ? 0.3 : 0.46;
    for (let i = 0; i < m; i++) {
      const c = u0 + ((u1 - u0) * (i + 0.5)) / m;
      const half = tier ? step * w : (u1 - u0) * w;
      panel(out, 'recess', F, c - half, c + half, y0 + 0.35, y1 - 0.6, 0.06, dark);
    }
    return;
  }
  bar(out, 'carving', F, u0, u1, y0, y0 + 0.3, -thick, 0.12, trim, true);
  bar(out, 'lime', F, u0, u1, y1 - 0.55, y1, -thick, 0, lime, true);
  const step = (u1 - u0) / n;
  for (let i = 0; i <= n; i++) {
    const half = i % 3 ? 0.24 : 0.36;
    const u = Math.min(u1 - half, Math.max(u0 + half, u0 + i * step));
    const p = (a, d) => [u + a * half, d];
    const ring = [p(-1, 0), p(1, 0), p(1, -thick), p(-1, -thick)];
    ring.forEach((a, k) => {
      const b = ring[(k + 1) % 4];
      quad4(out, 'lime', F.P(a[0], y0 + 0.3, a[1]), F.P(b[0], y0 + 0.3, b[1]), F.P(b[0], y1 - 0.55, b[1]), F.P(a[0], y1 - 0.55, a[1]), lime);
    });
  }
}
/** A low parapet with small dark openings and beads. */
function parapet(out, F, u0, u1, [y0, y1], n, tier, thick = 0.45) {
  bar(out, 'lime', F, u0, u1, y0, y1, -thick, 0, lime, true);
  if (tier) {
    const count = tier === 2 ? n : Math.ceil(n / 4);
    for (let i = 0; i < count; i++) {
      const c = u0 + ((u1 - u0) * (i + 0.5)) / count;
      const half = ((u1 - u0) / count) * 0.29;
      panel(out, 'recess', F, c - half, c + half, y0 + 0.28, y1 - 0.3, 0.05, dark);
    }
  }
  beads(out, F, u0, u1, y1, -thick / 2, n, tier);
}
const cornice = (out, F, u0, u1, y, tier, deep = 0.4) =>
  tier && bar(out, 'carving', F, u0, u1, y - 0.22, y + 0.12, 0, deep, trim);

function octagon(r, [cx, cz], turn = Math.PI / 8) {
  return Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4 + turn;
    return [cx + r * Math.cos(a), cz + r * Math.sin(a)];
  });
}
/** Small domed pavilion on posts; `r` is the half width of its eaves. */
function pavilion(out, center, y, r, tier, h = r * 3.3, small = false) {
  const n = tier === 2 ? 12 : small ? (tier ? 6 : 4) : 8;
  if (!tier && small) {
    profile(out, [[y, r, r], [y + h * 0.55, r * 0.8, r * 0.8, 'dome', roof], [y + h * 0.85, r * 0.08, r * 0.08, 'dome', roof]], n, center);
    return;
  }
  if (tier) {
    const posts = tier === 2 ? 8 : 4;
    for (let i = 0; i < posts; i++) {
      const a = ((i + 0.5) * Math.PI * 2) / posts;
      const [x, z] = [center[0] + 0.68 * r * Math.cos(a), center[1] + 0.68 * r * Math.sin(a)];
      const s = r * (tier === 2 ? 0.1 : 0.16);
      prism(out, 'carving', [[x - s, z - s], [x + s, z - s], [x + s, z + s], [x - s, z + s]], y, y + h * 0.36, trim);
    }
  }
  profile(
    out,
    [
      [tier ? y + h * 0.34 : y, r * 0.8, r * 0.8],
      [y + h * 0.37, r, r, 'carving', trim],
      ...(tier ? [[y + h * 0.42, r * 0.8, r * 0.8, 'carving', trim]] : []),
      [y + h * 0.5, r * 0.76, r * 0.76, 'lime', lime],
      ...(tier ? [[y + h * 0.6, r * 0.82, r * 0.82, 'dome', roof]] : []),
      [y + h * 0.71, r * 0.52, r * 0.52, 'dome', roof],
      ...(tier ? [[y + h * 0.76, r * 0.2, r * 0.2, 'dome', roof]] : []),
      [y + h * (tier ? 0.8 : 0.9), r * 0.08, r * 0.08, 'dome', roof],
      ...(tier ? [[y + h, r * 0.03, r * 0.03, 'carving', trim]] : []),
    ],
    n,
    center,
  );
}
function minaret(out, center, y0, y1, r, tier, ring) {
  profile(
    out,
    [
      [y0, r, r],
      ...(tier === 2 && ring
        ? [
            [ring - 0.7, r, r, 'lime', lime],
            [ring, r * 1.7, r * 1.7, 'carving', trim],
            [ring + 0.25, r * 0.95, r * 0.95, 'carving', trim],
          ]
        : []),
      [y1 - 0.8, r * 0.85, r * 0.85, 'lime', lime],
      [y1, r * 1.75, r * 1.75, 'carving', trim],
    ],
    tier === 2 ? 8 : tier ? 6 : 4,
    center,
  );
  pavilion(out, center, y1, r * 1.6, Math.min(tier, 1), 3.9, tier < 2);
}

/** The side passages: middle of their east openings from the axis, half width and heights. */
const SIDE = { at: 8.7, w: 2, spring: 4, peak: 6.7 };
const IN = { half: 6.4, spring: 12.5, peak: 20.6 };
const RIM = { half: 9.6, spring: 13.4, peak: 25.4 };
/** The edge of the great arch from the ground on the left over the tip to the ground on the right. */
function edge({ half, spring, peak }, n, lobes = 0) {
  const line = arch(0, half, spring, peak, n).map(([x, y], i) => {
    if (!lobes) return [x, y];
    const s = (i <= n ? i : 2 * n - i) / n;
    const cusp = 0.55 * (1 - Math.abs(Math.sin(Math.PI * lobes * s))) * (s < 0.98 && s > 0.02 ? 1 : 0);
    const length = Math.hypot(x, y - spring + 2);
    return [x - (x / length) * cusp, y - ((y - spring + 2) / length) * cusp];
  });
  return [[-half, FOOT], ...line, [half, FOOT]];
}

function greatArch(out, tier) {
  const n = [2, 6, 20][tier];
  const inner = edge(IN, n, tier === 2 ? 5 : 0);
  const middle = edge({ half: 7.9, spring: 13, peak: 23 }, n);
  const rim = edge(RIM, n);
  const back = -0.2;
  const at = ([x, y], z) => [x, y, z];
  for (let i = 1; i < rim.length; i++) {
    const j = i - 1;
    const strip = (slot, a, za, b, zb, color) =>
      quad4(out, slot, at(a[j], za), at(a[i], za), at(b[i], zb), at(b[j], zb), color);
    strip('lime', middle, 2.3, rim, 2.3, lime);
    strip('carving', inner, 1, middle, 2.3, trim);
    strip('lime', inner, back, inner, 1, shade);
    strip('lime', rim, 2.3, rim, back, lime);
    quad4(out, 'lime', at(rim[j], back), at(rim[i], back), at(middle[i], back), at(middle[j], back), shade);
  }
  leaves(out, tier);
  // The wall behind the arch that closes the stepped tiers toward the west.
  const levels = [[14.8, 22.9, 25.35], [14.8, 19, 22.9, 25.35], [14.8, 17, 19, 21, 22.9, 24.2, 25.35]][tier];
  const inside = (y) => {
    const t = (y - RIM.spring) / (RIM.peak - RIM.spring);
    const k = Math.min(POINTED.length - 1, Math.max(1, POINTED.findIndex((v) => v[1] >= t)));
    const [a, b] = [POINTED[k - 1], POINTED[k]];
    return RIM.half * (a[0] + ((b[0] - a[0]) * (t - a[1])) / (b[1] - a[1])) - 0.4;
  };
  const outside = (y) => (y <= 22.9 ? 11.2 : 11.2 - ((y - 22.9) / 4.1) * 8.3);
  for (let i = 1; i < levels.length; i++)
    for (const s of [-1, 1]) {
      const [y0, y1] = [levels[i - 1], levels[i]];
      const q = [
        [s * Math.max(0, inside(y0)), y0, -0.3],
        [s * outside(y0), y0, -0.3],
        [s * outside(y1), y1, -0.3],
        [s * Math.max(0, inside(y1)), y1, -0.3],
      ];
      quad4(out, 'lime', ...(s > 0 ? q : q.reverse()), lime);
    }
  const cap = outside(25.35);
  quad4(out, 'dome', [-cap, 25.35, -0.3], [cap, 25.35, -0.3], [2.9, 27, -0.3], [-2.9, 27, -0.3], roof);

  // The half-domed room behind the arch: five walls under a quarter sphere.
  const walls = [
    [-8, back],
    [-8, -3.4],
    [-3.3, -7.7],
    [3.3, -7.7],
    [8, -3.4],
    [8, back],
  ];
  const face = (slot, a, b, y0, y1, color) =>
    quad4(out, slot, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], color);
  for (let i = 1; i < walls.length; i++) {
    const [a, b] = [walls[i - 1], walls[i]];
    const F = facade(a, [b[0] - a[0], b[1] - a[1]]);
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const step = Math.max(1, tier);
    if (i === 3) {
      const door = { w: 2.2, spring: 4.3, peak: 6.9, through: true, tone: rosy };
      bay(out, F, [0, length], [FOOT, 9.4], { ...door, depth: 5.9 }, step);
    } else if (!tier && (i === 2 || i === 4))
      bay(out, F, [0, length], [FOOT, 9.4], { ...SIDE, sill: 0, tone: rosy }, 0);
    else if (i === 2 || i === 4) {
      // The side passages leave the room at an angle and come out in the east front.
      const s = i === 2 ? -1 : 1;
      const door = { w: SIDE.w, spring: SIDE.spring, peak: SIDE.peak, through: true, tone: rosy };
      bay(out, F, [0, length], [FOOT, 9.4], { ...door, depth: 0.05 }, step);
      const n = tier === 2 ? 3 : 2;
      const ring = (c, at) =>
        [[c - SIDE.w, FOOT], ...arch(c, SIDE.w, SIDE.spring, SIDE.peak, n), [c + SIDE.w, FOOT]].map(at);
      const near = ring(length / 2, ([u, y]) => F.P(u, y, -0.05));
      const far = ring(s * SIDE.at, ([u, y]) => [u, y, -13.55]);
      for (let k = 1; k < near.length; k++)
        quad4(out, 'lime', far[k - 1], far[k], near[k], near[k - 1], rosy);
    } else face('lime', a, b, FOOT, 9.4, rosy);
    face('lime', a, b, 9.4, 12.7, rosy);
    if (tier === 2 && i > 1 && i < 5)
      for (const t of i === 3 ? [0.25, 0.75] : [0.5]) {
        const u = length * t;
        panel(out, 'recess', F, u - 0.42, u + 0.42, 10, 11.7, 0.05, dark);
      }
    if (tier) bar(out, 'carving', F, 0, length, 9.2, 9.6, 0, 0.18, trim);
    if (tier === 2) bar(out, 'carving', F, 0, length, 12.55, 12.8, 0, 0.14, trim);
  }
  const rings = [1, 3, 5][tier];
  for (let k = 0; k < rings; k++) {
    const [p, q] = [k, k + 1].map((v) => (v / rings) * (Math.PI / 2));
    const point = ([x, z], a) => [x * Math.cos(a), 12.7 + 9 * Math.sin(a), back + (z - back) * Math.cos(a)];
    for (let i = 1; i < walls.length; i++) {
      const [a, b] = [walls[i - 1], walls[i]];
      if (k + 1 === rings) tri(out, 'lime', point(a, p), point(b, p), point(a, q), rosy);
      else quad4(out, 'lime', point(a, p), point(b, p), point(b, q), point(a, q), k ? rosy : lime);
    }
  }
  if (!tier) return;
  // The back of the arch, seen from inside the room.
  const room = inner.map(([x, y], i) => {
    if (i === 0 || i === inner.length - 1) return [Math.sign(x) * 8, y];
    const a = Math.acos(Math.min(1, Math.abs(x) / 8));
    return y <= 12.7 ? [Math.sign(x) * 8, y] : [x, 12.7 + 9 * Math.sin(a)];
  });
  for (let i = 1; i < inner.length; i++)
    quad4(out, 'lime', at(inner[i], back - 0.04), at(inner[i - 1], back - 0.04), at(room[i - 1], back - 0.04), at(room[i], back - 0.04), shade);
}

/** Points at even steps along the rim with the direction that leads away from the opening. */
function rimPoints(count) {
  const line = edge(RIM, 24);
  const lengths = [0];
  for (let i = 1; i < line.length; i++)
    lengths.push(lengths[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const total = lengths.at(-1);
  return Array.from({ length: count }, (_, k) => {
    const s = (total * (k + 0.5)) / count;
    const i = Math.max(1, lengths.findIndex((v) => v >= s));
    const [a, b] = [line[i - 1], line[i]];
    const t = (s - lengths[i - 1]) / (lengths[i] - lengths[i - 1]);
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const tangent = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
    return { p: a.map((v, j) => v + (b[j] - v) * t), tangent, away: [-tangent[1], tangent[0]] };
  });
}
/** Big plaster leaves all round the arch and flower stems over its curved part. */
function leaves(out, tier) {
  if (!tier) {
    const n = 2;
    const [a, b] = [edge(RIM, n), edge({ half: 11.7, spring: 13.4, peak: 28 }, n)];
    for (let i = 1; i < a.length; i++) {
      const q = [a[i - 1], a[i], b[i], b[i - 1]];
      quad4(out, 'carving', ...q.map(([x, y]) => [x, y, 2.1]), leafPale);
      quad4(out, 'carving', ...q.map(([x, y]) => [x, y, 1.7]).reverse(), shade);
      quad4(out, 'carving', [...b[i - 1], 2.1], [...b[i], 2.1], [...b[i], 1.7], [...b[i - 1], 1.7], trim);
    }
    return;
  }
  const count = tier === 2 ? 61 : 27;
  const size = tier === 2 ? 1 : 2.1;
  rimPoints(count).forEach(({ p, tangent, away }, i) => {
    const low = p[1] < 1;
    if (low) return;
    const at = (side, r, z) => [
      p[0] + tangent[0] * side * size + away[0] * r,
      p[1] + tangent[1] * side * size + away[1] * r,
      z,
    ];
    const outline = [
      [0.4, -0.1],
      [0.52, 1.2],
      [0.3, 1.95],
      [-0.3, 1.95],
      [-0.52, 1.2],
      [-0.4, -0.1],
    ];
    const lean = (r) => 2.05 + Math.max(0, r) * 0.22;
    const front = outline.map(([s, r]) => at(s, r, lean(r)));
    const behind = outline.map(([s, r]) => at(s, r, lean(r) - 0.26));
    const color = i % 2 ? leafPale : leaf;
    quad4(out, 'carving', front[0], front[1], front[4], front[5], color);
    quad4(out, 'carving', front[1], front[2], front[3], front[4], color);
    quad4(out, 'carving', behind[5], behind[4], behind[1], behind[0], shade);
    quad4(out, 'carving', behind[4], behind[3], behind[2], behind[1], shade);
    for (let k = 1; k < 6; k++) quad4(out, 'carving', front[k - 1], behind[k - 1], behind[k], front[k], shade);
    if (tier === 2) {
      const small = [
        [0.3, -0.1],
        [0.34, 0.62],
        [-0.34, 0.62],
        [-0.3, -0.1],
      ].map(([s, r]) => at(s, r, lean(r) + 0.24));
      quad4(out, 'carving', ...small, trim);
      // Dark notches in the band beside the leaves.
      const notch = [
        [0.2, -1.05],
        [0.2, -0.45],
        [-0.2, -0.45],
        [-0.2, -1.05],
      ].map(([s, r]) => at(s, r, 2.36));
      quad4(out, 'recess', ...notch, screen);
    }
    if (p[1] < 15 || (tier === 1 && i % 2)) return;
    const rod = (r0, r1, half, z) => {
      const ring = (r) => [at(half / size, r, z), at(0, r, z + half), at(-half / size, r, z), at(0, r, z - half)];
      const [a, b] = [ring(r0), ring(r1)];
      for (let k = 0; k < 4; k++) {
        const m = (k + 1) % 4;
        quad4(out, 'carving', a[k], a[m], b[m], b[k], trim);
      }
      return b;
    };
    rod(1.5, 3.05, tier === 2 ? 0.13 : 0.2, 1.75);
    const cup = rod(3.05, 3.35, 0.3, 1.75);
    quad4(out, 'carving', ...cup, trim);
  });
}

const F = { west: (z) => facade([0, z], [1, 0]), east: (z) => facade([0, z], [-1, 0]) };

function middleBlock(out, tier) {
  const east = F.east(-13.6);
  const [low, top] = [10.1, 15.1];
  // Walls beside the great arch.
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-12.9, -9.6] : [9.6, 12.9];
    panel(out, 'lime', F.west(1.9), a, b, FOOT, 14.8, 0, lime);
    const side = facade([s * 12.9, s < 0 ? -2.2 : 1.9], [0, s < 0 ? 1 : -1]);
    panel(out, 'lime', side, 0, 4.1, FOOT, 14.8, 0, lime);
    // Inside edge above the terrace, and the terrace itself.
    quad4(out, 'dome', [a, 14.8, 1.9], [b, 14.8, 1.9], [b, 14.8, -2.2], [a, 14.8, -2.2], roof);
    minaret(out, [s * 12.35, 2], FOOT, 22.6, 0.62, tier, 14.6);
    // The corner of the higher east block above the wing, with its turret.
    const flank = facade([s * 15, s < 0 ? -13.6 : -2.2], [0, s < 0 ? 1 : -1]);
    panel(out, 'lime', flank, 0, 11.4, FOOT, top, 0, lime);
    parapet(out, flank, 0, 11.4, [top, 18.1], 12, tier);
    panel(out, 'lime', F.west(-2.2), s < 0 ? -15 : 12.9, s < 0 ? -12.9 : 15, FOOT, top, 0, lime);
    minaret(out, [s * 14.9, -13.5], tier ? FOOT : top, 19, 0.6, tier, 0);
  }
  // The terrace round the stepped tiers; it stays outside them because the half dome rises there.
  const flat = (...points) => quad4(out, 'dome', ...points.map(([x, z]) => [x, top, z]), roof);
  flat([-4.6, -11.4], [4.6, -11.4], [4.6, -13.6], [-4.6, -13.6]);
  flat([11.2, -2.2], [15, -2.2], [15, -13.6], [11.2, -4.8]);
  flat([11.2, -4.8], [15, -13.6], [4.6, -13.6], [4.6, -11.4]);
  flat([-15, -2.2], [-11.2, -2.2], [-11.2, -4.8], [-15, -13.6]);
  flat([-11.2, -4.8], [-4.6, -11.4], [-4.6, -13.6], [-15, -13.6]);

  // East front: the middle arch between two smaller ones of the side passages, then a row of eleven windows.
  const doors = [
    [-15, -13, 0],
    [-13, -4.4, 1],
    [-4.4, 4.4, 2],
    [4.4, 13, 1],
    [13, 15, 0],
  ];
  for (const [a, b, kind] of doors) {
    if (!kind) panel(out, 'lime', east, a, b, FOOT, low, 0, lime);
    else if (kind === 2)
      bay(out, east, [a, b], [FOOT, low], { w: 2.35, spring: 4.6, peak: 7.6, depth: 0.05, through: true }, Math.max(1, tier));
    else if (tier) bay(out, east, [a, b], [FOOT, low], { ...SIDE, depth: 0.05, through: true }, tier);
    else bay(out, east, [a, b], [FOOT, low], { ...SIDE, sill: 0 }, 0);
  }
  const windows = tier ? 11 : 1;
  const step = 26 / windows;
  panel(out, 'lime', east, -15, -13, low, top, 0, lime);
  panel(out, 'lime', east, 13, 15, low, top, 0, lime);
  for (let i = 0; i < windows; i++) {
    const a = -13 + i * step;
    bay(out, east, [a, a + step], [low, top], { w: tier ? (i % 7 === 3 ? 0.42 : 0.78) : 11.5, sill: low + 0.5, spring: low + 2.2, peak: low + 3.1, depth: 0.7 }, tier);
  }
  cornice(out, east, -15, 15, low, tier);
  cornice(out, east, -15, 15, top, tier, 0.6);
  parapet(out, east, -15, 15, [top, 18.1], 24, tier);

  // Two stepped tiers on a half eight-sided plan, a low roof, and the pavilion on its drum.
  const ring = [
    [11.2, -0.3],
    [11.2, -4.8],
    [4.6, -11.4],
    [-4.6, -11.4],
    [-11.2, -4.8],
    [-11.2, -0.3],
  ];
  for (let i = 1; i < ring.length; i++) {
    const [a, b] = [ring[i - 1], ring[i]];
    const G = facade(a, [b[0] - a[0], b[1] - a[1]]);
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const count = i === 1 || i === 5 ? 2 : tier === 2 ? 5 : 3;
    if (!tier) {
      panel(out, 'lime', G, 0, length, top, 25, 0, lime);
      panel(out, 'recess', G, 0.7, length - 0.7, 18.5, 21, 0.06, dark);
      continue;
    }
    for (let k = 0; k < count; k++)
      bay(out, G, [(length * k) / count, (length * (k + 1)) / count], [top, 22.5], { w: 0.66, sill: 17.9, spring: 20, peak: 21, depth: 0.6 }, tier);
    cornice(out, G, 0, length, 22.5, tier);
    parapet(out, G, 0, length, [22.5, 24.9], count * 2, tier);
  }
  const drum = [
    [2.9, -0.3],
    [2.9, -4.6],
    [1.2, -6.3],
    [-1.2, -6.3],
    [-2.9, -4.6],
    [-2.9, -0.3],
  ];
  const y0 = tier ? 22.9 : 25;
  for (let i = 1; i < ring.length; i++)
    quad4(out, 'dome', [ring[i - 1][0], y0, ring[i - 1][1]], [ring[i][0], y0, ring[i][1]], [drum[i][0], 27, drum[i][1]], [drum[i - 1][0], 27, drum[i - 1][1]], roof);
  const spot = [0, -3.4];
  prism(out, 'lime', octagon(3.1, spot), 24, 29.3, lime);
  if (tier)
    for (const corner of octagon(3.1, spot).map((a, i, all) => [a, all[(i + 1) % 8]])) {
      const G = facade(corner[1], [corner[0][0] - corner[1][0], corner[0][1] - corner[1][1]]);
      const length = Math.hypot(corner[0][0] - corner[1][0], corner[0][1] - corner[1][1]);
      panel(out, 'recess', G, 0.35, length - 0.35, 27.5, 28.7, 0.06, dark);
    }
  pavilion(out, spot, 29.3, 2.25, tier, 7.1);
}

/** Middle of the five arches in each storey, from the great arch outward, measured on the photograph. */
const ARCHES = [15.75, 18.95, 22.95, 27.05, 30.15];
function wing(out, s, end, tier) {
  // u runs from the great arch outward on the south wing and inward on the north wing.
  const span = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
  const [low, roofY] = [5, 9.7];
  const cuts = [12.9, 17.35, 20.95, 25, 28.6, end];
  const west = F.west(-2.2);
  for (const [y0, y1, sill] of [
    [FOOT, low, 0],
    [low, roofY, low + 0.35],
  ])
    ARCHES.forEach((c, i) =>
      bay(out, west, span(cuts[i], cuts[i + 1]), [y0, y1], { c: s * c, w: 1.02, sill, spring: Math.max(0, y0) + 2.5, peak: Math.max(0, y0) + 3.7, depth: 1.1 }, tier),
    );
  const flat = 28.3;
  const east = F.east(-13.1);
  const back = (a, b) => (s > 0 ? [-b, -a] : [a, b]);
  const rows = tier ? 4 : 1;
  for (const [y0, y1, sill] of [
    [FOOT, low, 0],
    [low, roofY, low + 0.35],
  ])
    for (let i = 0; i < rows; i++) {
      const step = (flat - 15) / rows;
      const [a, b] = [15 + i * step, 15 + (i + 1) * step];
      bay(out, east, back(a, b), [y0, y1], { w: tier ? 1.02 : 5.4, sill: tier ? sill : Math.max(0, y0) + 1, spring: Math.max(0, y0) + 2.5, peak: Math.max(0, y0) + (tier ? 3.7 : 2.8), depth: 1.1 }, tier);
    }
  const tail = F.east(-8.9);
  panel(out, 'lime', tail, ...back(flat, end), FOOT, roofY, 0, lime);
  const notch = facade([s * flat, s > 0 ? -8.9 : -13.1], [0, s > 0 ? -1 : 1]);
  panel(out, 'lime', notch, 0, 4.2, FOOT, roofY, 0, lime);
  const close = facade([s * end, s > 0 ? -2.2 : -8.9], [0, s > 0 ? -1 : 1]);
  panel(out, 'lime', close, 0, 6.7, FOOT, roofY, 0, lime);
  const deck = (a, b, z) => {
    const [x0, x1] = span(a, b);
    quad4(out, 'dome', [x0, roofY, -2.2], [x1, roofY, -2.2], [x1, roofY, z], [x0, roofY, z], roof);
  };
  deck(12.9, flat, -13.1);
  deck(flat, end, -8.9);
  for (const [G, a, b, n] of [
    [west, ...span(12.9, end), 13],
    [east, ...back(15, flat), 9],
    [tail, ...back(flat, end), 3],
  ]) {
    cornice(out, G, a, b, low, tier);
    cornice(out, G, a, b, roofY, tier, 0.55);
    gallery(out, G, a, b, [roofY, 12.5], n, tier);
    if (tier) parapet(out, G, a, b, [12.5, 13.9], Math.round((b - a) / 0.85), tier, 0.5);
  }
}

/** The eight-sided tower at the end of a wing: two closed storeys and an open one. */
function tower(out, center, tier) {
  const [low, mid, high, top] = [5.2, 10, 14.7, 16.9];
  if (!tier) {
    prism(out, 'lime', octagon(3.6, center), FOOT, top, lime);
    octagon(3.68, center).forEach(([x, z], i, all) => {
      const [u, v] = all[(i + 1) % 8];
      quad4(out, 'recess', [u, 10.4, v], [x, 10.4, z], [x, 13.6, z], [u, 13.6, v], dark);
    });
    return;
  }
  const sides = (r) => octagon(r, center).map((a, i, all) => [all[(i + 1) % 8], a]);
  const wall = (r, y0, y1, make) =>
    sides(r).forEach(([a, b]) => make(facade(a, [b[0] - a[0], b[1] - a[1]]), Math.hypot(b[0] - a[0], b[1] - a[1]), y0, y1));
  wall(3.95, FOOT, low, (G, length, y0, y1) =>
    bay(out, G, [0, length], [y0, y1], { w: 0.85, sill: 0, spring: 2.6, peak: 3.8, depth: 0.7 }, tier));
  wall(3.45, low, mid, (G, length, y0, y1) =>
    bay(out, G, [0, length], [y0, y1], { w: 0.75, sill: low + 0.5, spring: low + 2.7, peak: low + 3.7, depth: 0.6 }, tier));
  prism(out, 'carving', octagon(4.15, center), low - 0.2, low + 0.12, trim);
  prism(out, 'carving', octagon(3.75, center), mid - 0.25, mid + 0.1, trim);
  // Open storey: corner posts under a deep parapet.
  for (const [x, z] of octagon(3.05, center)) {
    const r = 0.42;
    prism(out, 'lime', [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]], mid, 13.8, lime);
  }
  if (tier === 2) prism(out, 'recess', octagon(1.5, center), mid, 13.8, shade);
  prism(out, 'lime', octagon(3.45, center), 13.6, high, lime);
  prism(out, 'carving', octagon(3.75, center), high, high + 0.3, trim);
  prism(out, 'lime', octagon(3.5, center), high + 0.3, 16.2, lime);
  prism(out, 'carving', octagon(3.85, center), 16.2, top, trim);
}

/** Lowers the heights measured on the photographs to the surveyed 34.37 m; foundations stay. */
function toSurvey(out) {
  const at = ([x, y, z]) => [x, y > 0 ? (y * 34.37) / 36.4 : y, z];
  const lowered =
    (add) =>
    (slot, ref, points, ...rest) =>
      add(slot, ref, points.map(at), ...rest);
  return {
    addQuad: lowered((...a) => out.addQuad(...a)),
    addTriangle: lowered((...a) => out.addTriangle(...a)),
    addConvexPolygon: lowered((...a) => out.addConvexPolygon(...a)),
  };
}

function build(raw, tier) {
  const out = toSurvey(raw);
  greatArch(out, tier);
  middleBlock(out, tier);
  wing(out, -1, 32.5, tier);
  wing(out, 1, 33.6, tier);
  tower(out, [-35.85, -2.7], tier);
  tower(out, [36.25, -1.1], tier);
}

export const buildMaster = outward((out) => build(out, 2), { maxTriangles: 16000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
